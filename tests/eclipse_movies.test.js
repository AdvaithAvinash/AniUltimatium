'use strict';
// Eclipse on the movie / TV side: Streambert's players (github.com/truelockmc/streambert), and the TV player page on the TV apps.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');
const mv = fs.readFileSync(path.join(__dirname, '..', 'lib', 'movies.js'), 'utf8');

test('Streambert players (channels named Eclipse 1..5): VidSrc (vsembed.su) first, all of them as channels, movie and TV addresses; Aether (refuses frames) left out', () => {
  assert.match(mv, /\{ key: 'streambert', name: 'Streambert', url: id => `https:\/\/vsembed\.su\/embed\/movie\/\$\{id\}\?autoplay=1`, feeds: id => \[\['Eclipse 1'/);
  assert.match(mv, /\{ key: 'streambert', name: 'Streambert', url: \(id, o\) => `https:\/\/vsembed\.su\/embed\/tv\/\$\{id\}\/\$\{o\.s\}\/\$\{o\.e\}\?autoplay=1`/);
  for (const h of ['vidnest.fun', 'vidfast.vc', 'embed.vidrift.net', 'player.vidlove.cc']) assert.ok(mv.split("key: 'streambert'")[1].indexOf(h) > 0, h);
  assert.doesNotMatch(mv, /aether\.ist/);
  assert.match(mv, /if \(e\.feeds\) o\.feeds = e\.feeds\(id, opts\); return o;/);
});

test('the app calls it Eclipse, and on a TV app opens the website\'s TV player page with the channels', () => {
  assert.match(main, /\['streambert', 'Eclipse', 'streambert'\]/);
  assert.match(main, /function onTvApp\(\) \{ return !\/\^https\?:\$\/\.test\(location\.protocol\); \}/);
  assert.match(main, /if \(!e \|\| !TV_PAGE\[e\.key\] \|\| !onTvApp\(\) \|\| !\(e\.feeds && e\.feeds\.length\)\) return false;/);
  assert.match(main, /var TV_PAGE = \{ streambert: 1,/);
  assert.match(main, /'\/player\.html\?f=' \+ encodeURIComponent\(JSON\.stringify\(e\.feeds\.slice\(0, 40\)\)\) \+ '&i=0&t='/);
  assert.match(main, /if \(tvPlayerPage\(elist\[0\], a, ep\)\) return;/);
});

test('sources() hands the channels out with the chosen Eclipse embed', async () => {
  const movies = require('../lib/movies');
  const realFetch = global.fetch;
  global.fetch = async () => { throw new Error('offline'); };
  try {
    const r = await movies.sources({ id: 'tt1375666', tmdb: '27205', title: 'Inception', via: 'streambert' });
    assert.equal(r.embeds[0].key, 'streambert');
    assert.equal(r.embeds[0].url, 'https://vsembed.su/embed/movie/27205?autoplay=1');
    assert.deepEqual(r.embeds[0].feeds.map(f => f[0]), ['Eclipse 1', 'Eclipse 2', 'Eclipse 3', 'Eclipse 4', 'Eclipse 5'], 'channels named by codename, not by player');
    assert.match(r.embeds[0].feeds[1][1], /vidnest\.fun/);
    const tv = await movies.sources({ id: 'tt0903747', tmdb: '1396', type: 'series', s: '2', e: '3', title: 'Breaking Bad', via: 'streambert' });
    assert.equal(tv.embeds[0].feeds[1][1], 'https://vidnest.fun/tv/1396/2/3');
  } finally { global.fetch = realFetch; }
});
