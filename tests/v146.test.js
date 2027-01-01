'use strict';
// v1.46: automatic deploy, Perseus (cinextma players), Anime4K in the Quality menu, motion (glide, reveals, banner, tab highlight).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const main = read('public/main.js'), css = read('public/styles.css'), a4k = read('public/a4k.js');

test('deploy workflow: on pushes to main, tests and the old-TV check first, token from a repository secret; the KV store is named by id', () => {
  const wf = read('.github/workflows/deploy.yml');
  assert.match(wf, /on:\s*\n\s*push:\s*\n\s*branches: \[main\]/);
  assert.ok(wf.indexOf('node --test tests/*.test.js') < wf.indexOf('npx wrangler deploy'), 'tests run before the deploy');
  assert.match(wf, /CLOUDFLARE_API_TOKEN: \$\{\{ secrets\.CLOUDFLARE_API_TOKEN \}\}/);
  assert.doesNotMatch(wf, /cfat_|cfut_/, 'no token in the file');
  assert.match(read('wrangler.jsonc'), /"kv_namespaces": \[\{ "binding": "STORE", "id": "bb87d5ffbb72431f8669e966c631bfe1" \}\]/);
});

test('Perseus: cinextma\'s players (VidLink, VidKing, VidSrc.cc first) with every player as a channel on the TV player page', async () => {
  assert.match(main, /\['cinextma', 'Perseus', 'cinextma'\]/);
  assert.match(main, /var TV_PAGE = \{ streambert: 1, cinextma: 1, beamcube: 1 \};/);
  const movies = require('../lib/movies');
  const real = global.fetch; global.fetch = async () => { throw new Error('offline'); };
  try {
    const r = await movies.sources({ id: 'tt1375666', tmdb: '27205', title: 'Inception', via: 'cinextma' });
    assert.equal(r.embeds[0].key, 'cinextma');
    assert.deepEqual(r.embeds[0].feeds.slice(0, 3).map(f => f[0]), ['Perseus 1', 'Perseus 2', 'Perseus 3']);
    assert.match(r.embeds[0].feeds[0][1], /vidlink\.pro/); assert.match(r.embeds[0].feeds[1][1], /vidking/); assert.match(r.embeds[0].feeds[2][1], /vidsrc\.cc/);
    assert.equal(r.embeds[0].feeds.length, 13);
    const tv = await movies.sources({ id: 'tt0903747', tmdb: '1396', type: 'series', s: '1', e: '2', title: 'x', via: 'cinextma' });
    assert.equal(tv.embeds[0].feeds.find(f => f[0] === 'Perseus 4')[1], 'https://autoembed.co/tv/tmdb/1396-1-2');
  } finally { global.fetch = real; }
});

test('Anime4K: the original CNN x2 (S) weights, MIT notice kept, GLSL ES 1.0, float16 or packed 8-bit layers', () => {
  // the original .glsl is not in the repo: spot-check known weights from it
  assert.match(a4k, /Copyright \(c\) 2019-2021 bloc97/);
  for (const w of ['-0.0057322932', '0.12928207', '0.37521392', '-0.00346731', '0.012077211']) assert.ok(a4k.indexOf(w) > 0, 'weight ' + w);
  assert.equal((a4k.match(/name: "Anime4K-v3\.2-Upscale-CNN-x2-\(S\)-Conv/g) || []).length, 4);
  assert.doesNotMatch(a4k, /=>|`|\blet\b|\bconst\b/, 'ES5 (Tizen 4)');
  assert.match(a4k, /EXT_color_buffer_float/); assert.match(a4k, /OES_texture_half_float/); assert.match(a4k, /packed 8-bit/);
  assert.match(a4k, /k<0\.5\?c\.x:\(k<1\.5\?c\.y:\(k<2\.5\?c\.z:c\.w\)\)/, 'depth-to-space without dynamic vector indexing (GLSL ES 1.0)');
  assert.match(a4k, /fail\('slow'/); assert.match(a4k, /fail\('cors'/);
});

test('Anime4K in the player: a Quality entry for anime, remembered, off for AVPlay / hosted players, relay for pictures from other sites, stopped with the video', () => {
  assert.match(main, /label: '2160p \(Anime4K\)', pref: 'a4k'/);
  assert.match(main, /function a4kAvail\(\) \{ return !!\(window\.A4K && A4K\.available\(\)\) && !\(window\.AVP && AVP\.use\(\)\) && !!state\.anime && !isVid\(state\.anime\) && !state\.embed; \}/);
  assert.match(main, /if \(kind === 'cors' && d && d\.proxyUrl && !state\.a4kRelay && !state\.hls\)/);
  assert.match(main, /if \(kind === 'slow'\) store\.set\('ea_q', 'auto'\);/);
  assert.match(main, /function stopVideo\(\) \{\s*a4kOff\(\);/);
  assert.match(main, /function startVideo\(d, startAt, tk\) \{\s*a4kOff\(\);/);
  assert.match(read('public/start.js'), /var APP = \['avp\.js', 'a4k\.js', 'iq\.js',/);
  assert.match(read('tools/check_compat.py'), /'a4k\.js'/);
  assert.match(css, /canvas\.a4k\{position:absolute;z-index:0;pointer-events:none/);
});

test('motion: remote moves glide (JS, works on old TV engines), off in Fast mode and with reduced motion; reveals never hold a card\'s focus zoom', () => {
  assert.match(main, /function MOTION\(\) \{ return !LITE && !\(window\.matchMedia && matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\); \}/);
  assert.match(main, /if \(track && hasCls\(track, 'track'\)\) glide\(track, 'scrollLeft',/);
  assert.match(main, /glide\(root, 'scrollTop', root\.scrollTop - \(topSafe - r\.top\)\)/);
  assert.match(main, /if \(prev !== t\) animIn\(\$\(shown\)\);/);
  assert.match(main, /bg\.className = ''; if \(MOTION\(\)\) \{ void bg\.offsetWidth; bg\.className = 'kb'; \}/);
  assert.match(main, /function moveTabInd\(\)/);
  const cards = css.split('Motion (v1.46)')[1];
  assert.ok(cards && !/\.card:nth-child\(\d\)\{-webkit-animation:rvUp[^}]*both/.test(cards), 'card reveals use backwards fill, not both');
  assert.match(cards, /body\.motion #heroBg\.kb\{/);
  assert.match(cards, /\.tg-ind\{position:absolute/);
});
