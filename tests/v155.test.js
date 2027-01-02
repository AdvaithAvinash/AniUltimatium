'use strict';
// v1.55: CineSrc's own servers fail now and then (500 on its script files): a talking player silent for 10 s is skipped, and a server that failed goes last for 30 minutes.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');

test('a player that always reports back and says nothing for 10 s (12 s on TVs) in Auto did not load: next server', () => {
  assert.match(main, /\? \(IS_TV \? 12000 : 10000\) : 30000\);/);
  assert.match(main, /srvFail\(curKey\(\)\); state\.embedIdx = \(state\.embedIdx \|\| 0\) \+ 1; var nx = state\.embeds\[state\.embedIdx\]; toast\(srvName\(state\.embedName\) \+ ' did not load — trying '/);
});

test('a server that failed in Auto goes to the end for 30 minutes; playing clears it; a picked server is never reordered', () => {
  assert.match(main, /function srvDown\(key\) \{ var t = srvFails\(\)\[key\]; return !!t && Date\.now\(\) - t < 30 \* 60000; \}/);
  assert.match(main, /return list\.filter\(function \(x\) \{ return !srvDown\(x\.key\); \}\)\.concat\(list\.filter\(function \(x\) \{ return srvDown\(x\.key\); \}\)\);/);
  assert.match(main, /if \(state\.mvia && state\.mvia !== 'auto'\) return list;/);
  assert.equal((main.match(/srvFail\(curKey\(\)\)/g) || []).length, 3, 'all three ways of giving up on a server record it');
  assert.match(main, /r\.s = 'ok'; srvOk\(curKey\(\)\);/);
});
