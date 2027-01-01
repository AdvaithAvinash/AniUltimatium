'use strict';
// lib/anisrc.js: the six anime sources, on the response shapes the real sites sent (Jan 2027), with the network mocked.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../lib/anisrc');

const bestMatch = (list, titles, get, min) => {
  const n = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  let best = null, sc = -1;
  for (const x of list) for (const w of titles.map(n)) { const v = n(get(x)), s = v === w ? 100 : (v.includes(w) || w.includes(v)) ? 80 : 0; if (s > sc) { sc = s; best = x; } }
  return sc >= (min || 55) ? best : null;
};
function make(routes, extra) {
  const seen = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    seen.push(String(url));
    for (const [re, body] of routes) if (re.test(String(url))) {
      const b = typeof body === 'function' ? body(String(url), init) : body;
      const text = typeof b === 'string' ? b : JSON.stringify(b);
      return new Response(text, { status: 200 });
    }
    return new Response('not here', { status: 404 });
  };
  const probed = [];
  const S = A.create(Object.assign({
    avGet: async () => { throw new Error('no anivexa'); }, bestMatch,
    probe: async (r, o) => { probed.push(r); return r; },
    cached: (k, t, fn) => fn(), isAbort: e => !!(e && e.name === 'AbortError'), malOf: async q => q.mal || null,
  }, extra || {}));
  return { S, seen, probed, restore: () => { globalThis.fetch = realFetch; } };
}

test('unpack reads p.a.c.k.e.r scripts (kwik, mp4upload, DoodStream pages)', () => {
  const packed = "eval(function(p,a,c,k,e,d){}('0 1=\\'2\\';3.4(1)',5,5,'const|source|https://x.example/a/uwu.m3u8|player|load'.split('|'),0,{}))";
  assert.equal(A.unpack(packed), "const source='https://x.example/a/uwu.m3u8';player.load(source)");
  assert.equal(A.unpack('plain'), 'plain');
});

test('FlixCloud: XOR-encoded playlists and image-wrapped segments become plain HLS', () => {
  const key = Buffer.from([1, 2, 3, 4, 5]).toString('base64');
  const plain = '#EXTM3U\n#EXT-X-VERSION:3\nseg-0.png\n';
  const enc = Buffer.from(plain); for (let i = 0; i < enc.length; i++) enc[i] ^= [1, 2, 3, 4, 5][i % 5];
  assert.equal(A.flixPlaylist(Buffer.from(enc.toString('base64')), key), plain.trim());
  assert.equal(A.flixPlaylist(Buffer.from(plain), key), plain.trim(), 'a plain playlist passes through');
  const ts = Buffer.from([0x47, 0x40, 0x11, 0x10]);
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ts]);
  assert.deepEqual([...A.flixSegment(png)], [...ts]);
  const webp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), ts]);
  assert.deepEqual([...A.flixSegment(webp)], [...ts]);
  const K = [157, 42, 241, 71], xored = Buffer.from([0x47 ^ K[0], 0x40 ^ K[1], 0x11 ^ K[2], 0x10 ^ K[3]]);
  assert.deepEqual([...A.flixSegment(Buffer.concat([png.subarray(0, 8), xored]))], [...ts], 'XOR-ed payload is restored');
  assert.equal(A.flixSegment(ts), null, 'a plain segment is left alone');
});

test('subtitle ordering: English first (dialogue before signs/songs), then Japanese, at most 8', () => {
  const s = A.orderSubs([{ lang: 'fr', label: 'French', url: 'https://s/fr' }, { lang: 'en', label: 'English Signs/Songs', url: 'https://s/ss' },
    { lang: 'en', label: 'English', url: 'https://s/en' }, { lang: 'ja', label: 'Japanese', url: 'https://s/ja' }, { lang: '', label: '?', url: 'https://s/x' }, { lang: 'de', label: 'German', url: 'javascript:x' }]);
  assert.deepEqual(s.map(x => x.label), ['English', 'English Signs/Songs', 'Japanese', 'French']);
  assert.equal(A.langOf('Português'), '', 'unknown words are not guessed'); assert.equal(A.langOf('pt-BR'), 'pt'); assert.equal(A.langOf('Spanish 2'), 'es');
});

