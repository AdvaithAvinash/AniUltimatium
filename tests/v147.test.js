'use strict';
// v1.47: Search and My List in the Modern looks (layout after cno), Simkl / Trakt linking with watchlist import.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');
const trackers = require('../lib/trackers');

function withEnv(vars, fn) { const old = {}; for (const k in vars) { old[k] = process.env[k]; if (vars[k] == null) delete process.env[k]; else process.env[k] = vars[k]; } return Promise.resolve().then(fn).finally(() => { for (const k in old) { if (old[k] == null) delete process.env[k]; else process.env[k] = old[k]; } }); }
function mockFetch(routes) {
  const real = global.fetch, seen = [];
  global.fetch = async (url, init) => { seen.push({ url: String(url), init: init || {} }); for (const [re, st, body] of routes) if (re.test(String(url))) return new Response(JSON.stringify(body), { status: st }); return new Response('{}', { status: 404 }); };
  return { seen, restore: () => { global.fetch = real; } };
}

test('trackers: not set up -> a clear 501; config says which services are ready', async () => {
  await withEnv({ TRAKT_CLIENT_ID: null, TRAKT_CLIENT_SECRET: null, SIMKL_CLIENT_ID: null }, async () => {
    assert.deepEqual(trackers.configured(), { trakt: false, simkl: false });
    await assert.rejects(trackers.traktStart(), e => e.status === 501 && /TRAKT_CLIENT_ID/.test(e.message));
    await assert.rejects(trackers.simklStart(), e => e.status === 501);
  });
});

test('Trakt: device code, polling states, watchlist mapped to IMDb-keyed movies and shows; the secret never leaves the server', async () => {
  await withEnv({ TRAKT_CLIENT_ID: 'cid', TRAKT_CLIENT_SECRET: 'sec' }, async () => {
    let m = mockFetch([[/device\/code$/, 200, { device_code: 'dev123456', user_code: 'ABCD1234', verification_url: 'https://trakt.tv/activate', expires_in: 600, interval: 5 }]]);
    try { const r = await trackers.traktStart(); assert.deepEqual([r.code, r.device, r.url], ['ABCD1234', 'dev123456', 'https://trakt.tv/activate']); assert.equal(JSON.stringify(r).indexOf('sec'), -1); } finally { m.restore(); }
    for (const [st, want] of [[400, 'waiting'], [429, 'waiting'], [418, 'denied'], [410, 'expired'], [404, 'expired']]) {
      m = mockFetch([[/device\/token$/, st, {}]]); try { assert.equal((await trackers.traktPoll('dev123456')).status, want); } finally { m.restore(); }
    }
    m = mockFetch([[/device\/token$/, 200, { access_token: 'tokABCDEFGHIJK', refresh_token: 'r', expires_in: 7776000 }]]);
    try { const r = await trackers.traktPoll('dev123456'); assert.equal(r.status, 'ok'); assert.equal(r.token, 'tokABCDEFGHIJK'); assert.match(m.seen[0].init.body, /"client_secret":"sec"/); } finally { m.restore(); }
    m = mockFetch([[/users\/settings$/, 200, { user: { username: 'adv', name: 'Adv' } }], [/sync\/watchlist$/, 200, [
      { type: 'movie', movie: { title: 'Inception', year: 2010, ids: { imdb: 'tt1375666', tmdb: 27205 } } }, { type: 'show', show: { title: 'Breaking Bad', year: 2008, ids: { imdb: 'tt0903747' } } },
      { type: 'episode', episode: {} }, { type: 'movie', movie: { title: 'No id', ids: {} } }]]]);
    try {
      const r = await trackers.traktList('tokABCDEFGHIJK');
      assert.equal(r.who, 'Adv'); assert.deepEqual(r.items.map(x => x.kind + ':' + x.id), ['movie:tt1375666', 'tv:tt0903747']);
      assert.equal(m.seen[1].init.headers.Authorization, 'Bearer tokABCDEFGHIJK'); assert.equal(m.seen[1].init.headers['trakt-api-key'], 'cid');
    } finally { m.restore(); }
    await assert.rejects(trackers.traktList('bad token with spaces'), e => e.status === 401);
  });
});

