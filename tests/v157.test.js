'use strict';
// v1.57: Magnet Player (AniUltimatium Special): magnets sent from the phone, saved under a chosen name, managed and played.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const main = read('public/main.js'), html = read('public/index.html'), add = read('public/add.html'), api = read('api/index.js');

test('tab, page, "Save this magnet as" dialog and a Settings switch exist', () => {
  assert.match(html, /<button class="tab focusable" data-tab="magnet"><\/button>/);
  assert.match(html, /<main id="viewMagnet" class="view hidden">/);
  assert.match(html, /<h3 id="mgAskTitle">Save this magnet as<\/h3>/);
  for (const id of ['mgPhone', 'mgType', 'mgSort', 'mgSrv', 'mgList', 'mgAskName', 'mgAskSave', 'mgAskPlay', 'mgAskCancel']) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(main, /\['ea_c_magnet', 'Magnet Player', true, SHOWN, applyCats\]/);
  assert.match(main, /magnet: 'viewMagnet'/);
});

test('the phone sends the magnet through the pairing box (validated), the TV asks the name and saves it', () => {
  assert.match(add, /var TABS = \{ magnet: \['tG', 'fG'\],/);
  assert.match(add, /else if \(kind === 'magnet'\) \{ body\.magnet = \$\('mg'\)\.value\.trim\(\);/);
  assert.match(api, /if \(!\/\^magnet:\\\?\/i\.test\(magnet\) \|\| !\/xt=urn:btih:\(\[0-9a-f\]\{40\}\|\[a-z2-7\]\{32\}\)\/i\.test\(magnet\)\) throw bad/);
  assert.match(main, /if \(r\.status !== 'ok' \|\| !r\.playlist \|\| \(r\.playlist\.type !== 'magnet' && r\.playlist\.type !== 'link'\)\) return;/);
  assert.match(main, /if \(r\.playlist\.type === 'link'\) linkAsk\(r\.playlist\.url, r\.playlist\.name\); else magnetAsk\(r\.playlist\.magnet, r\.playlist\.name\);/);
});

test('plays with debrid, then your streaming server (largest video file), then peer-to-peer in the page; says so when none is possible', () => {
  assert.match(main, /if \(d\) ways\.push\('debrid'\); if \(engineKind\(\)\) ways\.push\('engine'\); if \(srv\) ways\.push\('server'\); if \(wtOk\(\)\) ways\.push\('page'\);/);
  assert.match(main, /fetch\(srv \+ '\/' \+ x\.hash \+ '\/create'/);
  assert.match(main, /This device cannot play magnets by itself/);
  assert.match(api, /case 'magnet_play':[\s\S]{0,900}debrid\.resolve\(auth, \{ infoHash: hash/);
  assert.match(main, /if \(a\.magnet\) \{ state\.liteList = \[\]; state\.liteChosen = null; magnetStart\(a, tk, startAt \|\| 0\); return; \}/);
});

test('list management: rename, delete (OK twice), four sort orders, resume time kept with the magnet (not in History)', () => {
  assert.match(main, /var MG_SORT = \[\['new', 'Newest first'\], \['old', 'Oldest first'\], \['az', 'Name A–Z'\], \['recent', 'Last watched'\]\];/);
  assert.match(main, /if \(!e\.__mgsure\) \{ e\.__mgsure = 1; e\.textContent = 'OK again to delete';/);
  assert.match(main, /if \(a && a\.magnet\) \{ magnetTime\(a\.magnet\.hash, time, dur\); return; \}/);
  assert.match(main, /if \(!keepVia && !a\.direct && !a\.magnet\) \{ addHist\(a, ep\);/);
});

test('magnet parsing: hex and base32 hashes, display name', () => {
  const src = main.slice(main.indexOf('  function parseMagnet(m) {'), main.indexOf('  function magnets() {'));
  const parseMagnet = new Function(src + 'return parseMagnet;')();
  const a = parseMagnet('magnet:?xt=urn:btih:DD8255ECDC7CA55FB0BBF81323D87062DB1F6D1C&dn=Big+Buck+Bunny');
  assert.equal(a.hash, 'dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c'); assert.equal(a.dn, 'Big Buck Bunny');
  const b = parseMagnet('magnet:?xt=urn:btih:3WBFL3G4PSSV7MF37AJSHWDQMLNR63I4');        // the same hash in base32
  assert.equal(b.hash, 'dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c');
  assert.equal(parseMagnet('https://example.com'), null);
});
