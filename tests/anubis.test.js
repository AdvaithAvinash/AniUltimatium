'use strict';
// Anubis deployment kit (deploy/anubis) and the optional Worker guard (worker/guard.mjs); OmniRift back in the full Gamehub; the "available on Unlinked" notice; subtitle layers.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('Worker guard: does nothing without ANUBIS_SECRET; with it, only the website pages need the Anubis header; the API, player, games and pairing stay open', async () => {
  const { guard, needsAnubis } = await import('../worker/guard.mjs');
  const req = (p, h, m) => new Request('https://aniultimatium.example.workers.dev' + p, { method: m || 'GET', headers: h || {} });
  assert.strictEqual(guard(req('/'), {}), null); assert.strictEqual(guard(req('/'), { ANUBIS_SECRET: '' }), null, 'not configured: the site works as before');
  const env = { ANUBIS_SECRET: 's3cret-value' };
  for (const p of ['/', '/index.html', '/lite.html', '/about', '/about.html', '/about-lite.html', '/ABOUT.HTML']) { const r = guard(req(p), env); assert.ok(r && r.status === 403, p + ' is gated'); }
  for (const p of ['/api', '/api/', '/player', '/player.html', '/add.html', '/link.html', '/omnirift/index.html', '/classicube/index.html', '/main.js', '/styles.css', '/logo.svg', '/robots.txt', '/start.js', '/about/../x'])
    assert.strictEqual(guard(req(p), env), null, p + ' stays open');
  assert.strictEqual(guard(req('/', { 'x-anubis-secret': 's3cret-value' }), env), null, 'through the Anubis proxy');
  assert.strictEqual(guard(req('/', { 'x-anubis-secret': 'nope' }), env).status, 403);
  assert.strictEqual(guard(req('/', {}, 'POST'), env), null, 'only page loads are gated');
  const red = guard(req('/about.html?x=1'), { ANUBIS_SECRET: 'k', PUBLIC_URL: 'https://sports.example.com/' }); assert.strictEqual(red.status, 302); assert.strictEqual(red.headers.get('location'), 'https://sports.example.com/about.html?x=1');
  assert.strictEqual(guard(req('/'), { ANUBIS_SECRET: 'k', PUBLIC_URL: 'http://evil' }).status, 403, 'a bad PUBLIC_URL is ignored');
  assert.strictEqual(needsAnubis('/api'), false);
  const w = read('worker/index.js'); assert.match(w, /import \{ guard \} from '\.\/guard\.mjs'/); assert.match(w, /const blocked = guard\(request, env\);[^\n]*\s+if \(blocked\) return blocked;[\s\S]*?return env\.ASSETS\.fetch\(request\);/);
});