test('Simkl AUTH V2: device code with the required app parameters, polling states, refresh, list per type with GET settings; V1 PIN for older apps', async () => {
  await withEnv({ SIMKL_CLIENT_ID: 'scid' }, async () => {
    const APP = /client_id=scid&app-name=aniultimatium&app-version=[\d.]+/;
    let m = mockFetch([[/\/oauth2\/device\?/, 200, { device_code: 'dc_123456789', user_code: 'BDWP-HQPK', verification_uri: 'https://simkl.com/pin', verification_uri_complete: 'https://simkl.com/pin?user_code=BDWP-HQPK', expires_in: 900, interval: 5 }]]);
    try {
      const r = await trackers.simklStart();
      assert.deepEqual([r.code, r.device, r.qr], ['BDWP-HQPK', 'v2:dc_123456789', 'https://simkl.com/pin?user_code=BDWP-HQPK']);
      assert.match(m.seen[0].url, APP); assert.equal(m.seen[0].init.method, 'POST'); assert.match(m.seen[0].init.headers['User-Agent'], /^aniultimatium\/[\d.]+/);
      assert.deepEqual(JSON.parse(m.seen[0].init.body), { client_id: 'scid', scope: 'media:read' });
    } finally { m.restore(); }
    m = mockFetch([[/\/oauth2\/device\?/, 401, { error: 'invalid_client', error_description: 'This client_id is not enabled for OAuth 2.0' }], [/\/oauth\/pin\?/, 200, { user_code: 'XY12Z', verification_url: 'https://simkl.com/pin', expires_in: 900, interval: 5 }]]);
    try { const r = await trackers.simklStart(); assert.deepEqual([r.code, r.device, r.qr], ['XY12Z', 'v1:XY12Z', 'https://simkl.com/pin/XY12Z'], 'an AUTH V1 app falls back to the PIN'); } finally { m.restore(); }
    for (const [st, body, want] of [[400, { error: 'authorization_pending' }, 'waiting'], [400, { error: 'slow_down' }, 'waiting'], [400, { error: 'expired_token' }, 'expired'], [400, { error: 'access_denied' }, 'denied']]) {
      m = mockFetch([[/\/oauth2\/token\?/, st, body]]); try { assert.equal((await trackers.simklPoll('v2:dc_123456789')).status, want); } finally { m.restore(); }
    }
    m = mockFetch([[/\/oauth2\/token\?/, 200, { access_token: 'simkl_at_ABCDEFG', refresh_token: 'simkl_rt_HIJKLMN', expires_in: 604800 }]]);
    try {
      const r = await trackers.simklPoll('v2:dc_123456789');
      assert.deepEqual(r, { status: 'ok', token: 'simkl_at_ABCDEFG', refresh: 'simkl_rt_HIJKLMN', expiresIn: 604800 });
      assert.deepEqual(JSON.parse(m.seen[0].init.body), { grant_type: 'urn:ietf:params:oauth:grant-type:device_code', device_code: 'dc_123456789', client_id: 'scid' });
    } finally { m.restore(); }
    m = mockFetch([[/\/oauth2\/token\?/, 200, { access_token: 'simkl_at_NEW12345', refresh_token: 'simkl_rt_HIJKLMN', expires_in: 604800 }]]);
    try { const r = await trackers.simklRefresh('simkl_rt_HIJKLMN'); assert.equal(r.token, 'simkl_at_NEW12345'); assert.equal(JSON.parse(m.seen[0].init.body).grant_type, 'refresh_token'); } finally { m.restore(); }
    m = mockFetch([[/\/oauth\/pin\/XY12Z\?/, 200, { result: 'OK', access_token: 'simklTOKEN123' }]]); try { assert.deepEqual(await trackers.simklPoll('v1:XY12Z'), { status: 'ok', token: 'simklTOKEN123' }); } finally { m.restore(); }
    m = mockFetch([[/\/users\/settings\?/, 200, { user: { name: 'S' } }], [/all-items\/movies\/plantowatch\?/, 200, { movies: [{ movie: { title: 'Dune', year: 2021, ids: { imdb: 'tt1160419' } } }] }],
      [/all-items\/shows\/plantowatch\?/, 200, { shows: [{ show: { title: 'Dark', ids: { imdb: 'tt5753856' } } }] }], [/all-items\/anime\/plantowatch\?/, 200, { anime: [{ show: { title: 'Frieren', ids: { mal: 52991 } } }, { show: { title: 'X', ids: { anilist: 21 } } }] }]]);
    try {
      const r = await trackers.simklList('simkl_at_ABCDEFG');
      assert.equal(r.who, 'S'); assert.equal(r.items.length, 2); assert.deepEqual(r.anime, [{ anilist: null, mal: 52991, title: 'Frieren' }, { anilist: 21, mal: null, title: 'X' }]);
      const st = m.seen.find(x => /users\/settings/.test(x.url)); assert.equal(st.init.method, 'GET'); assert.match(st.url, APP);
      assert.ok(m.seen.every(x => APP.test(x.url)), 'every request carries client_id, app-name and app-version');
    } finally { m.restore(); }
    m = mockFetch([[/./, 401, {}]]); try { await assert.rejects(trackers.simklList('simkl_at_ABCDEFG'), e => e.status === 401); } finally { m.restore(); }
  });
});

