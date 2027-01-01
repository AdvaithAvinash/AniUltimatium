'use strict';
// v1.52: Search works with the Samsung on-screen keyboard; Modern is lighter on TVs.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');

test('Samsung keyboard: Done (65376) searches like OK, Cancel (65385) closes it; change events and a light check catch text sent without events', () => {
  assert.match(main, /if \(k === KEY\.ENTER \|\| k === 65376\) \{ e\.preventDefault\(\); ae\.blur\(\); if \(ae\.id === 'searchInput'\) \{ clearTimeout\(state\.searchTimer\); sxKick\(true\); \} return; \}/);
  assert.match(main, /k === KEY\.BACK \|\| k === KEY\.ESC \|\| k === 65385\)/);
  assert.match(main, /\$\('searchInput'\)\.addEventListener\('change', function \(\) \{ sxKick\(true\); \}\);/);
  assert.match(main, /addEventListener\('focus', function \(\) \{ clearInterval\(state\.sxPoll\); state\.sxPoll = setInterval\(function \(\) \{ sxKick\(false\); \}, 600\); \}\);/);
  assert.match(main, /addEventListener\('blur', function \(\) \{ clearInterval\(state\.sxPoll\); sxKick\(true\); \}\);/);
  assert.match(main, /if \(v === state\.sxLast\) return;/, 'the same text is not searched twice');
  assert.match(main, /function runSearch\(\) \{\n    state\.sxLast = \$\('searchInput'\)\.value;/);
});

test('TVs: no frosted glass, no blurred or zooming backgrounds, no shimmer, a plain ring on the focused poster, and only the zoom is animated', () => {
  const tv = css.split('/* TVs (Samsung, Android TV, v1.52)')[1];
  assert.ok(tv, 'TV block present');
  assert.match(tv, /body\.tv \*,body\.tv \*:before,body\.tv \*:after\{-webkit-backdrop-filter:none!important;backdrop-filter:none!important\}/);
  assert.match(tv, /body\.tv #dBg\{-webkit-filter:none!important;filter:none!important/);
  assert.match(tv, /body\.tv #heroBg:not\(\.slin\),body\.tv\.ui-cine #heroBg:not\(\.swap\):not\(\.slin\)\{-webkit-animation:none!important;animation:none!important\}/);
  assert.match(tv, /body\.tv \.card\.focused \.poster\{box-shadow:0 0 0 \.18rem #fff!important\}/);
  assert.match(tv, /transition:transform \.16s ease-out!important/);
  assert.match(tv, /body\.tv \.card \.poster\{-webkit-transition:none!important;transition:none!important\}/);
  assert.match(main, /dur = IS_TV \? Math\.min\(260,/);
});
