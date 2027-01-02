'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const movies = require('../lib/movies');

test('Hosted servers: 2Embed, SuperEmbed, BingeAPI, VidSrc.mov, VidSrc.su ...: movie and episode addresses; the old VidSrc domains are gone; VidLink stays optional', async () => {
  const real = global.fetch;
  global.fetch = () => Promise.resolve(new Response(JSON.stringify({ meta: { moviedb_id: 550 } }), { status: 200, headers: { 'content-type': 'application/json' } }));
  try {
    const m = await movies.sources({ id: 'tt0137523', title: 'x' });
    const by = Object.fromEntries(m.embeds.map(e => [e.key, e.url]));
    assert.strictEqual(by['2embed'], 'https://www.2embed.cc/embed/550');
    assert.strictEqual(by.superembed, 'https://multiembed.mov/?video_id=tt0137523');
    assert.strictEqual(by.bingeapi, 'https://bingeapi.st/embed/movie/550');
    assert.strictEqual(by.vidsrcmov, 'https://vidsrc.mov/embed/movie/550');
    for (const gone of ['vidsrcto', 'vidsrcme', 'vidsrccc']) assert.ok(!(gone in by), gone + ' was removed');
    assert.strictEqual(by.vidzee, 'https://player.vidzee.wtf/embed/movie/550');
    assert.strictEqual(by.vidrock, 'https://vidrock.net/movie/550');
    assert.strictEqual(by['111movies'], 'https://111movies.com/movie/550');
    assert.strictEqual(by.cinemaos, 'https://cinemaos.tech/player/550');
    assert.strictEqual(by.nontongo, 'https://nontongo.win/embed/movie/550');
    assert.strictEqual(by.rive, 'https://www.rivestream.app/embed?type=movie&id=550');
    assert.strictEqual(by.vidsrcsu, 'https://vidsrc.su/movie/550');
    const keys = m.embeds.map(e => e.key);
    assert.ok(keys.indexOf('videasy') < keys.indexOf('2embed') && keys.indexOf('2embed') < keys.indexOf('vidsrcmov') && keys.indexOf('videasy') < keys.indexOf('bingeapi') && !keys.includes('vidlink') && !keys.some(k => /^vidsrc(to|me|cc)$/.test(k)), keys.join());
    const t = await movies.sources({ id: 'tt0944947', type: 'series', s: '2', e: '3', title: 'x' });
    const tv = Object.fromEntries(t.embeds.map(e => [e.key, e.url]));
    assert.strictEqual(tv['2embed'], 'https://www.2embed.cc/embedtv/550&s=2&e=3');
    assert.strictEqual(tv.superembed, 'https://multiembed.mov/?video_id=tt0944947&s=2&e=3');
    assert.strictEqual(tv.bingeapi, 'https://bingeapi.st/embed/tv/550/2/3');
    assert.strictEqual(tv.vidsrcmov, 'https://vidsrc.mov/embed/tv/550/2/3');
    assert.ok(!('vidsrcto' in tv) && !('vidsrcme' in tv) && !('vidsrccc' in tv));
    assert.strictEqual(tv.vidrock, 'https://vidrock.net/tv/550/2/3');
    assert.strictEqual(tv['111movies'], 'https://111movies.com/tv/550/2/3');
    assert.strictEqual(tv.cinemaos, 'https://cinemaos.tech/player/550/2/3');
    assert.strictEqual(tv.nontongo, 'https://nontongo.win/embed/tv/550/2/3');
    assert.strictEqual(tv.rive, 'https://www.rivestream.app/embed?type=tv&id=550&season=2&episode=3');
    assert.strictEqual(tv.vidsrcsu, 'https://vidsrc.su/tv/550/2/3');
    const pick = await movies.sources({ id: 'tt0137523', title: 'x', via: 'vidsrcmov' });
    assert.strictEqual(pick.embeds[0].key, 'vidsrcmov', 'a picked server goes first');
  } finally { global.fetch = real; }
});

