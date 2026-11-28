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
  const w = read('worker/index.js'); assert.match(w, /import \{ guard \} from '\.\/guard\.mjs'/); assert.match(w, /const blocked = guard\(request, env\);[^\n]*\s+if \(blocked\) return blocked;\s+return env\.ASSETS\.fetch\(request\);/);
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