test('Search (Modern): bar with voice input where there is one, Try, Top Searches, Browse Categories (AniList genres), one search for all three catalogues', () => {
  assert.match(main, /var SX = UI_CINE \|\| UI_ALT;/);
  assert.match(main, /if \(SX\) return sxRun\(\);/);
  assert.match(main, /var SPEECH = window\.SpeechRecognition \|\| window\.webkitSpeechRecognition;/);
  for (const g of ['Action', 'Slice of Life', 'Psychological', 'Mahou Shoujo', 'Mecha']) assert.ok(main.indexOf("['" + g + "', '#") > 0, g);
  assert.match(main, /\['Anime', catOn\('home'\) \? api\(\{ action: 'search', q: q \}\) : null\]/);
  assert.match(main, /\['TV Shows', catOn\('tv'\) \? api\(\{ action: 'movies_search', q: q, type: 'series' \}\) : null\]/);
  assert.match(main, /v\.setAttribute\('data-sx', '1'\);/, 'marked by an attribute: tab changes reset classes');
  assert.match(css, /#sxBar\{display:-webkit-flex;display:flex/);
  assert.match(css, /\.sxcat\{position:relative;width:calc\(20% - 1\.2rem\)/);
});

test('My List (Modern): AniList, Simkl and Trakt cards, import merges without duplicates, tokens only on the device, empty state opens the library', () => {
  assert.match(main, /var LK = \[\['anilist', 'AniList', '#02a9ff', 'A'\], \['simkl', 'Simkl', '#0b0f10', 'S'\], \['trakt', 'Trakt', '#ed1c24', 'T'\]\];/);
  assert.match(main, /function lkMerge\(items, name\) \{[\s\S]{0,200}if \(have\[k\]\) return;/);
  assert.match(main, /h\['X-' \+ \(s === 'trakt' \? 'Trakt' : 'Simkl'\)\] = t\.token;/);
  assert.match(main, /MediaListCollection\(userId:\$u,type:ANIME,status:PLANNING\)/);
  assert.match(main, /Press \+ on any show or film and it will wait for you here\./);
  assert.match(main, /if \(e\.id === 'listOpenLib'\) \{ showTab\('home'\); return; \}/);
  assert.match(css, /body\.ui-cine \.tab\.active\.focused\{color:#0b0b0b\}/);
});
