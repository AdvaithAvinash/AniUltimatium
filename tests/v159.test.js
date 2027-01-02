'use strict';
// v1.59: the torrent engine built into the apps (Samsung P2P package as a Tizen background service, Android native), used by the Magnet Player.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const main = read('public/main.js');

test('Samsung: the normal package has no engine; the P2P package declares the service (Tizen 5+) and carries the bundled engine', () => {
  execFileSync('python3', [path.join(root, 'tools/build_wgt.py')], { stdio: 'ignore' });
  execFileSync('python3', [path.join(root, 'tools/build_wgt.py'), '--p2p'], { stdio: 'ignore' });
  const list = w => execFileSync('unzip', ['-l', path.join(root, w)]).toString();
  const cfg = w => execFileSync('unzip', ['-p', path.join(root, w), 'config.xml']).toString();
  assert.doesNotMatch(list('Aniultimatium.wgt'), /engine\/ani-engine\.cjs/); assert.doesNotMatch(cfg('Aniultimatium.wgt'), /tizen:service/);
  assert.match(list('Aniultimatium-P2P.wgt'), /engine\/ani-engine\.cjs/);
  const c = cfg('Aniultimatium-P2P.wgt');
  assert.match(c, /<tizen:service id="oXabc12345\.AniEngine" type="ui" auto-restart="false" on-boot="false">\s*<tizen:content src="engine\/ani-engine\.cjs"\/>/);
  assert.match(c, /http:\/\/tizen\.org\/feature\/web\.service/); assert.match(c, /privilege\/application\.launch/); assert.match(c, /required_version="5\.0"/);
  assert.match(c, /id="oXabc12345\.EnglishAnime" package="oXabc12345"/, 'same app id: installs over the normal app');
});

test('the bundled engine has the Tizen service entry points and answers only this device', () => {
  const e = require(path.join(root, 'public/engine/ani-engine.cjs'));
  for (const k of ['onStart', 'onRequest', 'onExit', 'start', 'stop']) assert.equal(typeof e[k], 'function', k);
  assert.match(read('engine/ani-engine.js'), /if \(!loopback\(req\)\) return send\(res, 403/);
  assert.match(read('engine/ani-engine.js'), /'Access-Control-Allow-Private-Network': 'true'/);
});

test('Magnet Player: the built-in engine is tried after debrid; Samsung starts the service by app control, Android through the bridge; a computer is offered the engine download', () => {
  assert.match(main, /if \(window\.AniNative && typeof window\.AniNative\.torrentEngine === 'function'\) return 'android';/);
  assert.match(main, /tizen\.application\.launchAppControl\(new tizen\.ApplicationControl\('http:\/\/tizen\.org\/appcontrol\/operation\/default'\), id,/);
  assert.match(main, /fetch\(base \+ '\/' \+ x\.hash \+ '\/create', \{ method: 'POST'/);
  assert.match(main, /url: base \+ '\/' \+ x\.hash \+ '\/auto'/);
  assert.match(main, /<a href="engine\/ani-engine\.cjs" download>AniUltimatium engine<\/a>/);
});
