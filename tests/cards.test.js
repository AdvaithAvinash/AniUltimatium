'use strict';
// Poster info panel (hover / focus) and the round (+) My List button on every poster card.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');

test('every poster gets a (+) button that shows ✓ for shows in My List; Continue/History cards keep their ✕', () => {
  assert.match(main, /else if \(!extra \|\| !extra\.noAdd\) p\.appendChild\(el\('button', 'cadd' \+ \(inList\(a\) \? ' on' : ''\), addMark\(a\)\)\)/);
  assert.match(main, /function addMark\(a\) \{ return inList\(a\) \? '<b class="cadd-on">&#10003;<\/b>' : ic\('plus'\); \}/);
});

test('(+) works by click, by the Yellow key and by "+" on a focused poster, and repaints every copy of that show', () => {
  assert.match(main, /var ca = up\(e\.target, 'cadd'\);\s*if \(ca\) \{ cardAdd\(up\(ca, 'card'\)\); return; \}/);
  assert.match(main, /k === 405 \|\| k === 107 \|\| k === 187 \|\| k === 61 \|\| k === 171\) && state\.focusEl && hasCls\(state\.focusEl, 'card'\) && cardAdd\(state\.focusEl\)/);
  assert.match(main, /function cardAdd\(c\)[\s\S]{0,400}toggleList\(a\)[\s\S]{0,300}querySelectorAll\('\.card'\)/);
});

test('the info panel is built lazily (on first hover or focus), before the focus class so it fades in after a pause', () => {
  assert.match(main, /if \(hasCls\(e, 'card'\)\) cardInfo\(e\);[^\n]*\n\s*e\.className \+= ' focused';/);
  assert.match(main, /var hc = up\(e\.target, 'card'\); if \(hc\) cardInfo\(hc\);/);
  assert.match(main, /function cardInfo\(c\)[\s\S]{0,200}if \(!a \|\| c\.__info \|\| c\.__cont \|\| c\.__hist\) return;/);
  assert.match(css, /\.card\.focused \.cinfo\{[^}]*transition-delay:\.5s/);
  assert.match(css, /body\.desktop \.card:hover \.cinfo\{/);
  assert.match(css, /\.ci-d\{[^}]*-webkit-line-clamp:3/);
});
