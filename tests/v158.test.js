'use strict';
// v1.58: direct links next to magnets: sent from the phone, saved under a name, managed and played in the app's own player.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const main = read('public/main.js'), html = read('public/index.html'), add = read('public/add.html'), api = read('api/index.js');

test('phone page "Video link" tab, validated by the server, saved on the TV after "Save this link as"', () => {
  assert.match(add, /link: \['tL', 'fL'\]/);
  assert.match(add, /else if \(kind === 'link'\) \{ body\.url = \$\('lk'\)\.value\.trim\(\);/);
  assert.match(api, /\} else if \(b\.kind === 'link'\) \{[\s\S]{0,300}data = \{ type: 'link', url, name \};/);
  assert.match(main, /\$\('mgAskTitle'\)\.textContent = 'Save this link as';/);
  assert.match(html, /<div id="lnList"><\/div>/);
});

test('links play in the app\'s own player with resume, stay out of History, and can be renamed, deleted and sorted', () => {
  assert.match(main, /play\(\{ id: 'link:' \+ id, kind: 'movie', title: x\.name, direct: x\.url, linkId: id \}, 1, x\.t \|\| 0\);/);
  assert.match(main, /if \(a && a\.linkId\) \{ linkTime\(a\.linkId, time, dur\); return; \}/);
  assert.match(main, /if \(e\.__lnplay\) \{ linkPlay\(e\.__lnplay\); return; \}/);
  assert.match(main, /ll = magnetSorted\(links\(\)\);/);
  assert.match(main, /if \(!e\.__mgsure\) \{ e\.__mgsure = 1; e\.textContent = 'OK again to delete';[\s\S]{0,200}saveLinks\(links\(\)\.filter/);
});

test('a name is suggested from the file name, or the site when the file name says nothing', () => {
  const src = main.slice(main.indexOf('  function linkName(u) {'), main.indexOf('  function linkPlay(id) {'));
  const hostOf = u => String(u || '').replace(/^\w+:\/\//, '').split('/')[0];
  const linkName = new Function('hostOf', src + 'return linkName;')(hostOf);
  assert.equal(linkName('https://cdn.example.com/films/Big_Buck_Bunny.mp4?x=1'), 'Big Buck Bunny');
  assert.equal(linkName('https://cdn.example.com/hls/master.m3u8'), 'cdn.example.com');
});