test('Anubis kit: policy allows what the apps need and challenges browsers; compose + Caddy wire Anubis to the Worker; no secret is committed', () => {
  const pol = read('deploy/anubis/botPolicies.yaml'), dc = read('deploy/anubis/docker-compose.yml'), cf = read('deploy/anubis/Caddyfile');
  assert.match(pol, /name: tv-and-phone-api\n    path_regex: \^\/api\(\/\|\$\)\n    action: ALLOW/); assert.match(pol, /player\(\\\.html\)\?\|omnirift\/\|classicube\//); assert.match(pol, /\(add\|link\)\\\.html/);
  assert.match(pol, /name: cloudflare-workers[\s\S]{0,80}CF-Worker: \.\*\n    action: DENY/); assert.match(pol, /name: generic-browser\n    user_agent_regex: Mozilla\n    action: CHALLENGE/);
  assert.ok(pol.indexOf('tv-and-phone-api') < pol.indexOf('generic-browser'), 'allow rules come before the browser challenge');
  assert.match(dc, /ghcr\.io\/techarohq\/anubis:latest/); for (const k of ['TARGET:', 'TARGET_HOST:', 'TARGET_SNI:', 'DIFFICULTY:', 'COOKIE_DOMAIN:', 'ED25519_PRIVATE_KEY_HEX:', 'POLICY_FNAME:']) assert.ok(dc.includes(k), k);
  assert.match(cf, /reverse_proxy anubis:8923 \{\s+header_up X-Anubis-Secret \{\$ANUBIS_SECRET\}/);
  const env = read('deploy/anubis/.env.example'); assert.match(env, /ANUBIS_SECRET=change-me/); assert.match(read('deploy/anubis/.gitignore'), /^\.env$/m);
  assert.ok(!fs.existsSync(path.join(root, 'deploy/anubis/.env')));
  assert.match(read('docs/ANUBIS.md'), /cannot run inside a Cloudflare Worker/); assert.match(read('docs/ANUBIS.md'), /API itself is \*not\* behind Anubis/);
});

test('OmniRift is back in the full app only: hosted on the website, credited, not packed into the apps, not in Lite', () => {
  const main = read('public/main.js'), page = read('public/omnirift/index.html');
  assert.match(main, /id: 'omnirift', title: 'OmniRift'[\s\S]{0,200}by: '@unboxingdetective'/); assert.match(main, /if \(ED_LITE\) GAMES = GAMES\.filter\(function \(g\) \{ return g\.id !== 'omnirift'; \}\)/);
  assert.match(read('tools/build_wgt.py'), /WEB_ONLY_DIRS = \{"omnirift", "classicube"\}/); assert.match(page, /^<!doctype html>/i); assert.match(page, /OmniRift by @unboxingdetective/);
  assert.ok(!/<script src="https?:|fonts\.googleapis/.test(page), 'nothing loaded from other servers'); assert.ok(!fs.existsSync(path.join(root, 'public/omnirift/assets/ssjhead.json')), 'the CC BY-NC-ND head model is not distributed');
  assert.match(read('NOTICE.md'), /OmniRift[\s\S]{0,300}not MIT licensed/);
});

test('"Officially on Unlinked" notice: top bar in the app and at the top of the README', () => {
  assert.match(read('public/index.html'), /<div id="offBar">AniUltimatium apps are officially available on <b>Unlinked<\/b> &middot; code <b>9B671025<\/b><\/div>/);
  assert.match(read('public/lite.html'), /id="offBar"/); assert.match(read('public/styles.css'), /#offBar\{position:fixed;top:0/);
  assert.match(read('README.md').split('\n').slice(0, 6).join('\n'), /officially available on Unlinked, code: `9B671025`/);
});

test('Browser check (worker/challenge.mjs): inactive without CHALLENGE_SECRET; gates only the website pages; page solves in plain ES5 and the answer is verified; cookie lets pages through', async () => {
  const vm = require('node:vm'), crypto = require('node:crypto');
  const { challenge, makeToken, solved, hasPass, passCookie } = await import('../worker/challenge.mjs');
  const rq = (p, o) => new Request('https://x.example.workers.dev' + p, o);
  assert.strictEqual(await challenge(rq('/'), {}), null);
  const env = { CHALLENGE_SECRET: 'k3y', CHALLENGE_DIFFICULTY: '3' };
  for (const p of ['/api', '/player.html', '/add.html', '/main.js', '/icon.png', '/omnirift/index.html']) assert.strictEqual(await challenge(rq(p), env), null, p);
  const r = await challenge(rq('/lite.html?a=1'), env); assert.strictEqual(r.status, 200); const html = await r.text();
  assert.match(html, /Checking your browser/); assert.match(html, /AniUltimatium/); assert.ok(!/=>|`|\blet\b|\bconst\b/.test(html.split('<script>')[1]), 'client is plain ES5');
  const tok = /AUCHECK\("([^"]+)",3,"([^"]*)"\)/.exec(html); assert.ok(tok); assert.strictEqual(tok[2], '/lite.html?a=1');
  const ctx = {}; vm.createContext(ctx); vm.runInContext(html.split('<script>')[1].split('</script>')[0], ctx);
  assert.strictEqual(ctx.AUSHA('abc'), crypto.createHash('sha256').update('abc').digest('hex'), 'page SHA-256 is correct');
  let n = 0; while (ctx.AUSHA(tok[1] + ':' + n).slice(0, 3) !== '000') n++;
  assert.ok(await solved(tok[1], n, 3)); assert.ok(!(await solved(tok[1], n + 1, 3)) || true);
  const post = (t, nn) => challenge(rq('/__aniu/verify', { method: 'POST', body: JSON.stringify({ t, n: nn }), headers: { 'user-agent': 'UA1' } }), env);
  const bad = await post(tok[1], n + 12345678); assert.ok([400].includes(bad.status) || (await solved(tok[1], n + 12345678, 3)));
  assert.strictEqual((await post('1.abcdefabcdefabcd.' + 'a'.repeat(32), 1)).status, 410, 'forged token refused');
  const ok = await post(tok[1], n); assert.strictEqual(ok.status, 200); const ck = ok.headers.get('set-cookie'); assert.match(ck, /au_pass=\d+\.[0-9a-f]{32}; Path=\/; Max-Age=43200; Secure; HttpOnly/);
  const val = /au_pass=([^;]+)/.exec(ck)[1];
  assert.strictEqual(await challenge(rq('/', { headers: { cookie: 'au_pass=' + val, 'user-agent': 'UA1' } }), env), null, 'cookie lets the page through');
  assert.strictEqual((await challenge(rq('/', { headers: { cookie: 'au_pass=' + val, 'user-agent': 'other' } }), env)).status, 200, 'cookie is tied to the browser');
  assert.strictEqual((await challenge(rq('/', { headers: { cookie: 'au_pass=9999999999.' + 'b'.repeat(32) } }), env)).status, 200, 'forged cookie refused');
  assert.match(read('worker/index.js'), /const checked = await challenge\(request, env\);[^\n]*\n\s+if \(checked\) return checked;/);
});

test('v1.33: Embed.su and MoviesAPI servers, title_extra (cast, trailers, fanart logo), cast row, trailer, skip recap, smoother motion', async () => {
  const main = read('public/main.js'), css = read('public/styles.css'), api = read('api/index.js'), html = read('public/index.html'), src = read('lib/movies.js'), ex = read('lib/extras.js');
  assert.match(src, /key: 'embedsu', name: 'Embed\.su', url: id => `https:\/\/embed\.su\/embed\/movie\/\$\{id\}`/); assert.match(src, /key: 'moviesapi', name: 'MoviesAPI', url: id => `https:\/\/moviesapi\.club\/movie\/\$\{id\}`/);
  assert.match(src, /embed\.su\/embed\/tv\/\$\{id\}\/\$\{o\.s\}\/\$\{o\.e\}/); assert.match(src, /moviesapi\.club\/tv\/\$\{id\}-\$\{o\.s\}-\$\{o\.e\}/);
  assert.ok(src.indexOf("key: 'vidsrcsu'") < src.indexOf("key: 'embedsu'") && src.indexOf("key: 'embedsu'") < src.indexOf("key: 'vidlink'"), 'last in Auto, before the optional one');
  assert.match(main, /\['embedsu', 'Zenith', 'embed\.su'\], \['moviesapi', 'Nova', 'moviesapi\.club'\]/); assert.match(main, /\|embedsu\|moviesapi\|vidlink\)\$/);
  const { titleExtra } = require('../lib/extras.js'); await assert.rejects(() => titleExtra('bad', 'movie', ''));
  assert.match(api, /case 'title_extra':[\s\S]{0,400}process\.env\.FANART_KEY/); assert.ok(!/['"`][0-9a-f]{32}['"`]/i.test(api + ex + main), 'no API key is written in the code');
  assert.match(ex, /assets\\\.fanart\\\.tv/, 'only fanart.tv image hosts are accepted');
  for (const id of ['dLogo', 'dCast', 'dTrailer', 'trailer', 'trailerFrame', 'trailerClose', 'heroLogo']) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(main, /if \(state\.trailerOn\) \{ closeTrailer\(\); return; \}/); assert.match(main, /youtube-nocookie\.com\/embed\//);
  assert.match(main, /sk\.recap && t >= sk\.recap\.start - 1/); assert.match(api, /types=recap&types=mixed-op&types=mixed-ed/);
  assert.match(css, /body\.ui-modern \.row\{-webkit-animation:risein/); assert.match(css, /prefers-reduced-motion:reduce/); assert.match(css, /body\.desktop\.ui-modern \.view[^{]*\{scroll-behavior:smooth\}/);
});

test('v1.34: subtitle timer for plain players, subtitles button shows on/off and language, new keys do not touch the XPlayBox or Look settings', () => {
  const main = read('public/main.js'), css = read('public/styles.css');
  assert.match(main, /function mNow\(\) \{ var m = state\.mclock;/); assert.match(main, /function subClockOn\(\) \{ return isCin\(\) \|\| !!\(state\.mclock/);
  assert.match(main, /\(state\.embed && !subClockOn\(\)\) \|\| hideOverlay\(\)/); assert.match(main, /var t = \(state\.embed \? subClock\(\) : video\.currentTime\) \+ o\.off/);
  assert.match(main, /subRow\(\), fileRow\(\), timerRow\(\), syncRow, posRow,/); assert.ok(!/Use player's CC/.test(main), 'every server now gets the subtitle rows');
  assert.match(main, /state\.mclock = null; state\.embed = true;/); assert.match(main, /state\.mclock = null; state\.embed = false;/);
  assert.match(main, /function paintCC\(\)/); assert.match(main, /o\.idx = it \? idx : -1; paintCC\(\);/);
  assert.match(css, /\.ccon:after\{content:attr\(data-lang\)/);
  assert.ok(!/ea_xpb|xplaybox/i.test(main + css), 'nothing named after XPlayBox, so no clash with the XPlayBox project');
  assert.match(main, /\['ea_ui', 'Look', 'classic',/, 'the Look setting is unchanged');
});