test('Polaris (Ani.pm): soft-sub stream first, subtitles kept with their languages, dub needs English audio', async () => {
  const streams = [
    { url: 'https://media.settlar.io/v1/object/hard', type: 'hls', referer: 'https://embed.settlar.io/', subtitleType: 'hardsub', audioLang: 'ja', subtitles: [], isActive: false },
    { url: 'https://media.settlar.io/v1/object/soft', type: 'hls', referer: 'https://embed.settlar.io/', subtitleType: 'softsub', audioLang: 'ja', isActive: true,
      subtitles: [{ url: 'https://media.settlar.io/v1/object/s1', label: 'English [CR]', srclang: 'en' }, { url: 'https://media.settlar.io/v1/object/s2', label: 'French', srclang: 'fr' }] },
  ];
  const paths = [];
  const m = make([], { avGet: async p => { paths.push(p); return { streams }; } });
  try {
    const r = await m.S.polaris({ id: '151807' }, ['Solo Leveling'], 3);
    assert.equal(paths[0], '/watch/anipm/151807/sub/anipm-3');
    assert.equal(r.url, 'https://media.settlar.io/v1/object/soft'); assert.equal(r.mp4, false); assert.equal(r.hardsub, false);
    assert.deepEqual(r.subtitles.map(x => x.lang), ['en', 'fr']); assert.equal(r.headers.Referer, 'https://embed.settlar.io/');
    await assert.rejects(m.S.polaris({ id: '1', audio: 'dub' }, ['x'], 1), e => e.absent, 'no English audio = no dub');
    await assert.rejects(m.S.polaris({}, ['x'], 1), e => e.absent);
  } finally { m.restore(); }
});

test('Aurora (AniHoshi): one source.json by AniList id -> MP4 sub/dub, VTT, intro/outro; split files are skipped', async () => {
  const doc = { ok: true, audios: {
    sub: { providers: [{ type: 'blogger', parts: [{ url: 'https://stream.anihoshi.tv/stream/b/1' }] }, { type: 'r2', parts: [{ url: 'https://cdn.anihoshi.tv/55/1100/sub/video.mp4?exp=1&sig=a' }] },
      { type: 'drive', parts: [{ url: 'https://gd.anihoshi.tv/a' }, { url: 'https://gd.anihoshi.tv/b' }] }],
    subtitles: [{ label: 'English', url: 'https://play.anihoshi.tv/m/1/english.vtt?x=1', default: true }], skip: { intro: [0, 90], outro: [1230, 1322] } } } };
  const m = make([[/play\.anihoshi\.tv\/embed\/anilist\/21\/1100\/source\.json$/, doc]]);
  try {
    const r = await m.S.aurora({ id: '21' }, ['One Piece'], 1100);
    assert.equal(r.url, 'https://cdn.anihoshi.tv/55/1100/sub/video.mp4?exp=1&sig=a', 'the R2 file is tried first');
    assert.equal(r.mp4, true); assert.equal(r.cors, true); assert.equal(r.subtitles[0].lang, 'en');
    assert.deepEqual(r.skip, { op: { start: 0, end: 90 }, ed: { start: 1230, end: 1322 } });
    assert.equal(m.probed.length, 1);
    await assert.rejects(m.S.aurora({ id: '21', audio: 'dub' }, ['One Piece'], 1100), e => e.absent && /no dub/.test(e.message));
  } finally { m.restore(); }
});

