'use strict';
// Anime stream sources. Each source has a codename (what the app shows) and follows the method of one open project:
//
//   Polaris    Ani.pm (from the everythingmoe list) through the Anivexa API's `anipm` provider: HLS up to 1080p, soft subs in ~10 languages
//   Andromeda  ReAnime (https://github.com/walterwhite-69/ReAnime.to-API, continued in the Anivexa API's `reanime` provider): FlixCloud HLS
//   Aurora     Gogoanime, the site node-anime-scraper (https://github.com/roflmuffin/node-anime-scraper) scrapes. gogoanime.io is gone; its
//              mirrors now play from the AniHoshi player, which is keyed by AniList id (one JSON request: MP4 sub + dub, English VTT, intro/outro)
//   Eclipse    HiAnime's "ZokoAnime" server, the method Streambert uses (https://github.com/truelockmc/streambert, src/ipc/hianime.js): the embed is keyed
//              by MyAnimeList id and carries its player config as base64(JSON XOR "otaku-embed-v1")
//   Solaris    AllAnime, as in Zangetsu's provider (https://github.com/Spyou/Zangetsu, providers/allanime.js) with its embed extractors
//              (mp4upload, ok.ru, Streamlare, DoodStream). When AllAnime asks for its newer client handshake, the Anivexa `mkissa` provider is used.
//   Meteor     AnimePahe + kwik, the scraper of monkey-dl (https://github.com/Oshan96/monkey-dl), on today's AnimePahe page layout. AnimePahe sits
//              behind a bot check; when that check answers instead of the site, the source reports it and stops (nothing is bypassed).
//
// Streambert and Zangetsu are GPL-3.0: no code of theirs is copied here, only the steps (addresses, parameter names, keys), written anew.
// Every source returns { url, headers, subtitles, mp4, quality, matched, skip?, hardsub?, fx?, cors?, forceProxy? } and throws when it has nothing.
const crypto = require('crypto');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const LANG = { english: 'en', japanese: 'ja', spanish: 'es', portuguese: 'pt', french: 'fr', german: 'de', arabic: 'ar', italian: 'it', indonesian: 'id', russian: 'ru', hindi: 'hi', chinese: 'zh', korean: 'ko', thai: 'th', vietnamese: 'vi', malay: 'ms' };

