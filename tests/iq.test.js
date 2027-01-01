'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const SourceIQ = require('../public/iq.js');

const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR;
function make(start) {
  let t = start || 1700000000000, saved = null;
  const iq = SourceIQ.create({ get: () => saved, set: v => { saved = JSON.parse(JSON.stringify(v)); } }, () => t);
  return { iq, advance: ms => { t += ms; }, saved: () => saved, now: () => t, reload: () => SourceIQ.create({ get: () => saved, set: v => { saved = JSON.parse(JSON.stringify(v)); } }, () => t) };
}
const KEYS = SourceIQ.DEFAULT_ORDER;

test('no data: default order, every source is Untested (nothing is invented)', () => {
  const { iq } = make();
  assert.deepEqual(iq.order(KEYS), KEYS);
  KEYS.forEach(k => assert.equal(iq.status(k, KEYS).state, 'untested'));
});

test('observed playback outweighs the default preference', () => {
  const { iq, advance } = make();
  for (let i = 0; i < 6; i++) { iq.recordPlay('polaris', false); advance(HOUR); }              // Polaris keeps failing to play here...
  for (let i = 0; i < 4; i++) { iq.recordPlay('aurora', true, 2500); advance(1000); }        // ...Aurora keeps playing
  const o = iq.order(KEYS);
  assert.equal(o[0], 'aurora'); assert.ok(o.indexOf('polaris') > 0);
});

test('resolving a stream is not playing it: a source that resolves but never plays ranks below one that plays', () => {
  const { iq } = make();
  for (let i = 0; i < 5; i++) { iq.recordResolve('polaris', 'ok', 900); iq.recordPlay('polaris', i === 0, 0); }   // resolves every time, plays 1 in 5
  for (let i = 0; i < 5; i++) { iq.recordResolve('andromeda', 'ok', 1800); iq.recordPlay('andromeda', true, 3000); }
  const m1 = iq.metrics('polaris'), m2 = iq.metrics('andromeda');
  assert.ok(m1.R > 0.8 && m1.P < 0.4, 'resolve rate high, play rate low');
  assert.ok(iq.order(KEYS).indexOf('andromeda') < iq.order(KEYS).indexOf('polaris'));
});

test('content that a source does not have is not counted against it', () => {
  const { iq } = make();
  for (let i = 0; i < 10; i++) iq.recordResolve('polaris', 'absent', 300);
  for (let i = 0; i < 10; i++) iq.recordResolve('polaris', 'cancelled', 300);
  assert.equal(iq.metrics('polaris').n, 0);
  assert.equal(iq.status('polaris', KEYS).state, 'untested');
});

test('timeouts and failures count; the circuit breaker cools a failing source down and ranks it last', () => {
  const { iq } = make();
  iq.recordPlay('polaris', false); iq.recordPlay('polaris', false);                              // two playback failures in a row
  const st = iq.status('polaris', KEYS);
  assert.equal(st.state, 'down'); assert.match(st.short, /Unavailable/);
  assert.equal(iq.order(KEYS)[KEYS.length - 1], 'polaris');
  const m = make(); m.iq.recordResolve('aurora', 'timeout', 9000); m.iq.recordResolve('aurora', 'fail', 100); m.iq.recordResolve('aurora', 'budget', 100);
  assert.equal(m.iq.status('aurora', KEYS).state, 'down');
});

test('cool-down heals by itself, a relapse backs off longer, a success restores trust', () => {
  const m = make(), iq = m.iq;
  iq.recordPlay('polaris', false); iq.recordPlay('polaris', false);
  assert.equal(iq.status('polaris', KEYS).state, 'down');
  assert.equal(iq.metrics('polaris').downUntil - m.now(), 2 * MIN);                             // first cool-down: 2 minutes
  m.advance(2 * MIN + 1000);
  assert.notEqual(iq.status('polaris', KEYS).state, 'down');                                    // available again by itself
  iq.recordPlay('polaris', false);                                                              // one failure during probation trips it again...
  assert.equal(iq.status('polaris', KEYS).state, 'down');
  assert.equal(iq.metrics('polaris').downUntil - m.now(), 4 * MIN);                             // ...for twice as long
  m.advance(4 * MIN + 1000);
  assert.notEqual(iq.status('polaris', KEYS).state, 'down');
  iq.recordPlay('polaris', true, 2000);                                                          // works again: trust restored, strikes cleared
  assert.equal(iq.metrics('polaris').downUntil, 0);
  iq.recordPlay('polaris', false); iq.recordPlay('polaris', false);
  assert.equal(iq.metrics('polaris').downUntil - m.now(), 2 * MIN);                             // back to the short cool-down
});

test('cool-down is capped at 30 minutes', () => {
  const m = make(), iq = m.iq;
  let longest = 0;
  for (let i = 0; i < 12; i++) {
    iq.recordPlay('polaris', false); iq.recordPlay('polaris', false);
    longest = Math.max(longest, iq.metrics('polaris').downUntil - m.now());
    m.advance(iq.metrics('polaris').downUntil - m.now() + 1000);                                // wait it out, then relapse
  }
  assert.equal(longest, SourceIQ.COOL_MAX);
  assert.equal(SourceIQ.COOL_MAX, 30 * MIN);
});

