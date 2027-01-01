'use strict';
// v1.53: subtitles earlier + late-subtitle replacement, no torrents, SourceIQ card on TV, Coming Soon, category posters, Modern settings sheet and banner slide, AtlanticTV-style Alternate Modern.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const main = read('public/main.js'), css = read('public/styles.css');

test('subtitles: each line shows "lead" seconds early (default 0.75 s, setting) and still ends on time', () => {
  assert.match(main, /\['ea_sublead', 'Subtitles: show each line early', 0\.75, \[\[0, 'Off \(exactly on time\)'\], \[0\.5, [^\]]*\], \[0\.75, [^\]]*\], \[1, [^\]]*\]\]/);
  assert.match(main, /if \(cues\[mid\]\.s - lead <= t\) \{ hit = mid; lo = mid \+ 1; \}/);
  assert.match(main, /if \(cues\[i\]\.e >= t\) \{ txt = cues\[i\]\.text; break; \}/, 'the end is not moved');
});

test('late player subtitles: Capella gets sub=off when AniUltimatium has subtitles; burned-in anime sources are tried last and played only if nothing else has it', () => {
  assert.match(main, /\['ea_subrep', 'Replace late player subtitles with AniUltimatium\\u2019s \(synced\)', true/);
  assert.match(main, /url\.replace\(\/\(\[\?&\]\)sub=\[\^&\]\*\/, '\$1sub=off'\)/);
  assert.match(main, /osFetchList\(go\); setTimeout\(go, 2500\); return;/, 'waits at most 2.5 s for the subtitle list');
  assert.match(main, /if \(!movie && d\.hardsub && d\.key && subRep\(\) && !state\.hardFb/);
  assert.match(main, /var hf = state\.hardFb; state\.hardFb = null; state\.hardUsed = true;/);
});

test('Coming Soon: AniList not-yet-released anime; movies / TV from Simkl calendar through the server (IMDb ids only, premieres for TV, most anticipated first)', () => {
  assert.match(main, /status:NOT_YET_RELEASED,sort:POPULARITY_DESC/);
  assert.match(main, /api\(\{ action: 'coming_soon', type: mode === 'tv' \? 'series' : '' \}\)/);
  assert.match(main, /if \(i === 0 && !ED_LITE\) addComingRow\(\);/);
  assert.match(read('api/index.js'), /case 'coming_soon':[\s\S]{0,200}turbo\.cached\('soon:'/);
  const { pick } = require('../lib/soon');
  const now = Date.parse('2027-01-01T00:00:00Z');
  const d = { calendar: [{ simkl_id: 1, date: '2027-02-01T00:00:00Z' }, { simkl_id: 2, date: '2026-12-01T00:00:00Z' }, { simkl_id: 3, date: '2027-01-10T00:00:00Z' }, { simkl_id: 4, date: '2027-01-05T00:00:00Z' }],
    metadata: { 1: { title: 'A', poster: 'p/1', ids: { imdb: 'tt1000001' }, plan_to_watch: 5 }, 2: { title: 'Old', poster: 'p/2', ids: { imdb: 'tt1000002' }, plan_to_watch: 99 },
      3: { title: 'B', poster: 'p/3', ids: { imdb: 'tt1000003' }, plan_to_watch: 50 }, 4: { title: 'No IMDb', poster: 'p/4', ids: { tmdb: '9' }, plan_to_watch: 80 } } };
  const r = pick(d, false, now);
  assert.deepEqual(r.map(x => x.title), ['B', 'A'], 'future only, IMDb only, sorted by date');
  assert.equal(r[0].cover, 'https://simkl.in/posters/p/3_m.jpg');
  const tv = pick({ calendar: [{ simkl_id: 5, date: '2027-01-09T00:00:00Z', episode: { season: 3, episode: 1 } }, { simkl_id: 6, date: '2027-01-09T00:00:00Z', episode: { season: 1, episode: 4 } }],
    metadata: { 5: { title: 'Premiere', poster: 'x', ids: { imdb: 'tt2000005' } }, 6: { title: 'Mid-season', poster: 'y', ids: { imdb: 'tt2000006' } } } }, true, now);
  assert.deepEqual(tv.map(x => x.title + ' S' + x.season), ['Premiere S3']);
});

test('Search: every category tile gets two posters of its own genre (one AniList request, a day), none repeated', () => {
  assert.match(main, /'g' \+ i \+ ':Page\(perPage:10\)\{media\(type:ANIME,isAdult:false,genre:"' \+ x\[0\] \+ '",sort:POPULARITY_DESC\)/);
  assert.match(main, /store\.set\('ea_sxcats', \{ t: Date\.now\(\), d: out \}\)/);
  assert.match(main, /filter\(function \(m\) \{ return !taken\[m\.id\]; \}\)\.slice\(0, 2\)/);
});

test('Modern (top bar): settings sheet (account card, close button, grouped cards, switches, explanations); Alternate Modern and Lite keep their layouts', () => {
  assert.match(main, /function SHEET\(\) \{ return UI_CINE && !ED_LITE; \}/);
  assert.match(main, /if \(SHEET\(\)\) return sheetSettings\(\);/);
  assert.match(main, /'<i class="stg' \+ \(on \? ' on' : ''\) \+ '"><\/i>'/);
  assert.match(main, /\['login', 'Sign In', 1\], \['register', 'Create Account', 0\]/);
  assert.match(main, /if \(e\.id === 'setClose'\) \{ goBack\(\); return; \}/);
  assert.match(css, /\.stg\.on\{background:#30c46b\}/);
});

test('Modern banner slide: old picture out, new one in from its side, dash fill restarts; kept on TVs (only the slow zoom is off there)', () => {
  assert.match(main, /old\.className = 'out' \+ \(back \? ' rev' : ''\);/);
  assert.match(main, /bg\.className = 'slin' \+ \(back \? ' rev' : ''\);/);
  assert.match(css, /body\.ui-cine #heroDots\.auto i\.on:after\{[^}]*animation:hbProg 9s linear both/);
  assert.match(css, /body\.tv #heroBg:not\(\.slin\)/);
});

test('Alternate Modern (AtlanticTV style): stars and % score, up-next cards that jump to their slide, search pill and bell, poster-only rows, Top 10 panel', () => {
  assert.match(main, /function altHero\(a, i\) \{/);
  assert.match(main, /Math\.round\(sc \* 10\) \+ '%<\/b>'/);
  assert.match(main, /b\.__heroGo = \(i \+ j\) % n;/);
  assert.match(main, /if \(e\.__heroGo !== undefined\) \{ stepHero\(e\.__heroGo - state\.heroIdx\); return; \}/);
  assert.match(main, /if \(e\.id === 'altSearch'\) \{ showTab\('search'\); setFocus\(\$\('searchInput'\)\); return; \}/);
  assert.match(css, /body\.ui-alt \.row \.card \.ct,body\.ui-alt \.row \.card \.cm\{display:none\}/);
  assert.match(css, /body\.ui-alt \.row\.top10\{position:absolute;top:0;right:2rem;width:20rem/);
  assert.match(css, /body\.ui-alt #nav\.solid~#altTop\{opacity:0;pointer-events:none\}/);
});

test('SourceIQ card: a found anime stream shows "starting" until the picture plays; bigger on TVs', () => {
  assert.match(main, /CHK_LBL = \{[^}]*start: 'starting…', fail: 'did not play here' \}/);
  assert.match(main, /if \(chk\.on && chk\.kind === 'anime' && chk\.playKey\)/);
  assert.match(css, /body\.tv #chk\{width:30rem/);
});