function absent(msg) { const e = new Error(msg); e.absent = true; return e; }
const langOf = s => { const l = String(s || '').toLowerCase(); if (/^[a-z]{2}(-|$)/.test(l)) return l.slice(0, 2); for (const k of Object.keys(LANG)) if (l.includes(k)) return LANG[k]; return ''; };
// several tracks, English first (plain dialogue before signs/songs/forced), then Japanese and the rest; at most 8
function orderSubs(list) {
  const rank = t => (/forced|signs|songs|\bai\b/i.test(t.label) ? 1 : /sdh|\bcc\b/i.test(t.label) ? 2 : 3);
  const order = { en: 0, ja: 1 };
  const seen = {}, out = [];
  list.filter(t => t && t.url && /^https?:\/\//.test(t.url) && t.lang)
    .sort((a, b) => (order[a.lang] ?? 9) - (order[b.lang] ?? 9) || rank(b) - rank(a))
    .forEach(t => { seen[t.lang] = (seen[t.lang] || 0) + 1; if (seen[t.lang] <= (t.lang === 'en' ? 3 : 1)) out.push(t); });
  return out.slice(0, 8);
}
// Dean Edwards' p.a.c.k.e.r output ("eval(function(p,a,c,k,e,d)...") -> the script it hides (kwik, mp4upload and DoodStream pages use it)
function unpack(src) {
  const m = /\}\('([\s\S]*)',\s*(\d+|\[\]),\s*(\d+),\s*'([\s\S]*?)'\.split\('\|'\)/.exec(src || '');
  if (!m) return src || '';
  let p = m[1];
  const a = parseInt(m[2], 10) || 62, k = m[4].split('|');
  const enc = n => (n < a ? '' : enc(Math.floor(n / a))) + ((n = n % a) > 35 ? String.fromCharCode(n + 29) : n.toString(36));
  const dict = {};
  for (let c = parseInt(m[3], 10); c-- > 0;) dict[enc(c)] = k[c] || enc(c);
  p = p.replace(/\b\w+\b/g, w => (w in dict ? dict[w] : w));
  return p.replace(/\\'/g, "'");
}
// FlixCloud (ReAnime) sends playlists as base64(text XOR key); plain playlists pass through unchanged
function flixPlaylist(body, keyB64) {
  const t = Buffer.from(body).toString('utf8').trim();
  if (t.startsWith('#EXTM3U') || !keyB64) return t;
  const key = Buffer.from(keyB64, 'base64'), p = Buffer.from(t, 'base64');
  if (!key.length) return t;
  for (let i = 0; i < p.length; i++) p[i] ^= key[i % key.length];
  return p.toString('utf8').trim();
}
// ...and some FlixCloud segments inside a PNG / WebP header (sometimes XOR-ed too). Returns the MPEG-TS bytes, or null when it is a plain segment.
const FLIX_SEG_KEY = [157, 42, 241, 71, 179, 142, 92, 112, 166, 25, 228, 59, 216, 98, 15, 197];
function flixSegment(buf) {
  const b = Buffer.from(buf);
  let off = 0;
  if (b.length > 12 && b.readUInt32BE(0) === 0x52494646 && b.toString('latin1', 8, 12) === 'WEBP') off = 12;
  else if (b.length > 8 && b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(4) === 0x0d0a1a0a) off = 8;
  if (!off) return null;
  const out = Buffer.from(b.subarray(off));
  if (out[0] !== 0x47) for (let i = 0; i < out.length; i++) out[i] ^= FLIX_SEG_KEY[i % FLIX_SEG_KEY.length];
  return out;
}

function create(deps) {
  const { avGet, bestMatch, probe, cached, isAbort, malOf } = deps;
  async function get(url, o) {
    o = o || {};
    const ctl = new AbortController(); let late = false;
    const t = setTimeout(() => { late = true; ctl.abort(); }, o.timeout || 9000);
    try {
      const r = await fetch(url, { method: o.method || 'GET', body: o.body, redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': UA, Accept: o.json ? 'application/json' : '*/*', ...(o.headers || {}) } });
      const text = await r.text();
      if (/<title>\s*(Just a moment|Attention Required|DDoS-Guard)/i.test(text)) throw new Error('blocked by the site\'s bot check');
      if (!r.ok) { const e = new Error('HTTP ' + r.status); if (r.status === 404) e.absent = true; throw e; }
      if (!o.json) return text;
      try { return JSON.parse(text); } catch (e) { throw new Error('answer is not JSON (HTTP ' + r.status + ')'); }
    } catch (e) { if (late) throw new Error('request timed out'); throw e; }
    finally { clearTimeout(t); }
  }
  const aud = a => (a === 'dub' ? 'dub' : 'sub');
  async function firstPlayable(cands, label) {                    // probe candidates in order, return the first that really plays from here
    const errs = [];
    for (const c of cands) {
      try { return await probe(c); }
      catch (e) { if (isAbort(e)) throw e; errs.push(e.message); }
    }
    throw new Error(label + ': ' + (errs.join('; ') || 'no streams').slice(0, 160));
  }
  const rangeSkip = x => (Array.isArray(x) && x[1] > x[0] ? { start: +x[0], end: +x[1] } : x && x.end > x.start ? { start: +x.start, end: +x.end } : null);

  // ---------------------------------------------------------------- Polaris: Ani.pm
  async function polaris(q, titles, ep) {
    if (!q.id) throw absent('no anilist id');
    const a = aud(q.audio);
    const d = await avGet(`/watch/anipm/${encodeURIComponent(q.id)}/${a}/anipm-${ep}`);
    const streams = (d.streams || []).filter(s => s && /^https?:/.test(s.url || ''));
    if (!streams.length) throw absent('no streams');
    if (a === 'dub' && !streams.some(s => s.audioLang === 'en')) throw absent('no dub');
    const pref = s => (s.subtitleType === 'softsub' ? 2 : 0) + (s.isActive ? 1 : 0) + (a === 'dub' && s.audioLang === 'en' ? 4 : 0);
    const cands = streams.sort((x, y) => pref(y) - pref(x)).map(s => ({
      url: s.url, headers: { Referer: s.referer || 'https://embed.settlar.io/' }, mp4: s.type === 'mp4', quality: 'adaptive',
      hardsub: s.subtitleType === 'hardsub', matched: 'Ani.pm ' + (s.subtitleType || ''),
      subtitles: orderSubs((s.subtitles || []).map(t => ({ lang: langOf(t.srclang || t.label), label: t.label || t.srclang, url: t.url, default: !!t.default }))),
    }));
    return firstPlayable(cands, 'Ani.pm');
  }

  // ---------------------------------------------------------------- Andromeda: ReAnime (FlixCloud)
  // the verifier reads the playlists through this fetch, so it sees them decoded (the player's relay decodes them the same way)
  const flixFetch = key => async (url, init) => {
    const r = await fetch(url, init);
    if (!/\.m3u8$/i.test(new URL(url).pathname)) return r;
    const text = flixPlaylist(Buffer.from(await r.arrayBuffer()), key);
    return new Response(text, { status: r.status, headers: { 'content-type': 'application/vnd.apple.mpegurl' } });
  };
  async function andromeda(q, titles, ep) {
    if (!q.id) throw absent('no anilist id');
    const a = aud(q.audio);
    const d = await avGet(`/watch/reanime/${encodeURIComponent(q.id)}/${a}/reanime-${ep}`);
    const streams = (d.streams || []).filter(s => s && /^https?:/.test(s.url || ''));
    if (!streams.length) throw absent('no streams');
    const rank = s => ({ 'HD-1': 3, 'H-SUB': 2, 'HD-2': 1 }[s.server] || 0);
    const cands = streams.sort((x, y) => rank(y) - rank(x)).map(s => {
      const key = s.playlist_key || s.key || '';
      const intro = rangeSkip(s.intro || d.intro), outro = rangeSkip(s.outro || d.outro);
      return {
        url: s.url, headers: { Referer: 'https://flixcloud.cc/' }, mp4: false, quality: 'adaptive', fx: key, forceProxy: true, matched: 'ReAnime ' + (s.server || ''),
        subtitles: orderSubs((s.subtitles || d.subtitles || []).map(t => ({ lang: langOf(t.language || t.lang || t.label), label: String(t.language || t.label || '').replace(/\s*\(.*?\)\s*/g, ' ').trim() || 'English', url: t.url }))),
        skip: intro || outro ? { op: intro, ed: outro } : null,
        _fetch: flixFetch(key),
      };
    });
    const errs = [];
    for (const c of cands) {
      try { const { _fetch, ...r } = c; return await probe(r, { fetch: _fetch }); }
      catch (e) { if (isAbort(e)) throw e; errs.push(e.message); }
    }
    throw new Error('ReAnime: ' + errs.join('; ').slice(0, 160));
  }

  // ---------------------------------------------------------------- Aurora: Gogoanime mirrors -> AniHoshi player
  const AH = 'https://play.anihoshi.tv', GOGO = process.env.GOGO_URL || 'https://gogoanime.by';
  // node-anime-scraper's steps (search -> show page -> episode page -> video provider) on a Gogoanime mirror, for shows without an AniList id
  async function gogoEmbed(titles, ep, a) {
    // the mirror's search only answers short queries (a full title lists nothing): every spelling, then its first two words
    const queries = [...new Set(titles.concat(titles.map(t => t.replace(/[^\w\s]/g, ' ').trim().split(/\s+/).slice(0, 2).join(' '))))].slice(0, 4);
    let shows = [];
    for (const qs of queries) {
      const html = await cached('gg:s:' + qs.toLowerCase(), 6 * 3600 * 1000, () => get(`${GOGO}/?s=${encodeURIComponent(qs)}`));
      shows = [...html.matchAll(/<article class="bs"[\s\S]*?<a href="(https?:\/\/[^"]+\/series\/[a-z0-9-]+\/?)"[^>]*title="([^"]+)"/g)]
        .map(m => ({ url: m[1], name: m[2].replace(/&#0?39;/g, "'").replace(/&amp;/g, '&') })).filter(x => !/-(dub|eng)\/?$/i.test(x.url));
      if (bestMatch(shows, titles, x => x.name, 70)) break;
    }
    let epUrl = null;
    for (let i = 0; i < 3 && !epUrl; i++) {                          // several entries can carry the same name (one of them empty): take the first with the episode
      const hit = bestMatch(shows, titles, x => x.name, 70);
      if (!hit) break;
      shows = shows.filter(x => x !== hit);
      const page = await get(hit.url);
      epUrl = ([...page.matchAll(/href="(https?:\/\/[^"]+-episode-(\d+)(?:-[^"]*)?\/?)"/g)].find(m => +m[2] === ep) || [])[1] || null;
    }
    if (!epUrl) throw absent('episode not found');
    const epHtml = await get(epUrl);
    const block = epHtml.split(`data-type="${a}"`).slice(1).map(b => b.split('data-type=')[0]).find(b => /data-src="/.test(b)) || '';     // this audio's server list
    const players = [...block.matchAll(/data-src="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
    for (const p of players.slice(0, 2)) {
      const ph = await get(p, { headers: { Referer: GOGO + '/' } }).catch(() => '');
      const m = /https:\/\/play\.anihoshi\.tv\/embed\/[a-z]+\/\d+\/\d+\/(?:sub|dub)/.exec(ph);
      if (m) return m[0].replace(/\/(sub|dub)$/, '');
    }
    throw absent('no player');
  }
  async function aurora(q, titles, ep) {
    const a = aud(q.audio);
    let base = q.id ? `${AH}/embed/anilist/${encodeURIComponent(q.id)}/${ep}` : null, d = null;
    if (base) d = await get(base + '/source.json', { json: true, timeout: 8000 }).catch(e => { if (isAbort(e)) throw e; return null; });
    if (!d || !d.audios) { base = await gogoEmbed(titles, ep, a); d = await get(base + '/source.json', { json: true, timeout: 8000 }); }
    const au = d.audios && d.audios[a];
    if (!au) throw absent(a === 'dub' ? 'no dub' : 'no sub');
    const rank = { r2: 4, own_server: 3, drive: 2, blogger: 1 };
    const subs = orderSubs((au.subtitles || []).map(t => ({ lang: langOf(t.label) || 'en', label: t.label || 'English', url: t.url, default: !!t.default })));
    const skip = au.skip ? { op: rangeSkip(au.skip.intro), ed: rangeSkip(au.skip.outro) } : null;
    const cands = (au.providers || []).filter(p => p && p.parts && p.parts.length === 1 && /^https:\/\//.test(p.parts[0].url || ''))
      .sort((x, y) => (rank[y.type] || 0) - (rank[x.type] || 0))
      .map(p => ({ url: p.parts[0].url, headers: {}, mp4: true, cors: true, quality: '', subtitles: subs, skip: skip && (skip.op || skip.ed) ? skip : null, matched: 'AniHoshi ' + p.type }));
    if (!cands.length) throw absent('no streams');
    return firstPlayable(cands, 'AniHoshi');
  }

  // ---------------------------------------------------------------- Eclipse: HiAnime "ZokoAnime" (Streambert's method)
  const ZK = 'https://zokoanime.video', HI = process.env.HIANIME_URL || 'https://hianime.fm';
  const ZK_KEY = Buffer.from('otaku-embed-v1');
  const unApi = body => { let t = body; try { const j = JSON.parse(body), parts = []; const w = v => (typeof v === 'string' ? parts.push(v) : v && typeof v === 'object' && Object.values(v).forEach(w)); w(j); if (parts.length) t = parts.join('\n'); } catch (e) { /* plain HTML */ } return t.replace(/\\"/g, '"').replace(/\\\//g, '/'); };
  const attr = (s, n) => ((new RegExp(n + '="([^"]*)"').exec(s) || [])[1] || null);
  async function hiEmbed(titles, ep, a) {                          // the site itself: search -> episode list -> server list -> ZokoAnime embed
    const html = await get(`${HI}/search?keyword=${encodeURIComponent(titles[0]).replace(/%20/g, '+')}`);
    const main = html.split('id="main-sidebar"')[0];
    const shows = [...main.matchAll(/<h3 class="film-name">\s*<a\s+([^>]*)>/g)].map(m => ({ href: attr(m[1], 'href'), name: (attr(m[1], 'title') || '').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&') })).filter(s => s.href);
    const hit = bestMatch(shows, titles, s => s.name, 70);
    if (!hit) throw absent('no match');
    const slug = hit.href.split('?')[0].replace(/\/+$/, '').split('/').pop(), num = slug.slice(slug.lastIndexOf('-') + 1);
    const list = unApi(await get(`${HI}/api/theme/episode/list/${num}`, { headers: { Referer: HI + '/' } }));
    const item = list.split('ep-item').slice(1).find(c => +attr(c, 'data-number') === ep && list.indexOf(`/${slug}?ep=`) >= 0);
    if (!item) throw absent('episode not found');
    const servers = unApi(await get(`${HI}/api/theme/episode/servers?episodeId=${attr(item, 'data-id')}`, { headers: { Referer: HI + '/' } }));
    const srv = servers.split('server-item').slice(1).find(c => attr(c, 'data-type') === a && attr(c, 'data-server-name') === 'ZokoAnime');
    if (!srv) throw absent('no ' + a);
    return Buffer.from(attr(srv, 'data-hash') || '', 'base64').toString('utf8').trim();
  }
  async function eclipse(q, titles, ep) {
    const a = aud(q.audio);
    const mal = await malOf(q).catch(() => null);
    const embed = mal ? `${ZK}/stream/mal/${mal}/${ep}/${a}` : await hiEmbed(titles, ep, a);
    if (!/^https:\/\/[^/]+\/stream\//.test(embed)) throw new Error('bad embed');
    const page = await get(embed, { timeout: 8000 });
    const m = /window\.__P="([^"]+)"/.exec(page);
    if (!m) throw absent('no player config');
    const b = Buffer.from(m[1], 'base64');
    for (let i = 0; i < b.length; i++) b[i] ^= ZK_KEY[i % ZK_KEY.length];
    let cfg; try { cfg = JSON.parse(b.toString('utf8')); } catch (e) { throw new Error('player config unreadable'); }
    if (!/^https:\/\/.+\.m3u8/.test(cfg.src || '')) throw absent('no stream');
    const ref = embed.replace(/^(https?:\/\/[^/]+).*$/, '$1/');
    const subs = orderSubs((cfg.subtitles || []).map(t => ({ lang: langOf(t.lang || t.label) || 'en', label: t.label || 'English', url: t.src, default: !!t.default })));
    const ch = cfg.chapters || [], pick = re => { const c = (Array.isArray(ch) ? ch : []).find(x => x && re.test(x.title || x.name || '')); return c ? rangeSkip({ start: c.start, end: c.end }) : null; };
    const op = pick(/intro|opening|\bop\b/i), ed = pick(/outro|ending|\bed\b|credits/i);
    const hosts = ((cfg.edges && cfg.edges.hosts) || []).map(h => h && h.base).filter(x => /^https:\/\//.test(x || ''));
    const urls = [cfg.src].concat(hosts.map(h => cfg.src.replace(/^https:\/\/[^/]+/, h)), cfg.backup_src ? [cfg.backup_src] : []);
    const cands = [...new Set(urls)].map(u => ({ url: u, headers: { Referer: ref }, mp4: false, quality: 'adaptive', subtitles: subs, forceProxy: true, skip: op || ed ? { op, ed } : null, matched: 'ZokoAnime' + (mal ? ' mal ' + mal : '') }));
    return firstPlayable(cands, 'ZokoAnime');
  }

  // ---------------------------------------------------------------- Solaris: AllAnime (Zangetsu's provider) + embed extractors
  const AA = 'https://api.allanime.day/api', AA_REF = 'https://youtu-chan.com', AA_HASH = 'd405d0edd690624b66baba3068e0edc3ac90f1597d898a1ec8db4e5c43c00fec', AA_SEED = 'Xot36i3lK3:v1';
  const AA_HDR = { Referer: AA_REF, Origin: AA_REF };
  // "--" + hex pairs: each pair is one character of a substitution alphabet (the pair's value XOR 56)
  const aaPath = s => { let o = ''; for (let i = 2; i + 1 < s.length; i += 2) o += String.fromCharCode(parseInt(s.substr(i, 2), 16) ^ 56); return o.replace('/clock?', '/clock.json?'); };
  function aaDecrypt(b64) {                                          // AES-256-CTR, key sha256(seed), nonce = bytes 1..12 + counter 2, 16-byte tag at the end
    const b = Buffer.from(b64, 'base64');
    const key = crypto.createHash('sha256').update(AA_SEED).digest();
    const iv = Buffer.concat([b.subarray(1, 13), Buffer.from([0, 0, 0, 2])]);
    const dc = crypto.createDecipheriv('aes-256-ctr', key, iv);
    const o = JSON.parse(Buffer.concat([dc.update(b.subarray(13, b.length - 16)), dc.final()]).toString('utf8'));
    return (o.episode && o.episode.sourceUrls) || o.sourceUrls || [];
  }
  const EXTRACT = {                                                   // host -> embed page -> playable file
    mp4upload: { re: /mp4upload\.com/, run: async u => { const js = unpack(await get(u, { headers: { Referer: 'https://www.mp4upload.com/' } })); const m = /player\.src\(\s*\{?[^"]*"([^"]+)"|src:\s*"([^"]+\.mp4[^"]*)"/.exec(js); if (!m) throw new Error('mp4upload: no file'); return [{ url: m[1] || m[2], mp4: true, headers: { Referer: 'https://www.mp4upload.com/' } }]; } },
    okru: { re: /(^|\.)ok\.ru|odnoklassniki/, run: async u => {
      const h = await get(u.replace('/video/', '/videoembed/')); const m = /data-options="([^"]*)"/.exec(h); if (!m) throw new Error('ok.ru: no options');
      const meta = JSON.parse(JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')).flashvars.metadata);
      const Q = { mobile: 144, lowest: 240, low: 360, sd: 480, hd: 720, full: 1080, quad: 1440, ultra: 2160 };
      const hls = meta.hlsManifestUrl || meta.hlsMasterPlaylistUrl;
      return (hls ? [{ url: hls, mp4: false, headers: {} }] : []).concat((meta.videos || []).filter(v => /^https?:/.test(v.url || '')).sort((x, y) => (Q[y.name] || 0) - (Q[x.name] || 0)).map(v => ({ url: v.url, mp4: true, headers: {}, quality: (Q[v.name] || '') + 'p' })));
    } },
    streamlare: { re: /streamlare|slwatch|slmaxed|sltube/, run: async u => {
      const id = u.split(/[?#]/)[0].replace(/\/$/, '').split('/').pop();
      const d = await get('https://slwatch.co/api/video/stream/get', { method: 'POST', json: true, body: JSON.stringify({ id }), headers: { 'Content-Type': 'application/json', Referer: 'https://slwatch.co/' } });
      return Object.values((d && d.result) || {}).filter(r => r && r.file).map(r => ({ url: String(r.file).replace(/\\\//g, '/'), mp4: !/hls/i.test(r.type || d.type || ''), headers: { Referer: 'https://slwatch.co/' }, quality: r.label || '' }));
    } },
    dood: { re: /dood|d0+d|ds2play|ds2video|dsvplay|vide0/, run: async u => {
      const embed = u.replace('/d/', '/e/'), host = embed.replace(/^(https?:\/\/[^/]+).*$/, '$1');
      const page = await get(embed); const m = /\/pass_md5\/[^'"]+/.exec(page); if (!m) throw new Error('dood: no pass');
      const base = (await get(host + m[0], { headers: { Referer: embed } })).trim();
      const rnd = crypto.randomBytes(10).toString('base64').replace(/[^A-Za-z0-9]/g, 'a').slice(0, 10);
      return [{ url: base + rnd + '?token=' + m[0].split('/').pop() + '&expiry=' + Date.now(), mp4: true, headers: { Referer: host + '/' } }];
    } },
  };
  async function aaLinks(su, a) {
    const jobs = (su || []).slice().sort((x, y) => (y.priority || 0) - (x.priority || 0)).map(async s => {
      const raw = String(s.sourceUrl || '');
      if (raw.startsWith('--')) {
        const path = aaPath(raw);
        if (!/\/apivtwo\/clock/.test(path)) return [];
        const d = await get('https://allanime.day' + path, { json: true, headers: AA_HDR, timeout: 7000 });
        return (d.links || []).filter(l => /^https?:/.test(l.link || '')).map(l => ({ url: l.link, mp4: !(l.hls || /\.m3u8/.test(l.link)), headers: { Referer: AA_REF }, quality: l.resolutionStr || '', host: s.sourceName }));
      }
      if (!/^https?:\/\//.test(raw)) return [];
      const ex = Object.values(EXTRACT).find(x => x.re.test(new URL(raw).hostname));
      if (ex) return (await ex.run(raw)).map(x => ({ ...x, host: s.sourceName }));
      return /\.(m3u8|mp4)(\?|$)/.test(raw) ? [{ url: raw, mp4: /\.mp4/.test(raw), headers: { Referer: AA_REF }, host: s.sourceName }] : [];
    }).map(p => p.catch(e => { if (isAbort(e)) throw e; return []; }));
    return [].concat(...(await Promise.all(jobs)));
  }
  async function solaris(q, titles, ep) {
    const a = aud(q.audio);
    const SEARCH = 'query($search:SearchInput $limit:Int $page:Int $translationType:VaildTranslationTypeEnumType $countryOrigin:VaildCountryOriginEnumType){shows(search:$search limit:$limit page:$page translationType:$translationType countryOrigin:$countryOrigin){edges{_id name englishName availableEpisodes}}}';
    let links = [], why = '';
    try {
      const shows = await cached('aa:s:' + a + ':' + titles[0].toLowerCase(), 6 * 3600 * 1000, async () => {
        const d = await get(AA, { method: 'POST', json: true, headers: { ...AA_HDR, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: SEARCH, variables: { search: { allowAdult: false, allowUnknown: false, query: titles[0] }, limit: 26, page: 1, translationType: a, countryOrigin: 'ALL' } }) });
        return ((d.data && d.data.shows && d.data.shows.edges) || []).map(e => ({ id: e._id, name: [e.englishName, e.name].filter(Boolean).join(' | '), en: e.englishName, jp: e.name }));
      });
      const hit = bestMatch(shows, titles, s => s.en || s.jp, 70) || bestMatch(shows, titles, s => s.jp, 70);
      if (!hit) throw absent('no match');
      const vars = encodeURIComponent(JSON.stringify({ showId: hit.id, translationType: a, episodeString: String(ep) }));
      const ext = encodeURIComponent(JSON.stringify({ persistedQuery: { version: 1, sha256Hash: AA_HASH } }));
      const d = await get(`${AA}?variables=${vars}&extensions=${ext}`, { json: true, headers: AA_HDR });
      const errs = (d.errors || []).map(e => e && e.message).filter(Boolean);
      if (errs.some(m => /^AA_CRYPTO/.test(m))) throw new Error('AllAnime wants its newer client handshake');
      const su = d.data && d.data.tobeparsed ? aaDecrypt(d.data.tobeparsed) : d.data && d.data.episode && d.data.episode.sourceUrls;
      if (!su) throw absent('episode not found');
      links = await aaLinks(su, a);
    } catch (e) { if (isAbort(e) || e.absent) throw e; why = e.message; }
    // Same site through the Anivexa API's MKissa provider (it speaks the newer handshake). It needs ~250 requests, so only on the Node server:
    // a Cloudflare Worker allows ~50 per call.
    if (!links.length && q.id && !globalThis.__AV_WORKER) {
      try {
        const d = await avGet(`/watch/mkissa/${encodeURIComponent(q.id)}/${a}/mkissa-${ep}`);
        links = (d.streams || []).filter(s => s && /^https?:/.test(s.url || '') && (s.type === 'hls' || s.type === 'mp4')).map(s => ({ url: s.url, mp4: s.type === 'mp4', headers: { ...(s.headers || {}), ...(s.referer ? { Referer: s.referer } : {}) }, quality: s.quality || '', host: 'MKissa ' + (s.server || '') }));
      } catch (e) { if (isAbort(e)) throw e; why = (why ? why + '; ' : '') + 'MKissa: ' + e.message; }
    }
    if (!links.length) throw new Error('AllAnime: ' + (why || 'no playable links'));
    const q2 = x => parseInt(x.quality, 10) || (x.mp4 ? 0 : 1);
    return firstPlayable(links.sort((x, y) => q2(y) - q2(x)).slice(0, 4).map(l => ({ url: l.url, headers: l.headers || {}, mp4: l.mp4, quality: l.mp4 ? l.quality : 'adaptive', subtitles: [], forceProxy: true, matched: 'AllAnime ' + (l.host || '') })), 'AllAnime');
  }

  // ---------------------------------------------------------------- Meteor: AnimePahe + kwik (monkey-dl's scraper)
  const PAHE = process.env.ANIMEPAHE_URL || 'https://animepahe.si';
  async function meteor(q, titles, ep) {
    const a = aud(q.audio), H = { headers: { Referer: PAHE + '/' } };
    const found = await cached('ap:s:' + titles[0].toLowerCase(), 6 * 3600 * 1000, () => get(`${PAHE}/api?m=search&q=${encodeURIComponent(titles[0])}`, { json: true, ...H }));
    const hit = bestMatch((found && found.data) || [], titles, x => x.title, 70);
    if (!hit) throw absent('no match');
    const page1 = await get(`${PAHE}/api?m=release&id=${hit.session}&sort=episode_asc&page=1`, { json: true, ...H });
    const first = page1.data && page1.data[0] ? Math.floor(+page1.data[0].episode) : 1, per = page1.per_page || 30;
    const pg = Math.floor((ep - 1) / per) + 1;
    const list = pg === 1 ? page1 : await get(`${PAHE}/api?m=release&id=${hit.session}&sort=episode_asc&page=${pg}`, { json: true, ...H });
    const row = (list.data || []).find(x => Math.floor(+x.episode) - first + 1 === ep) || (list.data || []).find(x => +x.episode === ep);
    if (!row) throw absent('episode not found');
    const play = await get(`${PAHE}/play/${hit.session}/${row.session}`, H);
    const btns = [...play.matchAll(/<button[^>]*data-src="(https:\/\/kwik\.[a-z]+\/e\/[A-Za-z0-9]+)"[^>]*>/g)].map(m => ({ src: m[1], res: +(attr(m[0], 'data-resolution') || 0), audio: attr(m[0], 'data-audio') || 'jpn' }));
    const want = btns.filter(b => (a === 'dub' ? b.audio === 'eng' : b.audio !== 'eng')).sort((x, y) => y.res - x.res);
    if (!want.length) throw absent(a === 'dub' ? 'no dub' : 'no sub');
    const cands = [];
    for (const b of want.slice(0, 2)) {
      let js = '';
      try { js = unpack(await get(b.src, H)); } catch (e) { if (isAbort(e)) throw e; continue; }       // one player page failing leaves the other
      const m = /source\s*=\s*['"]([^'"]+\.m3u8[^'"]*)['"]/.exec(js) || /['"](https:\/\/[^'"]+\.m3u8[^'"]*)['"]/.exec(js);
      if (m) cands.push({ url: m[1], headers: { Referer: 'https://kwik.cx/' }, mp4: false, quality: b.res ? b.res + 'p' : 'adaptive', hardsub: true, subtitles: [], forceProxy: true, matched: 'AnimePahe ' + (b.res || '') + 'p' });
    }
    if (!cands.length) throw new Error('kwik: no stream in the player page');
    return firstPlayable(cands, 'AnimePahe');
  }

  return { polaris, andromeda, aurora, eclipse, solaris, meteor };
}

// key -> [codename, real source, needs an AniList id]. The app shows the codename; the real name is the small text next to it.
const NAMES = {
  polaris: ['Polaris', 'Ani.pm'], andromeda: ['Andromeda', 'ReAnime'], aurora: ['Aurora', 'Gogoanime · AniHoshi'],
  eclipse: ['Eclipse', 'HiAnime · ZokoAnime'], solaris: ['Solaris', 'AllAnime'], meteor: ['Meteor', 'AnimePahe'],
};
module.exports = { create, NAMES, unpack, flixPlaylist, flixSegment, orderSubs, langOf, UA };
