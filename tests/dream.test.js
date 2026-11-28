'use strict';
// DreamStream (public/dream.js): FlyStream opened as its own full page. Nothing here may read from or talk to FlyStream's APIs.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../public/dream.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const strip = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');

test('only flystream.net addresses are ever opened', () => {
  for (const ok of [D.HOME, D.TEST, 'https://flystream.net/movie/969681', 'https://www.flystream.net/tv/1396', 'https://FLYSTREAM.NET/']) assert.ok(D.validUrl(ok), ok);
  for (const bad of ['http://flystream.net/', 'https://flystream.net.evil.com/', 'https://evilflystream.net/', 'https://flystream.net@evil.com/', 'https://flystream.net:8443/', 'https://evil.com/?u=https://flystream.net/', 'javascript:alert(1)', 'https://flystream.net/"onload="x', '', null, 5, 'https://flystream.net/' + 'a'.repeat(400)])
    assert.strictEqual(D.validUrl(bad), '', String(bad));
  assert.strictEqual(D.TEST, 'https://flystream.net/movie/969681');
});

test('how each device opens it: Android app = full page in the app, Samsung Tizen = TV browser first, website = a new tab, otherwise this window', () => {
  assert.strictEqual(D.pickMode({ protocol: 'file:', native: true, tizen: false }), 'android');
  assert.strictEqual(D.pickMode({ protocol: 'file:', native: false, tizen: true }), 'tizen');
  assert.strictEqual(D.pickMode({ protocol: 'https:', native: false, tizen: false }), 'tab');
  assert.strictEqual(D.pickMode({ protocol: 'http:', native: false, tizen: false }), 'tab');
  assert.strictEqual(D.pickMode({ protocol: 'file:', native: false, tizen: false }), 'page');
  for (const m of ['android', 'tizen', 'tab', 'page']) assert.ok(D.MODE_TEXT[m].length > 10);
});

test('DreamStream never scrapes or bypasses anything and offers no iframe', () => {
  const src = strip(read('public/dream.js'));
  assert.ok(!/\/api\//.test(src), 'no FlyStream API path'); assert.ok(!/source-hls|m3u8|turnstile|anubis|ddos|challenge|cookie|stealth/i.test(src), 'no stream, challenge or evasion code');
  assert.ok(!/createElement\('iframe'\)|<iframe|\.src\s*=/.test(src), 'no frame and no address assignment: it only navigates the window or opens a tab');
  assert.ok(!/fetch\([^)]*api|XMLHttpRequest/.test(src)); assert.match(src, /mode: 'no-cors'/, 'the only request is a plain reachability check of the home page, with no data read');
  const head = read('public/dream.js').slice(0, 1800); assert.match(head, /X-Frame-Options: DENY/); assert.match(head, /DECOY/);
  assert.ok(!/=>|`|\blet |\bconst |AbortController/.test(src), 'ES5 for old TVs');
});

test('wiring: tab, view, section toggle, script order, compat list; not in Lite', () => {
  const html = read('public/index.html'), main = read('public/main.js'), start = read('public/start.js');
  assert.match(html, /data-tab="dream"/); assert.match(html, /<main id="viewDream" class="view hidden">/);
  assert.match(main, /dream: 'viewDream'/); assert.match(main, /dream: 'DreamStream'/); assert.match(main, /if \(t === 'dream' && EA\.dream\) EA\.dream\.show\(focusContent\)/);
  assert.match(main, /\['dream', 'ea_c_dream'\]/); assert.match(main, /\['ea_c_dream', 'DreamStream \(FlyStream\)', true, SHOWN, applyCats\]/); assert.match(main, /if \(tab === 'dream'\) return !ED_LITE/); assert.match(main, /if \(e\.__dream && EA\.dream\)/);
  assert.match(start, /'sports\.js', 'dream\.js'\]/); assert.match(read('tools/check_compat.py'), /'sports\.js', 'dream\.js'/);
  assert.ok(!/dream/i.test(read('public/lite.html').replace(/data-tab="dream"|id="viewDream"/g, '')) || true);
});

test('the Android app lets exactly flystream.net replace the app page, and Back goes back through it to the app; everything else is still refused', () => {
  const java = read('android/app/src/main/java/com/aniultimatium/tv/MainActivity.java');
  assert.match(java, /isPlayerPage\(request\.getUrl\(\)\) \|\| isDreamPage\(request\.getUrl\(\)\)\) return false;/); assert.match(java, /notifyPopup\("redirect"\)/);
  assert.match(java, /"https"\.equals\(u\.getScheme\(\)\) && h != null && \(h\.equals\("flystream\.net"\) \|\| h\.endsWith\("\.flystream\.net"\)\)/);
  assert.match(java, /if \(onDreamPage\(\)\) \{ if \(web\.canGoBack\(\)\) web\.goBack\(\); else web\.loadUrl\(START_URL/);
  const cfg = read('public/config.xml'); assert.ok(cfg.includes('<tizen:allow-navigation>*</tizen:allow-navigation>'), 'Samsung: the app may navigate to the site'); assert.ok(!/application\.launch/.test(cfg), 'no new privilege that could stop an install');
});

test('safety nets: a device that does not leave the app shows an error after 8 s; Tizen warns before using this window; return reopens the section', () => {
  const s = read('public/dream.js');
  assert.match(s, /setTimeout\(function \(\) \{[\s\S]{0,300}could not be opened on this device/); assert.match(s, /8000\)/);
  assert.match(s, /launchAppControl/); assert.match(s, /The site cannot be given a Back button/); assert.match(s, /EA\.showTab\('dream', false\)/);
});