test('old failures fade: three days later the source is treated as untested again', () => {
  const m = make();
  for (let i = 0; i < 3; i++) m.iq.recordPlay('andromeda', false);
  m.advance(8 * DAY);
  const re = m.reload();
  assert.equal(re.metrics('andromeda').n, 0);
  assert.equal(re.status('andromeda', KEYS).state, 'untested');
});

test('labels: Recommended (best, healthy), Reliable, Unreliable', () => {
  const { iq, advance } = make();
  for (let i = 0; i < 6; i++) { iq.recordPlay('polaris', true, 2500); iq.recordPlay('aurora', true, 4000); advance(1000); }
  for (let i = 0; i < 8; i++) { iq.recordPlay('eclipse', i < 2, 3000); advance(1000); iq.recordResolve('eclipse', 'ok', 800); }
  assert.equal(iq.status('polaris', KEYS).state, 'recommended');
  assert.equal(iq.status('aurora', KEYS).state, 'reliable');
  assert.ok(['unreliable', 'down'].includes(iq.status('eclipse', KEYS).state));
});

test('ordering is stable: small differences keep the default order', () => {
  const { iq } = make();
  iq.recordPlay('polaris', true, 3000); iq.recordPlay('aurora', true, 2900); iq.recordPlay('andromeda', true, 3000);
  assert.deepEqual(iq.order(KEYS).slice(0, 3), ['polaris', 'aurora', 'andromeda']);
});

test('recordTrace consumes the backend trace (ok / fail / timeout / absent / cancelled)', () => {
  const { iq } = make();
  iq.recordTrace([{ k: 'polaris', ok: false, ms: 9000, kind: 'timeout' }, { k: 'andromeda', ok: false, ms: 100, kind: 'absent' }, { k: 'aurora', ok: false, ms: 50, kind: 'cancelled' }, { k: 'eclipse', ok: true, ms: 1500, kind: 'ok' }]);
  assert.equal(iq.metrics('polaris').n, 1); assert.equal(iq.metrics('andromeda').n, 0); assert.equal(iq.metrics('aurora').n, 0); assert.equal(iq.metrics('eclipse').n, 1);
});

test('persistence: survives reload, is bounded, and stores no URLs', () => {
  const m = make();
  for (let i = 0; i < 40; i++) { m.iq.recordPlay('polaris', i % 3 !== 0, 2000); m.advance(1000); m.iq.recordResolve('polaris', 'ok', 700); }
  const re = m.reload();
  assert.ok(re.metrics('polaris').n > 0 && re.metrics('polaris').n <= SourceIQ.MAX_EVENTS);
  const blob = JSON.stringify(m.saved());
  assert.ok(!/https?:|token|cookie|\.m3u8|\.mp4/i.test(blob));
  assert.ok(blob.length < 4000, 'small: ' + blob.length);
});

test('survives corrupt or foreign stored data', () => {
  const iq = SourceIQ.create({ get: () => ({ v: 99, p: 'nope' }), set: () => { throw new Error('quota'); } }, () => Date.now());
  assert.deepEqual(iq.order(KEYS), KEYS);
  iq.recordPlay('polaris', true, 1000);                                                          // set() throwing must not break playback
  assert.equal(iq.metrics('polaris').n, 1);
});

test('quality: of two sources that both start fine, the one that plays smoothly and sharply ranks first (even against the default order)', () => {
  const { iq, advance } = make();
  for (let i = 0; i < 4; i++) {
    iq.recordPlay('polaris', true, 2000); iq.recordQuality('polaris', { played: 600, stalls: 14, stallMs: 150000, height: 360 });          // starts fine, then buffers a quarter of the time at 360p
    iq.recordPlay('eclipse', true, 2200); iq.recordQuality('eclipse', { played: 600, stalls: 0, stallMs: 0, height: 1080 });          // starts fine, plays smoothly in full HD
    advance(10 * 60 * 1000);
  }
  const o = iq.order(KEYS);
  assert.equal(o[0], 'eclipse', 'smooth + sharp beats the default first place: ' + o.join(','));
  assert.ok(iq.metrics('eclipse').Q > 0.85 && iq.metrics('polaris').Q < 0.5);
  assert.match(iq.status('eclipse', KEYS).short, /smooth/); assert.match(iq.status('polaris', KEYS).short, /stutters/);
  const sm = iq.summary(KEYS).find(x => x.key === 'polaris'); assert.ok(sm.stallPct > 20 && sm.height === 360);
});

test('quality: very short playback says nothing; a stream that drops while playing counts against the source', () => {
  const { iq } = make();
  iq.recordQuality('polaris', { played: 8, stalls: 3, stallMs: 6000, height: 360 });
  assert.equal(iq.metrics('polaris').qn, 0, 'under 20 s of playback is ignored');
  assert.equal(iq.metrics('polaris').Q, 0.5, 'no quality data is neutral, not invented');
  iq.recordQuality('polaris', { played: 12, dropped: true }); iq.recordQuality('polaris', { played: 40, dropped: true });
  assert.ok(iq.metrics('polaris').down, 'two drops in a row cool the source down like two failed starts');
});

test('quality: stored compactly, no URLs, survives reload', () => {
  const { iq, saved, reload } = make();
  iq.recordQuality('aurora', { played: 300, stallMs: 3000, height: 720 });
  assert.ok(!/http/.test(JSON.stringify(saved())));
  assert.equal(reload().metrics('aurora').qn, 1);
});
