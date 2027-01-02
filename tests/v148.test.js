'use strict';
// v1.48: Capella (BeamCube) for movies, TV and anime; real source names hidden in the pickers; Trakt secret optional.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');

test('Capella for movies and TV: BeamCube by IMDb id, documented options, start time for resume, one channel for the TV player page', async () => {
  const movies = require('../lib/movies');
  const real = global.fetch; global.fetch = async () => { throw new Error('offline'); };
  try {
    const m = await movies.sources({ id: 'tt0137523', tmdb: '550', title: 'Fight Club', via: 'beamcube', t: '95' });
    assert.equal(m.embeds[0].key, 'beamcube');
    assert.equal(m.embeds[0].url, 'https://embed.beamcube.top/embed/movie/tt0137523?autoplay=1&color=ff3d7f&next=0&episodes=0&start=95');
    assert.deepEqual(m.embeds[0].feeds.map(f => f[0]), ['Capella']);
    const tv = await movies.sources({ id: 'tt0903747', tmdb: '1396', type: 'series', s: '2', e: '3', title: 'Breaking Bad', via: 'beamcube' });
    assert.equal(tv.embeds[0].url, 'https://embed.beamcube.top/embed/tv/tt0903747/2/3?autoplay=1&color=ff3d7f&next=0&episodes=0');
  } finally { global.fetch = real; }
  assert.match(main, /\['beamcube', 'Capella', 'beamcube'\]/);
  assert.match(main, /var TV_PAGE = \{ streambert: 1, cinextma: 1, beamcube: 1 \};/);
});

test('BeamCube messages: only from its own origin and tagged player: beamcube; commands posted to that origin only', () => {
  assert.match(main, /BCU = 'https:\/\/embed\.beamcube\.top'/);
  assert.match(main, /if \(e\.origin === BCU && raw && raw\.player === 'beamcube'\) \{/);
  assert.match(main, /var bm = \{ player: 'beamcube', command: cmd \}; if \(cmd === 'seek'\) bm\.time = /);
  assert.match(main, /w\.postMessage\(bm, BCU\); return;/);
  for (const ev of ['ready', 'play', 'pause', 'time', 'ended', 'error']) assert.ok(main.indexOf("raw.event === '" + ev + "'") > 0, ev);
});

test('Capella for anime: pickable in Source, BeamCube by AniList id with English subtitles, last resort only when BeamCube lists the episode', () => {
  assert.match(main, /var SOURCES = \['auto', 'polaris', 'aurora', 'andromeda', 'eclipse', 'solaris', 'meteor', 'capella'\];/);
  assert.match(main, /if \(!movie && state\.via === 'capella'\) \{ capellaPlay\(a, ep, startAt\); return; \}/);
  assert.match(main, /BCU \+ '\/embed\/anime\/' \+ encodeURIComponent\(cpp\.a\.id\) \+ '\/' \+ cpp\.ep \+ '\?autoplay=1&sub=en&color=ff3d7f&next=0&episodes=0'/);
  assert.match(main, /return fetch\(BCU \+ '\/embed\/anime\/' \+ cpk\.a\.id \+ '\/' \+ cpk\.ep \+ '\.json'\)[\s\S]{0,200}if \(j && j\.available\)/);
  assert.doesNotMatch(main.split("var SRC_KEYS = ")[1].split(';')[0], /capella/, 'SourceIQ / the server never get Capella');
});

test('the pickers show codenames only: no real names next to anime sources or movie servers, TV player channels named by codename', () => {
  assert.doesNotMatch(main, /SRC_REAL/);
  assert.match(main, /if \(movie\) return names\[k\] \|\| k;/);
  const mv = fs.readFileSync(path.join(__dirname, '..', 'lib', 'movies.js'), 'utf8');
  for (const n of ['VidSrc', 'Vidnest', 'VidLink', 'VidKing', 'AutoEmbed']) assert.doesNotMatch(mv, new RegExp("\\['" + n + "', `"), n + ' is not shown as a channel name');
});

test('Trakt: the client secret is optional (PKCE apps get none); sent only when set', async () => {
  const tr = require('../lib/trackers');
  const old = { id: process.env.TRAKT_CLIENT_ID, sec: process.env.TRAKT_CLIENT_SECRET };
  process.env.TRAKT_CLIENT_ID = 'cid'; delete process.env.TRAKT_CLIENT_SECRET;
  const real = global.fetch; let sent = null;
  global.fetch = async (u, init) => { sent = JSON.parse(init.body); return new Response('{}', { status: 400 }); };
  try {
    assert.equal(tr.configured().trakt, true);
    assert.equal((await tr.traktPoll('dev123456')).status, 'waiting');
    assert.deepEqual(sent, { code: 'dev123456', client_id: 'cid' });
    global.fetch = async () => new Response('{"error":"invalid_client"}', { status: 401 });
    await assert.rejects(tr.traktPoll('dev123456'), /PKCE/);
  } finally {
    global.fetch = real;
    if (old.id == null) delete process.env.TRAKT_CLIENT_ID; else process.env.TRAKT_CLIENT_ID = old.id;
    if (old.sec == null) delete process.env.TRAKT_CLIENT_SECRET; else process.env.TRAKT_CLIENT_SECRET = old.sec;
  }
});
