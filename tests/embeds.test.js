'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const movies = require('../lib/movies');

test('2Embed, SuperEmbed, VidSrc.to and VidSrc.me: movie and episode addresses; Auto tries them after the first four; VidLink stays optional', async () => {
  const real = global.fetch;
  global.fetch = () => Promise.resolve(new Response(JSON.stringify({ meta: { moviedb_id: 550 } }), { status: 200, headers: { 'content-type': 'application/json' } }));
  try {
    const m = await movies.sources({ id: 'tt0137523', title: 'x' });
    const by = Object.fromEntries(m.embeds.map(e => [e.key, e.url]));
    assert.strictEqual(by['2embed'], 'https://www.2embed.cc/embed/550');
    assert.strictEqual(by.superembed, 'https://multiembed.mov/?video_id=tt0137523');
    assert.strictEqual(by.vidsrcto, 'https://vidsrc.to/embed/movie/550');
    assert.strictEqual(by.vidsrcme, 'https://vidsrc.me/embed/movie?tmdb=550');
    assert.strictEqual(by.vidsrccc, 'https://vidsrc.cc/v2/embed/movie/550');
    assert.strictEqual(by.vidzee, 'https://player.vidzee.wtf/embed/movie/550');
    assert.strictEqual(by.vidrock, 'https://vidrock.net/movie/550');
    assert.strictEqual(by['111movies'], 'https://111movies.com/movie/550');
    assert.strictEqual(by.cinemaos, 'https://cinemaos.tech/player/550');
    assert.strictEqual(by.nontongo, 'https://nontongo.win/embed/movie/550');
    assert.strictEqual(by.rive, 'https://www.rivestream.app/embed?type=movie&id=550');
    assert.strictEqual(by.vidsrcsu, 'https://vidsrc.su/movie/550');
    const keys = m.embeds.map(e => e.key);
    assert.ok(keys.indexOf('videasy') < keys.indexOf('2embed') && keys.indexOf('2embed') < keys.indexOf('vidsrcme') && !keys.includes('vidlink'), keys.join());
    const t = await movies.sources({ id: 'tt0944947', type: 'series', s: '2', e: '3', title: 'x' });
    const tv = Object.fromEntries(t.embeds.map(e => [e.key, e.url]));
    assert.strictEqual(tv['2embed'], 'https://www.2embed.cc/embedtv/550&s=2&e=3');
    assert.strictEqual(tv.superembed, 'https://multiembed.mov/?video_id=tt0944947&s=2&e=3');
    assert.strictEqual(tv.vidsrcto, 'https://vidsrc.to/embed/tv/550/2/3');
    assert.strictEqual(tv.vidsrcme, 'https://vidsrc.me/embed/tv?tmdb=550&season=2&episode=3');
    assert.strictEqual(tv.vidrock, 'https://vidrock.net/tv/550/2/3');
    assert.strictEqual(tv['111movies'], 'https://111movies.com/tv/550/2/3');
    assert.strictEqual(tv.cinemaos, 'https://cinemaos.tech/player/550/2/3');
    assert.strictEqual(tv.nontongo, 'https://nontongo.win/embed/tv/550/2/3');
    assert.strictEqual(tv.rive, 'https://www.rivestream.app/embed?type=tv&id=550&season=2&episode=3');
    assert.strictEqual(tv.vidsrcsu, 'https://vidsrc.su/tv/550/2/3');
    const pick = await movies.sources({ id: 'tt0137523', title: 'x', via: 'vidsrcto' });
    assert.strictEqual(pick.embeds[0].key, 'vidsrcto', 'a picked source goes first');
  } finally { global.fetch = real; }
});

test('hosted movie players are never sandboxed (they stop with a "sandbox not allowed" message); the old setting is gone', () => {
  const main = fs.readFileSync(path.join(__dirname, '../public/main.js'), 'utf8');
  assert.ok(!/setAttribute\('sandbox'/.test(main), 'no player frame gets a sandbox attribute');
  assert.match(main, /f\.removeAttribute\('sandbox'\);/, 'an old attribute is cleared before the address is set');
  assert.ok(!/popBlockOn|NO_SANDBOX|var SANDBOX|'ea_popblock'/.test(main), 'no sandbox code or setting is left');
  assert.ok(!/Block popups in hosted/.test(main));
});

test('Auto: a hosted player that never gets the film moving is replaced by the next source after 1 minute; a picked source is kept', () => {
  const main = fs.readFileSync(path.join(__dirname, '..', 'public/main.js'), 'utf8');
  assert.match(main, /state\.embedStall = setTimeout\(function \(\) \{/);
  assert.match(main, /if \(state\.mvia && state\.mvia !== 'auto'\) return;/);
  assert.match(main, /did not start in 1 minute — trying/);
  assert.match(main, /\}, 60000\);/);
  assert.match(main, /clearTimeout\(state\.embedStall\); clearInterval\(state\.embedMoveIv\);/, 'stopped when the player closes');
});
