'use strict';
// v1.56: anime is always anime (Cinemeta anime opens its AniList entry; long anime merged), FlyStream-style title page, poster zoom.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const main = fs.readFileSync(path.join(__dirname, '..', 'public', 'main.js'), 'utf8');
const css = fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'), 'utf8');

test('an anime from the movie / TV catalogue opens and plays as its AniList entry (name without filler words, same format kind, year within 1)', () => {
  assert.match(main, /function normK\(x\) \{ return normT\(x\)\.split\(' '\)\.filter\(function \(w\) \{ return w && !\/\^\(movie\|film\|the\|gekijouban\|gekijoban\)\$\/\.test\(w\); \}\)\.join\(' '\); \}/);
  assert.match(main, /if \(movie \? m\.format !== 'MOVIE' : !\/\^\(TV\|TV_SHORT\|ONA\)\$\/\.test\(m\.format \|\| ''\)\) return false;/);
  assert.match(main, /if \(y && a\.year && Math\.abs\(y - a\.year\) > 1\) return false;/);
  assert.match(main, /return cmGet\('\/meta\/' \+ \(isTv\(a\) \? 'series' : 'movie'\) \+ '\/' \+ encodeURIComponent\(a\.id\)\)\.then\(function \(d\) \{\n      var g = \(d\.meta && d\.meta\.genres\) \|\| \[\];/, 'search results have no genres: read them first');
  assert.match(main, /if \(!keepVia && isVid\(a\) && ANI_LINK\[a\.id\]\) \{ var an = ANI_LINK\[a\.id\], ap = progOf\(an\);/);
  // the same rules, run here on the names AniList and Cinemeta really use
  const normT = x => String(x || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim();
  const normK = x => normT(x).split(' ').filter(w => w && !/^(movie|film|the|gekijouban|gekijoban)$/.test(w)).join(' ');
  assert.equal(normK('One Piece The Movie: The Dead End Adventure'), normK('One Piece: Dead End Adventure'));
  assert.equal(normK('ONE PIECE FILM RED'), normK('One Piece Film: Red'));
  assert.notEqual(normK('One Piece: Stampede'), normK('One Piece: Strong World'));
});

test('anime with more than 4 TV seasons become one entry; each episode plays as its own season and episode (sources, skip times, subtitles, Capella)', () => {
  assert.match(main, /if \(!isVid\(a\) && !a\.parts\) franchise\(a\)\.then\(function \(ps\) \{ if \(ps\.length > 4 &&/);
  assert.match(main, /var r = partFor\(a, ep\), b = r\.a;/);
  assert.match(main, /var spk = partFor\(a, ep\); if \(!movie && spk\.a\.mal\) api\(\{ action: 'skip', mal: spk\.a\.mal, ep: spk\.ep \}\)/);
  assert.match(main, /var sb = partFor\(a, state\.ep\); return api\(\{ action: 'subs', anilist: sb\.a\.id, ep: sb\.ep \}\);/);
  assert.match(main, /score: a\.score, parts: a\.parts \|\| undefined \};/, 'saved titles keep their seasons');
  // partFor maths: S1 13 eps, S2 25 eps
  const parts = [{ id: 1, off: 0, episodes: 13 }, { id: 2, off: 13, episodes: 25 }, { id: 3, off: 38, episodes: 25 }];
  const pf = ep => { let p = parts[parts.length - 1]; for (const x of parts) if (ep <= x.off + (x.episodes || 1e6)) { p = x; break; } return [p.id, Math.max(1, ep - p.off)]; };
  assert.deepEqual(pf(13), [1, 13]); assert.deepEqual(pf(14), [2, 1]); assert.deepEqual(pf(30), [2, 17]); assert.deepEqual(pf(39), [3, 1]);
});

test('search: anime listed under Anime is left out of Movies / TV (same name and year); later-season entries hidden next to their first season', () => {
  assert.match(main, /return !\(ANI_LINK\[a\.id\] \|\| ys\.some\(function \(y\) \{ return !y \|\| !a\.year \|\| Math\.abs\(y - a\.year\) <= 1; \}\)\);/);
  assert.match(main, /function sxSeasons\(list\)/);
});

test('title page (Modern looks): info panel with the time the film ends, ratings row, logo fallback from Cinemeta, muted trailer behind (setting), round buttons', () => {
  assert.match(main, /rows\.push\(\['Runtime', runtimeOf\(min \+ ' min'\) \+ ' · Ends ' \+ endsAt\(min\)\]\);/);
  assert.match(main, /var lg = x\.logo \|\| x\.mlogo;/);
  assert.match(main, /\['ea_trailerbg', 'Trailer behind title pages \(Modern looks\)', true/);
  assert.match(main, /autoplay=1&mute=1&controls=0&loop=1&playlist=' \+ id/);
  assert.match(main, /function stopTrailerBg\(\)/); assert.match(main, /function closeDetail\(\) \{\n    stopTrailerBg\(\);/);
  assert.match(read('lib/extras.js'), /out\.released = m\.released \|\| null; out\.runtime = m\.runtime \|\| null;/);
  assert.match(css, /body\.ui-cine:not\(\.ed-lite\) #dPlay\.btn,body\.ui-alt #dPlay\.btn\{height:3\.6rem;padding:0 2\.4rem;border-radius:999px;background:#fff/);
  function read(f) { return fs.readFileSync(path.join(__dirname, '..', f), 'utf8'); }
});

test('posters zoom a little on focus (remote) and on mouse hover', () => {
  assert.match(css, /\.card\.focused\{-webkit-transform:scale\(1\.08\);transform:scale\(1\.08\);z-index:3\}/);
  assert.match(css, /body\.desktop \.card:hover\{-webkit-transform:scale\(1\.06\);transform:scale\(1\.06\);z-index:3\}/);
});
