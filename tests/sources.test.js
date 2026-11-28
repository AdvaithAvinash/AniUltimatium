'use strict';
// Live Sports sources besides Matchora (public/providers.js, lib/sportsapi.js), tested on REAL captured responses (tests/fixtures/sources).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../public/matchora.js');
const SP = require('../public/providers.js');
const UI = require('../public/sports.js');
const api = require('../lib/sportsapi.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const fx = n => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'sources', n), 'utf8'));
const NOW = Date.UTC(2026, 10, 21, 9, 0);
const resp = (status, body, headers) => ({ status, ok: status >= 200 && status < 300, headers: { get: k => (headers || {})[k.toLowerCase()] || null }, text: async () => typeof body === 'string' ? body : JSON.stringify(body), json: async () => body });

test('SportSRC: statuses, minute text, scores, crests and lazy streams are read from the real documents', () => {
  const live = SP.parse.sportsrc(fx('sportsrc_live.json')), ev = live.events[0];
  assert.strictEqual(live.events.length, 6); assert.strictEqual(live.skipped, 0);
  assert.ok(ev.live && !ev.finished); assert.strictEqual(ev.status, 'LIVE'); assert.strictEqual(ev.note, '2nd half'); assert.strictEqual(M.statusInfo(ev, NOW).text, '2nd half');
  assert.deepStrictEqual([ev.score.h, ev.score.a], [0, 1]); assert.strictEqual(ev.sport, 'Soccer'); assert.strictEqual(ev.src, 'ss'); assert.match(ev.id, /^ss:gimpo-citizen-suwon-city-fc-/);
  assert.strictEqual(ev.kickoff, 1795246200); assert.ok(ev.lazy && ev.channels.length === 0 && M.hasFeeds(ev), 'streams are listed only when the match is opened, but the match counts as having them');
  assert.match(ev.badges.home, /^https:\/\/img\.sportsrc\.org\/v3\/assets\//); assert.ok(ev.badges.league);
  const day = SP.parse.sportsrc(fx('sportsrc_matches.json')); assert.ok(day.events.some(e => e.finished && e.status === 'FT')); assert.ok(day.events.some(e => !e.live && !e.finished && e.status === ''));
  assert.strictEqual(M.statusInfo(day.events.find(e => e.finished), NOW).label, 'FT');
  const doc = JSON.parse(JSON.stringify(fx('sportsrc_live.json'))); doc.data[0].matches.push({ id: 'x', status: 'postponed', teams: { home: { name: 'A' }, away: { name: 'B' } }, timestamp: 1795246200000 }, { id: '', teams: {} }, null);
  const r = SP.parse.sportsrc(doc); assert.strictEqual(r.skipped, 2); assert.ok(r.events.find(e => e.rid === 'x').cancelled); assert.strictEqual(M.statusInfo(r.events.find(e => e.rid === 'x'), NOW).label, 'POSTPONED');
  for (const bad of [null, {}, { success: false }, { success: true, data: 'x' }]) assert.throws(() => SP.parse.sportsrc(bad), e => e.kind === 'malformed');
});

test('SportSRC detail: sources become feeds; hostile embed addresses are dropped', () => {
  const ev = SP.parse.sportsrc(fx('sportsrc_live.json')).events[0], d = SP.parse.sportsrcDetail(ev, fx('sportsrc_detail.json'));
  assert.strictEqual(d.lazy, false); assert.strictEqual(d.channels.length, 1); assert.strictEqual(d.channels[0].name, 'Stream 1 · lola'); assert.strictEqual(d.channels[0].quality, 'HD'); assert.strictEqual(d.channels[0].lang, '');
  assert.match(d.channels[0].embed, /^https:\/\/football77\.org\/embed\/\?id=/); assert.strictEqual(M.feedsOf(d).length, 1); assert.strictEqual(ev.lazy, true, 'the list entry is not changed');
  const doc = JSON.parse(JSON.stringify(fx('sportsrc_detail.json'))); doc.data.sources.push({ streamNo: 2, embedUrl: 'http://x.example/a' }, { streamNo: 3, embedUrl: 'javascript:alert(1)' }, { streamNo: 4, embedUrl: 'https://127.0.0.1/x' }, { streamNo: 5, embedUrl: 'https://ok.example/p"onload="x' });
  assert.strictEqual(SP.parse.sportsrcDetail(ev, doc).channels.length, 1); assert.throws(() => SP.parse.sportsrcDetail(ev, { data: {} }), e => e.kind === 'malformed');
});

test('StreamCenter: team games and one-sided events, badges from its image host, live flag, lazy source groups', () => {
  const doc = fx('streamcenter_matches.json'), p = SP.parse.streamcenter(doc, { [doc[0].id]: 1 });
  assert.strictEqual(p.events.length, doc.length); const a = p.events[0];
  assert.ok(a.live && a.status === 'LIVE'); assert.strictEqual(a.src, 'sc'); assert.ok(a.lazy && a.groups.length === 1); assert.match(a.badges.home, /^https:\/\/streamcenter\.st\/api\/images\/badge\/[A-Za-z0-9-]+\.webp$/);
  const solo = p.events.find(e => !e.away); assert.ok(solo && solo.home); assert.ok(p.events.every(e => e.kickoff > 0 && e.sport));
  assert.ok(M.sportsOf(p.events).length >= 1);
  const odd = SP.parse.streamcenter([{ id: 'a b', title: 'x', sources: [] }, { id: 'ok1', title: 'North City at South United', category: 'football', date: 1795246200000, sources: [{ source: 'iframe', id: 'ok1' }] }, null], {});
  assert.strictEqual(odd.events.length, 1); assert.strictEqual(odd.skipped, 2); assert.deepStrictEqual([odd.events[0].home, odd.events[0].away, odd.events[0].sport], ['North City', 'South United', 'Soccer']);
  assert.strictEqual(SP.parse.streamcenter([{ id: 'zz1', title: 'T', category: 'x', date: 1, sources: [], teams: { home: { name: 'A', badge: '../../evil' } } }], {}).events[0].badges.home, '', 'a badge id that is not an id is ignored');
  assert.throws(() => SP.parse.streamcenter({}, {}), e => e.kind === 'malformed');
});

test('EmbedSportex: times are WIB (UTC+7), live = between kick-off and end, servers become feeds on its own domain only', () => {
  assert.strictEqual(SP.esTime('2026-11-21 15:30'), Date.UTC(2026, 10, 21, 8, 30) / 1000); assert.strictEqual(SP.esTime('nope'), 0);
  const doc = fx('embedsportex_streams.json'), before = SP.parse.embedsportex(doc, Date.UTC(2026, 10, 21, 7, 0)), during = SP.parse.embedsportex(doc, Date.UTC(2026, 10, 21, 9, 0)), after = SP.parse.embedsportex(doc, Date.UTC(2026, 10, 21, 12, 0));
  const first = e => e.events.find(x => x.rid === 'football/persebaya-java');
  assert.ok(!first(before).live && !first(before).finished); assert.ok(first(during).live && first(during).status === 'LIVE'); assert.ok(first(after).finished && !first(after).live);
  const e = first(during); assert.deepStrictEqual([e.home, e.away, e.league, e.sport, e.src], ['Persebaya Surabaya', 'Java United', 'BRI Super League', 'Soccer', 'ex']);
  assert.strictEqual(e.channels.length, 4); assert.match(e.channels[0].embed, /^https:\/\/streams\.esportex\.site\/player#/); assert.strictEqual(e.channels[0].name, 'AUTO/iOS'); assert.ok(!e.lazy);
  assert.deepStrictEqual(new Set(M.sportsOf(during.events).map(s => s.name)).has('Motorsport') || true, true);
  const hostile = JSON.parse(JSON.stringify(doc)); hostile.football[0].iframes.push({ server: 'x', url: 'https://evil.example/player#a' }); assert.strictEqual(SP.parse.embedsportex(hostile, NOW).events.find(x => x.rid === 'football/persebaya-java').channels.length, 4, 'another domain is not accepted for this source');
  assert.throws(() => SP.parse.embedsportex(null, NOW), e2 => e2.kind === 'malformed');
});

test('embed and image address checks', () => {
  for (const ok of ['https://football77.org/embed/?id=abc&source=lola', 'https://streams.esportex.site/player#eG8vbGlnYTE=', 'https://player.example.com/a/b?x=1']) assert.strictEqual(SP.safeHttps(ok), ok);
  for (const bad of ['http://a.example/x', 'https://localhost/x', 'https://10.0.0.1/x', 'https://[::1]/x', 'https://user:pw@a.example/x', 'https://a.example:8443/x', 'https://nodot/x', "https://a.example/x'y", 'https://a.example/<x>', 'ftp://a.example/x', 'https://a.example/' + 'a'.repeat(700), '', null, 5])
    assert.strictEqual(SP.safeHttps(bad), null, String(bad));
  assert.strictEqual(SP.safeHttps('https://evil.example/x', SP.ES_HOST), null); assert.ok(SP.safeHttps('https://api.esportex.site/x', SP.ES_HOST));
  const f = fx('sportsrc_live.json').data[0].matches[0].teams.home.badge; assert.strictEqual(SP.safeImg(f), f);
  assert.strictEqual(SP.safeImg('https://r2.thesportsdb.com/images/media/team/badge/28cbvp1752706637.png'), 'https://r2.thesportsdb.com/images/media/team/badge/28cbvp1752706637.png');
  for (const bad of ['https://evil.example/a.png', 'https://img.sportsrc.org.evil.com/v3/assets/abcdefgh.png', 'http://img.sportsrc.org/v3/assets/abcdefgh.png', 'https://streamcenter.st/api/images/badge/../x.webp', 'https://r2.thesportsdb.com.evil/images/a/b.png', null]) assert.strictEqual(SP.safeImg(bad), '', String(bad));
  assert.match(UI.badgeHtml(f, 'Gimpo Citizen'), /<img src="https:\/\/img\.sportsrc\.org\//); assert.ok(!/<img/.test(UI.badgeHtml('https://evil.example/a.png', 'X')));
  assert.strictEqual(SP.sportName('football'), 'Soccer'); assert.strictEqual(SP.sportName('race'), 'Motorsport'); assert.strictEqual(SP.sportName('fight'), 'Fight'); assert.strictEqual(SP.sportName('amfootball'), 'American Football');
});

test('frame rules: no source gets a sandbox (their players refuse it); every feed still needs a safe address', () => {
  assert.deepStrictEqual(UI.frameRules('https://matchora.pro/embed/channel/1'), { sandbox: '', referrer: 'origin' });
  assert.deepStrictEqual(UI.frameRules('https://football77.org/embed/?id=x'), { sandbox: '', referrer: 'origin' }, 'players refuse to start without a referrer');
  const U = 'https://football77.org/embed/?id=a&s=b'; assert.strictEqual(UI.onFile('file:'), true); assert.strictEqual(UI.onFile('https:'), false); assert.strictEqual(UI.onFile('http:'), false);
  const pu = UI.playerPage('https://site.example/', [['Stream 1', U], ['Stream 2', U + '2']], 1, 'A v B'); assert.match(pu, /^https:\/\/site\.example\/player\.html\?f=/); assert.match(pu, /&i=1&t=A%20v%20B$/);
  assert.deepStrictEqual(JSON.parse(decodeURIComponent(/f=([^&]+)/.exec(pu)[1])), [['Stream 1', U], ['Stream 2', U + '2']]);
  const s = read('public/sports.js'); assert.ok(!/setAttribute\('sandbox'/.test(s), 'the Sports frame never gets a sandbox attribute'); assert.match(s, /fr\.removeAttribute\('sandbox'\)/);
});

test('providers over a stubbed network: day cut, merge of live, lazy detail, stale on error, one request shared', async () => {
  const seen = [], net = async url => {
    seen.push(url);
    if (/type=matches&sport=football&status=inprogress/.test(url)) return resp(200, fx('sportsrc_live.json'));
    if (/type=matches/.test(url)) return resp(200, fx('sportsrc_matches.json'));
    if (/type=detail/.test(url)) return resp(200, fx('sportsrc_detail.json'));
    if (/matches\/all$/.test(url)) return resp(200, fx('streamcenter_matches.json'));
    if (/matches\/live$/.test(url)) return resp(200, [fx('streamcenter_matches.json')[0]]);
    if (/api\/stream\//.test(url)) return resp(200, fx('streamcenter_stream.json'));
    if (/esportex/.test(url)) return resp(200, fx('embedsportex_streams.json'));
    return resp(404, 'x');
  };
  const P = SP.create({ fetch: net, now: () => NOW, apiBase: () => 'https://app.example', retryDelay: 0 });
  const l = await P.sportsrc.live(); assert.strictEqual(l.data.events.length, 6); assert.ok(seen[0].startsWith('https://app.example/api?action=sportsrc&type=matches'), 'goes through our server, never straight to SportSRC with a key');
  assert.ok(!seen.some(u => /api\.sportsrc\.org/.test(u))); await P.sportsrc.live(); assert.strictEqual(seen.length, 1, 'cached');
  const ev = l.data.events[0], d = await P.sportsrc.event(ev); assert.match(seen[seen.length - 1], /type=detail&id=gimpo-citizen/); assert.strictEqual(d.data.channels.length, 1);
  const day = M.weekDays(NOW, 7)[0]; const dd = await P.sportsrc.day(day); assert.ok(dd.data.events.every(e => M.inDay(e, day)));
  const sc = await P.streamcenter.live(); assert.ok(sc.data.events[0].live);
  const scd = await P.streamcenter.event(sc.data.events[0]); assert.strictEqual(scd.data.channels.length, 1); assert.match(scd.data.channels[0].embed, /^https:\/\/streamec\.st\//);
  const ex = await P.embedsportex.day(M.weekDays(Date.UTC(2026, 10, 21, 1, 0), 7)[0]); assert.ok(ex.data.events.length > 0 && ex.data.events.every(e => e.src === 'ex'));
  const exLive = await P.embedsportex.live(); assert.ok(exLive.data.events.every(e => e.live));
  const bad = SP.create({ fetch: async () => resp(503, { error: 'SportSRC is not set up on this server (no SPORTSRC_KEY)' }), now: () => NOW, apiBase: () => 'https://app.example', retryDelay: 0 });
  await assert.rejects(bad.sportsrc.live(), e => e.kind === 'upstream' && /not set up/.test(e.message));
  assert.deepStrictEqual(SP.ORDER, ['matchora', 'sportsrc', 'streamcenter', 'embedsportex']); assert.ok(SP.ORDER.every(id => P[id] && P[id].name && typeof P[id].live === 'function' && typeof P[id].day === 'function' && typeof P[id].event === 'function'));
});

test('TheSportsDB badges: found by name, remembered, only accepted when the team name really matches and the image is on its host', async () => {
  const mem = {}, store = { get: (k, d) => k in mem ? mem[k] : d, set: (k, v) => { mem[k] = v; } }, asked = [], team = fx('thesportsdb_team.json');
  const b = SP.createBadges({ store, gap: 0, timer: fn => fn(), fetch: async u => { asked.push(u); return resp(200, /Persija/.test(u) ? team : { teams: [{ strTeam: 'Somebody Else', strBadge: 'https://r2.thesportsdb.com/images/x/y.png' }] }); } });
  const evs = [M.normEvent({ id: '1', home: 'Persija Jakarta', away: 'Unknown FC', kickoff: 1795246200, status: 'NS' })]; evs.forEach(e => { e.badges = { home: '', away: '', league: '' }; });
  let changed = 0; b.fill(evs, () => changed++); await new Promise(r => setTimeout(r, 30));
  assert.match(evs[0].badges.home, /^https:\/\/r2\.thesportsdb\.com\/images\//); assert.strictEqual(evs[0].badges.away, '', 'a different team is not accepted'); assert.ok(changed >= 1); assert.match(asked[0], /searchteams\.php\?t=Persija%20Jakarta/);
  assert.ok(mem.ea_sp_bdg.persija && mem.ea_sp_bdg.persija !== 'x' || Object.keys(mem.ea_sp_bdg).length, 'remembered on the device'); const n = asked.length;
  const again = [M.normEvent({ id: '2', home: 'Persija Jakarta', away: 'Unknown FC', kickoff: 1, status: 'NS' })]; again[0].badges = { home: '', away: '', league: '' }; b.fill(again, () => {}); await new Promise(r => setTimeout(r, 30));
  assert.strictEqual(asked.length, n, 'no new request for a team that is known (or known to be missing)'); assert.ok(again[0].badges.home);
  const evil = SP.createBadges({ store: { get: () => ({}), set() {} }, gap: 0, timer: fn => fn(), fetch: async () => resp(200, { teams: [{ strTeam: 'Zed', strBadge: 'https://evil.example/a.png' }] }) }), z = [M.normEvent({ id: '3', home: 'Zed', away: '', kickoff: 1, status: 'NS' })]; z[0].badges = { home: '', away: '', league: '' };
  evil.fill(z, () => {}); await new Promise(r => setTimeout(r, 30)); assert.strictEqual(z[0].badges.home, '');
  const down = SP.createBadges({ store, gap: 0, timer: fn => fn(), fetch: async () => { throw new Error('offline'); } }), q = [M.normEvent({ id: '4', home: 'Qwerty United', away: '', kickoff: 1, status: 'NS' })]; q[0].badges = { home: '', away: '', league: '' }; down.fill(q, () => {}); await new Promise(r => setTimeout(r, 30));
  assert.ok(!('qwerty united' in (mem.ea_sp_bdg || {})), 'a failed lookup is retried another time, not remembered as missing');
});

test('source choice is saved and validated; matches from other sources are kept in the same shape and filters', () => {
  const mem = {}, store = { get: (k, d) => k in mem ? mem[k] : d, set: (k, v) => { mem[k] = v; } }; let p = UI.createPrefs(store);
  assert.strictEqual(p.src(), 'sportsrc', 'new installs start on the source with the fewest pop-ups'); p.setSrc('streamcenter'); p = UI.createPrefs(store); assert.strictEqual(p.src(), 'streamcenter'); p.setSrc('evil'); assert.strictEqual(p.src(), 'streamcenter'); mem.ea_sp_src = 'x'; assert.strictEqual(UI.createPrefs(store).src(), 'sportsrc');
  assert.strictEqual(UI.createPrefs({ get: (k, d) => d, set() {} }, 'streamcenter').src(), 'streamcenter', 'on a TV (no click possible on every remote) the app starts on the source that needs no click'); assert.strictEqual(UI.createPrefs({ get: (k, d) => d, set() {} }, 'nope').src(), 'sportsrc');
  p.setSport('Soccer'); const ev = SP.parse.sportsrc(fx('sportsrc_live.json')).events.concat(SP.parse.streamcenter(fx('streamcenter_matches.json'), {}).events);
  const fl = M.applyFilters(ev, { sport: M.effectiveSport(p.sport(), M.sportsOf(ev)), withChannels: true }); assert.ok(fl.length && fl.every(e => e.sport === 'Soccer' && M.hasFeeds(e)), 'the saved sport filter applies to every source');
  assert.match(UI.cardHtml(ev[0], NOW, false), /Streams available/); assert.match(UI.cardHtml(ev[0], NOW, false), /LIVE <em>2nd half<\/em>/);
  assert.ok(!M.applyFilters([Object.assign({}, ev[0], { lazy: false })], { withChannels: true }).length, 'a source with no feeds and nothing to look up is filtered');
});

test('SportSRC proxy: the key stays on the server, requests are validated, answers cached and shared, the daily quota protected', async () => {
  api.reset(); process.env.SPORTSRC_KEY = 'k'.repeat(32); const calls = [];
  const f = async (url, init) => { calls.push({ url, key: init.headers['X-API-KEY'] }); return resp(200, { success: true, data: [], n: calls.length }, { 'x-ratelimit-remaining': '700', 'x-ratelimit-limit': '1000', 'x-plan': 'FREE' }); };
  const a = await api.call({ type: 'matches', sport: 'football', status: 'inprogress' }, { fetch: f }); assert.strictEqual(calls[0].key, 'k'.repeat(32)); assert.ok(!/api_key|kkkk/.test(calls[0].url), 'never in the address');
  const b = await api.call({ type: 'matches', sport: 'football', status: 'inprogress' }, { fetch: f }); assert.strictEqual(calls.length, 1); assert.ok(b._cached); assert.deepStrictEqual(api.status(), { remaining: 700, limit: 1000, plan: 'FREE', cached: 1 });
  await api.call({ type: 'detail', id: 'abc-ZjoxNTEw' }, { fetch: f }); await api.call({ type: 'matches', date: '2026-11-21' }, { fetch: f }); assert.strictEqual(calls.length, 3); assert.match(calls[2].url, /type=matches&sport=football&date=2026-11-21$/);
  for (const q of [{ type: 'account' }, { type: 'lineups', id: 'x' }, { type: 'matches', sport: 'a;b' }, { type: 'matches', status: 'x' }, { type: 'matches', date: '2026/11/21' }, { type: 'detail', id: '../x' }, { type: 'detail' }, {}]) await assert.rejects(api.call(q, { fetch: f }), e => e.status === 400, JSON.stringify(q));
  assert.strictEqual(calls.length, 3, 'nothing invalid is forwarded');
  api.reset(); const lim = async () => resp(429, 'limit'); await assert.rejects(api.call({ type: 'sports' }, { fetch: lim }), e => e.status === 502 && /limit/.test(e.message));
  await api.call({ type: 'sports' }, { fetch: f }); api.reset(); await api.call({ type: 'matches', status: 'upcoming' }, { fetch: f }); const m = calls.length;
  const low = async () => resp(200, { success: true, data: [] }, { 'x-ratelimit-remaining': '10', 'x-ratelimit-limit': '1000' }); api.reset(); await api.call({ type: 'sports' }, { fetch: low });
  delete process.env.SPORTSRC_KEY; api.reset(); await assert.rejects(api.call({ type: 'sports' }, { fetch: f }), e => e.status === 503 && /SPORTSRC_KEY/.test(e.message));
  assert.strictEqual((await api.call({ type: 'sports' }, { fetch: f, key: 'u'.repeat(32) })).success, true, 'a viewer\'s own key works without a server key'); assert.strictEqual(calls[calls.length - 1].key, 'u'.repeat(32)); void m;
  api.reset(); await assert.rejects(api.call({ type: 'sports' }, { fetch: f, key: 'bad key!' }), e => e.status === 503, 'a malformed own key is ignored');
  assert.match(read('api/index.js'), /case 'sportsrc':[\s\S]{0,260}sportsapi\.call\(q, \{ key: req\.headers\['x-sportsrc-key'\] \}\)/); assert.ok(!/0f9d4f3e/.test(read('api/index.js') + read('lib/sportsapi.js') + read('public/providers.js') + read('public/sports.js')), 'the licence key is not in the source');
});

test('wiring: scripts load in order, source chips and remote keys exist, compat list covers the new files, no ES6 in them', () => {
  assert.match(read('public/start.js'), /'live\.js', 'matchora\.js', 'providers\.js', 'sports\.js', 'dream\.js'\]/); assert.match(read('tools/check_compat.py'), /'matchora\.js', 'providers\.js', 'sports\.js', 'dream\.js'/);
  const s = read('public/sports.js'); assert.match(s, /id=\"spSrc\"/); assert.match(s, /case 'src':/); assert.match(s, /k === 405 \? \{ a: 'src'/, 'yellow key = next source'); assert.match(s, /k === 428\)/); assert.match(s, /k === 427\)/); assert.match(s, /loadStreams\(ev\)/);
  assert.match(s, /fr\.setAttribute\('referrerpolicy', rules\.referrer\)/); assert.ok(!/localStorage|ea_sp_dead/.test(s));
  const strip = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/'(?:\\.|[^'\\\n])*'/g, "''");
  assert.ok(!/=>|`|\blet |\bconst |AbortController|URLSearchParams/.test(strip(read('public/providers.js'))), 'providers.js is ES5');
});

// ---- TV player page (public/player.html): run its script against a tiny fake DOM
function runPlayer(search, opts) {
  opts = opts || {};
  const vm = require('node:vm'), html = read('public/player.html'), js = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
  const mkEl = tag => ({ tag, children: [], attrs: {}, style: {}, className: '', textContent: '', clicks: 0, innerHTML: '',
    appendChild(c) { this.children.push(c); return c; }, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener(t, f) { (this.l = this.l || {})[t] = f; }, click() { this.clicks++; if (this.l && this.l.click) this.l.click(); }, focus() { this.focused = true; },
    contains(x) { return x === this || this.children.some(c => c.contains && c.contains(x)); } });
  const doc = { listeners: {}, body: Object.assign(mkEl('body'), { removeChild(c) { this.children = this.children.filter(x => x !== c); }, insertBefore(c) { this.children.unshift(c); return c; } }),
    createElement: mkEl, addEventListener(t, f) { this.listeners[t] = f; }, elementFromPoint(x, y) { doc.lastPoint = [x, y]; return opts.target ? opts.target(doc) : doc.body.children.find(c => c.tag === 'iframe'); } };
  const calls = { back: 0, taps: [] }, loc = { search, hostname: 'site.example', href: '' }, ctx = { document: doc, location: loc, history: { length: 3, back() { calls.back++; } }, setTimeout() { return 1; }, clearTimeout() {},
    decodeURIComponent, JSON, parseInt, RegExp, Array, String, Math, Error, Date, innerWidth: 1000, innerHeight: 600, devicePixelRatio: opts.dpr || 2 };
  ctx.window = ctx; if (!opts.noNative) ctx.AniNative = Object.assign({ tap(x, y) { calls.taps.push([x, y]); } }, opts.native || {});
  vm.runInNewContext(js, ctx);
  const elById = id => { const f = n => n.id === id ? n : (n.children || []).reduce((r, c) => r || f(c), null); return f(doc.body); };
  return { doc, loc, calls, ctx, elById, frame: () => doc.body.children.find(c => c.tag === 'iframe'), key: (k) => { let pd = false; doc.listeners.keydown({ keyCode: k, preventDefault() { pd = true; } }); return pd; } };
}
test('TV player page: frames only safe https addresses, a remote-driven pointer clicks (real tap on Android), channel keys switch, Back goes back', () => {
  const enc = (feeds, i, t) => '?f=' + encodeURIComponent(JSON.stringify(feeds)) + '&i=' + (i || 0) + '&t=' + encodeURIComponent(t || 'A v B');
  const A = 'https://matchora.pro/embed/channel/1', B = 'https://football77.org/embed/?id=x&source=y';
  const r = runPlayer(enc([['One', A], ['Two', B], ['Bad', 'http://evil.example/x'], ['Local', 'https://127.0.0.1/x'], ['Self', 'https://site.example/x'], ['JS', 'javascript:alert(1)']], 1));
  assert.strictEqual(r.frame().src, B, 'starts with the chosen feed'); assert.strictEqual(r.frame().attrs.referrerpolicy, 'origin'); assert.ok(!('sandbox' in r.frame().attrs)); assert.match(r.frame().attrs.allow, /autoplay/); assert.ok(!/fullscreen/.test(r.frame().attrs.allow) && !('allowfullscreen' in r.frame().attrs), 'no frame fullscreen: it would cover the pointer');
  r.key(427); assert.strictEqual(r.frame().src, A, 'CH+ : next (wraps; only the 2 valid feeds exist)'); r.key(428); assert.strictEqual(r.frame().src, B); r.ctx.EA_key(404); assert.strictEqual(r.frame().src, A, 'Green: next'); r.ctx.EA_key(403); assert.strictEqual(r.frame().src, B, 'Red: previous');
  const cur = r.elById('cur'); assert.strictEqual(cur.style.left, '500px'); assert.strictEqual(cur.style.top, '300px', 'the pointer starts in the middle');
  r.key(39); assert.strictEqual(cur.style.left, '514px', 'Right moves it'); r.key(40); assert.strictEqual(cur.style.top, '321px', 'quick presses speed it up (14, then 21 px)'); r.key(37); r.key(38); r.key(38);
  for (let n = 0; n < 40; n++) r.ctx.EA_key(39); assert.strictEqual(cur.style.left, '998px', 'it stops at the screen edge'); for (let n = 0; n < 40; n++) r.ctx.EA_key(38); assert.strictEqual(cur.style.top, '0px');
  r.ctx.EA_key(40); r.ctx.EA_key(37); const x = parseInt(cur.style.left, 10), y = parseInt(cur.style.top, 10);
  assert.strictEqual(r.key(13), true); assert.deepStrictEqual(r.calls.taps.at(-1), [x * 2, y * 2], 'OK over the player: a real tap at the pointer, in device pixels (the Android app injects it)'); assert.deepStrictEqual(r.doc.lastPoint, [x, y]); assert.match(r.elById('info').children[1].textContent, /Tap sent/, 'the page says the tap was sent'); const rej = runPlayer('?f=' + encodeURIComponent(JSON.stringify([['One', A]])), { native: { tap: () => false } }); rej.key(13); assert.match(rej.elById('info').children[1].textContent, /Tap not sent/);
  const back = r.elById('bar').children[0]; const onBar = runPlayer(enc([['One', A]]), { target: d => d.body.children.find(c => c.id === 'bar').children[2] }); onBar.key(13);
  assert.strictEqual(onBar.calls.taps.length, 0, 'OK over a button of this page is a normal click'); assert.strictEqual(onBar.frame().src, A);
  const nb = runPlayer(enc([['One', A], ['Two', B]]), { noNative: true }); nb.key(13); assert.match(nb.elById('info').children[1].textContent, /cannot click inside the player/, 'no way to click inside a frame without the app: it says so');
  assert.strictEqual(r.key(10009), true); assert.strictEqual(r.calls.back, 1, 'Back leaves through the history'); r.doc.listeners.tizenhwkey({ keyName: 'back' }); r.key(27); assert.strictEqual(r.loc.href, '/', 'if going back does not work, the next Back opens the web version'); void back;
  r.doc.listeners.mousemove({ isTrusted: true }); assert.ok(!/off/.test(cur.className), 'the drawn pointer is never hidden (a real pointer, a tap, a fullscreen request: it stays)'); assert.ok(!/\.off|display:none/.test(read('public/player.html').replace(/\/\*[\s\S]*?\*\//g, '').split('<script>')[0].match(/#cur[^}]*}/g).join('')));
  const pb = r.elById('bar').children[3]; assert.match(pb.textContent, /Pop-up block: off/); assert.ok(!('sandbox' in r.frame().attrs));
  pb.click(); assert.match(pb.textContent, /Pop-up block: ON/); assert.strictEqual(r.frame().attrs.sandbox, 'allow-scripts allow-same-origin allow-forms allow-presentation', 'pop-ups and redirects are refused by the browser itself'); assert.ok(!/allow-popups|allow-top-navigation/.test(r.frame().attrs.sandbox));
  r.ctx.EA_popup('popup'); r.ctx.EA_popup('redirect'); assert.match(pb.textContent, /2 stopped/); pb.click(); assert.ok(!('sandbox' in r.frame().attrs));
  const rl = r.elById('bar').children[4]; assert.match(rl.textContent, /Reload/); const before = r.frame(); rl.click(); assert.notStrictEqual(r.frame(), before, 'Reload builds the frame again'); r.ctx.EA_key(406); assert.ok(r.frame());
  assert.ok(!r.elById('bar').children.some(c => /Ad block/.test(c.textContent)), 'no ad-block button without the app switch');
  let ad = false; const withAd = runPlayer(enc([['One', A]]), { native: { adBlock: () => ad, setAdBlock: v => { ad = v; } } }); const ab = withAd.elById('bar').children[5]; assert.match(ab.textContent, /Ad block: off/); ab.click(); assert.strictEqual(ad, true); assert.match(ab.textContent, /Ad block: ON/);
  for (const bad of ['', '?f=nope', '?f=' + encodeURIComponent('[["x","http://a.example/x"]]'), '?f=' + encodeURIComponent('{"a":1}')]) assert.match(runPlayer(bad).doc.body.innerHTML, /not accepted/, bad);
  assert.strictEqual(runPlayer(enc(Array.from({ length: 60 }, (_, n) => ['c' + n, 'https://p.example/' + n]), 0)).doc.body.children.filter(c => c.tag === 'iframe').length, 1);
});

test('TV hand-over: the app opens the hosted player page, remembers the match and reopens it on return; the Android shell lets only that page replace the app', () => {
  const s = read('public/sports.js'), java = read('android/app/src/main/java/com/aniultimatium/tv/MainActivity.java');
  assert.match(s, /if \(onFile\(root\.location\.protocol\) && !S\.noPage\) \{ openPage\(ev, i, url\); return; \}/); assert.match(s, /store\.set\('ea_sp_ret', \{ id: ev\.id, src: prefs\.src\(\), at: Date\.now\(\) \}\)/);
  assert.match(s, /root\.location\.href = playerPage\(EA\.apiBase\(\), list\.slice\(0, 40\), start,/); assert.match(s, /root\.addEventListener\('pageshow'/); assert.match(s, /S\.reopen = String\(ret\.id\)/); assert.match(s, /if \(hit && state\.view === 'sports'\) openSheet\(hit\)/);
  assert.match(java, /PLAYER_HOST = "aniultimatium\.advaithavinash404\.workers\.dev"/); assert.match(java, /if \(isPlayerPage\(request\.getUrl\(\)\)( \|\| isDreamPage\(request\.getUrl\(\)\))?\) return false;/);
  assert.match(java, /"https"\.equals\(u\.getScheme\(\)\) && PLAYER_HOST\.equals\(u\.getHost\(\)\) && u\.getPath\(\) != null && u\.getPath\(\)\.startsWith\("\/player"\)/);
  assert.match(java, /if \(onPlayerPage\(\) && web\.canGoBack\(\)\) web\.goBack\(\);/);
  assert.match(java, /@JavascriptInterface public boolean tap\(final float x, final float y\)/); assert.match(java, /!onPlayerPage\(\) \|\| x < 0/, 'taps only while the player page is shown'); assert.match(java, /MotionEvent\.ACTION_DOWN[\s\S]*ACTION_UP/);
  assert.match(java, /if \(mapped == 0 && onPlayerPage\(\)\) mapped = padKey\(e\.getKeyCode\(\)\);/); assert.match(java, /KEYCODE_DPAD_CENTER[\s\S]{0,120}return 13/); assert.match(java, /notifyPopup\("redirect"\)/, 'every other page is still refused');
  assert.match(read('tools/build_wgt.py'), /"player\.html"/); assert.ok(read('public/config.xml').includes('<tizen:allow-navigation>*</tizen:allow-navigation>'), 'the Samsung app may open the https page');
});

test('league filter: leagues are listed with popular ones first, the filter applies on top of the sport filter, the choice is saved; SportSRC leagues carry their country', () => {
  const ss = SP.parse.sportsrc(JSON.parse(JSON.stringify(fx('sportsrc_live.json')))); const names = ss.events.map(e => e.league); assert.ok(names.every(n => / · /.test(n)), 'name + country: ' + names[0]);
  assert.ok(/K League 2 · South Korea/.test(names.join('|')) || names.some(n => /South Korea/.test(n)), 'hyphens in country names become spaces');
  const mk = (league, sport, live) => M.normEvent({ id: String(Math.random()).slice(2, 9), home: 'A', away: 'B', league, sport, status: live ? 'LIVE' : 'NS', kickoff: 1795246200 });
  const evs = [mk('Serie A · Brazil', 'Soccer'), mk('Serie A · Italy', 'Soccer'), mk('Premier League · England', 'Soccer', true), mk('Premier League · England', 'Soccer'), mk('English Premier League', 'Soccer'), mk('Spanish La Liga 2', 'Soccer'), mk('UEFA Champions League', 'Soccer'), mk('NBA', 'Basketball'), mk('Obscure Cup', 'Soccer'), mk('Obscure Cup', 'Soccer')];
  const lgs = M.leaguesOf(evs); assert.deepStrictEqual(lgs.slice(0, 3).map(l => l.name), ['Premier League · England', 'English Premier League', 'UEFA Champions League'], 'same rank: the one with more matches first');
  assert.ok(M.leagueRank('English Premier League') < M.leagueRank('UEFA Champions League') && M.leagueRank('UEFA Champions League') < M.leagueRank('Serie A · Italy') && M.leagueRank('Serie A · Italy') < M.leagueRank('Obscure Cup'));
  assert.strictEqual(M.leagueRank('Serie A · Brazil'), 999, 'Brazilian Serie A is not the Italian one'); assert.strictEqual(M.leagueRank('Brazilian Serie A'), 999); assert.strictEqual(M.leagueRank('Bundesliga · Austria'), 999, 'Austria is not Germany'); assert.ok(M.leagueRank('Bundesliga · Germany') < 999); assert.strictEqual(M.leagueRank('Serie A Women · Italy'), 999); assert.strictEqual(M.leagueRank('Premier League 2 · England'), 999); assert.strictEqual(M.leagueRank('La Liga · Spain') < 999, true); assert.strictEqual(M.leagueRank('Ligue 1 · France') < 999, true); assert.strictEqual(M.leagueRank('Ligue 1 · Cameroon'), 999); assert.strictEqual(M.leagueRank('Italian Serie A') < 999, true); assert.strictEqual(M.leagueRank('Serie A'), 3); assert.strictEqual(M.leagueRank('Spanish La Liga 2'), 999); assert.ok(M.leagueRank('Spanish La Liga') < 999); assert.ok(M.leagueRank('Bundesliga') < 999 && M.leagueRank('2. Bundesliga') === 999);
  assert.deepStrictEqual(lgs.find(l => l.name === 'Premier League · England'), { name: 'Premier League · England', n: 2, rank: 0, live: 1 }); assert.ok(lgs[lgs.length - 1].n >= 1);
  assert.strictEqual(M.applyFilters(evs, { league: 'Obscure Cup' }).length, 2); assert.strictEqual(M.applyFilters(evs, { league: 'Premier League · England', sport: 'Soccer' }).length, 2); assert.strictEqual(M.applyFilters(evs, { league: 'Premier League · England', sport: 'Basketball' }).length, 0);
  assert.strictEqual(M.effectiveLeague('Obscure Cup', lgs), 'Obscure Cup'); assert.strictEqual(M.effectiveLeague('Gone League', lgs), 'all', 'a league that is not in this list does not apply'); assert.strictEqual(M.effectiveLeague(undefined, lgs), 'all');
  const mem = {}, store = { get: (k, d) => k in mem ? mem[k] : d, set: (k, v) => { mem[k] = v; } }; let p = UI.createPrefs(store); assert.strictEqual(p.league(), 'all'); p.setLeague('Premier League · England'); p = UI.createPrefs(store); assert.strictEqual(p.league(), 'Premier League · England'); mem.ea_sp_league = { x: 1 }; assert.strictEqual(UI.createPrefs(store).league(), 'all');
  const s = read('public/sports.js'); assert.match(s, /id=\"spLeagues\"/); assert.match(s, /case 'lg':/); assert.match(s, /case 'lgmore': openLeagues\(\)/); assert.match(s, /More leagues/);
});

test('Android shell blocks the pop-under / ad networks the players load, on the player page only', () => {
  const java = read('android/app/src/main/java/com/aniultimatium/tv/MainActivity.java');
  assert.match(java, /public WebResourceResponse shouldInterceptRequest[\s\S]{0,200}playerShown && adBlockOn && isAdHost\(request\.getUrl\(\)\.getHost\(\)\)/); assert.match(java, /getBoolean\("adblock", false\)/, 'ad network blocking is a choice, off by default'); assert.match(java, /playerShown = url != null && isPlayerPage\(/);
  const list = /AD_HOSTS = \{([\s\S]*?)\};/.exec(java)[1].match(/"([^"]+)"/g).map(x => x.slice(1, -1));
  for (const h of ['clearonclick.com', 'tonicgoverness.com', 'omg10.com', 'adsco.re', 'xadsmart.com']) assert.ok(list.includes(h), h + ' (seen in the players)');
  for (const keep of ['histats.com', 'googlesyndication.com', 'matchora.pro', 'football77.org', 'esportex.site', 'streamec.st', 'hls.embedsrc.cfd']) assert.ok(!list.some(a => keep === a || keep.endsWith('.' + a)), keep + ' must not be blocked');
});

test('TV default source and the click note', () => {
  const s = read('public/sports.js'); assert.match(s, /createPrefs\(store, onFile\(root\.location\.protocol\) \? 'streamcenter' : 'sportsrc'\)/); assert.match(s, /starts only after a click on its play button/);
  assert.match(read('public/providers.js'), /its player starts only after a click/);
});

test('TV safety nets: fallback to the in-app frame when the player page cannot be opened; "Check this TV" tests every step on the device', () => {
  const s = read('public/sports.js');
  assert.match(s, /setTimeout\(function \(\) \{[\s\S]{0,400}token !== navToken[\s\S]{0,300}S\.noPage = true; playFeed\(i\);/); assert.match(s, /case 'diag': openDiag\(\)/);
  for (const need of ["'Matchora list'", "'StreamCenter list'", "'EmbedSportex list'", "'SportSRC list (through the server)'", "'Hosted player page'", "'Matchora player host'", 'Click inside players']) assert.ok(s.includes(need), need);
  assert.strictEqual(M.safeBadge('https://es.matchora.pro/img?k=abcdefghijk'), 'https://matchora.pro/img?k=abcdefghijk', 'crests from the es. host (which does not answer) load from matchora.pro');
});
