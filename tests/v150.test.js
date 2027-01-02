'use strict';
// v1.50: Auto shows a "checking sources" card (codenames; spinner, cross, tick) for anime and for movie/TV servers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
const main = read('main.js'), html = read('index.html'), css = read('styles.css');

test('checking card: its own element in the player (the centre message is hidden over hosted players), states drawn with CSS only', () => {
  assert.match(html, /<iframe id="embedFrame"[^\n]*\n    <div id="chk" aria-live="polite"><\/div>/);
  for (const st of ['check', 'no', 'ok', 'open', 'skip']) assert.match(css, new RegExp('#chk \\.ck-' + st + '\\b'), st);
  assert.match(css, /#chk\{[^}]*pointer-events:none/, 'never in the way of the remote or the player');
  assert.doesNotMatch(css.split('/* Auto: the "checking sources" card')[1], /\bgap:/, 'no flex gap (Tizen 4)');
});

test('anime Auto: rows in SourceIQ order, marked from the backend trace; the winner gets the tick; Capella last resort joins the card', () => {
  assert.match(main, /if \(!movie && !ED_LITE && \(!state\.via \|\| state\.via === 'auto'\)\) chkAnimeStart\(keepVia\);/);
  assert.match(main, /chkOpen\('anime', 'Checking sources', iqOrder\(\)\.split\(','\)\.map\(function \(k\) \{ return SRC_NAMES\[k\] \|\| k; \}\)\)/);
  assert.match(main, /chkTrace\(d\.trace, d\.key\); if \(d\.key\) chkSet\(SRC_NAMES\[d\.key\] \|\| d\.key, 'start'\);/, 'found: starting, not yet ticked');
  assert.match(main, /chkSet\(pn, 'ok'\); chkDone\('Playing on ' \+ pn, true\);/, 'the tick comes when the picture plays');
  assert.match(main, /if \(r\.s === 'start' \|\| r\.s === 'ok'\) r\.s = 'fail';/, 'a stream that did not play here is crossed, the same card goes on');
  assert.match(main, /if \(t\.k === winner\) chkSet\(n, 'ok'\);\s*else if \(t\.kind === 'cancelled'\) chkSet\(n, 'skip'\);/);
  assert.match(main, /chkSet\('Capella', 'check'\)/); assert.match(main, /chkSet\('Capella', 'ok'\); chkDone\('Playing on Capella', true\)/);
  assert.match(main, /chkDone\('No source has this episode', false\)/);
});

test('movie Auto: one row per server (codenames); a server gets the tick only when it reports the video length; silent players are "opened", not "found"', () => {
  assert.match(main, /if \(!state\.mvia \|\| state\.mvia === 'auto'\) chkOpen\('movie', 'Checking servers', elist\.map\(function \(x\) \{ return x\.key === 'custom' \? x\.name : srvName\(x\.name\); \}\)\);/);
  assert.match(main, /if \(state\.cin && \(state\.cin\.d > 0 \|\| state\.embedMoved\)\) \{ r\.s = 'ok'; srvOk\(curKey\(\)\); chkDone\('Playing on ' \+ r\.n, true\); return; \}/);
  assert.match(main, /chk\.rows\.forEach\(function \(r, j\) \{ if \(j < i && r\.s !== 'ok'\) r\.s = 'no'; \}\);/, 'servers passed over are crossed');
  assert.match(main, /var r = chk\.rows\[oi\]; if \(r\) r\.s = 'open';/);
  assert.match(main, /fetch\(url\.split\('\?'\)\[0\] \+ '\.json'\)[\s\S]{0,200}j\.available !== false\) return;/, 'Capella in Auto: BeamCube is asked first');
});

test('the card closes with the player and on a new title, and is never shown for a server or source the viewer picked', () => {
  assert.match(main, /state\.token\+\+; abortSources\(\); dropPrefetch\(\); chkClose\(\);/);
  assert.match(main, /state\.capTried = false; state\.hardFb = null; chkClose\(\); \}/);
});
