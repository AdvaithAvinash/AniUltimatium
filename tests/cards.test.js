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
  assert.match(main, /function cardInfo\(c\)[\s\S]{0,200}if \(!a \|\| c\.__info \|\| c\.__cont \|\| c\.__hist \|\| hasCls\(c, 'wcard'\) \|\| hasCls\(c, 'acard'\)\) return;/);
  assert.match(css, /\.card\.focused \.cinfo\{[^}]*transition-delay:\.5s/);
  assert.match(css, /body\.desktop \.card:hover \.cinfo\{/);
  assert.match(css, /\.ci-d\{[^}]*-webkit-line-clamp:3/);
});

test('Modern top bar: main tabs and tools are grouped only in the Modern look; hidden-tab checks still find grouped tabs', () => {
  assert.match(main, /function groupTabs\(\) \{\s*var tabs = \$\('tabs'\); if \(!UI_CINE \|\| !tabs \|\| tabs\.querySelector\('\.tg'\)\) return;/);
  assert.match(main, /var MAIN_TABS = \{ home: 1, movies: 1, tv: 1, live: 1, sports: 1 \};/);
  assert.match(main, /e\.offsetParent === null && !\$\('tabs'\)\.contains\(e\)/);
  assert.doesNotMatch(main, /\$\('tabs'\)\.firstChild/, 'the first child is a group now, not a tab');
  assert.match(css, /body\.ui-cine \.tg-main\{margin:0 auto\}/);
  assert.doesNotMatch(css.split('Modern, streaming-site layout')[1], /\.tg\{[^}]*neoDrop/, 'the pills must not reuse the centred bar\'s translate(-50%) animation');
});

test('Airing this week: one cached AniList request, day chips by OK, Premiere / Finale tags, no second airing badge', () => {
  assert.match(main, /store\.get\('ea_airc', null\)[\s\S]{0,120}Date\.now\(\) - c\.t < 30 \* 60000/);
  assert.match(main, /airingSchedules\(airingAt_greater:\$a,airingAt_lesser:\$b,sort:TIME\)\{episode airingAt media/);
  assert.match(main, /if \(e\.__achip\) \{ e\.__achip\(\); return; \}/);
  assert.match(main, /var tag = x\.ep === 1 \? 'Premiere' : x\.total && x\.ep === x\.total \? 'Finale' : '';/);
  assert.match(main, /a\.kind !== 'anime' \|\| hasCls\(c, 'acard'\)\) return;/);
  assert.match(main, /if \(i === 0 && \(UI_CINE \|\| UI_ALT\) && state\.mode === 'anime'\) addAiringRow\(\);/);
});
