'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('Torrentio and Peerflix are preinstalled, on by default, switchable; no ElfHosted add-ons (their free copies are rate-limited)', () => {
  const m = read('public/main.js');
  assert.ok(m.includes('https://torrentio.strem.fun/qualityfilter=480p,720p,other/manifest.json'));
  assert.ok(m.includes('https://addon.peerflix.mov/manifest.json'));
  for (const f of ['public/main.js', 'public/add.html', 'api/index.js']) assert.ok(!/elfhosted|id: 'comet'|\['comet', 'Comet'\]|submaker/i.test(read(f)), f);
  assert.ok(/function preState\(id\)[^}]*'on'/.test(m) && /already preinstalled/.test(m));
});

test('add-on message "streams" (rate limited, obsolete configuration, [❌]) are never taken for a video', () => {
  const { isNotice } = require('../lib/addons');
  assert.ok(isNotice({ name: '[❌] Comet', description: '⚠️ OBSOLETE CONFIGURATION, PLEASE RE-CONFIGURE ON https://comet.elfhosted.com ⚠️' }));
  assert.ok(isNotice({ name: 'ElfHosted', title: 'Rate limited, try again later' }));
  assert.ok(!isNotice({ name: 'Torrentio\n1080p', title: 'Fight.Club.1999.1080p.BluRay.x264\n👤 120 💾 2.1 GB' }));
});

