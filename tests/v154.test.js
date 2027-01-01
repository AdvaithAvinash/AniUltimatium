'use strict';
// v1.54: Auto moves on from a player that finds no video; add-ons stay out of Auto; a seconds counter on the card; Alternate Modern with AtlanticTV's light.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');

test('Auto never asks your own add-ons (only the "Your add-ons" server does); their errors show only there, in plain words', () => {
  assert.match(main, /addons: state\.mvia === 'addon' \? addonsParam\(\) : '', cinepro: state\.mvia === 'addon' \? cineproUrl\(\) : '' \}/);
  assert.match(main, /if \(movie && d\.addonError && state\.mvia === 'addon'\) toast\('Your add-ons: '/);
  assert.doesNotMatch(main, /toast\('Add-on: ' \+ d\.addonError\)/);
});

test('a player that talks but has no video in 20 s (25 s on TVs) is crossed and the next server starts; CineSrc no longer gets 2.5 minutes', () => {
  assert.match(main, /toast\(srvName\(state\.embedName\) \+ ' did not find the video — trying ' \+ srvName\(nv\.name\)\); startEmbed\(nv\.url\);/);
  assert.match(main, /var stallMs = 60000;/);
  assert.doesNotMatch(main, /150000/);
});

test('the card counts the seconds on the row being checked (never looks frozen)', () => {
  assert.match(main, /var sec = rows\[i\]\.t0 \? Math\.floor\(\(Date\.now\(\) - rows\[i\]\.t0\) \/ 1000\) : 0;/);
  assert.match(main, /\(sec >= 2 \? ' ' \+ sec \+ 's' : ''\)/);
});

test('Alternate Modern: AtlanticTV proportions and light (65% banner, fade into the page, light glow, transparent side bar, Top 10 picture on the right)', () => {
  const v = css.split('/* ===== Alternate Modern v1.54')[1];
  assert.ok(v);
  assert.match(v, /body\.ui-alt #hero\{height:65vh/);
  assert.match(v, /radial-gradient\(46% 36% at 50% 63%,rgba\(0,0,0,\.34\),rgba\(0,0,0,0\) 100%\)/);
  assert.match(v, /radial-gradient\(120% 90% at 50% 0,rgba\(233,238,245,\.08\)/);
  assert.match(v, /body\.ui-alt #nav\{background:transparent!important\}/);
  assert.match(v, /body\.ui-alt \.row\.top10 \.card \.poster\{position:absolute;top:0;right:0;bottom:0;width:10rem/);
  assert.match(css, /body\.ui-alt \.row\.top10 \.card \.rank\{top:auto;bottom:auto;left:auto;right:auto;letter-spacing:0\}/);
});