test('Aurora without an AniList id: node-anime-scraper steps on a Gogoanime mirror (empty twin entries are passed over)', async () => {
  const card = (slug, t) => `<article class="bs"><div class="bsx"><a href="https://gogoanime.by/series/${slug}/" itemprop="url" title="${t}" class="tip">`;
  const player = 'https://gogoanime.by/player/?source=embed&amp;url=QUJD';
  const m = make([
    [/gogoanime\.by\/\?s=/, card('sousou-no-frieren-online', 'Sousou no Frieren') + card('frieren-beyond-journeys-end', 'Sousou no Frieren')],
    [/series\/sousou-no-frieren-online\/$/, '<div>nothing yet</div>'],
    [/series\/frieren-beyond-journeys-end\/$/, '<a href="https://gogoanime.by/sousou-no-frieren-episode-2-english-subbed/">2</a>'],
    [/episode-2-english-subbed\/$/, `<div class="type" data-type="sub"><ul><li data-src="${player}"><span>Hoshi</span></li></ul></div>`],
    [/gogoanime\.by\/player\//, '<iframe src="https://play.anihoshi.tv/embed/hv/521/2/sub"></iframe>'],
    [/embed\/hv\/521\/2\/source\.json$/, { audios: { sub: { providers: [{ type: 'r2', parts: [{ url: 'https://cdn.anihoshi.tv/521/2/sub/video.mp4' }] }], subtitles: [] } } }],
  ]);
  try {
    const r = await m.S.aurora({}, ['Sousou no Frieren'], 2);
    assert.equal(r.url, 'https://cdn.anihoshi.tv/521/2/sub/video.mp4');
    assert.ok(m.seen.some(u => /player\/\?source=embed&url=QUJD/.test(u)), 'the player address is un-escaped');
  } finally { m.restore(); }
});

test('Eclipse (ZokoAnime): MAL-keyed embed, base64(JSON XOR "otaku-embed-v1") config, Referer and edge hosts', async () => {
  const cfg = { src: 'https://hls.dramahot.top/p/a/master.m3u8?v=1', edges: { hosts: [{ key: '1', base: 'https://hls1.drama1.cfd' }] }, subtitles: [{ lang: 'en', label: 'English', src: 'https://hls.dramahot.top/v/a/en.vtt', default: true }],
    chapters: [{ title: 'Intro', start: 10, end: 100 }] };
  const K = Buffer.from('otaku-embed-v1'), b = Buffer.from(JSON.stringify(cfg)); for (let i = 0; i < b.length; i++) b[i] ^= K[i % K.length];
  const m = make([[/zokoanime\.video\/stream\/mal\/52991\/1\/sub$/, `<script>window.__P="${b.toString('base64')}";</script>`]]);
  try {
    const r = await m.S.eclipse({ mal: '52991' }, ['Frieren'], 1);
    assert.equal(r.url, cfg.src); assert.equal(r.headers.Referer, 'https://zokoanime.video/'); assert.equal(r.forceProxy, true);
    assert.equal(r.subtitles[0].url, 'https://hls.dramahot.top/v/a/en.vtt'); assert.deepEqual(r.skip.op, { start: 10, end: 100 });
  } finally { m.restore(); }
  const m2 = make([[/zokoanime/, '<html>no config</html>']]);
  try { await assert.rejects(m2.S.eclipse({ mal: '1' }, ['x'], 1), e => e.absent); } finally { m2.restore(); }
});

test('Solaris (AllAnime): hex-coded clock paths resolve to links; the newer handshake is reported, not faked', async () => {
  const enc = s => '--' + [...s].map(c => (c.charCodeAt(0) ^ 56).toString(16).padStart(2, '0')).join('');
  const search = { data: { shows: { edges: [{ _id: 'ReHMC7', name: 'Sousou no Frieren', englishName: "Frieren: Beyond Journey's End" }] } } };
  const ep = { data: { episode: { sourceUrls: [{ sourceName: 'Default', priority: 8, sourceUrl: enc('/apivtwo/clock?id=abc') }] } } };
  let clockUrl = '';
  const m = make([[/api\.allanime\.day\/api\?variables=/, ep], [/api\.allanime\.day\/api$/, search],
    [/allanime\.day\/apivtwo\/clock\.json/, u => { clockUrl = u; return { links: [{ link: 'https://x.wixmp.com/v/ep1.mp4', resolutionStr: '1080p' }] }; }]]);
  try {
    const r = await m.S.solaris({}, ["Frieren: Beyond Journey's End"], 1);
    assert.equal(clockUrl, 'https://allanime.day/apivtwo/clock.json?id=abc'); assert.equal(r.url, 'https://x.wixmp.com/v/ep1.mp4'); assert.equal(r.mp4, true);
  } finally { m.restore(); }
  const m2 = make([[/variables=/, { errors: [{ message: 'AA_CRYPTO_MISSING' }], data: { episode: null } }], [/api\.allanime\.day\/api$/, search]]);
  try { await assert.rejects(m2.S.solaris({}, ["Frieren: Beyond Journey's End"], 1), /newer client handshake/); } finally { m2.restore(); }
});

test('Meteor (AnimePahe): search -> release page -> kwik player; a bot-check page stops it (no bypass)', async () => {
  const packed = "eval(function(p,a,c,k,e,d){}('0 1=\\'2\\';',3,3,'const|source|https://eu-1.uwucdn.top/stream/a/uwu.m3u8'.split('|'),0,{}))";
  const m = make([
    [/api\?m=search/, { data: [{ title: 'Sousou no Frieren', session: 'abc' }] }],
    [/api\?m=release&id=abc&sort=episode_asc&page=1$/, { per_page: 30, data: [{ episode: 1, session: 'e1' }, { episode: 2, session: 'e2' }] }],
    [/\/play\/abc\/e2$/, '<button data-src="https://kwik.cx/e/AAA" data-resolution="720" data-audio="jpn">720</button><button data-src="https://kwik.cx/e/BBB" data-resolution="1080" data-audio="jpn">1080</button>'],
    [/kwik\.cx\/e\/BBB$/, '<script>' + packed + '</script>'],
  ]);
  try {
    const r = await m.S.meteor({}, ['Sousou no Frieren'], 2);
    assert.equal(r.url, 'https://eu-1.uwucdn.top/stream/a/uwu.m3u8'); assert.equal(r.quality, '1080p'); assert.equal(r.headers.Referer, 'https://kwik.cx/');
  } finally { m.restore(); }
  const m2 = make([[/animepahe/, '<html><head><title>DDoS-Guard</title></head></html>']]);
  try { await assert.rejects(m2.S.meteor({}, ['x'], 1), /bot check/); assert.equal(m2.seen.length, 1, 'one request, then it stops'); } finally { m2.restore(); }
});

test('every source has a codename and the server, app and SourceIQ list the same keys', () => {
  const fs = require('fs'), path = require('path');
  const keys = Object.keys(A.NAMES);
  assert.deepEqual(keys.sort(), ['andromeda', 'aurora', 'eclipse', 'meteor', 'polaris', 'solaris']);
  const api = fs.readFileSync(path.join(__dirname, '..', 'api', 'index.js'), 'utf8'), main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');
  const IQ = require('../public/iq.js');
  assert.deepEqual(IQ.DEFAULT_ORDER.slice().sort(), keys);
  assert.equal(IQ.DEFAULT_ORDER[0], 'polaris', 'Ani.pm is tried first');
  for (const k of keys) { assert.match(api, new RegExp('\\b' + k + ':\\s+\\(q, titles, ep\\)')); assert.match(main, new RegExp("'" + k + "'")); }
  assert.doesNotMatch(main, /'animex'|'anikoto'|'animeyubi'|'aniwaves'/);
});

test('relay (&fx=): decodes a FlixCloud playlist, keeps the key on child addresses, unwraps image segments', async () => {
  const http = require('http');
  const key = [9, 8, 7, 6], keyB64 = Buffer.from(key).toString('base64');
  const xor = t => { const b = Buffer.from(t); for (let i = 0; i < b.length; i++) b[i] ^= key[i % key.length]; return b.toString('base64'); };
  const ts = Buffer.concat([Buffer.from([0x47, 0x40, 0x00, 0x10]), Buffer.alloc(184)]);
  const srv = http.createServer((q, s) => {
    if (q.url === '/v/master.m3u8') return s.end(xor('#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\nindex.m3u8\n'));
    if (q.url === '/v/seg-0.png') return s.end(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ts]));
    s.statusCode = 404; s.end('x');
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const handler = require('../api/index.js');
  const call = url => new Promise(resolve => {
    const res = { headers: {}, statusCode: 200, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, status(c) { this.statusCode = c; return this; },
      json(b) { this.body = JSON.stringify(b); resolve(this); }, send(b) { this.body = b; resolve(this); }, end(b) { this.body = b; resolve(this); }, on() {} };
    handler({ method: 'GET', headers: { host: 'app.test' }, query: { action: 'proxy', fx: keyB64, ref: 'https://flixcloud.cc/', url } }, res);
  });
  try {
    const m = await call(base + '/v/master.m3u8');
    assert.equal(m.headers['content-type'], 'application/vnd.apple.mpegurl');
    assert.match(String(m.body), /^#EXTM3U/);
    assert.match(String(m.body), /action=proxy&fx=CQgHBg%3D%3D&ref=https%3A%2F%2Fflixcloud\.cc%2F&url=http%3A%2F%2F127\.0\.0\.1%3A\d+%2Fv%2Findex\.m3u8/);
    const sgm = await call(base + '/v/seg-0.png');
    assert.equal(sgm.headers['content-type'], 'video/mp2t'); assert.equal(Buffer.from(sgm.body)[0], 0x47); assert.equal(Buffer.from(sgm.body).length, ts.length);
  } finally { srv.close(); }
});