test('Stremio account sign-in runs in the phone browser and reaches the TV through the pairing box (no KV writes)', () => {
  const h = read('public/add.html'), a = read('api/index.js');
  assert.ok(h.includes("api.strem.io/api/") && h.includes('AddonCollectionGet'));
  assert.ok(!/pair_put'[\s\S]{0,200}password/.test(h));
  assert.ok(a.includes("b.kind === 'stremio'"));
  assert.ok(read('wrangler.jsonc').includes('PairBox'));
});

test('AniUltimatium Lite: own entry page and package, only non-pirate preinstalled add-ons, no hosted players', () => {
  const m = read('public/main.js'), mv = read('lib/movies.js');
  assert.ok(/var ED_LITE = !!window\.EA_LITE/.test(m));
  const lite = m.slice(m.indexOf('var PRE = ED_LITE ? ['), m.indexOf('] : [', m.indexOf('var PRE = ED_LITE ? [')));
  ['v3-cinemeta.strem.io', 'watchhub.strem.io', 'opensubtitles-v3.strem.io'].forEach(u => assert.ok(lite.includes(u), u));
  ['torrentio', 'comet', 'peerflix', 'publicdomain'].forEach(u => assert.ok(!lite.includes(u), u));
  const lj = read('lib/lite.js'); assert.ok(!/require\('\.\/movies'\)|EMBEDS|vidsrc|2embed|videasy|viaArchive/i.test(lj.replace(/^\/\/.*$/mg, '')), 'lib/lite.js uses no hosted players, scrapers or built-in catalogue');
  assert.ok(m.includes("action: 'lite_sources'") && read('api/index.js').includes("case 'lite_sources'"));
  const lv = read('public/live.js'); assert.ok(lv.includes("window.EA_LITE && o[0] === 'free'"));
  const b = read('tools/build_wgt.py'); assert.ok(b.includes('--lite') && b.includes('AnUltLite1'));
});

test('Direct stream page, P2P switch (on by default), tutorial and Watch on phone exist', () => {
  const m = read('public/main.js'), h = read('public/index.html');
  assert.ok(h.includes('id="viewDirect"') && h.includes('id="dPhone"') && h.includes('id="setTour"'));
  assert.ok(/function p2pOn\(\) \{ return store\.get\('ea_p2p', true\) !== false; \}/.test(m));
  assert.ok(/function tourShow\(/.test(m) && /function phoneBoot\(/.test(m) && /function directPlay\(/.test(m));
  assert.ok(m.includes("'\u2714 Fast mode: On'") || m.includes('Fast mode: On'));
});

test('Lite: mandatory sign-in gate after the tutorial, random / first / chosen add-on, side-rail look, no sponsor ads', () => {
  const m = read('public/main.js'), c = read('public/styles.css'), l = read('lib/lite.js');
  assert.ok(/function liteGate\(\)/.test(m) && /ea_lite_linked/.test(m));
  assert.ok(/if \(ED_LITE && !store\.get\('ea_lite_linked', false\) && !store\.get\('ea_lite_skipped', false\)\) \{ state\.view = state\.tab; liteGate\(\); return; \}/.test(m), 'the gate follows the tutorial');
  assert.ok(/id=\"gSkip\"[^>]*>Skip for now/.test(m) && /ea_lite_skipped/.test(m), 'Skip for now');
  assert.ok(/function litePick\(\)/.test(m) && /Math\.random\(\)/.test(m) && /\['rand', 'Random add-on'/.test(m) && /\['first', 'First in list'/.test(m));
  assert.ok(/pick: lp\.url/.test(m) && /q\.pick/.test(l) && /strict/.test(l));
  assert.ok(m.includes("store.set('ea_ui', 'modern')") && /body\.ed-lite\.ui-modern #heroCount/.test(c) && /#gate\{/.test(c));
  assert.ok(/window\.EA_LITE \|\| ad/.test(read('public/sponsor.js')));
});

test('Lite Gamehub lists only ClassiCube (OmniRift is for the full app only)', () => {
  assert.ok(/if \(ED_LITE\) GAMES = GAMES\.filter\(function \(g\) \{ return g\.id !== 'omnirift'; \}\)/.test(read('public/main.js')));
});

test('ThunderStream is a built-in Server (source), not a preinstalled add-on', () => {
  const m = read('public/main.js'), mv = read('lib/movies.js');
  assert.ok(m.includes("['thunderstream', state.thDown") && /custom\|addon\|thunderstream\|/.test(m));
  assert.ok(!m.includes("id: 'thunderstream'"));
  assert.ok(mv.includes("url: 'https://mayfeildd.vercel.app'") && mv.includes("via === 'thunderstream'"));
});

test('ThunderStream lets the viewer choose the torrent (list, pick, picker sheet)', () => {
  const m = read('public/main.js'), mv = read('lib/movies.js'), a = read('api/index.js');
  assert.ok(mv.includes('async function viaThunder') && mv.includes('q.pick') && mv.includes("q.list === '1'"));
  assert.ok(a.includes("r.thunder ? 'pick'") && m.includes('state.thPick') && m.includes('state.thMode'));
});

test('A torrent that the debrid service does not have cached falls back to normal P2P', () => {
  assert.ok(/if \(!hit && p2p\)[\s\S]{0,200}e\.torrents/.test(read('lib/addons.js')));
  assert.ok(read('lib/movies.js').includes('falls back to normal P2P') || read('lib/movies.js').includes('fall back to normal P2P'));
});

test('P2P without a streaming server uses WebTorrent inside the page (https, modern engine only)', () => {
  const m = read('public/main.js');
  assert.ok(m.includes('function wtStart') && m.includes('function wtOk') && m.includes('wtStart(d.torrents, 0'));
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'public/webtorrent.min.js')) && fs.existsSync(path.join(__dirname, '..', 'public/sw.min.js')));
});

test('The Android app has a built-in BitTorrent engine that the page uses when no streaming server is set', () => {
  const m = read('public/main.js'), j = read('android/app/src/main/java/com/aniultimatium/tv/TorrentServer.java');
  assert.ok(m.includes("BUILTIN_P2P = /AniUltimatiumTV") && m.includes("http://127.0.0.1:11470"));
  assert.ok(j.includes('PORT = 11470') && j.includes('127.0.0.1') && read('android/app/build.gradle').includes('libtorrent4j'));
  assert.ok(read('android/app/src/main/java/com/aniultimatium/tv/MainActivity.java').includes('new TorrentServer('));
});

test('A dead ThunderStream add-on is reported plainly (message and DOWN label)', () => {
  const m = read('public/main.js'), mv = read('lib/movies.js');
  assert.ok(mv.includes('ThunderStream is down right now') && mv.includes('down: true'));
  assert.ok(m.includes('ThunderStream  ⚠ DOWN') && m.includes('state.thDown'));
});

test('ThunderStream asks every source and says DOWN only when none answers', () => {
  const mv = read('lib/movies.js'), m = read('public/main.js');
  assert.ok(mv.includes('THUNDER_SOURCES') && mv.includes('inmax-tmv.onrender.com') && mv.includes('got.every(r => r.status === \'rejected\')'));
  assert.ok(m.includes("action: 'thunder_status'") && read('api/index.js').includes("case 'thunder_status'"));
});

test('The official notice bar hides during playback and can be switched off (burn-in)', () => {
  const m = read('public/main.js'), c = read('public/styles.css');
  assert.ok(m.includes("'ea_offbar'") && m.includes("' pl-open'") && m.includes("' nobar'") && m.includes("' barscroll'"));
  assert.ok(c.includes('body.barscroll #offBar{') && c.includes('@keyframes offscroll'));
  assert.ok(c.includes('body.nobar #offBar,body.pl-open #offBar{display:none}') && c.includes('body.nobar{--bar:0rem}'));
  assert.ok(read('public/index.html').includes('<div id="offBar">'));   // the notice itself is unchanged and still on by default
});

test('Movie catalogue is read from Cinemeta by the app itself (the Worker gets HTTP 403), and the TMDB id is passed along', () => {
  const m = read('public/main.js'), mv = read('lib/movies.js');
  assert.ok(m.includes('function cmDirect') && m.includes('function cmTmdb') && m.includes('!opts.noCm'));
  assert.ok(m.includes("action: 'movie_sources', tmdb: tm") && mv.includes('q.tmdb'));
});

test('Zangetsu-style look: cool palette, coral default accent, Modern/Cinematic polish, accent picker still in charge', () => {
  const c = read('public/styles.css'), m = read('public/main.js'), nv = read('public/novars.js');
  assert.ok(c.includes(':root{--bg:#0b0b0f;') && c.includes('--accent:#ff4d57;--accent-rgb:255,77,87;'));
  assert.ok(!/rgba\(255,61,127,/.test(c) && !/#ff3d7f/i.test(c));           // every accent use follows the chosen colour
  assert.ok(c.includes('body.ui-modern .card.focused .poster{box-shadow:0 0 0 .16rem var(--accent)'));
  assert.ok(m.includes("store.get('ea_accent', 'coral')") && m.includes("['coral', 'Coral']") && nv.includes("coral: '255,77,87'"));
});

test('Per-profile setup: look/accent per profile, asked when a profile is first opened, shown under each profile', () => {
  const st = read('public/start.js'), m = read('public/main.js'), c = read('public/styles.css');
  assert.ok(/ea_ui\|ea_accent\|ea_pz\)\$\/;/.test(st));                                  // look, colour and poster size belong to one profile
  assert.ok(st.includes('function accentStep') && st.includes("get(pkey('ea_ui', id), null) === null") && st.includes('class="plook"'));
  assert.ok(!/UI_ZAN|ui-zan|card\('zan'/.test(m + c + st), 'the Zangetsu look is gone');
  assert.ok(m.includes("/^(modern|zan)$/.test(store.get('ea_ui', 'classic'))) store.set('ea_ui', 'cine')"), 'old looks move to Modern');
  assert.ok(c.includes('v1.39 Modern look') && c.includes('@keyframes neoUp') && m.includes("el('div', 'cm', esc(cmx))"));
});

test('v1.40: air badge keeps its corner, banner text fades only after the banner scrolls away, Top 10 row, Modern Alternate look', () => {
  const m = read('public/main.js'), c = read('public/styles.css'), st = read('public/start.js');
  assert.ok(c.includes('.badge.air{top:auto;bottom:.5rem;right:auto}') && c.includes('body.ui-modern .badge.air,body.ui-cine .badge.air{top:.6rem;bottom:auto;'));
  assert.ok(m.includes("$('hero').offsetHeight - 260 ? 'add' : 'remove']('hero-off')") && c.includes('#viewHome.hero-off #heroBody') && !c.includes('#nav.solid~#viewHome'));
  assert.ok(m.includes('function addTopRow') && c.includes('.row.top10 .rank{'));
  assert.ok(m.includes("var UI_ALT = !ED_LITE && store.get('ea_ui', 'classic') === 'alt'") && c.includes('body.ui-alt #heroPlay.btn{') && st.includes("card('alt', 'Modern Alternate'"));
});

test('v1.41: wide cards row and the Everything grid with search, genre, year, watched, sort and shuffle (Modern looks)', () => {
  const m = read('public/main.js'), c = read('public/styles.css');
  assert.ok(m.includes('function wideCard(a)') && m.includes('function addWideRow') && m.includes("if (i === 1 && (UI_CINE || UI_ALT) && r.items.length >= 3) addWideRow("));
  assert.ok(m.includes('function addEverything(rows)') && m.includes("inp.placeholder = 'Find a title'") && m.includes("[['', 'All Genres']]") && m.includes("[['', 'Watched or Not'], ['no', 'Not watched'], ['yes', 'Watched']]"));
  assert.ok(m.includes('if (e.__evf) { e.__evf(); return; }') && c.includes('.row.wide .card.wcard{') && c.includes('.evhead .btn.evf{') && c.includes('.track,body.ui-alt .track{scroll-behavior:smooth'));
});

test('v1.42: refined Modern looks (true black, glass rim, white focus ring, smooth gradients, thin Top 10 outline)', () => {
  const c = read('public/styles.css');
  assert.ok(c.includes('v1.42 refined Modern looks') && c.includes('body.ui-cine,body.ui-alt{--bg:#000;') && c.includes('.row.top10 .rank{-webkit-text-stroke:.14rem rgba(255,255,255,.4)}'));
});

test('v1.43: cno-style Modern banner — full-width picture, chips, round (i) and (+) buttons, logo animation', () => {
  const m = read('public/main.js'), c = read('public/styles.css'), h = read('public/index.html');
  assert.ok(h.includes('<button id="heroAdd" class="btn focusable"') && m.includes("if (e.id === 'heroAdd')") && m.includes("'<span class=\"chip-y\">' + ic('cal')"));
  assert.ok(c.includes('body.ui-cine #heroBg{left:0;') && c.includes('@keyframes neoLogo') && c.includes('#heroAdd{display:none}'));
});