test('hosted movie players are never sandboxed (they stop with a "sandbox not allowed" message); the old setting is gone', () => {
  const main = fs.readFileSync(path.join(__dirname, '../public/main.js'), 'utf8');
  assert.ok(!/setAttribute\('sandbox'/.test(main), 'no player frame gets a sandbox attribute');
  assert.match(main, /f\.removeAttribute\('sandbox'\);/, 'an old attribute is cleared before the address is set');
  assert.ok(!/popBlockOn|NO_SANDBOX|var SANDBOX|'ea_popblock'/.test(main), 'no sandbox code or setting is left');
  assert.ok(!/Block popups in hosted/.test(main));
});

test('Auto: a player that never gets the film moving is replaced after 1 minute; one that talks but finds no video after 20 s (25 s on TVs); a picked server is kept', () => {
  const main = fs.readFileSync(path.join(__dirname, '..', 'public/main.js'), 'utf8');
  assert.match(main, /state\.embedStall = setTimeout\(function \(\) \{/);
  assert.match(main, /if \(state\.mvia && state\.mvia !== 'auto'\) return;/);
  assert.match(main, /var stallMs = 60000;/); assert.match(main, /\}, stallMs\);/);
  assert.match(main, /state\.embedNoVid = setTimeout\(function \(\) \{\n      if \(etk !== state\.token \|\| !state\.embed \|\| \(state\.cin && state\.cin\.d > 0\) \|\| state\.embedMoved\) return;/);
  assert.match(main, /\}, IS_TV \? 25000 : 20000\);/);
  assert.match(main, /clearTimeout\(state\.embedStall\); clearTimeout\(state\.embedNoVid\); clearInterval\(state\.embedMoveIv\);/, 'stopped when the player closes');
});

test('Servers: codenames only (the real player is never shown); removed and added players', () => {
  const main = fs.readFileSync(path.join(__dirname, '..', 'public/main.js'), 'utf8');
  const list = /var SERVERS = \[([\s\S]*?)\];\n  var MOVIE_SOURCES/.exec(main)[1], rows = [...list.matchAll(/\['([^']+)', '([^']+)', '([^']+)'\]/g)].map(m => [m[1], m[2], m[3]]);
  const keys = rows.map(r => r[0]), names = rows.map(r => r[1]);
  assert.deepStrictEqual(rows.slice(0, 2).map(r => r.slice(0, 2)), [['cinesrc', 'Nebula'], ['vidfast', 'Pulsar']]);
  assert.strictEqual(new Set(names).size, names.length, 'every server has its own codename'); assert.ok(names.every(n => /^[A-Z][A-Za-z]+$/.test(n)));
  assert.ok(rows.every(r => r[2].length > 2), 'the real player is kept for the code'); assert.ok(!rows.some(r => /nebula|pulsar/i.test(r[2])));
  assert.match(main, /SERVERS\.map\(function \(o\) \{ return \[o\[0\], o\[1\], o\[0\] === 'mollymax' \? 'Indian films · plays with the built-in torrent engine' : \/optional\/\.test\(o\[2\]\) \? 'optional, may not work everywhere' : ''\]; \}\)/, 'the pickers show no real names');
  for (const k of ['bingeapi', 'vidsrcmov', 'vidsrcsu']) assert.ok(keys.includes(k), k); for (const k of ['vidsrcto', 'vidsrcme', 'vidsrccc']) assert.ok(!keys.includes(k), k + ' removed');
  assert.ok(!/vidsrc\.(to|me|cc|sh)/.test(main.replace(/\/\/.*$/gm, '')), 'no old VidSrc domain is referenced');
  assert.match(main, /label: 'Server', opts: MOVIE_SOURCES/); assert.match(main, /label: movie \? 'Server' : 'Source'/); assert.match(main, /srvName\(state\.embedName\) \+ ' did not start/);
  assert.match(main, /\|vidsrcmov\|bingeapi\|/, 'a saved choice of a removed server falls back to Auto');
});

test('Player upgrade: cross-browser fullscreen, Safari native HLS, mute / speed / picture-in-picture / AirPlay, wheel volume, seek tooltip, D-pad control of the buttons', () => {
  const main = fs.readFileSync(path.join(__dirname, '..', 'public/main.js'), 'utf8'), html = fs.readFileSync(path.join(__dirname, '..', 'public/index.html'), 'utf8'), css = fs.readFileSync(path.join(__dirname, '..', 'public/styles.css'), 'utf8');
  for (const need of ['webkitRequestFullscreen', 'webkitExitFullscreen', 'webkitFullscreenElement', 'webkitEnterFullscreen', 'webkitSetPresentationMode', 'webkitShowPlaybackTargetPicker', "application/vnd.apple.mpegurl", 'IS_SAFARI']) assert.ok(main.includes(need), need);
  for (const act of ['mute', 'speed', 'pip', 'airplay']) assert.ok(html.includes('data-act="' + act + '"') && main.includes(act + ':'), act);
  assert.match(main, /addEventListener\('wheel'/); assert.match(html, /id="seekTip"/); assert.match(main, /if \(state\.hudIdx >= 0 && hudFocusKey\(k\)\) return;/); assert.match(main, /else if \(k === KEY\.DOWN\) hudFocusEnter\(\);/);
  assert.match(css, /\.pbtn\.hf\{/); assert.match(main, /if \(!video\.paused && !\(state\.hudIdx >= 0\)\) hud\(false\)/, 'the bar stays while a button is focused');
  for (const k of ['k === 74', 'k === 76', 'k === 188', 'k === 190', 'k === 84']) assert.ok(main.includes(k), k);
});

test('Subtitle layers (beta): the front layer (AniUltimatium\'s) can be removed in hosted players; saved; off by default', () => {
  const main = fs.readFileSync(path.join(__dirname, '..', 'public/main.js'), 'utf8');
  assert.match(main, /label: 'Subtitle layers \(beta\)'/); assert.match(main, /store\.get\('ea_ovl_off', false\) === true/); assert.match(main, /store\.set\('ea_ovl_off', state\.hideOv\)/);
  assert.match(main, /\|\| hideOverlay\(\)\) \{ if \(box\.textContent\) box\.textContent = ''; return; \}/, 'the overlay is cleared and not drawn while removed');
  assert.match(main, /function menuRows\(\) \{[\s\S]{0,120}var rows = menuRows0\(\);[\s\S]{0,260}rows\.splice\(at, 0, layerRow\(\)\)/, 'the row is in the hosted-player menu, after Subtitles');
});
