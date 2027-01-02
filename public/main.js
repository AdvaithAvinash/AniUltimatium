const VERCEL_API_URL = "https://aniultimatium.advaithavinash404.workers.dev";

(function () {
  'use strict';

  // ======================= Constants & helpers =======================
  var BACKS = [10009, 27, 8, 166, 461, 10182];                       // Tizen Return, Esc, Backspace, browser/webOS back, Exit
  function isBackKey(k) { return BACKS.indexOf(k) > -1; }
  var KEY = { UP: 38, DOWN: 40, LEFT: 37, RIGHT: 39, ENTER: 13, BACK: 10009, ESC: 27, BKSP: 8, SPACE: 32,
              PLAY: 415, PAUSE: 19, PLAYPAUSE: 10252, STOP: 413, FF: 417, RW: 412 };
  var GENRES = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural'];
  var IS_SAFARI = /Safari\//.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Android|Tizen|SMART-?TV|Web0S|NetCast/i.test(navigator.userAgent);
  var IS_TV = /Tizen|SMART-?TV|Web0S|NetCast|AniUltimatiumTV|AFT[A-Z]/i.test(navigator.userAgent);      // AniUltimatiumTV = the Android TV / Fire TV app
  var ICONS = {
    vol: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z', mute: 'M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z',
    pip: 'M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v14c0 1.1.9 1.98 2 1.98h18c1.1 0 2-.88 2-1.98V5c0-1.1-.9-2-2-2zm0 16.01H3V4.98h18v14.03z',
    sports: 'M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z',
    cal: 'M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z', bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z',
    magnet: 'M3 7v6a9 9 0 0 0 18 0V7h-5v6a4 4 0 0 1-8 0V7H3zm0-5h5v4H3V2zm13 0h5v4h-5V2z',
    play: 'M8 5v14l11-7z', pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    info: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    next: 'M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z', prev: 'M6 6h2v12H6zm3.5 6l8.5 6V6z',
    cc: 'M19 4H5c-1.11 0-2 .9-2 2v12c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1zm7 0h-1.5v-.5h-2v3h2V13H18v1c0 .55-.45 1-1 1h-3c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1z',
    fs: 'M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z',
    search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z', list: 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z',
    gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
    film: 'M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z',
    game: 'M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
    history: 'M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z',
    person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    tv: 'M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z',
    live: 'M7.76 16.24C6.67 15.16 6 13.66 6 12s.67-3.16 1.76-4.24l1.42 1.42C8.45 9.9 8 10.9 8 12c0 1.1.45 2.1 1.17 2.83l-1.41 1.41zm8.48 0C17.33 15.16 18 13.66 18 12s-.67-3.16-1.76-4.24l-1.42 1.42C15.55 9.9 16 10.9 16 12c0 1.1-.45 2.1-1.17 2.83l1.41 1.41zM12 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm8 2c0 2.21-.9 4.21-2.35 5.65l1.42 1.42C20.88 17.26 22 14.76 22 12s-1.12-5.26-2.93-7.07l-1.42 1.42C19.1 7.79 20 9.79 20 12zM6.35 6.35L4.93 4.93C3.12 6.74 2 9.24 2 12s1.12 5.26 2.93 7.07l1.42-1.42C4.9 16.21 4 14.21 4 12s.9-4.21 2.35-5.65z',
    heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    star: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'
  };
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24"><path d="' + ICONS[n] + '"/></svg>'; }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ext(a, b) { Object.keys(b || {}).forEach(function (k) { a[k] = b[k]; }); return a; }
  function hasCls(e, c) { return (' ' + e.className + ' ').indexOf(' ' + c + ' ') > -1; }
  function up(e, cls) { while (e && e !== document) { if (e.nodeType === 1 && hasCls(e, cls)) return e; e = e.parentNode; } return null; }
  function fmt(t) {
    if (!isFinite(t)) t = 0; t = Math.floor(t);
    var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60;
    return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  // Per-profile keys (list, history, progress, AniList link) get the profile id appended; the first profile keeps the old names (see start.js)
  function pk(k) { var p = window.EA_PROFILE; return p && p.id !== 'p1' && window.EA_PROF && EA_PROF.perProfile.test(k) ? k + '@' + p.id : k; }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(pk(k)); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(pk(k), JSON.stringify(v)); } catch (e) { try { prune(); localStorage.setItem(pk(k), JSON.stringify(v)); } catch (e2) { /* storage full */ } } }
  };
  function prune() { try { ['ea_adseen', 'ea_live_countries', 'ea_am'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { /* ignore */ } }   // storage full: drop the caches first

  // Kinds: 'anime' (AniList), 'movie' and 'tv' (Cinemeta + hosted players). TV episodes are numbered season*1000+episode (S2 E5 = 2005).
  function isVid(a) { return !!a && (a.kind === 'movie' || a.kind === 'tv'); }
  function isTv(a) { return !!a && a.kind === 'tv'; }
  function modeOf(a) { return a.kind === 'movie' ? 'movies' : a.kind === 'tv' ? 'tv' : 'anime'; }
  function isHomeTab(t) { return t === 'home' || t === 'movies' || t === 'tv'; }
  function tvS(ep) { return Math.floor(ep / 1000) || 1; }
  function tvE(ep) { return ep % 1000 || 1; }
  function epLabel(a, ep) { return isTv(a) ? 'S' + tvS(ep) + ' E' + tvE(ep) : 'EP ' + ep; }
  // Old TV browsers (Tizen 4 = Chromium 56, Tizen 5 = 63, 5.5 = 69, 6 = 76) cannot even parse the hosted movie players' code (ES2018/ES2020 syntax: object spread, optional chaining, nullish operator)
  var OLD_ENGINE = (function () { try { new Function('var o={a:1},b={.' + '..o};return o?' + '.a?' + '?b.a'); return false; } catch (e) { return true; } })();
  var CHROME_V = (function () { var m = navigator.userAgent.match(/Chrome\/(\d+)/); return m ? +m[1] : 0; })();
  // Fast mode (stored as ea_lite): no animations / banner rotation, smaller pictures. Default on for the oldest engines (Chromium < 63: Tizen 4)
  var LITE = store.get('ea_lite', null); if (LITE === null) LITE = OLD_ENGINE && CHROME_V > 0 && CHROME_V < 63;

  // AniUltimatium Lite (lite.html / AniultimatiumLite.wgt): no hosted players and no scraped anime; only the viewer's add-ons, public-domain films, IPTV, direct streams and the Gamehub
  var ED_LITE = !!window.EA_LITE;
  if (ED_LITE && !/^(best|rand|first|u:)/.test(String(store.get('ea_msrc', 'best')))) store.set('ea_msrc', 'best');
  if (ED_LITE && !store.get('ea_ui_lite2', false)) { store.set('ea_ui', 'modern'); store.set('ea_ui_lite2', true); }      // Lite: side-rail look (the Apple-TV style pill does not suit it)
  if (ED_LITE && store.get('ea_ui', 'modern') === 'cine') store.set('ea_ui', 'modern');
  if (window.EA_NOVARS && store.get('ea_ui', 'classic') !== 'classic') store.set('ea_ui', 'classic');        // engines without CSS variables (Tizen 3) always use the Classic look
  if (!ED_LITE && /^(modern|zan)$/.test(store.get('ea_ui', 'classic'))) store.set('ea_ui', 'cine');     // two looks now: Classic, and Modern (the old Modern / Zangetsu looks move to it)
  var UI_ALT = !ED_LITE && store.get('ea_ui', 'classic') === 'alt';         // Modern Alternate: slim icon side bar, round Play button, titles under the posters
  var UI_MODERN = store.get('ea_ui', 'classic') === 'modern' || UI_ALT;          // side rail look (its remote navigation differs)
  var UI_CINE = store.get('ea_ui', 'classic') === 'cine';              // Cinematic look: Apple TV style, floating top bar (navigates like Classic)
  // Motion (glides, reveals): off in Fast mode and when the system asks for reduced motion. The same code runs in the TV apps (no CSS smooth-scroll needed).
  function MOTION() { return !LITE && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function bodyCls() { var pz = store.get('ea_pz', 'normal'); return (IS_TV ? 'tv' : 'desktop') + (ED_LITE ? ' ed-lite' : '') + (LITE ? ' lite' : '') + (MOTION() ? ' motion' : '') + (UI_MODERN || UI_CINE ? ' ui-modern' : '') + (UI_CINE ? ' ui-cine' : '') + (UI_ALT ? ' ui-alt' : '') + (pz === 'small' ? ' pz-s' : pz === 'large' ? ' pz-l' : '') + (function () { var v = store.get('ea_offbar', 'show'); return v === 'hide' || v === false ? ' nobar' : v === 'scroll' ? ' barscroll' : ''; })() + ((function () { var pl = document.getElementById('player'); return pl && !/(^|\s)hidden(\s|$)/.test(pl.className); })() ? ' pl-open' : ''); }
  document.body.className = bodyCls();
  setTimeout(function () { altTopBar(); }, 0);
  (function () {                                                              // the official notice bar is hidden while the player is open (a fixed bar for hours can burn in on OLED TVs)
    var pl = document.getElementById('player'); if (!pl || !window.MutationObserver) return;
    new MutationObserver(function () { var open = !/(^|\s)hidden(\s|$)/.test(pl.className); if (document.body.classList) document.body.classList[open ? 'add' : 'remove']('pl-open'); }).observe(pl, { attributes: true, attributeFilter: ['class'] });
  }());
  // One layout, scaled to any window: 1080p TV -> 20px root, 1366x768 laptop -> ~14px root
  function applyScale() {
    var w = window.innerWidth, h = window.innerHeight;
    document.documentElement.style.fontSize = Math.max(12, Math.min(w / 96, h / 54)) + 'px';
  }
  window.addEventListener('resize', applyScale);
  applyScale();

  var state = {
    view: 'home', tab: 'home', focusEl: null, anime: null, ep: 1, hls: null, token: 0,
    hero: [], heroIdx: 0, heroTimer: null, hudTimer: null, lastSave: 0, returnFocus: null,
    genre: '', epRange: 0, searchTimer: null, trackUrls: [],
    mode: 'anime', smode: 'anime', speed: 1, audioPref: store.get('ea_audio', 'sub'), srcAudio: 'sub', cache: {}, skip: null, mvia: (function () { var v = store.get('ea_msrc', 'auto'); return /^(auto|vidcore|vidfast|videasy|cinesrc|archive|custom|addon|streambert|cinextma|beamcube|mollymax|2embed|superembed|vidsrcmov|bingeapi|vidzee|vidrock|111movies|cinemaos|nontongo|rive|vidsrcsu|embedsu|moviesapi|vidlink)$/.test(v) ? v : 'auto'; })(), mq: store.get('ea_mq', 'auto')
  };

  // ======================= Persistence =======================
  // Airing info: a.next = { ep: next episode number, at: when it airs (unix seconds) }. Shown as a small badge on cards and a tag in the hero / detail page.
  function airIn(at) {                                                             // "in 40m" / "in 5h" / "in 2d 3h"
    var m = Math.round((at * 1000 - Date.now()) / 60000);
    if (m <= 0) return 'now';
    if (m < 60) return 'in ' + m + 'm';
    if (m < 1440) return 'in ' + Math.floor(m / 60) + 'h' + (m % 60 >= 10 && m < 360 ? ' ' + (m % 60) + 'm' : '');
    return 'in ' + Math.floor(m / 1440) + 'd' + (Math.floor((m % 1440) / 60) ? ' ' + Math.floor((m % 1440) / 60) + 'h' : '');
  }
  function clock12() { return !!(store.get('ea_live_set', {}) || {}).clock12; }
  function fmtTime(at) { var d = new Date(at * 1000), h = d.getHours(), m = d.getMinutes(); m = m < 10 ? '0' + m : '' + m; if (clock12()) return ((h % 12) || 12) + ':' + m + ' ' + (h < 12 ? 'AM' : 'PM'); return (h < 10 ? '0' + h : h) + ':' + m; }
  function fmtDay(at) { var d = new Date(at * 1000), n = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]; return n + ' ' + fmtTime(at); }
  function airBadgeOn() { return store.get('ea_airbadge', true) !== false; }
  function airBadgeText(n) { return 'EP ' + n.ep + ' · ' + airIn(n.at); }
  function paintAir(c) {                                                           // (re)draw the airing badge of one card
    var a = c.__anime, p = c.querySelector('.poster'); if (!p) return;
    var old = p.querySelector('.badge.air'); if (old) p.removeChild(old);
    if (!a || !a.next || !airBadgeOn() || c.__cont || c.__hist || a.kind !== 'anime' || hasCls(c, 'acard')) return;      // airing cards carry their own day and time
    if (a.next.at * 1000 - Date.now() > 7 * 86400000) return;
    p.appendChild(el('div', 'badge air', esc(airBadgeText(a.next))));
  }
  function paintAirBadges() { var cs = document.querySelectorAll('#rows .card, #listGrid .card, #searchGrid .card'); for (var i = 0; i < cs.length; i++) paintAir(cs[i]); }
  function tname(a) { return store.get('ea_tlang', 'en') === 'romaji' && a.titleRomaji ? a.titleRomaji : a.title; }        // Settings: title language
  function keyOf(a) { return (a.kind === 'movie' ? 'm:' : a.kind === 'tv' ? 't:' : 'a:') + a.id; }
  function slim(a) {
    return { id: a.id, kind: isVid(a) ? a.kind : 'anime', mal: a.mal || null, title: a.title, titleRomaji: a.titleRomaji, cover: a.cover, coverSm: a.coverSm || null, banner: a.banner, color: a.color,
             description: (a.description || '').slice(0, 500), episodes: a.episodes, format: a.format, year: a.year, runtime: a.runtime || null, cast: a.cast || [],
             status: a.status, genres: a.genres || [], synonyms: a.synonyms || [], score: a.score, parts: a.parts || undefined };
  }
  function nowTs() { return Date.now(); }
  function getDel() { return store.get('ea_del', {}); }
  function addDel(k) { var d = getDel(); d[k] = nowTs(); store.set('ea_del', d); }
  function getProg() { return store.get('ea_progress', {}); }
  function progOf(a) { return getProg()[keyOf(a)]; }
  function setProg(a, ep, time, dur) {
    if (a && a.magnet) { magnetTime(a.magnet.hash, time, dur); return; }        // Magnet Player: the time is kept with the saved magnet
    if (a && a.linkId) { linkTime(a.linkId, time, dur); return; }                  // and with a saved direct link
    var p = getProg();
    p[keyOf(a)] = { anime: slim(a), ep: ep, time: time, dur: dur, ts: nowTs() };
    store.set('ea_progress', p); scheduleSync();
  }
  function removeProg(key) {
    var p = getProg(); delete p[key]; store.set('ea_progress', p); addDel('p:' + key); scheduleSync();
  }
  function inList(a) { var k = keyOf(a); return store.get('ea_list', []).some(function (x) { return (x.key || keyOf(x)) === k; }); }
  function toggleList(a) {
    var k = keyOf(a), l = store.get('ea_list', []), had = false;
    l = l.filter(function (x) { if ((x.key || keyOf(x)) === k) { had = true; return false; } return true; });
    if (had) addDel('l:' + k); else { var it = slim(a); it.key = k; it.ts = nowTs(); it.st = 'planning'; l.unshift(it); }
    store.set('ea_list', l); scheduleSync();
    toast(had ? 'Removed from My List' : 'Added to My List');
    return !had;
  }
  // ---- Library statuses (Watching / Planning / Completed / Paused / Dropped), kept with each list entry and synced with it ----
  var ST_ORDER = ['watching', 'planning', 'completed', 'paused', 'dropped'];
  var ST_CYCLE = ['planning', 'watching', 'completed', 'paused', 'dropped'];                // the detail-page button goes through these in turn
  var ST_LABEL = { watching: 'Watching', planning: 'Planning', completed: 'Completed', paused: 'Paused', dropped: 'Dropped' };
  function listItem(a) { var k = keyOf(a), l = store.get('ea_list', []); for (var i = 0; i < l.length; i++) if ((l[i].key || keyOf(l[i])) === k) return l[i]; return null; }
  function statusOf(a) { var it = listItem(a); return it ? (it.st || 'planning') : ''; }
  function setStatus(a, st) {
    var k = keyOf(a), l = store.get('ea_list', []), hit = false;
    l.forEach(function (x) { if ((x.key || keyOf(x)) === k && x.st !== st) { x.st = st; x.ts = nowTs(); hit = true; } });
    if (hit) { store.set('ea_list', l); scheduleSync(); }
    return hit;
  }
  function autoStatus(a, ep, finished) {                                           // watching an episode moves a Planning / Paused entry to Watching; the last episode completes it
    if (!a || isVid(a)) return;
    var cur = statusOf(a); if (!cur) return;
    if (finished && a.episodes && ep >= a.episodes) { if (cur !== 'completed') setStatus(a, 'completed'); return; }
    if (cur === 'planning' || cur === 'paused') setStatus(a, 'watching');
  }
  function getHist() { return store.get('ea_hist', []); }
  function addHist(a, ep) {
    var k = keyOf(a), h = getHist().filter(function (x) { return !(x.key === k && x.ep === ep); });
    h.unshift({ key: k, anime: slim(a), ep: ep, ts: nowTs() });
    store.set('ea_hist', h.slice(0, 200)); scheduleSync();
  }
  function removeHist(key, ep) {
    store.set('ea_hist', getHist().filter(function (x) { return !(x.key === key && x.ep === ep); }));
    addDel('h:' + key + ':' + ep); scheduleSync();
  }
  function clearHist() { store.set('ea_hist', []); addDel('h:all'); scheduleSync(); }
  function continueItems() {
    var p = getProg(), out = [];
    Object.keys(p).forEach(function (k) { if (modeOf(p[k].anime) === state.mode) out.push(p[k]); });
    out.sort(function (a, b) { return b.ts - a.ts; });
    return out.slice(0, 20);
  }
  // one-time migration from the older id-keyed progress
  (function migrate() {
    var p = getProg(), changed = false;
    Object.keys(p).forEach(function (k) { if (!/^[amt]:/.test(k)) { p['a:' + k] = p[k]; delete p[k]; changed = true; } });
    if (changed) store.set('ea_progress', p);
  })();

  // ---- accounts & cloud sync ----
  function auth() { return store.get('ea_auth', null); }
  function localData() { return { progress: getProg(), list: store.get('ea_list', []), history: getHist(), deleted: getDel() }; }
  function mergeData(L, R) {
    L = L || {}; R = R || {};
    var del = {};
    [L.deleted || {}, R.deleted || {}].forEach(function (d) { Object.keys(d).forEach(function (k) { del[k] = Math.max(del[k] || 0, d[k]); }); });
    var prog = {};
    [L.progress || {}, R.progress || {}].forEach(function (pp) { Object.keys(pp).forEach(function (k) { if (!prog[k] || pp[k].ts > prog[k].ts) prog[k] = pp[k]; }); });
    Object.keys(prog).forEach(function (k) { if ((del['p:' + k] || 0) >= prog[k].ts) delete prog[k]; });
    var lm = {};
    (L.list || []).concat(R.list || []).forEach(function (x) { var k = x.key || keyOf(x); x.key = k; x.ts = x.ts || 0; if (!lm[k] || x.ts > lm[k].ts) lm[k] = x; });
    var list = Object.keys(lm).map(function (k) { return lm[k]; }).filter(function (x) { return (del['l:' + x.key] || 0) < x.ts || !del['l:' + x.key]; })
      .sort(function (a, b) { return b.ts - a.ts; });
    var hm = {};
    (L.history || []).concat(R.history || []).forEach(function (x) { var k = x.key + ':' + x.ep; if (!hm[k] || x.ts > hm[k].ts) hm[k] = x; });
    var hist = Object.keys(hm).map(function (k) { return hm[k]; }).filter(function (x) {
      return x.ts > (del['h:all'] || 0) && x.ts > (del['h:' + x.key + ':' + x.ep] || 0);
    }).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 200);
    return { progress: prog, list: list, history: hist, deleted: del };
  }
  var syncTimer = null;
  function scheduleSync() { if (!auth()) return; clearTimeout(syncTimer); syncTimer = setTimeout(function () { syncNow(false); }, 2500); }
  function syncNow(manual) {
    if (!auth()) return Promise.resolve();
    return api({ action: 'sync_get' }).then(function (r) {
      var m = mergeData(localData(), r.data || {});
      store.set('ea_progress', m.progress); store.set('ea_list', m.list); store.set('ea_hist', m.history); store.set('ea_del', m.deleted);
      return api({ action: 'sync_put' }, { body: { data: m } });
    }).then(function () {
      if (manual) toast('Synced');
      if (isHomeTab(state.tab)) renderContinue();
      if (state.tab === 'list') renderList();
      if (state.tab === 'history') renderHistory();
    }).catch(function (e) {
      if (/sign in again/i.test(e.message)) { store.set('ea_auth', null); paintTabs(); if (state.tab === 'account') renderAccount(); }
      if (manual) toast('Sync failed: ' + e.message);
    });
  }

  // ======================= SourceIQ: ranks sources from real outcomes on this device (see iq.js) =======================
  var SRC_KEYS = ['polaris', 'aurora', 'andromeda', 'eclipse', 'solaris', 'meteor'];
  var iq = window.SourceIQ ? SourceIQ.create({ get: function () { return store.get('ea_iq', null); }, set: function (v) { store.set('ea_iq', v); } })
    : { order: function (k) { return k; }, recordTrace: function () {}, recordPlay: function () {}, status: function () { return { short: '' }; }, rank: function (k) { return k; } };
  function iqOrder() { return iq.order(SRC_KEYS).join(','); }
  function playFailed() {                       // the stream of this source did not (or stopped) play: remember it once per attempt
    var p = state.pPlay;
    if (p && !p.failed && p.key) { p.failed = true; if (p.ok) flushQuality(true); else iq.recordPlay(p.key, false); }       // it had started: that is a drop (counted with its quality); else a failed start
  }
  // ---- Playback quality, measured while a stream plays (stalls, resolution, seconds watched) and given to SourceIQ when playback ends or drops ----
  function qInit() { state.pq = { stalls: 0, stallMs: 0, waitAt: 0, played: 0, lastT: -1, h: 0 }; }
  function qHeight() { var h = state.hls && state.hls.levels && state.hls.currentLevel >= 0 && state.hls.levels[state.hls.currentLevel] ? state.hls.levels[state.hls.currentLevel].height : 0; return h || video.videoHeight || 0; }
  function flushQuality(dropped) {
    var q = state.pq, p = state.pPlay; state.pq = null;
    if (!q || !p || !p.key || !state.anime || isVid(state.anime)) return;
    if (q.waitAt) q.stallMs += Date.now() - q.waitAt;
    iq.recordQuality(p.key, { played: q.played, stalls: q.stalls, stallMs: q.stallMs, height: q.h, dropped: !!dropped });
  }
  function streamDead() {                       // route switch did not help: refresh a possibly stale prefetched link once, else try the next source
    var d = state.src;
    if (d && d.pre && !state.preRetried && state.anime && !isVid(state.anime)) {
      state.preRetried = true; toast('Refreshing the link…');
      play(state.anime, state.ep, video.currentTime > 5 ? video.currentTime : state.startAt, true, state.srcSkip);
      return true;
    }
    if (ED_LITE && liteAdvance('stopped')) return true;
    playFailed();
    return nextSource();
  }

  // ======================= API =======================
  // Which backend to use: user-set server (Settings) > the local server that served this page > cloud (Vercel)
  function apiBase() {
    var custom = (store.get('ea_server', '') || '').trim();
    if (custom) return (/^https?:\/\//i.test(custom) ? custom : 'http://' + custom).replace(/\/+$/, '');
    if (/^https?:$/.test(location.protocol) && /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)) return location.origin;
    return VERCEL_API_URL.replace(/\/+$/, '');
  }
  // Stability: every API call has a time limit (a hung connection never leaves the screen waiting forever), and a plain GET gets one more try after a dropped connection or a 502/503/504
  function delay(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function fetchRetry(url, init, ms) {
    function once() { return Promise.race([fetch(url, init), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('The server did not answer in time')); }, ms); })]); }
    function go(n) {
      return once().then(function (r) { return (r.status === 502 || r.status === 503 || r.status === 504) && n < 1 && !init.body ? delay(700).then(function () { return go(n + 1); }) : r; },
        function (e) { if (n < 1 && !init.body && !(e && e.name === 'AbortError')) return delay(700).then(function () { return go(n + 1); }); throw e; });
    }
    return go(0);
  }
  // ---- Movie and TV catalogue straight from Cinemeta (Stremio's free catalogue; it allows browsers). Our Cloudflare Worker is refused (HTTP 403) by Cinemeta, so the app asks it directly and only falls back to the Worker. ----
  var CM = 'https://v3-cinemeta.strem.io';
  function cmGet(path) {
    var t = new Promise(function (ok, no) { setTimeout(function () { no(new Error('Cinemeta did not answer')); }, 12000); });
    var f = fetch(CM + path + '.json').then(function (r) { if (!r.ok) throw new Error('Cinemeta HTTP ' + r.status); return r.json(); });
    return Promise.race([f, t]);
  }
  function cmMap(m, tv) {
    var y = parseInt(m.year || m.releaseInfo, 10) || null;
    return { id: m.imdb_id || m.id, kind: tv ? 'tv' : 'movie', title: m.name, titleRomaji: m.name, synonyms: [], cover: m.poster, banner: m.background || null, description: m.description || '', year: y, format: tv ? 'TV Show' : 'Movie', status: null, score: m.imdbRating || null, genres: m.genres || [], runtime: m.runtime || null, cast: (m.cast || []).slice(0, 6), episodes: null };
  }
  function cmCatalog(path, type) { return cmGet('/catalog/' + type + '/' + path).then(function (d) { return (d.metas || []).filter(function (m) { return m.poster; }).map(function (m) { return cmMap(m, type === 'series'); }); }); }
  function cmDirect(params) {                                                    // same answers as the Worker's movies_home / movies_search / tv_meta
    var tv = params.type === 'series', type = tv ? 'series' : 'movie';
    if (params.action === 'movies_search') return cmCatalog('top/search=' + encodeURIComponent(params.q), type).then(function (r) { return { results: r }; });
    if (params.action === 'tv_meta') {
      return cmGet('/meta/series/' + encodeURIComponent(params.id)).then(function (d) {
        var m = d.meta; if (!m) throw new Error('show not found');
        var eps = (m.videos || []).filter(function (v) { return v.season > 0 && v.number > 0; }).map(function (v) { return { s: v.season, e: v.number, name: v.name || v.title || '', aired: v.firstAired || v.released || null }; }).sort(function (a, b) { return a.s - b.s || a.e - b.e; });
        var seasons = []; eps.forEach(function (v) { var x = seasons[seasons.length - 1]; if (!x || x.s !== v.s) { x = { s: v.s, eps: [] }; seasons.push(x); } x.eps.push({ e: v.e, name: v.name, aired: v.aired }); });
        return { id: params.id, tmdb: m.moviedb_id || null, seasons: seasons };
      });
    }
    var yr = new Date().getUTCFullYear();
    var shelves = [['Popular This Week', 'top'], ['New Releases', 'year/genre=' + yr], ['Top Rated', 'imdbRating'], ['Action', 'top/genre=Action'], ['Comedy', 'top/genre=Comedy'],
      tv ? ['Crime', 'top/genre=Crime'] : ['Sci-Fi', 'top/genre=Sci-Fi'], tv ? ['Mystery', 'top/genre=Mystery'] : ['Thriller', 'top/genre=Thriller'],
      tv ? ['Animation', 'top/genre=Animation'] : ['Horror', 'top/genre=Horror'], ['Drama', 'top/genre=Drama']];
    return Promise.all(shelves.map(function (sh) { return cmCatalog(sh[1], type).catch(function () { return []; }); })).then(function (res) {
      var rows = res.map(function (items, i) { return { title: shelves[i][0], items: items.slice(0, 24) }; });
      var done = function () { rows = rows.filter(function (r) { return r.items.length; }); if (!rows.length) throw new Error('Cinemeta gave nothing'); return { rows: rows }; };
      if (!rows[1].items.length) return cmCatalog('year/genre=' + (yr - 1), type).then(function (x) { rows[1].items = x.slice(0, 24); return done(); }, done);
      return done();
    });
  }
  var CM_TMDB = {};
  function cmTmdb(a) {                                                          // the TMDB id of a title (Cinemeta has it); the Worker needs it for the hosted players and cannot ask Cinemeta itself
    var k = a.id; if (CM_TMDB[k] !== undefined) return Promise.resolve(CM_TMDB[k]);
    return cmGet('/meta/' + (isTv(a) ? 'series' : 'movie') + '/' + encodeURIComponent(a.id)).then(function (d) { CM_TMDB[k] = (d.meta && d.meta.moviedb_id) || ''; return CM_TMDB[k]; }, function () { return ''; });
  }
  function api(params, opts) {
    opts = opts || {};
    if (/^(movies_home|movies_search|tv_meta)$/.test(params.action) && !opts.noCm && window.fetch && window.Promise) {
      return cmDirect(params).catch(function () { var o2 = {}; Object.keys(opts).forEach(function (k) { o2[k] = opts[k]; }); o2.noCm = true; return api(params, o2); });
    }
    var amId = (params.action === 'sources' && params.id) || (params.action === 'subs' && params.anilist) || '';
    if (amId && !opts.hasAm) {
      return aniFull(amId).then(function (am) {
        var p2 = {}; Object.keys(params).forEach(function (k) { p2[k] = params[k]; });
        if (am) p2.am = am;
        return api(p2, { body: opts.body, hasAm: true, signal: opts.signal });
      });
    }
    var qs = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    var headers = {}, au = auth(), init = { headers: headers };
    if (opts.signal) init.signal = opts.signal;
    if (opts.headers) Object.keys(opts.headers).forEach(function (k) { headers[k] = opts.headers[k]; });
    if (au && /^(me|sync_get|sync_put)$/.test(params.action)) headers.Authorization = 'Bearer ' + au.token;
    if (opts.body) { init.method = 'POST'; headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    var aniAct = /^(home|trending|search)$/.test(params.action);
    var ckey = /^(search|trending|movies_search)$/.test(params.action) && !opts.body ? qs : null;
    if (ckey && apiCache[ckey] && Date.now() - apiCache[ckey].t < 120000) return Promise.resolve(apiCache[ckey].d);       // same search again within 2 min
    // A server that AniList blocks (Cloudflare Workers) is skipped for 10 minutes: ask AniList from the device straight away (saves a failing round trip)
    if (aniAct && Date.now() < (store.get('ea_aldirect', 0) || 0)) return aniDirect(params).catch(function () { return remote(true); });
    if (/^(search|trending)$/.test(params.action)) return aniDirect(params).then(function (d) { if (ckey) apiCache[ckey] = { t: Date.now(), d: d }; return d; }, function () { return remote(true); });   // search: the device asks AniList itself; the server (AniList, else Kitsu) is the backup
    return remote();
    function remote(triedDirect) {
      return fetchRetry(apiBase() + '/api?' + qs, init, /^(sources|movie_sources|movie_home|proxy)$/.test(params.action) ? 45000 : 25000).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok) { var er = new Error(j.error || 'HTTP ' + r.status); er.data = j; er.status = r.status; er.nojson = !Object.keys(j).length; throw er; }
          return j;
        });
      }).then(function (j) {
        if (ckey) { apiCache[ckey] = { t: Date.now(), d: j }; var ks = Object.keys(apiCache); if (ks.length > 12) delete apiCache[ks[0]]; }
        return j;
      }).catch(function (e) {
        // Some hosts (e.g. Cloudflare Workers) get blocked by AniList: ask AniList straight from the device instead
        if (aniAct && !triedDirect && !(e && e.name === 'AbortError')) {
          if (/403/.test(e.message || '')) store.set('ea_aldirect', Date.now() + 10 * 60 * 1000);
          return aniDirect(params).catch(function () { throw e; });
        }
        throw e;
      });
    }
  }
  var apiCache = {};
  // Full AniList record, handed to the backend so it never has to reach AniList itself (Cloudflare Workers get blocked there)
  // Kept on the device (12 h; 2 h while a show is airing) so opening a show again costs no AniList request at all
  var AM_FIELDS = 'id idMal title{english romaji native} status format episodes seasonYear startDate{year month day} genres synonyms nextAiringEpisode{episode airingAt timeUntilAiring} duration studios(isMain:true){nodes{name}} trailer{id site} countryOfOrigin';
  var amCache = {}, amInflight = {};
  function amGet(id) {
    if (amCache[id] !== undefined) return amCache[id];
    var all = store.get('ea_am', {}), e = all[id];
    if (e && Date.now() < e.x) return (amCache[id] = e.v);
    return undefined;
  }
  function amPut(id, media) {
    var v = JSON.stringify(media); amCache[id] = v;
    var all = store.get('ea_am', {}), now = Date.now(), keys = Object.keys(all);
    all[id] = { v: v, x: now + (media && media.status === 'RELEASING' ? 2 : 12) * 3600000 };
    if (keys.length > 80) keys.sort(function (a, b) { return all[a].x - all[b].x; }).slice(0, keys.length - 80).forEach(function (k) { delete all[k]; });
    store.set('ea_am', all); return v;
  }
  function aniFull(id) {
    if (!id || isNaN(id)) return Promise.resolve('');
    var c = amGet(id); if (c !== undefined) return Promise.resolve(c);
    if (amInflight[id]) return amInflight[id];
    return (amInflight[id] = aniQuery('query($id:Int){Media(id:$id,type:ANIME){' + AM_FIELDS + '}}', { id: Number(id) })
      .then(function (d) { delete amInflight[id]; return amPut(id, d.Media); }, function () { delete amInflight[id]; return ''; }));
  }
  var AL_F = 'id title{romaji english} coverImage{extraLarge large color} bannerImage description(asHtml:false) idMal episodes nextAiringEpisode{episode airingAt} format seasonYear averageScore status genres synonyms popularity isAdult';
  // Episodes aired in the last 7 days -> "Popular This Week" (most popular shows with a new episode) and "New Releases" (newest first)
  function weekRows(d) {
    var sched = [].concat((d.week && d.week.airingSchedules) || [], (d.week2 && d.week2.airingSchedules) || []), seen = {}, latest = [];
    sched.forEach(function (x) { var m = x.media; if (!m || m.isAdult || seen[m.id]) return; seen[m.id] = 1; latest.push({ m: m, at: x.airingAt, pop: m.popularity || 0 }); });
    return { pop: latest.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 20).map(function (x) { return aniMap(x.m); }),
             fresh: latest.filter(function (x) { return x.pop >= 2000; }).sort(function (a, b) { return b.at - a.at; }).slice(0, 20).map(function (x) { return aniMap(x.m); }) };
  }
  function aniMap(m) {
    return { id: m.id, mal: m.idMal || null, kind: 'anime', title: m.title.english || m.title.romaji, titleRomaji: m.title.romaji,
      cover: m.coverImage.extraLarge || m.coverImage.large, coverSm: m.coverImage.large || null, banner: m.bannerImage || null, color: m.coverImage.color || null,
      description: (m.description || '').replace(/<[^>]+>/g, '').trim(),
      episodes: m.episodes || (m.nextAiringEpisode ? m.nextAiringEpisode.episode - 1 : null), format: m.format, year: m.seasonYear,
      status: m.status, genres: m.genres || [], synonyms: (m.synonyms || []).filter(function (x) { return /^[\x20-\x7e]+$/.test(x); }).slice(0, 4),
      score: m.averageScore ? (m.averageScore / 10).toFixed(1) : null,
      next: m.nextAiringEpisode && m.nextAiringEpisode.airingAt ? { ep: m.nextAiringEpisode.episode, at: m.nextAiringEpisode.airingAt } : null };
  }
  // ---- AniList from the device: ONE queue for every request (AniList allows 30 requests a minute per IP and answers 429 above that) ----
  // Requests run one at a time, spaced out when AniList says few are left (X-RateLimit-Remaining), and a 429 waits Retry-After seconds and tries again (twice).
  var alQ = { busy: false, list: [], until: 0, last: 0 };
  function alSend(body, token) {
    return new Promise(function (resolve, reject) { alQ.list.push({ body: body, token: token, resolve: resolve, reject: reject, tries: 0 }); alPump(); });
  }
  function alPump() {
    if (alQ.busy || !alQ.list.length) return;
    var job = alQ.list[0], now = Date.now(), wait = Math.max(alQ.until - now, alQ.last + 120 - now, 0);
    if (wait > 0) { alQ.busy = true; setTimeout(function () { alQ.busy = false; alPump(); }, wait); return; }
    alQ.busy = true; alQ.last = now;
    var h = { 'Content-Type': 'application/json', Accept: 'application/json' }; if (job.token) h.Authorization = 'Bearer ' + job.token;
    fetch('https://graphql.anilist.co', { method: 'POST', headers: h, body: job.body }).then(function (r) {
      var rem = parseInt(r.headers.get('X-RateLimit-Remaining'), 10), reset = parseInt(r.headers.get('X-RateLimit-Reset'), 10);
      if (r.status === 429) {
        var ra = parseInt(r.headers.get('Retry-After'), 10); if (!(ra > 0)) ra = reset > 0 ? Math.max(1, reset - Math.floor(Date.now() / 1000)) : 30;
        alQ.until = Date.now() + Math.min(ra, 65) * 1000;
        if (job.tries++ < 2) { if (ra > 3) toast('AniList is busy — retrying in ' + ra + 's'); return 'retry'; }
        var e = new Error('AniList is busy (too many requests) — try again in a minute'); e.status = 429; throw e;
      }
      if (rem >= 0 && rem <= 3) alQ.until = Date.now() + (rem <= 1 ? 8000 : 2500);       // nearly out: slow down instead of hitting the wall
      return r.json().catch(function () { return {}; }).then(function (j) { j.__status = r.status; return j; });
    }).then(function (j) {
      alQ.busy = false;
      if (j === 'retry') { alPump(); return; }
      alQ.list.shift(); job.resolve(j); alPump();
    }, function (err) { alQ.busy = false; alQ.list.shift(); job.reject(err); alPump(); });
  }
  function aniQuery(query, vars) {
    return alSend(JSON.stringify({ query: query, variables: vars || {} })).then(function (j) {
      if (!j.data) throw new Error(j.errors && j.errors[0] && j.errors[0].message ? 'AniList: ' + j.errors[0].message : 'AniList unavailable'); return j.data; });
  }
  function aniDirect(p) {
    var shelf = function (a, args) { return a + ':Page(perPage:20){media(type:ANIME,isAdult:false,' + args + '){...F}}'; };
    if (p.action === 'home') {
      var hc = store.get('ea_homec', null);
      if (hc && Date.now() - hc.t < 15 * 60000 && hc.d && hc.d.rows) return Promise.resolve(hc.d);       // one home request per 15 min at most
      var mo = new Date().getUTCMonth(), season = ['WINTER', 'SPRING', 'SUMMER', 'FALL'][Math.floor(mo / 3)];
      var now = Math.floor(Date.now() / 1000), sch = function (a, pg) { return a + ':Page(page:' + pg + ',perPage:50){airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME_DESC){airingAt media{...F}}}'; };
      var q = 'query($season:MediaSeason,$year:Int,$a:Int,$b:Int){' + [sch('week', 1), sch('week2', 2), shelf('trending', 'sort:TRENDING_DESC'), shelf('season', 'season:$season,seasonYear:$year,sort:POPULARITY_DESC'),
        shelf('top', 'sort:SCORE_DESC'), shelf('action', 'genre:"Action",sort:POPULARITY_DESC'), shelf('romance', 'genre:"Romance",sort:POPULARITY_DESC'),
        shelf('comedy', 'genre:"Comedy",sort:POPULARITY_DESC'), shelf('fantasy', 'genre:"Fantasy",sort:POPULARITY_DESC')].join(' ') + '} fragment F on Media{' + AL_F + '}';
      return aniQuery(q, { season: season, year: new Date().getUTCFullYear(), a: now - 7 * 86400, b: Math.floor(now / 600) * 600 }).then(function (d) {
        var names = [['trending', 'Trending Now'], ['season', 'Popular This Season'], ['top', 'Top Rated'], ['action', 'Action'], ['romance', 'Romance'], ['comedy', 'Comedy'], ['fantasy', 'Fantasy']];
        var rows = names.map(function (n) { return { title: n[1], items: ((d[n[0]] && d[n[0]].media) || []).map(aniMap) }; });
        var w = weekRows(d); rows.splice(1, 0, { title: 'Popular This Week', items: w.pop }, { title: 'New Releases', items: w.fresh });
        var out = { rows: rows.filter(function (r) { return r.items.length; }) };
        store.set('ea_homec', { t: Date.now(), d: out });
        return out;
      }, function (e) { if (hc && hc.d && hc.d.rows) return hc.d; throw e; });          // AniList busy: last home page is better than an error
    }
    var term = p.action === 'search' ? p.q : '', genre = p.action === 'search' ? p.genre : '';
    return aniQuery('query($s:String,$g:String,$sort:[MediaSort]){Page(perPage:30){media(type:ANIME,search:$s,genre:$g,sort:$sort,isAdult:false){' + AL_F + '}}}',
      { s: term || undefined, g: genre || undefined, sort: [term ? 'SEARCH_MATCH' : (p.action === 'trending' ? 'TRENDING_DESC' : 'POPULARITY_DESC')] }).then(function (d) {
      return { results: d.Page.media.map(aniMap) };
    });
  }
  function toast(t) {
    var e = $('toast'); e.textContent = t; e.className = 'on';
    clearTimeout(toast.t); toast.t = setTimeout(function () { e.className = ''; }, 2400);
  }

  // ======================= Cards & rows =======================
  function runtimeOf(r) {                                                             // "109 min" -> "1h 49m"
    var m = /^(\d+)\s*min/i.exec(String(r || '')); if (!m) return r || '';
    var t = +m[1]; return t >= 60 ? Math.floor(t / 60) + 'h ' + (t % 60) + 'm' : t + 'm';
  }
  function leftLabel(sec) {                                                           // "52m left", "1h 33m left"
    var m = Math.max(1, Math.round(sec / 60)), h = Math.floor(m / 60);
    return (h ? h + 'h ' + (m % 60) + 'm' : m + 'm') + ' left';
  }
  function card(a, extra) {
    var c = el('div', 'card focusable');
    var p = el('div', 'poster');
    var img = el('img'); img.alt = '';
    img.onload = function () { img.className = 'ld'; };
    img.onerror = function () { if (img.__alt) { var u = img.__alt; img.__alt = null; img.src = u; } else img.style.display = 'none'; };
    if ((UI_CINE || ED_LITE) && extra && extra.cont && a.banner) lazyImg(img, a.banner, a.cover);           // Cinematic: Continue Watching is a row of wide pictures
    else lazyImg(img, (a.coverSm && a.coverSm !== a.cover) ? a.coverSm : a.cover, a.cover);
    p.appendChild(img);
    var movie = a.kind === 'movie';
    if (extra && extra.cont) {
      p.appendChild(el('div', 'badge ep', (UI_CINE || ED_LITE) && extra.dur > 60 ? leftLabel(extra.dur - extra.time) : movie ? 'RESUME' : epLabel(a, extra.ep)));
      if (extra.dur) p.appendChild(el('div', 'pbar', '<i style="width:' + Math.min(100, extra.time / extra.dur * 100) + '%"></i>'));
    } else if (extra && extra.rel) {
      p.appendChild(el('div', 'badge ep', esc(extra.rel)));
    } else if (extra && extra.al) {
      p.appendChild(el('div', 'badge ep al', 'EP ' + extra.ep));
    } else if (extra && extra.hist) {
      p.appendChild(el('div', 'badge ep', movie ? 'MOVIE' : epLabel(a, extra.ep)));
    } else if (a.score) p.appendChild(el('div', 'badge', '★ ' + esc(a.score)));
    if (extra && (extra.cont || extra.hist)) p.appendChild(el('button', 'cx', '✕'));
    else if (!extra || !extra.noAdd) p.appendChild(el('button', 'cadd' + (inList(a) ? ' on' : ''), addMark(a)));            // round (+): My List straight from the poster (✓ when it is there)
    if (extra && extra.st) p.appendChild(el('div', 'badge st st-' + extra.st, esc(ST_LABEL[extra.st] || extra.st)));
    c.appendChild(p);
    c.appendChild(el('div', 'ct', esc(tname(a))));
    if ((UI_CINE || UI_ALT) && !(extra && (extra.cont || extra.hist))) {            // Modern: genre · year over the poster; Modern Alternate: ★ rating · year · type under it
      var cmx = (UI_ALT ? [a.score ? '★ ' + a.score : '', a.year, a.kind === 'movie' ? 'Movie' : a.kind === 'tv' ? 'Series' : (a.format || 'Anime')] : [(a.genres || [])[0], a.year]).filter(Boolean).join(' · ');
      if (cmx) c.appendChild(el('div', 'cm', esc(cmx)));
    }
    c.__anime = a;
    if (!extra || extra.st) paintAir(c);
    if (extra && extra.cont) { c.__cont = extra; }
    if (extra && extra.hist) { c.__hist = extra; }
    return c;
  }
  // ---- Poster info (hover / focus) and the (+) button ----
  // The info panel is built the first time a card is hovered or focused (rows hold hundreds of cards; old TVs should not lay out all of them),
  // then shown by CSS: at once under the mouse, after a short pause under the remote's focus (so scrolling through a row stays calm).
  function addMark(a) { return inList(a) ? '<b class="cadd-on">&#10003;</b>' : ic('plus'); }
  function cardMeta(a) {
    var movie = a.kind === 'movie', tv = a.kind === 'tv';
    var eps = !movie && a.episodes ? a.episodes + (a.episodes === 1 ? ' ep' : ' eps') : '';
    return [a.score ? '★ ' + a.score : '', a.year, movie ? 'Movie' : tv ? 'Series' : (FORMAT_NAME[a.format] || a.format || ''), movie ? runtimeOf(a.runtime) : eps].filter(Boolean);
  }
  var FORMAT_NAME = { TV: 'TV', TV_SHORT: 'TV short', MOVIE: 'Movie', SPECIAL: 'Special', OVA: 'OVA', ONA: 'ONA', MUSIC: 'Music' };
  function cardInfo(c) {
    var a = c.__anime; if (!a || c.__info || c.__cont || c.__hist || hasCls(c, 'wcard') || hasCls(c, 'acard')) return;      // wide and airing cards show their text already
    var p = c.querySelector('.poster'); if (!p) return;
    c.__info = true;
    var d = String(a.description || a.overview || '').replace(/\s+/g, ' ').trim();
    if (d.length > 220) d = d.slice(0, 217).replace(/\s+\S*$/, '') + '…';
    var g = (a.genres || []).slice(0, 3);
    p.appendChild(el('div', 'cinfo', '<div class="ci-t">' + esc(tname(a)) + '</div>' +
      '<div class="ci-m">' + cardMeta(a).map(esc).join(' <i>·</i> ') + '</div>' +
      (g.length ? '<div class="ci-g">' + g.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '') +
      (d ? '<div class="ci-d">' + esc(d) + '</div>' : '')));
    void p.offsetWidth;                                                  // settle its hidden state now (a new element would otherwise skip the fade)
  }
  function cardAdd(c) {                                              // (+) on a poster, the Yellow key or "+" on a focused poster
    var a = c && c.__anime; if (!a || c.__cont || c.__hist) return false;
    toggleList(a);
    var k = keyOf(a), cs = document.querySelectorAll('.card');
    for (var i = 0; i < cs.length; i++) if (cs[i].__anime && keyOf(cs[i].__anime) === k) { var b = cs[i].querySelector('.cadd'); if (b) { b.innerHTML = addMark(a); b.className = 'cadd' + (inList(a) ? ' on' : ''); } }
    var hb = $('heroAdd'), h = state.hero && state.hero[state.heroIdx]; if (hb && h && keyOf(h) === k) hb.innerHTML = inList(h) ? '<b class="hadd-on">&#10003;</b>' : ic('plus');
    if (state.tab === 'list') renderList();
    return true;
  }
  // Pictures load only when their card is near the screen (IntersectionObserver: Chromium 51+, so Tizen 4 too); everything else waits.
  // A remote moves one card at a time, so the next few cards in a row are loaded when a card gets focus (see setFocus).
  var lazyIO = window.IntersectionObserver ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting || en.intersectionRatio > 0) { lazyIO.unobserve(en.target); loadImg(en.target); } });
  }, { rootMargin: '400px 0px 400px 0px' }) : null;
  function loadImg(img) { if (img.__src) { var u = img.__src; img.__src = null; img.src = u; } }
  function lazyImg(img, url, alt) {
    img.__alt = alt && alt !== url ? alt : null;
    if (!url) return;
    if (!lazyIO) { img.src = url; return; }
    img.__src = url; lazyIO.observe(img);
  }
  function warmNear(e) {                                             // focused card: load it and its next 5 neighbours in the row
    var n = e, i = 0;
    while (n && i < 6) { var im = n.querySelector && n.querySelector('img'); if (im && im.__src) { if (lazyIO) lazyIO.unobserve(im); loadImg(im); } n = n.nextSibling; i++; }
  }
  function skeletonRows() {
    var rows = $('rows'); rows.innerHTML = '';
    for (var r = 0; r < 2; r++) {
      var row = el('div', 'row skel', '<div class="rowhead"><h3>&nbsp;</h3></div>');
      var t = el('div', 'track');
      for (var i = 0; i < 9; i++) t.appendChild(el('div', 'card', '<div class="poster"></div><div class="ct">.</div>'));
      row.appendChild(t); rows.appendChild(row);
    }
  }
  function makeRow(title, items, cls, extraFn) {                                   // a row of cards that is not appended yet (feed.js builds its own rows with it)
    var row = el('div', 'row' + (cls ? ' ' + cls : ''));
    row.appendChild(el('div', 'rowhead', '<h3>' + esc(title) + '</h3><div class="rowbtns"><button class="rowbtn" data-dir="-1">&#8249;</button><button class="rowbtn" data-dir="1">&#8250;</button></div>'));
    var track = el('div', 'track');
    items.forEach(function (it) { track.appendChild(card(it, extraFn ? extraFn(it) : undefined)); });
    row.appendChild(track); return row;
  }
  function addRow(title, items, contMode) {
    var row = el('div', 'row');
    var head = el('div', 'rowhead', '<h3>' + esc(title) + '</h3><div class="rowbtns"><button class="rowbtn" data-dir="-1">&#8249;</button><button class="rowbtn" data-dir="1">&#8250;</button></div>');
    var track = el('div', 'track');
    items.forEach(function (it) {
      track.appendChild(contMode ? card(it.anime, { cont: true, ep: it.ep, time: it.time, dur: it.dur }) : card(it));
    });
    row.appendChild(head); row.appendChild(track);
    $('rows').appendChild(row);
  }

  // ---- Modern looks: "Airing this week" (anime): the coming 7 days of episodes from AniList's airing schedule, with day chips (All, Today, Tomorrow, weekdays)
  // and wide episode cards: the day and time, "Premiere" on an episode 1, "Finale" on the last episode. One AniList request, kept for 30 minutes.
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DAYS_L = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function dayStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function hhmm(t) { var d = new Date(t), h = d.getHours(), m = d.getMinutes(); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function airDayLabel(t, today) { var k = Math.round((dayStart(t) - today) / 86400000); return k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : DAYS[new Date(t).getDay()]; }
  function airingWeek() {
    var today = dayStart(Date.now()), c = store.get('ea_airc', null);
    if (c && c.day === today && Date.now() - c.t < 30 * 60000 && c.list) return Promise.resolve(c.list);
    var a = Math.floor(today / 1000), q = 'query($a:Int,$b:Int){Page(perPage:50){airingSchedules(airingAt_greater:$a,airingAt_lesser:$b,sort:TIME){episode airingAt media{...F}}}} fragment F on Media{' + AL_F + '}';
    return aniQuery(q, { a: a, b: a + 7 * 86400 }).then(function (d) {
      var list = ((d.Page && d.Page.airingSchedules) || []).filter(function (x) { return x.media && !x.media.isAdult && (x.media.popularity || 0) >= 4000; })
        .slice(0, 60).map(function (x) { return { at: x.airingAt * 1000, ep: x.episode, total: x.media.episodes || 0, a: aniMap(x.media) }; });
      store.set('ea_airc', { t: Date.now(), day: today, list: list });
      return list;
    });
  }
  function airCard(x, today) {
    var a = x.a, c = el('div', 'card acard focusable'), p = el('div', 'poster'), img = el('img'); img.alt = '';
    img.onload = function () { img.className = 'ld'; };
    img.onerror = function () { if (img.__alt) { var u = img.__alt; img.__alt = null; img.src = u; } else img.style.display = 'none'; };
    lazyImg(img, a.banner || a.cover, a.cover);
    p.appendChild(img);
    var aired = x.at <= Date.now();
    p.appendChild(el('div', 'ab ab-day' + (aired ? ' aired' : ''), esc(airDayLabel(x.at, today)) + ' · ' + hhmm(x.at)));
    var tag = x.ep === 1 ? 'Premiere' : x.total && x.ep === x.total ? 'Finale' : '';
    if (tag) p.appendChild(el('div', 'ab ab-tag', tag));
    p.appendChild(el('div', 'atx', '<b>' + esc(tname(a)) + '</b><i>Episode ' + x.ep + (x.total ? ' of ' + x.total : '') + (aired ? ' · out now' : '') + '</i>'));
    p.appendChild(el('button', 'cadd' + (inList(a) ? ' on' : ''), addMark(a)));
    c.appendChild(p); c.__anime = a; return c;
  }
  function addAiringRow() {
    var row = el('div', 'row airing'), head = el('div', 'rowhead'), chips = el('div', 'achips'), track = el('div', 'track'), f = { day: -1 }, list = [];
    head.innerHTML = '<h3>Airing this week</h3><div class="rowbtns"><button class="rowbtn" data-dir="-1">&#8249;</button><button class="rowbtn" data-dir="1">&#8250;</button></div>';
    row.appendChild(head); row.appendChild(chips); row.appendChild(track); row.style.display = 'none';
    $('rows').appendChild(row);
    function paint() {
      var today = dayStart(Date.now()), shown = list.filter(function (x) { return f.day < 0 || dayStart(x.at) === today + f.day * 86400000; });
      track.innerHTML = ''; track.scrollLeft = 0;
      shown.forEach(function (x) { track.appendChild(airCard(x, today)); });
      if (!shown.length) track.appendChild(el('div', 'aempty', 'Nothing airs that day.'));
      var cs = chips.children; for (var i = 0; i < cs.length; i++) cs[i].className = 'btn achip focusable' + (cs[i].__day === f.day ? ' on' : '') + (cs[i] === state.focusEl ? ' focused' : '');
    }
    airingWeek().then(function (l) {
      list = l; if (!list.length) { row.parentNode && row.parentNode.removeChild(row); return; }
      var today = dayStart(Date.now()), opts = [[-1, 'All']];
      for (var k = 0; k < 7; k++) { var t = today + k * 86400000; if (list.some(function (x) { return dayStart(x.at) === t; })) opts.push([k, k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : DAYS_L[new Date(t).getDay()]]); }
      opts.forEach(function (o) { var b = el('button', 'btn achip focusable', esc(o[1])); b.__day = o[0]; b.__achip = function () { f.day = o[0]; paint(); }; chips.appendChild(b); });
      row.style.display = ''; paint();
    }, function () { if (row.parentNode) row.parentNode.removeChild(row); });
  }

  // ---- Coming Soon (v1.53): titles not out yet. Anime: AniList "not yet released", most popular first. Movies / TV: Simkl's release calendar through the
  // server (the most anticipated upcoming films, and the coming season / series premieres), soonest first. Each poster carries its date. Kept for an hour.
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function soonLabel(y, m, d) {
    if (!y) return 'Coming soon';
    var thisYr = new Date().getFullYear();
    if (!m) return String(y);
    if (!d) return MON3[m - 1] + ' ' + y;
    return MON3[m - 1] + ' ' + d + (y !== thisYr ? ', ' + y : '');
  }
  function comingSoon(mode) {
    state.soon = state.soon || {};
    var c = state.soon[mode]; if (c && Date.now() - c.t < 3600000) return Promise.resolve(c.l);
    var p;
    if (mode === 'anime') {
      p = aniQuery('query{up:Page(perPage:24){media(type:ANIME,isAdult:false,status:NOT_YET_RELEASED,sort:POPULARITY_DESC){...F startDate{year month day}}}} fragment F on Media{' + AL_F + '}', {}).then(function (d) {
        return ((d.up && d.up.media) || []).map(function (m) { var a = aniMap(m), sd = m.startDate || {}; a.soon = soonLabel(sd.year, sd.month, sd.day); return a; });
      });
    } else {                                                                      // movies / TV: the server reads Simkl's calendar (too big for a TV to download)
      p = api({ action: 'coming_soon', type: mode === 'tv' ? 'series' : '' }).then(function (d) {
        return (d.results || []).map(function (a) { var pt = String(a.soonAt || '').split('-'); a.soon = soonLabel(+pt[0], +pt[1], +pt[2]); if (a.season && a.season > 1 && a.season < 100) a.soon += ' · S' + a.season; return a; });
      });
    }
    return p.then(function (l) { state.soon[mode] = { t: Date.now(), l: l }; return l; });
  }
  function addComingRow() {
    var mode = state.mode, row = el('div', 'row soonrow'), track = el('div', 'track');
    row.appendChild(el('div', 'rowhead', '<h3>Coming Soon</h3><div class="rowbtns"><button class="rowbtn" data-dir="-1">&#8249;</button><button class="rowbtn" data-dir="1">&#8250;</button></div>'));
    row.appendChild(track); row.style.display = 'none'; $('rows').appendChild(row);
    comingSoon(mode).then(function (l) {
      if (mode !== state.mode || !l.length) { if (row.parentNode) row.parentNode.removeChild(row); return; }
      l.forEach(function (a) { var c = card(a); c.appendChild(el('span', 'soonb', esc(a.soon))); track.appendChild(c); });
      row.style.display = '';
    }, function () { if (row.parentNode) row.parentNode.removeChild(row); });
  }

  // ---- Modern looks: wide cards (poster + text on a dark card) and the "Everything" grid with filters ----
  function wideCard(a) {
    var c = el('div', 'card wcard focusable'), p = el('div', 'poster'), img = el('img'); img.alt = '';
    img.onload = function () { img.className = 'ld'; };
    img.onerror = function () { img.style.display = 'none'; };
    lazyImg(img, (a.coverSm && a.coverSm !== a.cover) ? a.coverSm : a.cover, a.cover);
    p.appendChild(img); c.appendChild(p);
    var meta = [(a.genres || []).slice(0, 2).join(' · '), a.year, a.score ? '★ ' + a.score : ''].filter(Boolean).join('   ·   ');
    c.appendChild(el('div', 'wtx', '<b>' + esc(tname(a)) + '</b>' + (meta ? '<i>' + esc(meta) + '</i>' : '') + (a.description ? '<p>' + esc(a.description) + '</p>' : '')));
    c.__anime = a; return c;
  }
  function addWideRow(title, items) {
    var row = el('div', 'row wide');
    row.appendChild(el('div', 'rowhead', '<h3>' + esc(title) + '</h3><div class="rowbtns"><button class="rowbtn" data-dir="-1">&#8249;</button><button class="rowbtn" data-dir="1">&#8250;</button></div>'));
    var track = el('div', 'track'); items.forEach(function (a) { track.appendChild(wideCard(a)); });
    row.appendChild(track); $('rows').appendChild(row);
  }
  function addEverything(rows) {
    var seen = {}, all = [];
    rows.forEach(function (r) { (r.items || []).forEach(function (a) { if (a && a.id != null && !seen[a.id]) { seen[a.id] = 1; all.push(a); } }); });
    if (all.length < 8) return;
    var gs = [], ys = [];
    all.forEach(function (a, i) { a.__ord = i; (a.genres || []).forEach(function (g) { if (gs.indexOf(g) < 0) gs.push(g); }); if (a.year && ys.indexOf(a.year) < 0) ys.push(a.year); });
    gs.sort(); ys.sort(function (x, y) { return y - x; });
    var f = { q: '', g: '', y: '', w: '', sort: 'pop' };
    var sec = el('div', 'evsec'), head = el('div', 'evhead', '<h3>Everything</h3>'), grid = el('div', 'cards evgrid'), cnt = el('span', 'evcount');
    var inp = el('input', 'focusable evq'); inp.type = 'text'; inp.placeholder = 'Find a title'; inp.autocomplete = 'off'; inp.spellcheck = false;
    inp.addEventListener('input', function () { f.q = inp.value.trim().toLowerCase(); paint(); });
    head.appendChild(inp);
    function pick(key, opts) {
      var b = el('button', 'btn evf focusable');
      b.__lab = function () { var o = opts[0]; for (var i = 0; i < opts.length; i++) if (opts[i][0] === f[key]) o = opts[i]; b.innerHTML = esc(o[1]) + '<span class="evc">&#8645;</span>'; b.className = 'btn evf focusable' + (f[key] !== opts[0][0] ? ' on' : '') + (b.className.indexOf('focused') >= 0 ? ' focused' : ''); };
      b.__evf = function () { var i = 0; for (var k = 0; k < opts.length; k++) if (opts[k][0] === f[key]) i = k; f[key] = opts[(i + 1) % opts.length][0]; b.__lab(); paint(); };
      b.__lab(); head.appendChild(b); return b;
    }
    pick('g', [['', 'All Genres']].concat(gs.map(function (g) { return [g, g]; })));
    pick('y', [['', 'Any Year']].concat(ys.slice(0, 15).map(function (y) { return [y, String(y)]; })));
    pick('w', [['', 'Watched or Not'], ['no', 'Not watched'], ['yes', 'Watched']]);
    var sb = pick('sort', [['pop', 'Popular'], ['new', 'Newest'], ['top', 'Top Rated'], ['az', 'A–Z'], ['mix', 'Shuffled']]);
    var sh = el('button', 'btn evf evshuf focusable', '&#10542;'); sh.title = 'Shuffle';
    sh.__evf = function () { f.sort = 'mix'; f.seed = Math.random(); sb.__lab(); paint(); };
    head.appendChild(sh); head.appendChild(cnt);
    function watched(a) { if (progOf(a)) return true; var k = keyOf(a), h = getHist(); for (var i = 0; i < h.length; i++) if (h[i].key === k) return true; return false; }
    function paint() {
      var l = all.filter(function (a) {
        if (f.q && String(tname(a) || '').toLowerCase().indexOf(f.q) < 0) return false;
        if (f.g && (a.genres || []).indexOf(f.g) < 0) return false;
        if (f.y && a.year !== f.y) return false;
        if (f.w && watched(a) !== (f.w === 'yes')) return false;
        return true;
      });
      if (f.sort === 'new') l.sort(function (x, y) { return (y.year || 0) - (x.year || 0) || x.__ord - y.__ord; });
      else if (f.sort === 'top') l.sort(function (x, y) { return (parseFloat(y.score) || 0) - (parseFloat(x.score) || 0); });
      else if (f.sort === 'az') l.sort(function (x, y) { return String(tname(x)).localeCompare(String(tname(y))); });
      else if (f.sort === 'mix') { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } }
      else l.sort(function (x, y) { return x.__ord - y.__ord; });
      grid.innerHTML = '';
      l.slice(0, 120).forEach(function (a) { grid.appendChild(card(a)); });
      if (!l.length) grid.appendChild(el('div', 'evempty', 'Nothing matches these filters.'));
      cnt.textContent = l.length + (l.length === 1 ? ' title' : ' titles');
    }
    sec.appendChild(head); sec.appendChild(grid); $('rows').appendChild(sec);
    paint();
  }
  function addTopRow(title, items) {                                             // Modern looks: "Top 10" with a big number beside each poster
    addRow(title, items);
    var row = $('rows').lastChild; row.className += ' top10';
    var cs = row.querySelectorAll('.card');
    for (var i = 0; i < cs.length; i++) cs[i].insertBefore(el('span', 'rank', String(i + 1)), cs[i].firstChild);
  }
  // ======================= Home =======================
  function loadHome(force) {
    var m = state.mode;
    $('homeMsg').innerHTML = '';
    if (!force && state.cache[m]) return renderHome(state.cache[m]);
    state.hero = []; clearInterval(state.heroTimer);
    skeletonRows();
    api(m === 'anime' ? { action: 'home' } : m === 'tv' ? { action: 'movies_home', type: 'series' } : { action: 'movies_home' }).then(function (d) {
      state.cache[m] = d;
      if (m === state.mode) renderHome(d);
    }).catch(function (e) {
      if (m !== state.mode) return;
      $('rows').innerHTML = '';
      var unset = VERCEL_API_URL.indexOf('YOUR_VERCEL') === 0;
      $('homeMsg').innerHTML = esc(unset ? 'Set VERCEL_API_URL in main.js' : 'Could not load ' + (m === 'movies' ? 'movies' : m === 'tv' ? 'TV shows' : 'anime') + ': ' + e.message) +
        '<button class="retry focusable" id="retryHome">Retry</button>';
      if (isHomeTab(state.tab)) setFocus($('retryHome'));
    });
  }
  // Settings -> Home rows: hide rows and put the rest in your own order. Row titles are the keys; unknown rows keep their place at the end.
  function rowPrefs(rows) {
    var pr = store.get('ea_rows', null); if (!pr) return rows;
    var hide = pr.hide || {}, order = pr.order || [];
    var out = rows.filter(function (r) { return !hide[r.title]; });
    out.sort(function (a, b) { var x = order.indexOf(a.title), y = order.indexOf(b.title); return (x < 0 ? 999 : x) - (y < 0 ? 999 : y); });
    return out;
  }
  function renderHome(d) {
    $('rows').innerHTML = ''; $('homeMsg').innerHTML = '';
    var rows = d.rows || [];
    renderContinue();
    rows = rowPrefs(rows);
    rows.forEach(function (r, i) {
      if (i === 1 && (UI_CINE || UI_ALT) && r.items.length >= 3) addWideRow(r.title, r.items); else addRow(r.title, r.items);
      if (i === 0 && (UI_CINE || UI_ALT) && r.items.length >= 5) addTopRow('Top 10 ' + (state.mode === 'anime' ? 'Anime' : state.mode === 'tv' ? 'Shows' : 'Movies') + ' Today', r.items.slice(0, 10));
      if (i === 0 && (UI_CINE || UI_ALT) && state.mode === 'anime') addAiringRow();
      if (i === 0 && !ED_LITE) addComingRow();                                    // Coming Soon, in every look
    });
    if (UI_CINE || UI_ALT) addEverything(rows);
    var feat = [];
    (rows[0] ? rows[0].items : []).forEach(function (a) { if (a.banner && feat.length < 6) feat.push(a); });
    if (!feat.length && rows[0]) feat = rows[0].items.slice(0, 5);
    setHeroList(feat);
    if (isHomeTab(state.tab) && state.view === state.tab) setFocus($('heroPlay'));
    animIn($('viewHome'));
    if (EA.feed && state.mode === 'anime') EA.feed.enrichHome(rows);
  }
  function renderContinue() {
    var old = $('rows').querySelector('.row.cont');
    if (old) old.parentNode.removeChild(old);
    var c = continueItems(); var cpr = store.get('ea_rows', null);
    if (!c.length || (cpr && cpr.hide && cpr.hide['Continue Watching'])) return;
    addRow('Continue Watching', c, true);
    var rows = $('rows'), last = rows.lastChild;
    last.className += ' cont';
    rows.insertBefore(last, rows.firstChild);
  }
  var renderContinue0 = renderContinue;
  renderContinue = function () { renderContinue0(); renderAlRow(); if (EA.feed && state.mode === 'anime') EA.feed.renderRows(); };

  function setHeroList(list) {
    state.hero = list; state.heroIdx = 0;
    var dots = $('heroDots'); dots.innerHTML = '';
    list.forEach(function () { dots.appendChild(el('i')); });
    dots.className = list.length > 1 && !LITE && store.get('ea_hero', true) !== false ? 'auto' : '';      // Modern: the active dash fills up until the next slide
    showHero(0, true);
    clearInterval(state.heroTimer);
    if (list.length > 1 && !LITE && store.get('ea_hero', true) !== false) state.heroTimer = setInterval(function () {
      if (isHomeTab(state.view) && state.view === state.tab) showHero((state.heroIdx + 1) % state.hero.length);
    }, 9000);
  }
  function stepHero(d) {
    var n = state.hero.length; if (n < 2) return;
    showHero((state.heroIdx + d + n) % n, false, d);
    clearInterval(state.heroTimer);
    if (!LITE && store.get('ea_hero', true) !== false) state.heroTimer = setInterval(function () { if (isHomeTab(state.view) && state.view === state.tab) showHero((state.heroIdx + 1) % state.hero.length); }, 9000);
  }
  // ---- Alternate Modern, AtlanticTV style (v1.53): a centred banner (logo, stars with a % score and the year, two lines of text, Play and + My List pills),
  // the next three slides as picture cards on the right (the first fills up until it comes), a search pill and a bell at the top right.
  function altHero(a, i) {
    var sc = parseFloat(a.score) || 0, st = '';
    if (sc) { var full = Math.round(sc / 2); for (var k = 0; k < 5; k++) st += '<i class="' + (k < full ? 'sf' : 'se') + '">' + (k < full ? '\u2605' : '\u2606') + '</i>'; }
    $('heroMeta').innerHTML = (st ? '<span class="astars">' + st + '</span><b class="apct">' + Math.round(sc * 10) + '%</b>' : '') + (a.year ? (st ? '<em class="adot">\u00b7</em>' : '') + '<b class="ayr">' + esc(a.year) + '</b>' : '');
    if ($('heroAdd')) $('heroAdd').innerHTML = inList(a) ? '<b class="hadd-on">&#10003;</b><span class="hal">In My List</span>' : ic('plus') + '<span class="hal">My List</span>';
    var box = $('heroNext'), n = state.hero.length;
    if (!box) { box = el('div', ''); box.id = 'heroNext'; $('hero').appendChild(box); }
    box.innerHTML = '';
    if (n < 2) return;
    for (var j = 1; j <= Math.min(3, n - 1); j++) {
      var x = state.hero[(i + j) % n], b = el('button', 'hnx focusable', '<span class="hnt">' + esc(tname(x)) + '</span>' + (j === 1 && $('heroDots').className.indexOf('auto') >= 0 ? '<i class="hnp"></i>' : ''));
      b.style.backgroundImage = 'url("' + (x.banner || x.cover) + '")'; b.__heroGo = (i + j) % n; box.appendChild(b);
    }
  }
  function altTopBar() {                                                          // the search pill and the bell (Alternate Modern only; hidden by CSS in the other looks)
    if ($('altTop') || ED_LITE) return;
    var t = el('div', ''); t.id = 'altTop';
    var sb = el('button', 'focusable', ic('search') + '<span>Search movies, shows, anime</span>'); sb.id = 'altSearch';
    var bl = el('button', 'focusable', ic('bell')); bl.id = 'altBell'; bl.title = 'What airs this week';
    t.appendChild(sb); t.appendChild(bl); document.body.appendChild(t);
  }
  function showHero(i, instant, dir) {
    var a = state.hero[i]; if (!a) return;
    var body = $('heroBody'), bg = $('heroBg');
    function paint() {
      state.heroIdx = i;
      bg.style.backgroundImage = 'url("' + (a.banner || a.cover) + '")';
      if (!a.banner) bg.style.backgroundPosition = 'center 20%';
      var movie = isVid(a);
      var airTag = a.next && airBadgeOn() && a.next.at * 1000 - Date.now() < 4 * 86400000 ? '<span class="tag air">New episode ' + a.next.ep + ' ' + airIn(a.next.at) + '</span>' : '';
      $('heroTitle').textContent = tname(a);
      if (UI_CINE || UI_ALT || ED_LITE) {                                                                  // Modern looks: one clean line, "Movie • Horror • 1h 35m • 2026 • IMDb 7.5"
        var parts = [movie ? (isTv(a) ? 'TV Show' : 'Movie') : 'Anime'].concat((a.genres || []).slice(0, 2), [movie ? runtimeOf(a.runtime) : (a.episodes ? a.episodes + ' eps' : ''), a.year]).filter(Boolean);
        $('heroTags').innerHTML = airTag;
        if (UI_CINE) {                                                                          // Modern: cno-style chips — rating, year, length, genres
          var len = movie ? runtimeOf(a.runtime) : (a.episodes ? a.episodes + (a.episodes === 1 ? ' Episode' : ' Episodes') : '');
          $('heroMeta').innerHTML = (a.score ? '<span class="chip-r">★ ' + esc(a.score) + (movie ? '/10' : '') + '</span>' : '') + (a.year ? '<span class="chip-y">' + ic('cal') + esc(a.year) + '</span>' : '') +
            (len ? '<span>' + esc(len) + '</span>' : '') + (a.genres || []).slice(0, 2).map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('');
        } else
        $('heroMeta').innerHTML = parts.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + (a.score ? '<span class="score">★ ' + esc(a.score) + (movie ? '/10' : '') + '</span>' : '');
      } else {
      $('heroTags').innerHTML = '<span class="tag hot">#' + (i + 1) + (movie ? ' Popular' : ' Trending') + '</span>' +
        (a.next && airBadgeOn() && a.next.at * 1000 - Date.now() < 4 * 86400000 ? '<span class="tag air">New episode ' + a.next.ep + ' ' + airIn(a.next.at) + '</span>' : '') +
        (a.genres || []).slice(0, 3).map(function (g) { return '<span class="tag">' + esc(g) + '</span>'; }).join('');
      $('heroMeta').innerHTML = (a.score ? '<span class="score">★ ' + esc(a.score) + '</span>' : '') +
        [a.format, a.year, movie ? a.runtime : (a.episodes ? a.episodes + ' eps' : '')].filter(Boolean).map(esc).map(function (x) { return '<span>' + x + '</span>'; }).join('') +
        (movie ? '' : '<span class="tag">ENG SUB</span>');
      }
      $('heroLogo').className = 'hidden'; $('heroTitle').style.visibility = '';
      if ((UI_MODERN || UI_CINE) && isVid(a)) extraFor(a).then(function (x) { if (!x || !x.logo || state.hero[state.heroIdx] !== a) return; var lg = $('heroLogo'); lg.onload = function () { if (state.hero[state.heroIdx] === a) { lg.className = ''; $('heroTitle').style.visibility = 'hidden'; } }; lg.src = x.logo; });
      $('heroDesc').textContent = a.description;
      var p = progOf(a);
      $('heroPlay').innerHTML = ic('play') + (isTv(a) ? (p ? 'Continue ' + epLabel(a, p.ep) : 'Play S1 E1') : movie ? (p ? 'Resume' : 'Play Movie') : (p ? 'Continue EP ' + p.ep : 'Play EP 1'));
      $('heroInfo').innerHTML = ic('info') + '<span class="hil">' + (UI_ALT ? 'See More' : UI_CINE ? 'More info' : ED_LITE ? 'View Details' : 'More Info') + '</span>';
      if ($('heroAdd')) $('heroAdd').innerHTML = inList(a) ? '<b class="hadd-on">&#10003;</b>' : ic('plus');
      if (UI_ALT) altHero(a, i);                                                    // Alternate Modern (AtlanticTV style): stars, centred text, pills, up-next cards
      var dots = $('heroDots').children;
      for (var k = 0; k < dots.length; k++) dots[k].className = k === i ? 'on' : '';
      if ($('heroCount')) $('heroCount').textContent = (i + 1) + ' / ' + dots.length;
      body.className = ''; bg.className = ''; if (MOTION()) { void bg.offsetWidth; bg.className = 'kb'; }      // a slow zoom on each new picture
    }
    if (instant || LITE) return paint();
    if (UI_CINE && MOTION()) {                                                    // Modern (top bar): the slide. The old picture slides out, the new one slides in from the side it comes from, the text rises in
      var old = $('heroBgOld'), cs = window.getComputedStyle ? getComputedStyle(bg) : null;
      if (!old) { old = el('div', ''); old.id = 'heroBgOld'; bg.parentNode.insertBefore(old, bg); }
      old.style.backgroundImage = bg.style.backgroundImage; old.style.backgroundPosition = cs ? cs.backgroundPosition : ''; old.style.backgroundSize = cs ? cs.backgroundSize : 'cover';
      if (cs) { old.style.left = cs.left; old.style.right = cs.right; old.style.top = cs.top; old.style.bottom = cs.bottom; }
      var back = dir < 0;
      old.className = ''; void old.offsetWidth; old.className = 'out' + (back ? ' rev' : '');
      paint();
      bg.className = ''; void bg.offsetWidth; bg.className = 'slin' + (back ? ' rev' : '');
      var dt = $('heroDots'); if (dt.className.indexOf('auto') >= 0) { dt.className = ''; void dt.offsetWidth; dt.className = 'auto'; }   // the fill starts again
      return;
    }
    body.className = 'swap'; bg.className = 'swap';
    setTimeout(paint, 380);
  }

  // ======================= Gamehub =======================
  // Games run from the website (they are too big for the TV / Android package) in a full-screen frame; the app only lists them and keeps the creator's credit on screen.
  var GAMES = [
    { id: 'omnirift', title: 'OmniRift', tag: '3D anime fighting game', path: '/omnirift/index.html', by: '@unboxingdetective', link: 'https://www.youtube.com/@unboxingdetective', minChrome: 60,
      help: 'Remote: arrows move · OK tap light, hold heavy · hold away to block · OK + ▲ special · OK + ▼ jump · OK + ◀ dash · Back pause (twice to leave). The game shows the buttons on screen. Keyboard, mouse, touch and game pads work too.' },
    { id: 'classicube', title: 'ClassiCube', tag: 'Block building sandbox (singleplayer)', path: '/classicube/index.html', by: 'the ClassiCube project', link: 'https://github.com/ClassiCube/ClassiCube', minChrome: 57, credit: 'ClassiCube — open source (BSD licence) by UnknownShadow200 and contributors · github.com/ClassiCube/ClassiCube',
      help: 'Remote: arrows walk · OK jump · Red break · Green place · Yellow / Blue turn · CH+ / CH− look up / down · 1–9 pick a block · Play/Pause menu. Game pads, keyboard and mouse work too.' }
  ];
  if (ED_LITE) GAMES = GAMES.filter(function (g) { return g.id !== 'omnirift'; });        // OmniRift is in the full app only; Lite lists only ClassiCube (BSD)
  function creditOf(g) { return g.credit || (g.title + ' — made by ' + g.by + ' on YouTube · ' + g.link.replace(/^https:\/\/(www\.)?/, '')); }
  function siteBase() { return /^https?:$/.test(location.protocol) ? '' : VERCEL_API_URL.replace(/\/+$/, ''); }      // the TV / Android app runs from a local file: load games from the website
  function renderGames() {
    var g = $('gamesGrid'); if (!g) return; g.innerHTML = '';
    GAMES.forEach(function (x) {
      var old = x.minChrome && CHROME_V > 0 && CHROME_V < x.minChrome;
      var b = el('button', 'gh-card focusable', '<div class="gh-art"><b>' + esc(x.title) + '</b><i>' + esc(x.tag) + '</i></div><div class="gh-info"><span>' + (old ? 'Needs a 2019 or newer TV' : 'Play') + '</span>'
        + '<em>' + esc(x.help) + '</em></div><div class="gh-credit">' + esc(creditOf(x)) + '</div>');
      b.__game = x; g.appendChild(b);
    });
  }
  function openGame(x) {
    if (x.minChrome && CHROME_V > 0 && CHROME_V < x.minChrome) { toast(x.title + ' needs a 2019 or newer TV (this TV\'s browser is too old for it)'); return; }
    var f = $('gameFrame');
    state.gameBack = state.view; state.view = 'game'; state.game = x;
    $('gameCredit').textContent = creditOf(x);
    $('gameView').className = '';
    f.src = siteBase() + x.path + (IS_TV ? '?tv=1' : '');                                     // TVs (Samsung and the Android TV app): the game's own TV mode, lighter graphics and remote controls
    setFocus($('gameExit'));
    var give = function () { try { f.focus(); if (f.contentWindow) f.contentWindow.focus(); } catch (e) { /* ignore */ } };   // keys go to the game
    f.onload = give; setTimeout(give, 300);
  }
  function gameBack() {                                                                     // games use Back as their pause button: a second Back within 2.5 s leaves
    var now = Date.now();
    if (now - (state.gameBackAt || 0) < 2500) { state.gameBackAt = 0; closeGame(); return; }
    state.gameBackAt = now; toast('Press Back again to leave the game');
  }
  function closeGame() {
    var f = $('gameFrame'); f.onload = null; f.removeAttribute('src');
    $('gameView').className = 'hidden'; state.view = state.gameBack || 'games'; state.game = null;
    var b = $('gamesGrid').querySelector('.focusable'); if (b) setFocus(b);
  }

  // ======================= Tabs =======================
  var VIEW_OF = { home: 'viewHome', movies: 'viewHome', tv: 'viewHome', live: 'viewLive', sports: 'viewSports', dream: 'viewDream', schedule: 'viewSchedule', games: 'viewGames', direct: 'viewDirect', magnet: 'viewMagnet', search: 'viewSearch', list: 'viewList', history: 'viewHistory', account: 'viewAccount', settings: 'viewSettings' };
  var TAB_ICON = { home: 'home', movies: 'film', tv: 'tv', live: 'live', sports: 'sports', dream: 'star', schedule: 'cal', games: 'game', direct: 'play', magnet: 'magnet', search: 'search', list: 'list', history: 'history', account: 'person', settings: 'gear' };
  // Modern: the top bar in three parts, the way streaming sites lay it out: the name on the left, the main tabs in a centred pill, the tools and the profile
  // in a second pill on the right. Only the grouping changes (same buttons, same keys); the other looks keep one bar.
  var MAIN_TABS = { home: 1, movies: 1, tv: 1, live: 1, sports: 1 };
  function groupTabs() {
    var tabs = $('tabs'); if (!UI_CINE || !tabs || tabs.querySelector('.tg')) return;
    var main = el('div', 'tg tg-main'), tools = el('div', 'tg tg-tools'), list = [].slice.call(tabs.querySelectorAll('.tab'));
    list.forEach(function (b) { (MAIN_TABS[b.getAttribute('data-tab')] ? main : tools).appendChild(b); });
    tabs.appendChild(main); tabs.appendChild(tools);
    var pb = $('navProf'); if (pb) tools.appendChild(pb);
    main.insertBefore(el('span', 'tg-ind'), main.firstChild);                      // the highlight that slides to the active tab
    window.addEventListener('resize', moveTabInd);
  }
  function moveTabInd() {
    var ind = document.querySelector('.tg-ind'), act = ind && ind.parentNode.querySelector('.tab.active');
    if (!ind) return;
    if (!act || act.style.display === 'none') { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1'; ind.style.width = act.offsetWidth + 'px';
    ind.style.webkitTransform = ind.style.transform = 'translateX(' + act.offsetLeft + 'px)';
  }
  function paintTabs() {
    groupTabs();
    var tabs = document.querySelectorAll('.tab'), names = { magnet: 'Magnets', direct: 'Direct stream', home: 'Anime', movies: 'Movies', tv: 'TV Shows', live: 'Live TV', sports: 'Sports', dream: 'DreamStream', schedule: 'Schedule', games: 'Gamehub', search: 'Search', list: 'My List', history: 'History', account: auth() ? auth().username : 'Account', settings: 'Settings' };
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i].getAttribute('data-tab');
      tabs[i].innerHTML = ic(TAB_ICON[t]) + '<span class="tl">' + esc(names[t]) + '</span>';
      tabs[i].title = names[t];
      var on = catOn(t); tabs[i].style.display = on ? '' : 'none';
      tabs[i].className = 'tab' + (on ? ' focusable' : '') + (t === state.tab ? ' active' : '') + (tabs[i] === state.focusEl ? ' focused' : '');
      tabs[i].__tab = t;
    }
    if (UI_CINE) moveTabInd();
  }
  function showTab(t, focusContent) {
    var prev = state.tab;
    state.tab = t; state.view = t;
    var trv = $('tour'); if (trv && trv.className === '') { state.tourPrev = t; state.view = 'tour'; }
    if (t === 'home') state.mode = 'anime';
    if (t === 'movies') state.mode = 'movies';
    if (t === 'tv') state.mode = 'tv';
    var shown = VIEW_OF[t];
    ['viewHome', 'viewSearch', 'viewList', 'viewHistory', 'viewAccount', 'viewSettings', 'viewLive', 'viewSports', 'viewDream', 'viewSchedule', 'viewGames', 'viewDirect', 'viewMagnet'].forEach(function (id) {
      var vw = $(id); if (vw) vw.className = 'view' + (id === shown ? '' : ' hidden');           // Lite's page has no Magnets view
    });
    $('nav').className = t === 'live' || activeView().scrollTop > 40 ? 'solid' : '';
    paintTabs();
    if (prev !== t) animIn($(shown));                                               // the new screen's headings and first cards rise in
    if (isHomeTab(t)) {
      if (state.rowsDirty && state.cache[state.mode]) { state.rowsDirty = false; renderHome(state.cache[state.mode]); }
      else if (state.hero.length && state.cache[state.mode] && prev === state.tab) { renderContinue(); showHero(state.heroIdx, true); }
      else loadHome();
    }
    if (t === 'search') {
      state.smode = state.smode || state.mode; paintTypeChips();
      if (!$('searchGrid').children.length && !$('searchMsg').textContent) runSearch();
      if (focusContent !== false) { setFocus($('searchInput')); if (!IS_TV) $('searchInput').focus(); }
    }
    if (t === 'live' && EA.live) EA.live.show(focusContent);
    if (t === 'sports' && EA.sports) EA.sports.show(focusContent);
    if (t === 'dream' && EA.dream) EA.dream.show(focusContent);
    if (t === 'schedule' && EA.feed) EA.feed.show(focusContent);
    if (t === 'list') renderList();
    if (t === 'history') renderHistory();
    if (t === 'direct') { renderDirect(focusContent); }
    if (t === 'magnet') { renderMagnets(focusContent); }
    if (t === 'games') { renderGames(); if (focusContent) { var g0 = $('gamesGrid').querySelector('.focusable'); if (g0) setFocus(g0); } }
    if (t === 'account') renderAccount();
    if (t === 'settings') { paintTipsBtn(); paintSetSubs(); paintSettingsApp(); paintExtras(); paintProf(); $('serverInput').value = store.get('ea_server', ''); $('setUsing').textContent = 'Currently using: ' + apiBase(); $('setSave').innerHTML = ic('check') + 'Save'; $('setTest').innerHTML = ic('play') + 'Test streams'; $('setReset').innerHTML = 'Reset'; cineSettings(); if (focusContent !== false) setFocus((SHEET() ? $('setAcct').querySelector('.btn') : UI_CINE || ED_LITE ? $('setCustomize').firstChild : $('setApp').firstChild) || $('serverInput')); }
    if (focusContent && isHomeTab(t)) setFocus($('heroPlay'));
    if (focusContent && t === 'list') { var f = $('listGrid').firstChild; if (f) setFocus(f); }
    if (focusContent && t === 'history') { var hb = $('clearHist'); setFocus($('histGrid').firstChild || hb); }
    if (focusContent && t === 'account') setFocus($(auth() ? 'accSync' : 'accUser'));
  }
  function renderList() {
    var l = store.get('ea_list', []), g = $('listGrid'), f = state.lst || '', ch = $('listChips'), cnt = { '': l.length };
    g.innerHTML = ''; ch.innerHTML = '';
    l.forEach(function (x) { var k = x.st || 'planning'; cnt[k] = (cnt[k] || 0) + 1; });
    [''].concat(ST_ORDER).forEach(function (k) {
      if (k && !cnt[k] && k !== f) return;
      var b = el('button', 'chip focusable' + (f === k ? ' on' : ''), (k ? ST_LABEL[k] : 'All') + ' <i>' + (cnt[k] || 0) + '</i>'); b.__lst = k; ch.appendChild(b);
    });
    var shown = l.filter(function (x) { return !f || (x.st || 'planning') === f; });
    $('listMsg').textContent = !l.length ? (SX ? '' : 'Your list is empty. Open a title and choose “My List” to save it here.') : !shown.length ? 'Nothing here yet.' : '';
    if (SX) { lkBuild(); lkPaint(); $('listEmpty').className = l.length ? 'hidden' : ''; ch.style.display = l.length ? '' : 'none'; }
    shown.forEach(function (a) { g.appendChild(card(a, { st: a.st || 'planning' })); });
  }
  function renderHistory() {
    var h = getHist(), g = $('histGrid'); g.innerHTML = '';
    $('histMsg').textContent = h.length ? '' : 'Nothing watched yet.';
    $('clearHist').innerHTML = 'Clear all history';
    h.forEach(function (it) { g.appendChild(card(it.anime, { hist: true, ep: it.ep, key: it.key })); });
  }
  function renderAccount() {
    var au = auth();
    $('accOut').className = au ? 'hidden' : '';
    $('accIn').className = au ? '' : 'hidden';
    $('accLogin').innerHTML = ic('check') + 'Sign in'; $('accRegister').innerHTML = ic('plus') + 'Create account';
    $('accSync').innerHTML = ic('history') + 'Sync now'; $('accLogout').innerHTML = 'Sign out';
    $('accWho').textContent = au ? 'Signed in as ' + au.username : '';
    renderAniList();
  }
  function accMsg(t, bad) { $('accMsg').textContent = t || ''; $('accMsg').className = 'accmsg' + (bad ? ' bad' : ''); }
  function doAuth(kind) {
    var u = $('accUser').value.trim(), pw = $('accPass').value;
    if (!u || !pw) { accMsg('Enter a username and password', true); return; }
    accMsg(kind === 'register' ? 'Creating account…' : 'Signing in…');
    api({ action: kind }, { body: { username: u, password: pw } }).then(function (r) {
      store.set('ea_auth', { token: r.token, username: r.username });
      $('accPass').value = '';
      accMsg(r.persistent ? '' : 'Note: this server keeps accounts only temporarily. Run the app locally (npm start) or add an Upstash database for permanent accounts.', !r.persistent);
      toast(kind === 'register' ? 'Account created' : 'Welcome back, ' + r.username);
      paintTabs(); renderAccount(); syncNow(true); setFocus($('accSync'));
    }).catch(function (e) { accMsg(e.message, true); });
  }
  function logout() { store.set('ea_auth', null); paintTabs(); renderAccount(); accMsg(''); toast('Signed out'); setFocus($('accUser')); }

  // ======================= AniList (optional link to the user's AniList account) =======================
  // The TV shows a code; the user signs in on a phone/laptop at <server>/link.html. AniList calls go straight to graphql.anilist.co.
  var AL_GQL = 'https://graphql.anilist.co';
  state.alProg = {};                                     // AniList progress by media id (from the user's list)
  function alAuth() {
    var a = store.get('ea_anilist', null);
    if (a && a.exp && a.exp < Date.now()) { store.set('ea_anilist', null); return null; }
    return a && a.token ? a : null;
  }
  function alAutoOn() { return store.get('ea_al_auto', true) !== false; }
  function alGql(query, vars) {
    var a = alAuth(); if (!a) return Promise.reject(new Error('AniList is not linked'));
    return alSend(JSON.stringify({ query: query, variables: vars || {} }), a.token).then(function (j) {
      if (j.__status === 401 || (j.errors && /invalid token|unauthorized/i.test(j.errors[0].message || ''))) { store.set('ea_anilist', null); renderAniList(); throw new Error('AniList sign-in expired — link it again in Account'); }
      if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
      if (!j.data) throw new Error('AniList HTTP ' + j.__status);
      return j.data;
    });
  }
  function alLoadViewer() {
    return alGql('query{Viewer{id name avatar{medium}}}').then(function (d) {
      var a = alAuth(); if (!a) return;
      a.id = d.Viewer.id; a.name = d.Viewer.name; store.set('ea_anilist', a);
      renderAniList(); return a;
    });
  }
  function renderAniList() {
    var a = alAuth();
    $('alWho').textContent = a ? 'Linked to AniList as ' + (a.name || '…') + '. Episodes you finish here update your AniList progress.'
      : 'Link your AniList account to update your watch progress automatically and see your AniList “Watching” list on the home page.';
    $('alLink').innerHTML = a ? ic('history') + 'Refresh' : ic('plus') + 'Link AniList';
    $('alAuto').innerHTML = 'Auto-update: ' + (alAutoOn() ? 'On' : 'Off');
    $('alAuto').style.display = a ? '' : 'none';
    $('alUnlink').innerHTML = 'Unlink';
    $('alUnlink').style.display = a ? '' : 'none';
  }
  function alStopPoll() { clearInterval(state.alPoll); state.alPoll = null; $('alLinkBox').className = 'hidden'; }
  function alStartLink() {
    if (alAuth()) { alLoadViewer().then(function () { toast('AniList refreshed'); state.alRowAt = 0; }).catch(function (e) { toast(e.message); }); return; }
    // a laptop browser on the app's own site can sign in right here
    if (!IS_TV && /^https?:$/.test(location.protocol) && location.origin === apiBase()) { location.href = '/link.html?local=1'; return; }
    accMsg('');
    api({ action: 'al_start' }).then(function (r) {
      $('alUrl').textContent = r.url.replace(/^https?:\/\//, ''); $('alCode').textContent = r.code;
      if (EA.qr) EA.qr($('alQr'), r.url + '?code=' + r.code);                       // phone: scan instead of typing the address
      $('alWait').textContent = r.persistent ? 'Waiting for you to sign in…' : 'Waiting… (tip: add a KV namespace named STORE to the Worker if linking never completes)';
      $('alLinkBox').className = '';
      clearInterval(state.alPoll);
      var until = Date.now() + r.expiresIn * 1000;
      state.alPoll = setInterval(function () {
        if (Date.now() > until) { alStopPoll(); toast('The code expired — try again'); return; }
        api({ action: 'al_poll', code: r.code }).then(function (p) {
          if (p.status === 'ok') {
            alStopPoll();
            store.set('ea_anilist', { token: p.token, exp: p.expiresIn ? Date.now() + p.expiresIn * 1000 : 0 });
            alLoadViewer().then(function (a) { toast('AniList linked' + (a && a.name ? ' — hi ' + a.name : '')); state.alRowAt = 0; }).catch(function (e) { toast(e.message); });
          } else if (p.status === 'expired') { alStopPoll(); toast('The code expired — try again'); }
        }).catch(function () {});
      }, 4000);
    }).catch(function (e) { toast(e.message); $('alWho').textContent = e.message; });
  }
  function alUnlink() { alStopPoll(); store.set('ea_anilist', null); state.alProg = {}; state.alRowAt = 0; renderAniList(); toast('AniList unlinked'); }
  // Home: the user's AniList "Watching" list
  var AL_LIST_Q = 'query($u:Int){MediaListCollection(userId:$u,type:ANIME,status_in:[CURRENT,REPEATING],sort:UPDATED_TIME_DESC){lists{entries{progress media{' + AL_F + '}}}}}';
  function renderAlRow() {
    var a = alAuth();
    var old = $('rows').querySelector('.row.alrow'); if (old) old.parentNode.removeChild(old);
    if (!a || !a.id || state.mode !== 'anime') return;
    function draw(items) {
      if (!items.length || state.mode !== 'anime') return;
      var o2 = $('rows').querySelector('.row.alrow'); if (o2) o2.parentNode.removeChild(o2);
      var rows = $('rows'), row = el('div', 'row alrow');
      row.appendChild(el('div', 'rowhead', '<h3>AniList · Watching</h3><div class="rowbtns"><button class="rowbtn" data-dir="-1">&#8249;</button><button class="rowbtn" data-dir="1">&#8250;</button></div>'));
      var track = el('div', 'track');
      items.forEach(function (it) { var c = card(it.anime, { al: true, ep: it.next }); track.appendChild(c); });
      row.appendChild(track);
      var cont = rows.querySelector('.row.cont');
      rows.insertBefore(row, cont ? cont.nextSibling : rows.firstChild);
    }
    if (state.alRow && Date.now() - (state.alRowAt || 0) < 300000) return draw(state.alRow);
    if (state.alRowBusy) return; state.alRowBusy = true;
    alGql(AL_LIST_Q, { u: a.id }).then(function (d) {
      var items = [];
      ((d.MediaListCollection && d.MediaListCollection.lists) || []).forEach(function (l) { (l.entries || []).forEach(function (e) {
        var m = aniMap(e.media); state.alProg[m.id] = e.progress || 0;
        if (!m.episodes || e.progress < m.episodes) items.push({ anime: m, next: (e.progress || 0) + 1 });
      }); });
      state.alRow = items.slice(0, 30); state.alRowAt = Date.now(); state.alRowBusy = false; draw(state.alRow);
    }).catch(function () { state.alRowBusy = false; if (state.alRow) draw(state.alRow); });
  }
  // Detail page: status button (cycles Planning > Watching > Completed > Paused > Dropped > not on list)
  var AL_STATUS = ['PLANNING', 'CURRENT', 'COMPLETED', 'PAUSED', 'DROPPED'];
  var AL_NAMES = { PLANNING: 'Plan to watch', CURRENT: 'Watching', COMPLETED: 'Completed', PAUSED: 'Paused', DROPPED: 'Dropped', REPEATING: 'Rewatching' };
  function paintAlButton(entry) {
    var a = state.anime, b = $('dAL');
    if (!alAuth() || !a || isVid(a)) { b.className = 'btn focusable hidden'; return; }
    b.className = 'btn focusable';
    state.alEntry = entry === undefined ? state.alEntry : entry;
    var e = state.alEntry;
    b.innerHTML = e ? 'AniList: ' + (AL_NAMES[e.status] || e.status) + (e.progress ? ' · EP ' + e.progress : '') : '+ AniList';
  }
  function alLoadEntry(a) {
    state.alEntry = null; paintAlButton(null);
    if (!alAuth() || isVid(a)) return;
    alGql('query($id:Int){Media(id:$id,type:ANIME){' + AM_FIELDS + ' mediaListEntry{id status progress}}}', { id: a.id }).then(function (d) {
      var e = d.Media && d.Media.mediaListEntry;
      if (d.Media && amGet(a.id) === undefined) { var m2 = {}; Object.keys(d.Media).forEach(function (k) { if (k !== 'mediaListEntry') m2[k] = d.Media[k]; }); amPut(a.id, m2); }
      if (state.anime !== a) return;
      if (e) state.alProg[a.id] = e.progress || 0;
      paintAlButton(e || null); paintDetailButtons();
    }).catch(function () {});
  }
  function alCycle() {
    var a = state.anime, e = state.alEntry;
    var i = e ? AL_STATUS.indexOf(e.status) : -1, next = AL_STATUS[i + 1];
    var p = next ? alGql('mutation($m:Int,$s:MediaListStatus){SaveMediaListEntry(mediaId:$m,status:$s){id status progress}}', { m: a.id, s: next })
                   .then(function (d) { return d.SaveMediaListEntry; })
                 : alGql('mutation($id:Int){DeleteMediaListEntry(id:$id){deleted}}', { id: e.id }).then(function () { return null; });
    p.then(function (ne) { if (state.anime === a) paintAlButton(ne); state.alRowAt = 0; toast(ne ? 'AniList: ' + AL_NAMES[ne.status] : 'Removed from your AniList'); })
     .catch(function (er) { toast(er.message); });
  }
  // Player: mark the episode watched on AniList once 85% of it has played
  function alMaybeUpdate(a, ep, t, d) {
    if (!alAuth() || !alAutoOn() || !a || isVid(a) || !d || t < d * 0.85) return;
    var key = a.id + ':' + ep; if (state.alDone === key) return; state.alDone = key;
    if ((state.alProg[a.id] || 0) >= ep) return;
    var done = a.episodes && ep >= a.episodes;
    alGql('mutation($m:Int,$p:Int,$s:MediaListStatus){SaveMediaListEntry(mediaId:$m,progress:$p,status:$s){id status progress}}',
      { m: a.id, p: ep, s: done ? 'COMPLETED' : 'CURRENT' }).then(function (r) {
      state.alProg[a.id] = ep; state.alRowAt = 0; toast('AniList updated: EP ' + ep + (done ? ' · Completed' : ''));
    }).catch(function (e) { state.alDone = null; });
  }

  // ======================= Search =======================
  function paintTypeChips() {
    var cs = $('typeChips').children;
    for (var i = 0; i < cs.length; i++) cs[i].className = 'chip focusable' + (cs[i].__stype === state.smode ? ' on' : '') + (cs[i] === state.focusEl ? ' focused' : '');
    $('chips').style.display = state.smode !== 'anime' ? 'none' : '';
    $('searchInput').placeholder = SX ? 'Films, shows, anime…' : state.smode === 'movies' ? 'Search movies…' : state.smode === 'tv' ? 'Search TV shows…' : 'Search anime (English titles)…';
  }
  function buildChips() {
    var tc = $('typeChips'); tc.innerHTML = '';
    [['anime', 'Anime'], ['movies', 'Movies'], ['tv', 'TV Shows']].forEach(function (t) { if (!catOn(t[0] === 'anime' ? 'home' : t[0])) return; var b = el('button', 'chip focusable', t[1]); b.__stype = t[0]; tc.appendChild(b); });
    var c = $('chips'); c.innerHTML = '';
    GENRES.forEach(function (g) {
      var b = el('button', 'chip focusable', esc(g)); b.__genre = g; c.appendChild(b);
    });
    paintChips();
  }
  function paintChips() {
    var cs = $('chips').children;
    for (var i = 0; i < cs.length; i++) {
      cs[i].className = 'chip focusable' + (cs[i].__genre === state.genre ? ' on' : '') + (cs[i] === state.focusEl ? ' focused' : '');
    }
  }
  function runSearch() {
    state.sxLast = $('searchInput').value;
    if (SX) return sxRun();
    var q = $('searchInput').value.trim(), g = state.genre, movies = state.smode !== 'anime', mt = state.smode === 'tv' ? { type: 'series' } : {};
    var grid = $('searchGrid'), msg = $('searchMsg'), tk = ++state.token;
    grid.innerHTML = '';
    msg.textContent = 'Searching…';
    var p = movies
      ? (q ? api(ext({ action: 'movies_search', q: q }, mt)) : api(ext({ action: 'movies_home' }, mt)).then(function (d) { return { results: d.rows[0] ? d.rows[0].items : [] }; }))
      : api(q || g ? { action: 'search', q: q, genre: g } : { action: 'trending' });
    p.then(function (d) {
      if (tk !== state.token) return;
      var list = d.results || [];
      msg.textContent = list.length ? (q || (!movies && g) ? '' : 'Popular right now') : 'No results found.';
      list.forEach(function (a) { grid.appendChild(card(a)); });
    }).catch(function (e) { if (tk === state.token) msg.textContent = 'Search failed: ' + e.message; });
  }

  // ======================= Search, Modern looks: one bar for films, shows and anime =======================
  // A big rounded search bar (with a microphone where the browser has voice input), "Try …" with a title to search for, Top Searches in two columns
  // (what is trending in each catalogue right now) and Browse Categories (AniList's genres as coloured tiles with two posters each). Typing searches
  // anime, movies and TV shows at once; the results come in one section each. Classic keeps its own search page.
  var SX = UI_CINE || UI_ALT;
  var SX_CATS = [['Action', '#e64a19', '#c62828'], ['Adventure', '#2e7d32', '#1b5e20'], ['Comedy', '#f9a825', '#ef6c00'], ['Drama', '#5e35b1', '#4527a0'], ['Fantasy', '#1e88e5', '#1565c0'],
    ['Romance', '#d81b60', '#ad1457'], ['Sci-Fi', '#00838f', '#006064'], ['Slice of Life', '#7cb342', '#558b2f'], ['Mystery', '#3949ab', '#283593'], ['Horror', '#8e24aa', '#6a1b9a'],
    ['Sports', '#f4511e', '#d84315'], ['Supernatural', '#9c27b0', '#7b1fa2'], ['Psychological', '#546e7a', '#37474f'], ['Thriller', '#e53935', '#b71c1c'], ['Mecha', '#1976d2', '#0d47a1'],
    ['Music', '#c2185b', '#880e4f'], ['Mahou Shoujo', '#ec407a', '#d81b60']];
  var SPEECH = window.SpeechRecognition || window.webkitSpeechRecognition;
  function sxBuild() {
    var v = $('viewSearch'); if (!SX || !v || $('sxBar')) return;
    v.setAttribute('data-sx', '1');                                                 // an attribute: tab changes reset the class
    var bar = el('div', '', ''); bar.id = 'sxBar';
    bar.appendChild(el('span', 'sxico', ic('search')));
    var inp = $('searchInput'); inp.placeholder = 'Films, shows, anime…'; bar.appendChild(inp);
    if (SPEECH) { var mic = el('button', 'sxmic focusable', '<svg class="ic" viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11z"/></svg>'); mic.title = 'Search by voice'; mic.__sxmic = true; bar.appendChild(mic); }
    var head = v.querySelector('.pagehead'); head.insertBefore(bar, head.firstChild);
    var tr = el('p', 'sxtry', ''); tr.id = 'sxTry';
    var home = el('div', '', ''); home.id = 'sxHome';
    var res = el('div', '', ''); res.id = 'sxRes';
    head.parentNode.insertBefore(tr, head.nextSibling); tr.parentNode.insertBefore(home, tr.nextSibling); home.parentNode.insertBefore(res, home.nextSibling);
  }
  function sxPool() {                                                              // what is popular now in each catalogue the app has loaded
    var out = [], seen = {};
    ['anime', 'movies', 'tv'].forEach(function (m) { var d = state.cache[m]; (d && d.rows && d.rows[0] ? d.rows[0].items : []).forEach(function (a) { if (!seen[keyOf(a)]) { seen[keyOf(a)] = 1; out.push({ a: a, m: m }); } }); });
    return out;
  }
  function sxTopItems() {
    var by = { anime: [], movies: [], tv: [] }, out = [];
    sxPool().forEach(function (x) { by[x.m].push(x.a); });
    for (var i = 0; out.length < 10 && i < 20; i++) ['movies', 'anime', 'tv'].forEach(function (m) { if (out.length < 10 && by[m][i]) out.push(by[m][i]); });
    return out;
  }
  function sxHome() {
    var home = $('sxHome'), tr = $('sxTry'); if (!home) return;
    var top = sxTopItems();
    if (!top.length && !state.sxLoading) {                                        // nothing loaded yet (the app opened on Search): fetch the anime and movie charts once
      state.sxLoading = true;
      var done = function () { state.sxLoading = false; if (state.tab === 'search' && !$('searchInput').value.trim() && !state.genre) sxHome(); };
      Promise.all([api({ action: 'home' }).then(function (d) { state.cache.anime = state.cache.anime || d; }).catch(function () {}),
        api({ action: 'movies_home' }).then(function (d) { state.cache.movies = state.cache.movies || d; }).catch(function () {})]).then(done, done);
    }
    var t = top[Math.floor(Math.random() * Math.min(5, top.length || 1))];
    tr.innerHTML = t ? 'Try <button class="sxtryb focusable">' + esc(tname(t)) + '</button>' : ''; if (t) tr.firstElementChild.__sxtry = tname(t);
    home.innerHTML = '';
    if (top.length) {
      var sec = el('section', 'sxsec', '<h3>Top Searches</h3>'), list = el('div', 'sxtop', '');
      top.forEach(function (a) {
        var meta = [(a.genres || [])[0], a.year].filter(Boolean).join(' · ');
        var b = el('button', 'sxq focusable', ic('search') + '<b>' + esc(tname(a)) + '</b><i>' + esc(meta) + '</i>'); b.__anime = a; list.appendChild(b);
      });
      sec.appendChild(list); home.appendChild(sec);
    }
    var used = {}, cs = el('section', 'sxsec', '<h3>Browse Categories</h3>'), grid = el('div', 'sxcats', ''), pool = sxPool().filter(function (x) { return x.m === 'anime'; }).map(function (x) { return x.a; });
    SX_CATS.forEach(function (c) {
      var t0 = el('button', 'sxcat focusable', ''); t0.style.background = 'linear-gradient(135deg,' + c[1] + ',' + c[2] + ')'; t0.__sxcat = c[0];
      var pics = pool.filter(function (a) { return (a.genres || []).indexOf(c[0]) >= 0 && a.cover; }).sort(function (x, y) { return (used[keyOf(x)] || 0) - (used[keyOf(y)] || 0); }).slice(0, 2);      // posters not shown on another tile first
      pics.forEach(function (a) { used[keyOf(a)] = (used[keyOf(a)] || 0) + 1; });
      pics.forEach(function (a, i) { var im = el('img', 'sxp sxp' + i); im.alt = ''; lazyImg(im, a.coverSm || a.cover, a.cover); im.onload = function () { im.className += ' ld'; }; t0.appendChild(im); });
      t0.appendChild(el('span', 'sxcn', esc(c[0]))); grid.appendChild(t0);
    });
    cs.appendChild(grid); home.appendChild(cs);
    sxCatPics().then(function (by) {                                               // every tile: two posters of its own category, none repeated on another tile
      if (!grid.parentNode) return;
      var taken = {}, tiles = grid.children;
      for (var t = 0; t < tiles.length; t++) {
        var tile = tiles[t], list = (by[tile.__sxcat] || []).filter(function (m) { return !taken[m.id]; }).slice(0, 2);
        if (list.length < 2) continue;                                             // keep what it has
        list.forEach(function (m) { taken[m.id] = 1; });
        var olds = tile.querySelectorAll('img'); for (var o = 0; o < olds.length; o++) tile.removeChild(olds[o]);
        list.forEach(function (m, i) { var im = el('img', 'sxp sxp' + i); im.alt = ''; im.onload = function () { im.className += ' ld'; }; im.src = m.cover; tile.insertBefore(im, tile.lastChild); });
      }
    }).catch(function () {});
  }
  function sxCatPics() {                                                          // the most popular posters of every category, one AniList request, kept for a day (v1.53: every tile gets two)
    var c = store.get('ea_sxcats', null);
    if (c && Date.now() - c.t < 86400000 && c.d) return Promise.resolve(c.d);
    if (state.sxCatP) return state.sxCatP;
    var q = 'query{' + SX_CATS.map(function (x, i) { return 'g' + i + ':Page(perPage:10){media(type:ANIME,isAdult:false,genre:"' + x[0] + '",sort:POPULARITY_DESC){id coverImage{large}}}'; }).join(' ') + '}';
    state.sxCatP = aniQuery(q, {}).then(function (d) {
      var out = {}; SX_CATS.forEach(function (x, i) { out[x[0]] = ((d['g' + i] && d['g' + i].media) || []).map(function (m) { return { id: m.id, cover: m.coverImage && m.coverImage.large }; }).filter(function (m) { return m.cover; }); });
      store.set('ea_sxcats', { t: Date.now(), d: out }); state.sxCatP = null; return out;
    }, function (e) { state.sxCatP = null; throw e; });
    return state.sxCatP;
  }
  function sxShow(results) { var h = $('sxHome'), t = $('sxTry'), r = $('sxRes'); if (h) h.style.display = results ? 'none' : ''; if (t) t.style.display = results ? 'none' : ''; if (r) r.style.display = results ? '' : 'none'; }
  function sxRun() {
    var q = $('searchInput').value.trim(), g = state.genre, res = $('sxRes'), msg = $('searchMsg'), tk = ++state.token;
    $('searchGrid').innerHTML = '';
    if (!q && !g) { msg.textContent = ''; sxShow(false); sxHome(); return; }
    sxShow(true); res.innerHTML = ''; msg.textContent = 'Searching…';
    var parts = g ? [['Anime · ' + g, api({ action: 'search', genre: g })]] : [
      ['Anime', catOn('home') ? api({ action: 'search', q: q }) : null],
      ['Movies', catOn('movies') ? api({ action: 'movies_search', q: q }) : null],
      ['TV Shows', catOn('tv') ? api({ action: 'movies_search', q: q, type: 'series' }) : null]].filter(function (x) { return x[1]; });
    var aniP = !g && parts[0] && parts[0][0] === 'Anime' ? parts[0][1] : null;         // v1.56: anime found under Movies / TV Shows is left out (it is listed under Anime and plays as anime)
    if (aniP) parts.forEach(function (x, i) {
      if (i === 0) { x[1] = x[1].then(function (d) { return { results: sxSeasons(d.results || []) }; }); return; }
      x[1] = Promise.all([x[1], aniP.catch(function () { return { results: [] }; })]).then(function (r) {
        var names = {}; (r[1].results || []).forEach(function (a) { [a.title, a.titleRomaji].concat(a.synonyms || []).forEach(function (t) { if (t) (names[normK(t)] = names[normK(t)] || []).push(a.year || 0); }); });
        return { results: (r[0].results || []).filter(function (a) { var ys = names[normK(a.title)] || []; return !(ANI_LINK[a.id] || ys.some(function (y) { return !y || !a.year || Math.abs(y - a.year) <= 1; })); }) };     // same name and year as an anime result
      });
    });
    var secs = parts.map(function (x) { var sec = el('section', 'sxsec', '<h3>' + esc(x[0]) + '</h3>'), grid = el('div', 'cards', ''); sec.appendChild(grid); sec.style.display = 'none'; res.appendChild(sec); return { sec: sec, grid: grid }; });
    var left = parts.length, found = 0;
    parts.forEach(function (x, i) {
      x[1].then(function (d) {
        if (tk !== state.token) return;
        var list = (d.results || []).slice(0, 18); found += list.length;
        list.forEach(function (a) { secs[i].grid.appendChild(card(a)); });
        if (list.length) { secs[i].sec.style.display = ''; animIn(secs[i].sec); }
      }).catch(function () {}).then(function () { if (tk !== state.token) return; if (--left === 0) msg.textContent = found ? '' : 'No results for “' + (q || g) + '”.'; else if (found) msg.textContent = ''; });
    });
  }
  function sxSeasons(list) {                                                      // "X Season 2", "X Part 2", "X 2nd Season", "X Final Season" are hidden when X itself is in the list (X opens every season)
    var base = list.map(function (a) { return normT(a.title); });
    return list.filter(function (a) {
      var t = normT(a.title);
      return !base.some(function (b) { return b && b !== t && t.indexOf(b + ' ') === 0 && /\b(season|part|\d+(st|nd|rd|th)|final|cour)\b/.test(t.slice(b.length)); });
    });
  }
  function sxVoice(btn) {
    try {
      var r = new SPEECH(); r.lang = navigator.language || 'en-US'; r.interimResults = false; r.maxAlternatives = 1;
      btn.className += ' on'; toast('Listening…');
      r.onresult = function (e) { var t = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : ''; if (t) { state.genre = null; $('searchInput').value = t; runSearch(); } };
      r.onend = function () { btn.className = btn.className.replace(/\s*\bon\b/, ''); };
      r.onerror = function (e) { toast('Voice search: ' + (e.error || 'not available')); };
      r.start();
    } catch (e) { toast('Voice search is not available here'); }
  }

  // ======================= My List, Modern looks: link cards (AniList, Simkl, Trakt) and the Saved grid =======================
  // Each card links the service with a code on screen (confirmed on a phone) and then imports its list into My List: AniList "Planning", Simkl "Plan to watch",
  // Trakt "Watchlist". Tokens stay on this device (Simkl / Trakt go through our server, which keeps nothing). Simkl and Trakt need the server owner's API app.
  var LK = [['anilist', 'AniList', '#02a9ff', 'A'], ['simkl', 'Simkl', '#0b0f10', 'S'], ['trakt', 'Trakt', '#ed1c24', 'T']];
  function lkTok(s) { return s === 'anilist' ? alAuth() : store.get('ea_' + s, null); }
  function lkBuild() {
    var v = $('viewList'); if (!SX || !v || $('lkCards')) return;
    v.setAttribute('data-sx', '1');
    var head = v.querySelector('.pagehead'); head.innerHTML = '<h2>My List</h2><p class="lksub">Your shows and films</p>';
    var cards = el('div', '', ''); cards.id = 'lkCards';
    var saved = el('h3', 'lksaved', 'Saved');
    var empty = el('div', 'hidden', '<svg class="ic" viewBox="0 0 24 24"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2zm0 15-5-2.18L7 18V5h10z"/></svg><h4>Nothing saved yet</h4><p>Press + on any show or film and it will wait for you here.</p>');
    empty.id = 'listEmpty';
    var open = el('button', 'btn focusable', '<svg class="ic" viewBox="0 0 24 24"><path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg>Open the Library'); open.id = 'listOpenLib'; empty.appendChild(open);
    var box = el('div', 'hidden', ''); box.id = 'lkBox';
    head.parentNode.insertBefore(cards, head.nextSibling);
    cards.parentNode.insertBefore(saved, cards.nextSibling);
    v.appendChild(empty); v.appendChild(box);
    if (!state.cfg) api({ action: 'config' }).then(function (c) { state.cfg = c || {}; lkPaint(); }).catch(function () { state.cfg = {}; lkPaint(); });      // which services this server has set up
  }
  function lkPaint() {
    var c = $('lkCards'); if (!c) return;
    var on = (state.cfg && state.cfg.trackers) || {};
    c.innerHTML = '';
    LK.forEach(function (x) {
      var s = x[0], t = lkTok(s), ready = s === 'anilist' ? !!(state.cfg && state.cfg.anilistClientId) || !!t : !!on[s];
      var who = t ? (t.name || t.who || '') : '';
      var card0 = el('div', 'lkc lk-' + s, '<span class="lkm" style="background:' + x[2] + '">' + x[3] + '</span><b>' + x[1] + '</b><i>' +
        esc(t ? 'Linked' + (who ? ' as ' + who : '') : ready ? 'Import your ' + (s === 'trakt' ? 'watchlist' : s === 'simkl' ? 'plan-to-watch list' : 'planning list') : 'Not set up on this server yet') + '</i>');
      var b = el('button', 'btn lkb focusable', t ? ic('plus') + 'Import' : 'Link ' + x[1]); b.__lk = { s: s, act: t ? 'import' : 'link' }; card0.appendChild(b);
      if (t) { var u = el('button', 'btn lkx focusable', 'Unlink'); u.__lk = { s: s, act: 'unlink' }; card0.appendChild(u); }
      c.appendChild(card0);
    });
  }
  function lkAct(o) {
    var s = o.s, name = s === 'anilist' ? 'AniList' : s === 'simkl' ? 'Simkl' : 'Trakt';
    if (o.act === 'unlink') { if (s === 'anilist') { store.set('ea_anilist', null); renderAniList(); } else store.set('ea_' + s, null); toast(name + ' unlinked'); lkPaint(); return; }
    if (o.act === 'import') return lkImport(s, name);
    if (s === 'anilist') { showTab('account'); alStartLink(); return; }            // AniList has its own sign-in page (Account tab), with a QR code
    api({ action: s + '_start' }).then(function (r) {
      var box = $('lkBox'); box.className = '';
      box.innerHTML = '<div class="lkin"><h3>Link ' + name + '</h3><p>On your phone or computer open</p><b class="lku">' + esc(r.url.replace(/^https?:\/\//, '')) + '</b><p>and enter</p><b class="lkcode">' + esc(r.code) + '</b><div id="lkQr"></div><p class="lkw">Waiting for you to confirm…</p><button class="btn focusable" id="lkCancel">Cancel</button></div>';
      if (EA.qr) EA.qr($('lkQr'), r.qr || r.url);                                  // Simkl gives a link with the code already filled in
      setFocus($('lkCancel'));
      var until = Date.now() + (r.expiresIn || 600) * 1000;
      clearInterval(state.lkPoll);
      state.lkPoll = setInterval(function () {
        if (Date.now() > until) { lkClose(); toast('The ' + name + ' code expired: try again'); return; }
        api({ action: s + '_poll', device: r.device }).then(function (p) {
          if (p.status === 'ok') { store.set('ea_' + s, { token: p.token, refresh: p.refresh || null, exp: p.expiresIn ? Date.now() + p.expiresIn * 1000 : 0, at: Date.now() }); lkClose(); toast(name + ' linked'); lkImport(s, name); }
          else if (p.status === 'denied' || p.status === 'expired') { lkClose(); toast(name + ': ' + (p.status === 'denied' ? 'linking was refused' : 'the code expired')); }
        }).catch(function () {});
      }, Math.max(5, r.interval || 5) * 1000);
    }).catch(function (e) { toast(e.message); });
  }
  function lkClose() { clearInterval(state.lkPoll); state.lkPoll = null; var b = $('lkBox'); if (b) { b.className = 'hidden'; b.innerHTML = ''; } lkPaint(); var f = document.querySelector('#lkCards .lkb'); if (f && state.tab === 'list') setFocus(f); }
  function lkMerge(items, name) {
    var l = store.get('ea_list', []), have = {}, n = 0;
    l.forEach(function (x) { have[x.key || keyOf(x)] = 1; });
    items.forEach(function (a) { var k = keyOf(a); if (have[k]) return; have[k] = 1; var it = slim(a); it.key = k; it.ts = nowTs(); it.st = 'planning'; l.push(it); n++; });
    store.set('ea_list', l); scheduleSync(); renderList();
    toast(n ? 'Added ' + n + ' from ' + name : 'Everything from ' + name + ' is already in My List');
  }
  function alIds(ids, field) {                                                    // AniList ids or MyAnimeList ids -> app titles (50 per request)
    if (!ids.length) return Promise.resolve([]);
    return aniQuery('query($ids:[Int]){Page(perPage:50){media(' + field + '_in:$ids,type:ANIME){' + AL_F + '}}}', { ids: ids.slice(0, 50) }).then(function (d) { return d.Page.media.map(aniMap); });
  }
  function lkImport(s, name) {
    toast('Importing from ' + name + '…');
    if (s === 'anilist') {
      var a = alAuth();
      (a && a.id ? Promise.resolve(a) : alLoadViewer()).then(function (v) {
        return alGql('query($u:Int){MediaListCollection(userId:$u,type:ANIME,status:PLANNING){lists{entries{media{' + AL_F + '}}}}}', { u: v.id });
      }).then(function (d) {
        var out = []; ((d.MediaListCollection && d.MediaListCollection.lists) || []).forEach(function (l) { (l.entries || []).forEach(function (e) { if (e.media) out.push(aniMap(e.media)); }); });
        lkMerge(out, name);
      }).catch(function (e) { toast(name + ': ' + e.message); });
      return;
    }
    var t = lkTok(s); if (!t) return;
    function renew() {                                                            // Simkl AUTH V2: access tokens last 7 days; the refresh token gets a new one
      if (s !== 'simkl' || !t.refresh) return Promise.reject(new Error('Simkl sign-in expired: link it again'));
      return api({ action: 'simkl_refresh' }, { headers: { 'X-Simkl-Refresh': t.refresh } }).then(function (r) {
        t.token = r.token; t.refresh = r.refresh || t.refresh; t.exp = r.expiresIn ? Date.now() + r.expiresIn * 1000 : 0; store.set('ea_simkl', t); return t;
      });
    }
    function list() { var h = {}; h['X-' + (s === 'trakt' ? 'Trakt' : 'Simkl')] = t.token; return api({ action: s + '_list' }, { headers: h }); }
    (s === 'simkl' && t.refresh && t.exp && t.exp - Date.now() < 86400000 ? renew().then(list) : list()).catch(function (e) {
      if (s === 'simkl' && t.refresh && (e.status === 401 || /expired|again/i.test(e.message))) return renew().then(list);     // refresh once on a 401, then give up
      throw e;
    }).then(function (d) {
      if (d.who) { t.who = d.who; store.set('ea_' + s, t); }
      var an = d.anime || [];
      return Promise.all([alIds(an.filter(function (x) { return x.anilist; }).map(function (x) { return x.anilist; }), 'id'),
        alIds(an.filter(function (x) { return !x.anilist && x.mal; }).map(function (x) { return x.mal; }), 'idMal')]).then(function (r) {
        lkMerge((d.items || []).concat(r[0], r[1]), name); lkPaint();
      });
    }).catch(function (e) { if (/expired|again|401/i.test(e.message)) { store.set('ea_' + s, null); lkPaint(); } toast(name + ': ' + e.message); });
  }

  // ======================= Detail =======================
  function paintGenres(a) {                                                        // genre tags (+ the next-episode tag when we know it)
    var movie = isVid(a);
    $('dGenres').innerHTML = (a.next && airBadgeOn() && !movie ? '<span class="tag air">Episode ' + a.next.ep + ' airs ' + fmtDay(a.next.at) + ' · ' + airIn(a.next.at) + '</span>' : '') + (a.genres || []).map(function (g) { return '<span class="tag">' + esc(g) + '</span>'; }).join('') +
      (movie && ED_LITE && a.cast && a.cast.length ? '<span class="tag cast">' + esc(a.cast.slice(0, 4).join(' · ')) + '</span>' : '');
  }
  function refreshDetailTags(a) { if (state.anime === a && state.view === 'detail') paintGenres(a); }
  // ---- Cast, trailer and fanart.tv artwork (title logo, HD background) for movies and shows; one request per title, remembered (Worker action title_extra) ----
  var XC = {};
  function extraFor(a) {
    if (ED_LITE || !isVid(a) || !/^tt\d+$/.test(String(a.id))) return Promise.resolve(null);
    var k = a.kind + a.id;
    if (!XC[k]) XC[k] = api({ action: 'title_extra', id: a.id, type: a.kind === 'tv' ? 'series' : 'movie' }).catch(function () { XC[k] = null; return null; });
    return XC[k];
  }
  function initials(n) { var p = String(n).split(/\s+/); return ((p[0] || '').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase(); }
  function paintExtra(a) {
    var logo = $('dLogo'), cast = $('dCast'), tr = $('dTrailer');
    logo.className = 'hidden'; logo.removeAttribute('src'); $('dTitle').style.display = ''; tr.className = 'btn focusable hidden'; state.trailerId = '';
    var names = (a.cast || []).slice(0, 14); cast.innerHTML = ''; cast.className = names.length ? '' : 'hidden';
    function castRow(list, dir) {
      cast.innerHTML = ''; if (!list.length) { cast.className = 'hidden'; return; } cast.className = '';
      cast.appendChild(el('div', 'cast-h', 'Cast' + (dir && dir.length ? ' <span>Directed by ' + esc(dir.join(', ')) + '</span>' : '')));
      var row = el('div', 'cast-row', ''); list.forEach(function (n) { row.appendChild(el('div', 'cast-p', '<i>' + esc(initials(n)) + '</i><b>' + esc(n) + '</b>')); }); cast.appendChild(row);
    }
    titleFacts(a, null);
    if (!isVid(a)) { cast.className = 'hidden'; aniFull(a.id).then(function (m) { if (m && state.anime === a && state.view === 'detail') titleFacts(a, m); }); return; }
    castRow(names, null);
    extraFor(a).then(function (x) {
      if (!x || state.anime !== a || state.view !== 'detail') return;
      if (x.cast && x.cast.length) castRow(x.cast, x.director);
      if (x.trailers && x.trailers.length) { state.trailerId = x.trailers[0]; tr.innerHTML = ic('play') + 'Trailer'; tr.className = 'btn focusable'; }
      var lg = x.logo || x.mlogo; if (lg) { logo.onload = function () { if (state.anime === a) { logo.className = ''; $('dTitle').style.display = 'none'; } }; logo.onerror = function () { logo.className = 'hidden'; }; logo.src = lg; }
      titleFacts(a, x);
      if (x.bg) { var im = new Image(); im.onload = function () { if (state.anime === a && state.view === 'detail') $('dBg').style.backgroundImage = 'url("' + x.bg + '")'; }; im.src = x.bg; }
    });
  }
  // ---- v1.56 title page, FlyStream-style (Modern looks): an info panel on the right (length with the time it ends, release, country, status, studio / director),
  // a ratings row, and the trailer playing muted behind the page (after 2.5 s; a round button unmutes it). Setting: Trailer behind title pages.
  var MON_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDate(y, m, d) { return y ? (m ? MON_L[m - 1] + ' ' + (d ? d + ', ' : '') : '') + y : ''; }
  function endsAt(min) { var t = new Date(Date.now() + min * 60000), h = t.getHours(), mm = t.getMinutes(); return (h % 12 || 12) + ':' + (mm < 10 ? '0' : '') + mm + (h < 12 ? ' AM' : ' PM'); }
  function titleFacts(a, x) {
    if (!(UI_CINE || UI_ALT)) return;
    var side = $('dSide'), rate = $('dRate'), movie = isVid(a), rows = [], rt = '';
    if (!side) { side = el('div', ''); side.id = 'dSide'; $('dTop').appendChild(side); }
    if (!rate) { rate = el('div', ''); rate.id = 'dRate'; $('dInfo').insertBefore(rate, $('dCast')); }
    if (movie) {
      var min = x && x.runtime ? parseInt(x.runtime, 10) : parseInt(a.runtime, 10);
      if (min > 0 && !isTv(a)) rows.push(['Runtime', runtimeOf(min + ' min') + ' · Ends ' + endsAt(min)]);
      else if (min > 0) rows.push(['Episode length', runtimeOf(min + ' min')]);
      if (x && x.released) { var dt = new Date(x.released); if (!isNaN(dt)) { rows.push([isTv(a) ? 'First aired' : 'Release', fmtDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())]); rows.push(['Status', dt.getTime() > Date.now() ? 'Coming soon' : isTv(a) ? 'On air or ended' : 'Released']); } }
      if (x && x.country) rows.push(['Country', x.country]);
      if (x && x.director && x.director.length) rows.push(['Director', x.director.join(', ')]);
      if (x && x.awards) rows.push(['Awards', x.awards]);
      var sc = (x && x.rating) || a.score; if (sc) rt = '<span class="rt-imdb"><b>IMDb</b>' + esc(sc) + '/10</span>';
    } else {
      var m = x || {}, st = (m.status || a.status || '').replace(/_/g, ' ').toLowerCase();
      if (a.episodes) rows.push(['Episodes', a.episodes + (a.parts ? ' · ' + a.parts.length + ' seasons in one' : '') + (m.duration ? ' · ' + m.duration + ' min each' : '')]);
      if (st) rows.push(['Status', st.charAt(0).toUpperCase() + st.slice(1)]);
      if (m.startDate && m.startDate.year) rows.push(['Started', fmtDate(m.startDate.year, m.startDate.month, m.startDate.day)]);
      if (a.next && a.next.at) rows.push(['Next episode', 'EP ' + a.next.ep + ' ' + airIn(a.next.at)]);
      if (m.studios && m.studios.nodes && m.studios.nodes.length) rows.push(['Studio', m.studios.nodes.map(function (s2) { return s2.name; }).slice(0, 2).join(', ')]);
      rows.push(['Language', 'Japanese · English subtitles']);
      if (a.score) rt = '<span class="rt-al"><b>AniList</b>' + Math.round(a.score * 10) + '%</span>';
      if (m.trailer && m.trailer.site === 'youtube' && m.trailer.id) state.trailerId = state.trailerId || m.trailer.id;
    }
    side.innerHTML = rows.map(function (r) { return '<div class="ds-r"><i>' + esc(r[0]) + '</i><b>' + esc(r[1]) + '</b></div>'; }).join('');
    side.className = rows.length ? '' : 'hidden';
    rate.innerHTML = rt; rate.className = rt ? '' : 'hidden';
    if (state.trailerId) { var tb = $('dTrailer'); tb.innerHTML = ic('play') + 'Trailer'; tb.className = 'btn focusable'; trailerBg(a, state.trailerId); }
  }
  function trailerBgOn() { return (UI_CINE || UI_ALT) && !ED_LITE && !LITE && !OLD_ENGINE && store.get('ea_trailerbg', true) !== false; }
  function trailerBg(a, id) {
    if (!trailerBgOn() || state.tbId === id) return;
    stopTrailerBg(); state.tbId = id;
    var tk = state.anime;
    clearTimeout(state.tbT); state.tbT = setTimeout(function () {
      if (state.anime !== tk || state.view !== 'detail' || state.tbId !== id) return;
      var box = $('dTrailerBg'); if (!box) { box = el('div', ''); box.id = 'dTrailerBg'; $('detail').insertBefore(box, $('dShade')); }
      box.innerHTML = '<iframe allow="autoplay; encrypted-media" tabindex="-1" src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + id + '&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&cc_load_policy=0&fs=0&enablejsapi=1"></iframe>';
      box.className = 'on'; state.tbMuted = true;
      var mb = $('dMute'); if (!mb) { mb = el('button', 'focusable', ''); mb.id = 'dMute'; mb.title = 'Sound'; $('detail').appendChild(mb); }
      mb.innerHTML = muteIcon(true); mb.className = 'focusable';
    }, 2500);
  }
  function muteIcon(m) { return '<svg class="ic" viewBox="0 0 24 24"><path d="' + (m ? 'M16.5 12A4.5 4.5 0 0 0 14 8v2.2l2.45 2.45c.03-.2.05-.42.05-.65zM19 12c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-3-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a9 9 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z' : 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z') + '"/></svg>'; }
  function toggleTrailerMute() {
    var f = $('dTrailerBg') && $('dTrailerBg').querySelector('iframe'); if (!f) return;
    state.tbMuted = !state.tbMuted;
    try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: state.tbMuted ? 'mute' : 'unMute', args: [] }), 'https://www.youtube-nocookie.com'); } catch (e) {}
    $('dMute').innerHTML = muteIcon(state.tbMuted);
  }
  function stopTrailerBg() {
    clearTimeout(state.tbT); state.tbId = '';
    var box = $('dTrailerBg'); if (box) { box.className = ''; box.innerHTML = ''; }
    var mb = $('dMute'); if (mb) mb.className = 'focusable hidden';
  }
  function openTrailer() {
    if (!state.trailerId) return;
    state.trailerOn = true; $('trailer').className = '';
    $('trailerFrame').src = 'https://www.youtube-nocookie.com/embed/' + state.trailerId + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    setFocus($('trailerClose'));
  }
  function closeTrailer() { state.trailerOn = false; $('trailerFrame').src = 'about:blank'; $('trailer').className = 'hidden'; setFocus($('dTrailer').className.indexOf('hidden') < 0 ? $('dTrailer') : $('dPlay')); }
  // ---- v1.56: anime is always anime ----
  // 1. An anime that also sits in the movie / TV catalogue (Cinemeta: One Piece as a show split into seasons, its films) opens as its AniList entry, so it
  //    plays from the anime sources and its episodes are one list. Matched by title (English, Romaji or a synonym) and year, only for titles tagged Animation.
  // 2. An anime with more than 4 TV seasons on AniList (sequel / prequel chain) becomes one entry with all episodes numbered straight through; each
  //    episode still plays as its own season's episode. 4 seasons or fewer stay as they are.
  function normT(x) { return String(x || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|a|an)\b/g, ' ').replace(/\s+/g, ' ').trim(); }
  function normK(x) { return normT(x).split(' ').filter(function (w) { return w && !/^(movie|film|the|gekijouban|gekijoban)$/.test(w); }).join(' '); }   // "One Piece The Movie: The Dead End Adventure" = "One Piece: Dead End Adventure"
  function maybeAnime(a) { return !!a && isVid(a) && (a.genres || []).some(function (g) { return /^(animation|anime)$/i.test(g); }); }
  function animeCheck(a) {                                                        // the anime entry for a movie / show, or null; genres missing (search results) are read from Cinemeta first
    if (!a || !isVid(a)) return Promise.resolve(null);
    if (ANI_LINK[a.id] !== undefined) return Promise.resolve(ANI_LINK[a.id]);
    if (maybeAnime(a)) return animeFor(a);
    if ((a.genres || []).length) return Promise.resolve(null);
    return cmGet('/meta/' + (isTv(a) ? 'series' : 'movie') + '/' + encodeURIComponent(a.id)).then(function (d) {
      var g = (d.meta && d.meta.genres) || [];
      if (d.meta && d.meta.moviedb_id) CM_TMDB[a.id] = d.meta.moviedb_id;
      if (g.some(function (x) { return /^(animation|anime)$/i.test(x); })) return animeFor(a);
      ANI_LINK[a.id] = null; return null;
    }, function () { return null; });
  }
  var ANI_LINK = store.get('ea_anilink', null) || {};
  function animeFor(a) {                                                          // the AniList entry of a Cinemeta anime, or null (kept on the device)
    if (ANI_LINK[a.id] !== undefined) return Promise.resolve(ANI_LINK[a.id]);
    var movie = a.kind === 'movie', want = normK(a.title);
    return aniQuery('query($s:String){Page(perPage:10){media(search:$s,type:ANIME,isAdult:false,sort:SEARCH_MATCH){...F startDate{year}}}} fragment F on Media{' + AL_F + '}', { s: a.title }).then(function (d) {
      var hit = null;
      ((d.Page && d.Page.media) || []).some(function (m) {
        if (movie ? m.format !== 'MOVIE' : !/^(TV|TV_SHORT|ONA)$/.test(m.format || '')) return false;
        var names = [m.title.english, m.title.romaji].concat(m.synonyms || []).map(normK).filter(Boolean);
        if (names.indexOf(want) < 0) return false;
        var y = m.startDate && m.startDate.year; if (y && a.year && Math.abs(y - a.year) > 1) return false;
        hit = aniMap(m); return true;
      });
      var keep = hit ? slim(hit) : null; ANI_LINK[a.id] = keep;
      var ids = Object.keys(ANI_LINK); if (ids.length > 200) delete ANI_LINK[ids[0]];
      store.set('ea_anilink', ANI_LINK); return keep;
    }, function () { return null; });
  }
  var FR_Q = 'query($id:Int){Media(id:$id,type:ANIME){id relations{edges{relationType node{id idMal type format episodes status title{romaji english} synonyms nextAiringEpisode{episode airingAt} startDate{year}}}}}}';
  function franchise(a) {                                                         // the TV seasons of this anime, in order (cached a day); one request per season, following sequels and prequels
    var fc = store.get('ea_fr', null) || {}, c = fc[a.id];
    if (c && Date.now() - c.t < 86400000) return Promise.resolve(c.p);
    var seen = {}, parts = {}, order = [];
    parts[a.id] = { id: a.id, mal: a.mal || null, title: a.title, titleRomaji: a.titleRomaji, synonyms: (a.synonyms || []).slice(0, 3), episodes: a.episodes || 0, y: a.year || 0 };
    function walk(id, dir, n) {
      if (seen[id + dir] || n > 14) return Promise.resolve();
      seen[id + dir] = 1;
      return aniQuery(FR_Q, { id: Number(id) }).then(function (d) {
        var ed = (d.Media && d.Media.relations && d.Media.relations.edges) || [], nx = null;
        ed.forEach(function (e) {
          var m = e.node; if (!m || m.type !== 'ANIME' || e.relationType !== dir || !/^(TV|TV_SHORT|ONA)$/.test(m.format || '')) return;
          if (!nx) nx = m;
        });
        if (!nx || parts[nx.id]) return;
        parts[nx.id] = { id: nx.id, mal: nx.idMal || null, title: nx.title.english || nx.title.romaji, titleRomaji: nx.title.romaji, synonyms: (nx.synonyms || []).filter(function (x) { return /^[\x20-\x7e]+$/.test(x); }).slice(0, 3),
          episodes: nx.episodes || (nx.nextAiringEpisode ? nx.nextAiringEpisode.episode - 1 : 0), y: (nx.startDate && nx.startDate.year) || 0, next: nx.nextAiringEpisode ? { ep: nx.nextAiringEpisode.episode, at: nx.nextAiringEpisode.airingAt } : null };
        (dir === 'PREQUEL' ? order.unshift : order.push).call(order, nx.id);
        return walk(nx.id, dir, n + 1);
      });
    }
    order.push(a.id);
    return walk(a.id, 'PREQUEL', 0).then(function () { return walk(a.id, 'SEQUEL', 0); }).then(function () {
      var off = 0, out = order.map(function (id) { var p = parts[id]; p.off = off; off += p.episodes || 0; return p; });
      if (out.some(function (p) { return !p.episodes; }) && out.length > 1) out = out.filter(function (p, i) { return p.episodes || i === out.length - 1; });
      var fc2 = store.get('ea_fr', null) || {}; out.forEach(function (p) { fc2[p.id] = { t: Date.now(), p: out }; });
      var ks = Object.keys(fc2); while (ks.length > 300) { delete fc2[ks.shift()]; }
      store.set('ea_fr', fc2); return out;
    }, function () { return [parts[a.id]]; });
  }
  function mergedOf(a, parts) {                                                   // one entry for the whole run: the first season's page, every episode
    var root = parts[0], last = parts[parts.length - 1], m = {};
    Object.keys(a).forEach(function (k) { m[k] = a[k]; });
    m.id = root.id; m.mal = root.mal; m.title = String(root.title || a.title).replace(/\s*(season\s*1|1st season)\s*$/i, ''); m.titleRomaji = root.titleRomaji; m.synonyms = root.synonyms || [];
    m.parts = parts.map(function (p) { return { id: p.id, mal: p.mal, title: p.title, titleRomaji: p.titleRomaji, synonyms: p.synonyms, episodes: p.episodes, off: p.off }; });
    m.episodes = last.off + (last.episodes || 0); m.next = last.next ? { ep: last.off + last.next.ep, at: last.next.at } : null;
    if (root.y) m.year = root.y;
    return m;
  }
  function partFor(a, ep) {                                                       // which season and which of its episodes an overall episode number is
    if (!a || !a.parts || !a.parts.length) return { a: a, ep: ep };
    var p = a.parts[a.parts.length - 1];
    for (var i = 0; i < a.parts.length; i++) if (ep <= a.parts[i].off + (a.parts[i].episodes || 1e6)) { p = a.parts[i]; break; }
    return { a: { id: p.id, mal: p.mal, kind: 'anime', title: p.title, titleRomaji: p.titleRomaji, synonyms: p.synonyms || [] }, ep: Math.max(1, ep - p.off) };
  }
  function openDetail(a) {
    if (isVid(a)) {                                                               // an anime from the movie / TV catalogue: open its anime entry instead
      var ca = ANI_LINK[a.id];
      if (ca) return openDetail(ca);
      if (ca === undefined) animeCheck(a).then(function (m) { if (m && state.view === 'detail' && state.anime === a) { toast('Opening the anime entry (anime sources, all episodes)'); openDetail(m); } });
    }
    if (!isVid(a) && !a.parts) franchise(a).then(function (ps) { if (ps.length > 4 && state.view === 'detail' && state.anime === a) openDetail(mergedOf(a, ps)); });
    stopTrailerBg();
    state.anime = a; state.view = 'detail'; state.epRange = 0;
    state.returnFocus = state.focusEl;
    var movie = isVid(a);
    $('detail').className = ''; animIn($('detail'));
    $('dBg').style.backgroundImage = 'url("' + (a.banner || a.cover) + '")';
    $('dCover').src = a.cover || '';
    $('dTitle').textContent = tname(a);
    $('dMeta').innerHTML = (a.score ? '<span class="score">★ ' + esc(a.score) + '</span>' : '') +
      (movie ? [isTv(a) ? 'TV Show' : '', a.year, a.runtime] : [a.format, a.year, a.status ? a.status.replace(/_/g, ' ') : '', a.episodes ? a.episodes + ' episodes' : '']).filter(Boolean)
        .map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + (movie ? '' : '<span class="tag">ENG SUB</span>');
    paintGenres(a); paintExtra(a);
    $('dDesc').textContent = a.description || 'No description available.';
    $('dBack').innerHTML = ic('back') + 'Back';
    $('detail').setAttribute('data-kind', movie ? a.kind : 'anime');
    $('detail').querySelector('.sec').textContent = isTv(a) ? 'Seasons & episodes' : 'Episodes';
    closeDrops(false); if (movie) renderDrops();
    if (isTv(a)) { state.tvSeason = 0; var pr0 = progOf(a); loadTvMeta(a).then(function (m) {
      if (state.anime !== a || state.view !== 'detail') return;
      if (pr0) m.seasons.forEach(function (x, i) { if (x.s === tvS(pr0.ep)) state.tvSeason = i; });
      renderEpisodes(); paintDetailButtons();
    }).catch(function (e) { if (state.anime === a) $('dEps').textContent = 'Could not load the episode list: ' + e.message; }); }
    $('dPhoneBox').className = 'hidden';
    paintDetailButtons();
    alLoadEntry(a);
    if (!movie && !alAuth()) aniFull(a.id);                                        // warm the AniList record the backend needs, so Play does not wait for it (linked: alLoadEntry fetches both in one request)
    renderEpisodes();
    $('dScroll').scrollTop = 0;
    if (EA.feed && !movie) EA.feed.detailMore(a);
    setFocus($('dPlay'));
  }
  // ----- movie dropdowns: Source and desired Quality (picked on the movie page, before Play) -----
  // ---- Ads: a source gets an "Ads" tag when it is known to open popups. Built-in findings are in ADS_KNOWN (docs/SOURCE_ADS.md explains what was tested);
  // on the Android app every popup the shell blocks is counted for the source on screen, so the tag also appears from your own experience.
  var ADS_KNOWN = { cinesrc: 'popups', vidfast: 'popups', vidlink: 'popups' };       // from reading the players' own scripts (tools/probe_ads.js static): see docs/SOURCE_ADS.md
  function adsSeen() { return store.get('ea_adseen', {}) || {}; }
  function hasAds(key) { return ADS_KNOWN[key] === 'popups' || (adsSeen()[key] || 0) >= 1; }
  function adWarnOn() { return store.get('ea_adwarn', true) !== false; }
  function embedKey(name) { return String(name || '').toLowerCase(); }
  window.EA_popup = function (kind) {                                            // called by the Android shell: a popup or an ad redirect was blocked
    if (!state.embed) return;
    var k = state.embedName === (customSrc() || {}).name ? 'custom' : embedKey(state.embedName), seen = adsSeen();
    seen[k] = (seen[k] || 0) + 1; store.set('ea_adseen', seen);
    var now = Date.now(); if (now - (state.popToast || 0) > 8000) { state.popToast = now; toast('Blocked a popup ad from ' + srvName(state.embedName) + (adWarnOn() ? ' — it is now tagged “Ads”' : '')); }
  };
  window.EA_key = function (code) {                                              // Android shell: remote keys that WebView does not deliver (media, colour, channel) arrive as the codes this app already knows
    var ev = document.createEvent('Event'); ev.initEvent('keydown', true, true); ev.keyCode = code; document.dispatchEvent(ev);
  };
  // ---- Optional extra sources: Stremio / Nuvio add-ons, a debrid account, a CinePro Core server. Everything is stored on this device only. ----
  function hostOf(u) { return String(u || '').replace(/^\w+:\/\//, '').split('/')[0]; }
  var PRE = ED_LITE ? [
    { id: 'cinemeta', name: 'Cinemeta', url: 'https://v3-cinemeta.strem.io/manifest.json', note: 'titles and details' },
    { id: 'watchhub', name: 'WatchHub', url: 'https://watchhub.strem.io/manifest.json', note: 'where it is streaming legally' },
    { id: 'opensubs', name: 'OpenSubtitles v3', url: 'https://opensubtitles-v3.strem.io/manifest.json', note: 'subtitles' }
  ] : [];                                                                  // the full app has no preinstalled add-ons any more: no torrent add-ons, no P2P (v1.53)
  function preState(id) { var s = store.get('ea_pre', null); return s && (s[id] === 'off' || s[id] === 'gone') ? s[id] : 'on'; }
  function setPre(id, v) { var s = store.get('ea_pre', null) || {}; if (v === 'on') delete s[id]; else s[id] = v; store.set('ea_pre', s); }
  function addonList() {                                                          // the add-ons that are used: the preinstalled ones that are on, then your own
    var l = PRE.filter(function (p) { return preState(p.id) === 'on'; }).map(function (p) { return { url: p.url, name: p.name, pre: p.id }; });
    return l.concat(userAddons());
  }
  function userAddons() {
    var l = store.get('ea_addons', null);
    if (!l) { var old = store.get('ea_addon', ''); l = typeof old === 'string' && /^(https?|stremio):\/\/\S+$/i.test(old) ? [{ url: old, name: hostOf(old) }] : []; }      // the single add-on of the previous version
    return Array.isArray(l) ? l.filter(function (x) { return x && /^(https?|stremio):\/\/\S+$/i.test(x.url || ''); }) : [];
  }
  function addonNamesParam() { return JSON.stringify(addonList().slice(0, 12).map(function (x) { return x.name; })); }
  function addonsParam() { var l = addonList().slice(0, 12); return l.length ? JSON.stringify(l.map(function (x) { return x.url; })) : ''; }
  function debridCfg() { var d = store.get('ea_debrid', null); return d && /^(rd|ad|pm|tb)$/.test(d.p) && typeof d.k === 'string' && d.k.length >= 8 ? d : null; }
  function debridHdr() { var d = debridCfg(); return d ? { 'x-debrid': d.p + ':' + d.k } : undefined; }        // sent with the request, never stored by the server
  function cineproUrl() { var u = store.get('ea_cinepro', ''); return typeof u === 'string' && /^https?:\/\/\S+$/i.test(u) ? u : ''; }
  function hasExtra() { return addonList().length > 0 || !!cineproUrl(); }
  var DEBRIDS = [['rd', 'Real-Debrid'], ['ad', 'AllDebrid'], ['pm', 'Premiumize'], ['tb', 'TorBox']];
  function debridName(p) { for (var i = 0; i < DEBRIDS.length; i++) if (DEBRIDS[i][0] === p) return DEBRIDS[i][1]; return p; }
  function customSrc() { var c = store.get('ea_custom_src', null); return c && /^https?:\/\//i.test(c.url || '') ? c : null; }
  function customUrl(d, a, ep) {                                                 // {imdb} {tmdb} {s} {e}: the address template of a player the user chose
    var c = customSrc(); if (!c) return null;
    if (/\{tmdb\}/.test(c.url) && !d.tmdb) return null;
    return c.url.replace(/\{imdb\}|\{id\}/g, encodeURIComponent(a.id)).replace(/\{tmdb\}/g, encodeURIComponent(d.tmdb || '')).replace(/\{s\}/g, isTv(a) ? tvS(ep) : 1).replace(/\{e\}/g, isTv(a) ? tvE(ep) : 1);
  }
  // v1.55: a server that failed in Auto on this device goes to the end of the list for 30 minutes (CineSrc's own servers fail now and then); one that plays gets its place back
  function srvFails() { var f = store.get('ea_srvfail', null); return f && typeof f === 'object' ? f : {}; }
  function srvFail(key) { if (!key || key === 'custom') return; var f = srvFails(); f[key] = Date.now(); store.set('ea_srvfail', f); }
  function srvOk(key) { var f = srvFails(); if (f[key]) { delete f[key]; store.set('ea_srvfail', f); } }
  function srvDown(key) { var t = srvFails()[key]; return !!t && Date.now() - t < 30 * 60000; }
  function curKey() { var e = state.embeds && state.embeds[state.embedIdx || 0]; return e ? e.key : ''; }
  function embedOrder(list) {                                                    // with "Prefer sources without ads", sources seen opening popups go last
    if (state.mvia && state.mvia !== 'auto') return list;
    if (store.get('ea_noads', false) === true) list = list.filter(function (x) { return !hasAds(x.key); }).concat(list.filter(function (x) { return hasAds(x.key); }));
    return list.filter(function (x) { return !srvDown(x.key); }).concat(list.filter(function (x) { return srvDown(x.key); }));
  }
  // The movie / TV "Servers". Each has a codename (what you pick and see); the third field (the real player) is for this code only, never shown. Auto tries them in this order.
  var SERVERS = [['cinesrc', 'Nebula', 'cinesrc'], ['vidfast', 'Pulsar', 'vidfast'], ['vidcore', 'Orion', 'vidcore'], ['videasy', 'Quasar', 'videasy'], ['bingeapi', 'Helios', 'bingeapi'], ['streambert', 'Eclipse', 'streambert'], ['cinextma', 'Perseus', 'cinextma'], ['beamcube', 'Capella', 'beamcube'],
                 ['2embed', 'Vega', '2embed'], ['superembed', 'Lyra', 'superembed'], ['vidsrcmov', 'Titan', 'vidsrc.mov'], ['vidzee', 'Rigel', 'vidzee'], ['vidrock', 'Altair', 'vidrock'],
                 ['111movies', 'Sirius', '111movies'], ['cinemaos', 'Cosmos', 'cinemaos'], ['nontongo', 'Draco', 'nontongo'], ['rive', 'Cygnus', 'rive'], ['vidsrcsu', 'Atlas', 'vidsrc.su'], ['embedsu', 'Zenith', 'embed.su'], ['moviesapi', 'Nova', 'moviesapi.club'],
                 ['vidlink', 'Comet', 'vidlink · optional, may not work everywhere'], ['mollymax', 'MollyMax', 'mollymax']];
  var MOVIE_SOURCES = [['auto', 'Auto (best)', 'public domain, else Nebula']].concat(SERVERS.map(function (o) { return [o[0], o[1], o[0] === 'mollymax' ? 'Indian films · plays with the built-in torrent engine' : /optional/.test(o[2]) ? 'optional, may not work everywhere' : '']; }), [['archive', 'Public domain', 'our own player']]);      // codenames only in the pickers (the real player is not named; Comet keeps its note)
  var SERVER_NAME = {}; SERVERS.forEach(function (o) { SERVER_NAME[o[0]] = o[1]; });
  function srvName(realName) { var n = SERVER_NAME[embedKey(realName).replace(/[^a-z0-9]/g, '')]; return n || realName; }          // "CineSrc" -> "Nebula" (names of a custom player stay as they are)
  var MOVIE_QUALITIES = [['auto', 'Auto (default)', 'best available'], ['2160', '4K (2160p)', ''], ['1440', '1440p', ''], ['1080', '1080p', ''], ['720', '720p', ''], ['480', '480p', '']];
  function liteStreamList() { return userAddons().filter(function (x) { return x.st !== false; }); }      // your add-ons that give streams (Torrentio, MediaFusion…); the preinstalled ones only give information
  function litePick() {                                                                      // Random add-on / First in list / one add-on you chose
    var l = liteStreamList(), v = String(state.mvia || 'best'), i, idx = -1;
    if (!l.length) return null;
    if (v === 'best') return { url: '', name: 'Best source' };
    if (v === 'first') idx = 0;
    else if (v.indexOf('u:') === 0) { for (i = 0; i < l.length; i++) if ('u:' + l[i].url === v) idx = i; if (idx < 0) idx = 0; }
    else { idx = Math.floor(Math.random() * l.length); if (l.length > 1 && idx === state.litePrev) idx = (idx + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length; }
    state.litePrev = idx; return l[idx];
  }
  function sizeText(b) { return !b ? '' : b >= 1073741824 ? (b / 1073741824).toFixed(1) + ' GB' : Math.round(b / 1048576) + ' MB'; }
  function litePerText() { var p = state.litePer || []; return p.length ? ' (asked: ' + p.map(function (x) { return x.name + ' ' + (x.err ? 'no answer' : x.n); }).join(' · ') + ')' : ''; }
  function paintLiteInfo(d) {                                                           // top-left of the player: title, then where the stream comes from
    var c = d && d.chosen, sub = $('pSub'); if (!sub) return;
    sub.textContent = c ? [c.addon, c.res ? c.res + 'p' : '', sizeText(c.size), (c.tags || []).join(' ')].filter(Boolean).join(' · ') + (d.unverified ? ' · unchecked' : '') : '';
  }
  function liteAdvance(why) {                                                          // the stream that was playing did not work: skip it, try the next one in the ranked list
    var a = state.anime; if (!ED_LITE || !a || !state.src || !state.src.liteId) return false;
    state.liteSkip = (state.liteSkip || []).concat([state.src.liteId]);
    if (state.liteSkip.length > 6) return false;
    var at = video.currentTime > 5 ? video.currentTime : state.startAt || 0;
    toast('That source did not play (' + why + '): trying the next one'); play(a, state.ep, at, true); return true;
  }
  // ----- Sources sheet (Lite): every stream your add-ons found for this title, best first; OK plays the one you choose -----
  function openSources() {
    var l = state.liteList || []; if (!ED_LITE && !state.thMode) return;
    if (!l.length) { toast('No sources listed yet' + litePerText()); return; }
    var s = $('srcSheet'); if (!s) { s = el('div', ''); s.id = 'srcSheet'; $('player').appendChild(s); }
    state.sheetOpen = true; state.sheetIdx = Math.max(0, l.map(function (x) { return x.id; }).indexOf(state.liteChosen && state.liteChosen.id));
    if (state.menuOpen) closeMenu();
    s.className = ''; paintSources();
  }
  function paintSources() {
    var l = state.liteList || [], s = $('srcSheet'), n = {}; l.forEach(function (x) { n[x.addon] = 1; });
    var h = '<div class="ssbox"><div class="sshead"><h3>Sources</h3><span>' + l.length + ' stream' + (l.length === 1 ? '' : 's') + ' from ' + Object.keys(n).length + ' add-on' + (Object.keys(n).length === 1 ? '' : 's') + '</span></div><div id="ssList">';
    l.forEach(function (x, i) {
      var cur = state.liteChosen && state.liteChosen.id === x.id, need = x.kind === 'torrent' && !debridCfg() && !p2pServer() && !wtOk();
      h += '<div class="ssrow' + (i === state.sheetIdx ? ' sel' : '') + (cur ? ' cur' : '') + '" data-i="' + i + '"><div class="ssmain">' + esc(x.label) + '</div><div class="ssmeta">' +
        '<span class="ssa">' + esc(x.addon) + '</span>' + (x.res ? '<span class="ssq">' + x.res + 'p</span>' : '') + (x.size ? '<span>' + sizeText(x.size) + '</span>' : '') + (x.seeds ? '<span>👤 ' + x.seeds + '</span>' : '') +
        (x.tags || []).map(function (t) { return '<span class="sst">' + esc(t) + '</span>'; }).join('') + (x.kind === 'torrent' ? '<span class="sst">' + (need ? 'torrent · needs debrid or P2P' : 'torrent') + '</span>' : '') + (cur ? '<span class="ssnow">Playing</span>' : '') + '</div></div>';
    });
    s.innerHTML = h + '</div><div class="sshint">Up / Down choose · OK play this one · Back close</div></div>';
    var sel = s.querySelector('.sel'); if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest' });
    var rows = s.querySelectorAll('.ssrow'); for (var i = 0; i < rows.length; i++) rows[i].onclick = (function (k) { return function () { state.sheetIdx = k; chooseSource(); }; })(i);
  }
  function closeSources() { state.sheetOpen = false; var s = $('srcSheet'); if (s) s.className = 'hidden'; hud(); }
  function chooseSource() {
    var x = (state.liteList || [])[state.sheetIdx]; if (!x) return;
    if (state.thMode) state.thPick = x.id; else state.liteOnly = x.id;
    state.liteSkip = []; closeSources();
    var a = state.anime, at = video.currentTime > 5 ? video.currentTime : 0; toast('Source: ' + x.addon + (x.res ? ' · ' + x.res + 'p' : '')); play(a, state.ep, at, true);
  }
  function sourcesKey(k) {
    var n = (state.liteList || []).length; if (!n) { closeSources(); return; }
    if (k === KEY.UP) state.sheetIdx = (state.sheetIdx + n - 1) % n; else if (k === KEY.DOWN) state.sheetIdx = (state.sheetIdx + 1) % n;
    else if (k === KEY.ENTER) { chooseSource(); return; } else return;
    paintSources();
  }
  // ---- In-page P2P (WebTorrent): when no streaming server is set. Only peers that speak WebRTC are reachable, so some torrents find nobody. Needs https and a modern engine. ----
  var WT_TRACKERS = ['wss://tracker.openwebtorrent.com', 'wss://tracker.webtorrent.dev', 'wss://tracker.btorrent.xyz', 'wss://tracker.files.fm:7073/announce'];
  function wtOk() { return !OLD_ENGINE && !!window.isSecureContext && !!navigator.serviceWorker && /^https?:/.test(location.protocol) && typeof Promise !== 'undefined'; }
  function wtStop() { clearInterval(state.wtTimer); state.wtTimer = null; try { if (state.wtc) state.wtc.destroy(); } catch (e) {} state.wtc = null; }
  function wtLib() {                                                                  // the engine and its service worker load only when P2P is really needed
    if (state.wtLoad) return state.wtLoad;
    state.wtLoad = new Function('u', 'return import(u)')(new URL('webtorrent.min.js', location.href).href).then(function (m) {
      return navigator.serviceWorker.register('sw.min.js', { scope: './' }).then(function (reg) {
        return new Promise(function (ok, no) { var n = 0; (function chk() { var w = reg.active; if (w && w.state === 'activated') return ok(reg); if (++n > 100) return no(new Error('service worker did not start')); setTimeout(chk, 100); })(); });
      }).then(function (reg) { return { WebTorrent: m.default, reg: reg }; });
    });
    state.wtLoad.catch(function () { state.wtLoad = null; });
    return state.wtLoad;
  }
  function wtVideo(f) { return /\.(mp4|m4v|webm|mkv|mov|avi|ts)$/i.test(f.name || f.path || ''); }
  function wtStart(list, ti, subs, tk, startAt) {
    var t = list[ti]; wtStop(); pmsg('P2P: starting' + (list.length > 1 ? ' (torrent ' + (ti + 1) + ' of ' + list.length + ')' : '') + '…   (Back: leave)', true);
    return wtLib().then(function (lib) {
      if (tk !== state.token) return;
      var client = new lib.WebTorrent(); state.wtc = client;
      try { client.createServer({ controller: lib.reg }); } catch (e) { throw new Error('Your browser cannot serve the P2P video here (service worker)'); }
      var magnet = (t.magnet ? t.magnet : 'magnet:?xt=urn:btih:' + t.infoHash + '&dn=' + encodeURIComponent(t.name || 'video')) + WT_TRACKERS.map(function (x) { return '&tr=' + encodeURIComponent(x); }).join('');
      var tor = client.add(magnet), t0 = Date.now(), started = false;
      function fail(m, noPeers) { if (tk !== state.token || started) return; wtStop();
        if (noPeers && ti + 1 < list.length) { toast('No in-browser peers for that torrent: trying the next one'); wtStart(list, ti + 1, subs, tk, startAt); return; } state.playFail = true; state.failAt = startAt || 0; pmsg(m + '   OK: try again   ·   Up: choose another source/torrent   ·   Back: leave', false); }
      tor.on('error', function (e) { fail('P2P error: ' + (e && e.message || e) + '.'); });
      state.wtTimer = setInterval(function () {
        if (tk !== state.token) { wtStop(); return; }
        if (started) return;
        var sec = Math.round((Date.now() - t0) / 1000);
        if (!tor.files || !tor.files.length) {
          pmsg('P2P: looking for peers… ' + tor.numPeers + ' found · ' + sec + 's' + (list.length > 1 ? ' · torrent ' + (ti + 1) + '/' + list.length : '') + '   (Back: leave)', true);
          if (sec > 40 && !tor.numPeers) fail('No in-browser peers were found for this torrent (only WebRTC peers can be reached from a web page). Use a debrid service or a P2P streaming server for it.', true);
        } else pmsg('P2P: buffering ' + Math.round((tor.progress || 0) * 100) + '% · ' + tor.numPeers + ' peers · ' + Math.round((tor.downloadSpeed || 0) / 1024) + ' KB/s   (Back: leave)', true);
        if (sec > 150) fail('P2P is too slow to start.');
      }, 1000);
      tor.on('ready', function () {
        if (tk !== state.token) return;
        var vids = tor.files.filter(wtVideo), f = t.fileIdx >= 0 && tor.files[t.fileIdx] && wtVideo(tor.files[t.fileIdx]) ? tor.files[t.fileIdx] : vids.sort(function (a, b) { return b.length - a.length; })[0];
        if (!f) { fail('The torrent has no video file.'); return; }
        started = true; clearInterval(state.wtTimer);
        var url = f.streamURL;
        startVideo({ url: url, mp4: true, headers: {}, subtitles: subs, quality: t.q ? t.q + 'p' : 'P2P', matched: 'P2P (in this page): ' + (f.name || 'torrent'), provider: 'p2p' }, startAt, tk);
      });
    }).catch(function (e) { if (tk === state.token) { wtStop(); state.playFail = true; state.failAt = startAt || 0; pmsg('P2P could not start: ' + (e && e.message || e) + '.   Use a debrid service or a P2P streaming server.   Back: leave', false); } });
  }
  function p2pOn() { return ED_LITE && store.get('ea_p2p', true) !== false; }                 // the full app plays no torrents (v1.53); Lite keeps P2P
  var BUILTIN_P2P = /AniUltimatiumTV\//.test(navigator.userAgent) ? 'http://127.0.0.1:11470' : '';      // the Android TV / Fire TV app has a BitTorrent engine inside, like the Stremio app
  function p2pServer() { if (!ED_LITE) return ''; var u = (store.get('ea_p2psrv', '') || '').trim(); return u ? (/^https?:\/\//i.test(u) ? u : 'http://' + u).replace(/\/+$/, '') : BUILTIN_P2P; }
  function srcOpts() {
    if (ED_LITE) return [['best', 'Best source', 'asks all your add-ons, checks the best ones'], ['rand', 'Random add-on', 'a different one of your add-ons each time'], ['first', 'First in list', 'your first add-on']].concat(liteStreamList().map(function (x) { return ['u:' + x.url, x.name, 'only this add-on']; }));
    var base = isTv(state.anime) ? MOVIE_SOURCES.filter(function (o) { return o[0] !== 'archive' && o[0] !== 'mollymax'; }).map(function (o) { return o[0] === 'auto' ? ['auto', 'Auto (best)', 'Nebula first'] : o; }) : MOVIE_SOURCES.slice();
    var c = customSrc(); if (c) base.push(['custom', 'Custom: ' + c.name, 'your own player address']);
    if (hasExtra()) base.unshift(['addon', 'Your add-ons' + (debridCfg() ? ' + ' + debridName(debridCfg().p) : ''), 'plays in our own player · works on every TV']);
    return base.map(function (o) { return hasAds(o[0]) && adWarnOn() ? [o[0], o[1] + '  ⚠ Ads', 'may open popup ads' + (o[2] ? ' · ' + o[2] : '')] : o; });
  }
  var DROPS = {
    src: { btn: 'dSrcBtn', list: 'dSrcList', label: 'Server', opts: MOVIE_SOURCES, get: function () { return state.mvia; }, set: function (v) { state.mvia = v; store.set('ea_msrc', v); } },
    q: { btn: 'dQBtn', list: 'dQList', label: 'Quality', opts: MOVIE_QUALITIES, get: function () { return String(state.mq); }, set: function (v) { state.mq = v; store.set('ea_mq', v); } }
  };
  function optName(opts, v) { for (var i = 0; i < opts.length; i++) if (opts[i][0] === v) return opts[i][1]; return opts[0][1]; }
  function movieSrcName(v) { return optName(MOVIE_SOURCES, v); }
  function renderDrops() { DROPS.src.opts = srcOpts(); Object.keys(DROPS).forEach(function (k) { var d = DROPS[k]; $(d.btn).innerHTML = '<span>' + d.label + ': ' + esc(optName(d.opts, d.get())) + '</span><span>▾</span>'; }); }
  function openDropKey() { var f = null; Object.keys(DROPS).forEach(function (k) { if ($(DROPS[k].list).className !== 'hidden') f = k; }); return f; }
  function anyDropOpen() { return openDropKey() !== null; }
  function closeDrops(refocus) {
    var k = openDropKey();
    Object.keys(DROPS).forEach(function (x) { $(DROPS[x].list).className = 'hidden'; });
    if (refocus && k) setFocus($(DROPS[k].btn));
  }
  function openDrop(k) {
    closeDrops(false);
    var d = DROPS[k], box = $(d.list), sel = null; box.innerHTML = '';
    d.opts.forEach(function (o) {
      var on = o[0] === d.get();
      var it = el('div', 'dsopt focusable' + (on ? ' on' : ''), '<span>' + esc(o[1]) + (on ? ' ✓' : '') + '</span><span class="hint2">' + esc(o[2]) + '</span>');
      it.__drop = k; it.__dropval = o[0]; if (on) sel = it; box.appendChild(it);
    });
    box.className = ''; setFocus(sel || box.firstChild);
  }
  function pickDrop(k, v) { DROPS[k].set(v); renderDrops(); closeDrops(false); setFocus($('dPlay')); toast(DROPS[k].label + ': ' + optName(DROPS[k].opts, v)); }
  // ----- Watch on phone: a QR code that opens this same title in the app's web version on the phone (same sources, same player) -----
  function phoneLink(a) {
    var o = {}, keep = ['id', 'kind', 'title', 'name', 'romaji', 'english', 'native', 'cover', 'year', 'format', 'episodes', 'imdb', 'tmdb', 'runtime', 'score'];
    keep.forEach(function (k) { var v = a[k]; if (v != null && v !== '' && (typeof v === 'number' || typeof v === 'string' && v.length < 220)) o[k] = v; });
    if (a.title && typeof a.title === 'object') o.title = a.title;
    var p = progOf(a); if (p) o._ep = p.ep;
    return apiBase() + '/?open=' + encodeURIComponent(JSON.stringify(o));
  }
  function phoneOpen(a) {
    var box = $('dPhoneBox');
    if (box.className !== 'hidden') { box.className = 'hidden'; return; }
    box.className = ''; var url = phoneLink(a);
    if (EA.qr) EA.qr($('dPhoneQr'), url);
    $('dPhoneTxt').innerHTML = '<b>Scan with your phone camera</b> to open <b>' + esc(tname(a)) + '</b> in the browser and watch it there (same sources and player as on the TV). Press the button again to hide the code.';
  }
  function phoneBoot() {                                                          // opened from that QR code: show the title's page
    var mm = /[?&]open=([^&#]+)/.exec(location.search); if (!mm) return;
    try { var a = JSON.parse(decodeURIComponent(mm[1])); if (!a || !a.id) return; delete a._ep;
      if (history.replaceState) history.replaceState(null, '', location.pathname);
      setTimeout(function () { openDetail(a); }, 600);
    } catch (e) { /* ignore a broken link */ }
  }
  // ----- Direct stream (Lite): play any HLS (.m3u8) or video address the viewer enters, or sends from the phone -----
  function directList() { var l = store.get('ea_direct', null); return Array.isArray(l) ? l.filter(function (x) { return x && /^https?:\/\/\S+$/i.test(x.url || ''); }) : []; }
  function renderDirect(focusIt) {
    var box = $('dirList'); box.innerHTML = '';
    directList().forEach(function (x, i) { var b = el('button', 'setr focusable', '<span>' + esc(x.name) + '</span><b>Play</b>'); b.__dplay = i; box.appendChild(b); var r = el('button', 'setr focusable dirdel', '<span>Remove ' + esc(x.name) + '</span><b>✕</b>'); r.__ddel = i; box.appendChild(r); });
    if (!box.firstChild) box.innerHTML = '<p class="hint">Saved streams appear here.</p>';
    if (focusIt !== false) setFocus($('dirUrl'));
  }
  function directSrc(u, ref) {                                                               // what the player gets for a typed-in address: the address itself, and the server relay as the second route
    var hls = /\.m3u8(\?|#|$)|m3u8/i.test(u), file = /\.(mp4|m4v|mkv|webm|mov|avi)(\?|#|$)/i.test(u), mixed = location.protocol === 'https:' && /^http:/i.test(u);
    var px = apiBase() + '/api?action=proxy&ref=' + encodeURIComponent(ref || '') + '&url=' + encodeURIComponent(u);
    return { url: mixed || ref ? px : u, proxyUrl: mixed || ref ? '' : px, type: hls ? 'hls' : file ? 'file' : 'auto', mp4: file, headers: {}, subtitles: [], quality: 'auto', matched: 'Direct stream', provider: 'direct' };
  }
  function directPlay(x) { play({ id: 'direct:' + x.url.slice(-40), kind: 'movie', title: x.name, direct: x.url }, 1, 0); }
  function directSave(go) {
    var u = $('dirUrl').value.trim(), n = $('dirName').value.trim();
    if (!/^https?:\/\/\S+$/i.test(u)) { toast('Enter the stream address (https://…/stream.m3u8)'); setFocus($('dirUrl')); return; }
    var x = { url: u, name: (n || hostOf(u)).slice(0, 60) }, l = directList().filter(function (y) { return y.url !== u; }); l.unshift(x); store.set('ea_direct', l.slice(0, 30));
    $('dirUrl').value = ''; $('dirName').value = ''; renderDirect(false);
    if (go) directPlay(x); else toast('Saved');
  }
  function directPhone() {
    clearInterval(state.dPoll); $('dirInfo').textContent = 'Getting a code…';
    api({ action: 'pair_start' }).then(function (p) {
      $('dirInfo').textContent = 'Scan the QR code (or open ' + p.url.replace(/^https?:\/\//, '') + ' and enter ' + p.code + '), choose “M3U link”, paste the stream address and send.';
      if (EA.qr) EA.qr($('dirQr'), p.url + '?code=' + p.code + '&kind=m3u');
      var until = Date.now() + p.expiresIn * 1000;
      state.dPoll = setInterval(function () {
        if (Date.now() > until || state.tab !== 'direct') { clearInterval(state.dPoll); return; }
        api({ action: 'pair_poll', code: p.code }).then(function (x) {
          if (x.status !== 'ok' || !x.playlist || !x.playlist.url) return;
          clearInterval(state.dPoll); $('dirQr').innerHTML = ''; $('dirInfo').textContent = 'Received.';
          $('dirUrl').value = x.playlist.url; $('dirName').value = x.playlist.name || ''; directSave(false);
        }).catch(function () {});
      }, 3000);
    }).catch(function (e) { $('dirInfo').textContent = e.message; });
  }
  // ======================= AniUltimatium Special: Magnet Player (v1.57) =======================
  // Your own magnet links, saved under names you choose, played on this device. Send one from the phone (QR code), give it a name, then Play.
  // How it plays, in this order: your debrid account (Real-Debrid, AllDebrid, Premiumize, TorBox: the torrent becomes a normal video link, any device),
  // your own streaming server (the Stremio service on a computer at home, port 11470), or peer-to-peer inside this page (websites in a modern browser).
  function parseMagnet(m) {
    m = String(m || '').trim(); if (!/^magnet:\?/i.test(m)) return null;
    var x = /xt=urn:btih:([0-9a-f]{40}|[a-z2-7]{32})/i.exec(m); if (!x) return null;
    var h = x[1].toLowerCase();
    if (h.length === 32) { var A = 'abcdefghijklmnopqrstuvwxyz234567', bits = '', hex = ''; for (var i = 0; i < 32; i++) { var v = A.indexOf(h.charAt(i)); bits += ('00000' + v.toString(2)).slice(-5); } for (var j = 0; j < 160; j += 4) hex += parseInt(bits.slice(j, j + 4), 2).toString(16); h = hex; }   // base32 hash -> hex
    var dn = /[?&]dn=([^&]*)/i.exec(m), name = '';
    if (dn) { try { name = decodeURIComponent(dn[1].replace(/\+/g, ' ')); } catch (e) { name = dn[1]; } }
    return { hash: h, dn: name.slice(0, 80), magnet: m };
  }
  function magnets() { var l = store.get('ea_magnets', null); return Array.isArray(l) ? l.filter(function (x) { return x && /^[0-9a-f]{40}$/.test(x.hash || ''); }) : []; }
  function saveMagnets(l) { store.set('ea_magnets', l.slice(0, 100)); }
  function magnetTime(hash, t, d) { var l = magnets(); l.forEach(function (x) { if (x.hash === hash) { x.t = t > 5 && (!d || t < d - 30) ? Math.floor(t) : 0; x.d = d || x.d || 0; x.seen = Date.now(); } }); saveMagnets(l); }
  // Direct links (v1.58): a video address (HLS .m3u8 or a video file) saved under a name, played in AniUltimatium's own player on any device
  function linkId(u) { var h = 5381; for (var i = 0; i < u.length; i++) h = ((h << 5) + h + u.charCodeAt(i)) >>> 0; return 'l' + h.toString(16) + u.length.toString(16); }
  function links() { var l = store.get('ea_links', null); return Array.isArray(l) ? l.filter(function (x) { return x && /^https?:\/\/\S+$/i.test(x.url || ''); }) : []; }
  function saveLinks(l) { store.set('ea_links', l.slice(0, 100)); }
  function linkTime(id, t, d) { var l = links(); l.forEach(function (x) { if (x.id === id) { x.t = t > 5 && (!d || t < d - 30) ? Math.floor(t) : 0; x.seen = Date.now(); } }); saveLinks(l); }
  function linkName(u) { var f = String(u).split(/[?#]/)[0].split('/').pop() || ''; try { f = decodeURIComponent(f); } catch (e) {} f = f.replace(/\.(m3u8|mp4|mkv|webm|mov|m4v|ts)$/i, '').replace(/[._]+/g, ' ').trim(); return (f && f.length > 2 && !/^(index|master|playlist|video|stream)$/i.test(f) ? f : hostOf(u)).slice(0, 60); }
  function linkPlay(id) {
    var x = links().filter(function (y) { return y.id === id; })[0]; if (!x) return;
    saveLinks(links().map(function (y) { if (y.id === id) y.seen = Date.now(); return y; }));
    play({ id: 'link:' + id, kind: 'movie', title: x.name, direct: x.url, linkId: id }, 1, x.t || 0);
  }
  function magnetServer() { var u = (store.get('ea_p2psrv', '') || '').trim(); return u ? (/^https?:\/\//i.test(u) ? u : 'http://' + u).replace(/\/+$/, '') : ''; }
  // v1.59: the torrent engine built into the app: Android TV / Fire TV (native, started on demand) and the Samsung P2P package (a Tizen background service).
  // Both answer on 127.0.0.1:11470 like the Stremio service; the app starts them only when a magnet plays.
  function engineKind() {
    if (window.AniNative && typeof window.AniNative.torrentEngine === 'function') return 'android';
    if (window.tizen && window.tizen.application && window.tizen.ApplicationControl && /^file:|^app:|^wgt:/i.test(location.protocol)) return 'tizen';
    return '';
  }
  function engineStart() {                                                        // resolves with the engine's address, or '' when this device has none
    var base = 'http://127.0.0.1:11470', k = engineKind();
    if (!k) return Promise.resolve('');
    try {
      if (k === 'android') window.AniNative.torrentEngine();
      else { var id = tizen.application.getCurrentApplication().appInfo.packageId + '.AniEngine'; tizen.application.launchAppControl(new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/default'), id, function () {}, function () {}); }
    } catch (e) { return Promise.resolve(''); }
    return new Promise(function (ok) {                                             // ready when it answers (any answer), 12 s at most
      var n = 0; (function ping() { fetch(base + '/health', { cache: 'no-store' }).then(function () { ok(base); }, function () { if (++n > 24) ok(''); else setTimeout(ping, 500); }); })();
    });
  }
  function magnetHow() {                                                          // what this device will use
    var d = debridCfg(), srv = magnetServer();
    if (engineKind() === 'android') return (d ? debridName(d.p) + ', then ' : '') + 'the torrent engine built into this app';
    if (engineKind() === 'tizen') return (d ? debridName(d.p) + ', then ' : '') + 'the torrent engine built into this app (AniUltimatium P2P for Samsung)' + (srv ? ', then your streaming server' : '');
    if (d) return debridName(d.p) + (srv ? ', then your streaming server' : '') + (wtOk() ? ', then peer-to-peer in this page' : '');
    if (srv) return 'your streaming server (' + hostOf(srv) + ')' + (wtOk() ? ', then peer-to-peer in this page' : '');
    if (wtOk()) return 'peer-to-peer in this page (works for torrents with browser peers; a debrid service or streaming server plays everything)';
    return '';
  }
  var MG_SORT = [['new', 'Newest first'], ['old', 'Oldest first'], ['az', 'Name A–Z'], ['recent', 'Last watched']];
  function magnetSorted(l) {
    l = l || magnets(); var by = store.get('ea_mgsort', 'new');
    return l.sort(function (a, b) { return by === 'old' ? a.at - b.at : by === 'az' ? String(a.name).toLowerCase() < String(b.name).toLowerCase() ? -1 : 1 : by === 'recent' ? (b.seen || 0) - (a.seen || 0) : b.at - a.at; });
  }
  function renderMagnets(focusIt) {
    var how = magnetHow();
    $('mgHow').innerHTML = (how ? 'Plays with: <b>' + esc(how) + '</b>' : '<b class="mgwarn">This device cannot play magnets by itself.</b> Add a debrid service (Settings → Extra sources) or your own streaming server (button below).')
      + (!IS_TV && !engineKind() && !magnetServer() ? '<div class="mgpc">On a computer, real peer-to-peer: download the <a href="engine/ani-engine.cjs" download>AniUltimatium engine</a>, run it with Node (<code>node ani-engine.cjs</code>), then set Streaming server to <b>http://127.0.0.1:11470</b>.</div>' : '');
    var sb = $('mgSort'); sb.innerHTML = 'Sort: ' + esc((MG_SORT.filter(function (o) { return o[0] === store.get('ea_mgsort', 'new'); })[0] || MG_SORT[0])[1]);
    $('mgSrv').innerHTML = 'Streaming server: ' + esc(magnetServer() ? hostOf(magnetServer()) : 'none');
    var box = $('mgList'); box.innerHTML = '';
    var l = magnetSorted();
    l.forEach(function (x) {
      var row = el('div', 'mgrow');
      var pl = el('button', 'mgplay focusable', ic('play') + '<span><b>' + esc(x.name) + '</b><i>' + (x.t ? 'Resume from ' + fmt(x.t) + ' · ' : '') + 'added ' + esc(new Date(x.at).toLocaleDateString()) + ' · ' + x.hash.slice(0, 8) + '…</i></span>');
      pl.__mgplay = x.hash; row.appendChild(pl);
      var rn = el('button', 'mgact focusable', 'Rename'); rn.__mgren = x.hash; row.appendChild(rn);
      var dl = el('button', 'mgact mgdel focusable', 'Delete'); dl.__mgdel = x.hash; row.appendChild(dl);
      box.appendChild(row);
    });
    $('mgEmpty').style.display = l.length ? 'none' : '';
    var lb = $('lnList'), ll = magnetSorted(links()); lb.innerHTML = '';
    ll.forEach(function (x) {
      var row = el('div', 'mgrow');
      var pl = el('button', 'mgplay focusable', ic('play') + '<span><b>' + esc(x.name) + '</b><i>' + (x.t ? 'Resume from ' + fmt(x.t) + ' · ' : '') + esc(hostOf(x.url)) + ' · added ' + esc(new Date(x.at).toLocaleDateString()) + '</i></span>');
      pl.__lnplay = x.id; row.appendChild(pl);
      var rn = el('button', 'mgact focusable', 'Rename'); rn.__lnren = x.id; row.appendChild(rn);
      var dl = el('button', 'mgact mgdel focusable', 'Delete'); dl.__lndel = x.id; row.appendChild(dl);
      lb.appendChild(row);
    });
    $('lnEmpty').style.display = ll.length ? 'none' : '';
    $('mgCount').textContent = l.length + ll.length ? (l.length ? l.length + ' magnet' + (l.length > 1 ? 's' : '') : '') + (l.length && ll.length ? ' · ' : '') + (ll.length ? ll.length + ' link' + (ll.length > 1 ? 's' : '') : '') : '';
    if (focusIt !== false) setFocus(box.querySelector('.mgplay') || lb.querySelector('.mgplay') || $('mgPhone'));
  }
  function magnetAsk(m, name) {                                                   // a magnet arrived: "Save this as…"
    var p = parseMagnet(m); if (!p) { toast('That is not a magnet link'); return; }
    state.mgPending = p; $('mgAskTitle').textContent = 'Save this magnet as';
    $('mgAskName').value = (name || p.dn || 'Magnet ' + p.hash.slice(0, 6)).slice(0, 60);
    $('mgAskInfo').textContent = (p.dn ? p.dn + ' · ' : '') + p.hash.slice(0, 12) + '…';
    $('mgAsk').className = ''; setFocus($('mgAskName'));
  }
  function linkAsk(u, name) {
    if (!/^https?:\/\/\S+$/i.test(String(u || '').trim())) { toast('That is not a video link'); return; }
    u = String(u).trim(); state.mgPending = { link: true, url: u, id: linkId(u) };
    $('mgAskTitle').textContent = 'Save this link as';
    $('mgAskName').value = (name || linkName(u)).slice(0, 60); $('mgAskInfo').textContent = hostOf(u) + ' · ' + (/\.m3u8|m3u8/i.test(u) ? 'HLS stream' : 'video');
    $('mgAsk').className = ''; setFocus($('mgAskName'));
  }
  function magnetAskDone(go) {
    var p = state.mgPending; if (!p) return;
    if (p.link) {                                                                   // a direct link: new, or renamed
      var ln = ($('mgAskName').value.trim() || linkName(p.url)).slice(0, 60), ls = links();
      if (p.rename) ls = ls.map(function (y) { if (y.id === p.id) y.name = ln; return y; });
      else { ls = ls.filter(function (y) { return y.id !== p.id; }); ls.unshift({ id: p.id, url: p.url, name: ln, at: Date.now(), t: 0 }); }
      saveLinks(ls); state.mgPending = null; $('mgAsk').className = 'hidden'; toast(p.rename ? 'Renamed' : 'Saved as “' + ln + '”'); renderMagnets(false);
      if (go) linkPlay(p.id); else setFocus($('lnList').querySelector('.mgplay') || $('mgPhone'));
      return;
    }
    var n = $('mgAskName').value.trim() || p.dn || 'Magnet ' + p.hash.slice(0, 6);
    if (p.rename) { saveMagnets(magnets().map(function (y) { if (y.hash === p.hash) y.name = n.slice(0, 60); return y; })); state.mgPending = null; $('mgAsk').className = 'hidden'; toast('Renamed'); renderMagnets(false); if (go) magnetPlay(p.hash); else setFocus($('mgList').querySelector('.mgplay') || $('mgPhone')); return; }
    var l = magnets().filter(function (x) { return x.hash !== p.hash; }), x = { hash: p.hash, magnet: p.magnet, name: n.slice(0, 60), at: Date.now(), t: 0 };
    l.unshift(x); saveMagnets(l); state.mgPending = null; $('mgAsk').className = 'hidden';
    toast('Saved as “' + x.name + '”'); renderMagnets(false);
    if (go) magnetPlay(x.hash); else { var b = $('mgList').querySelector('.mgplay'); setFocus(b || $('mgPhone')); }
  }
  function magnetPlay(hash) {
    var x = magnets().filter(function (y) { return y.hash === hash; })[0]; if (!x) return;
    x.seen = Date.now(); var l = magnets().map(function (y) { return y.hash === hash ? x : y; }); saveMagnets(l);
    play({ id: 'magnet:' + hash, kind: 'movie', title: x.name, magnet: x }, 1, x.t || 0);
  }
  function magnetStart(a, tk, startAt) { if ($('pSub')) $('pSub').textContent = 'Magnet Player'; torrentStart(a.magnet, tk, startAt); }
  function torrentStart(x, tk, startAt) {                                          // a torrent { hash, magnet, name }: debrid, the built-in engine, your streaming server, in-page
    var d = debridCfg(), srv = magnetServer(), ways = [];
    if (d) ways.push('debrid'); if (engineKind()) ways.push('engine'); if (srv) ways.push('server'); if (wtOk()) ways.push('page');
    if (!ways.length) { state.playFail = true; pmsg('This device cannot play magnets by itself. Add a debrid service (Settings → Extra sources) or your own streaming server (Magnets page).   Back: leave', false); return; }
    function next(i, why) {
      if (tk !== state.token) return;
      if (i >= ways.length) { state.playFail = true; state.failAt = startAt; pmsg('Could not play this magnet' + (why ? ': ' + why : '') + '.   OK: try again   ·   Back: leave', false); return; }
      if (why) toast(why + ' — trying the next way');
      var w = ways[i];
      if (w === 'debrid') {
        pmsg('Asking ' + debridName(d.p) + ' for this torrent…', true);
        api({ action: 'magnet_play', hash: x.hash, name: x.name }, { headers: debridHdr() }).then(function (r) { if (tk === state.token) startVideo(r, startAt, tk); }, function (e) { next(i + 1, e.message); });
      } else if (w === 'engine') {                                              // the engine built into this app
        pmsg('Starting the torrent engine…', true);
        engineStart().then(function (base) {
          if (tk !== state.token) return;
          if (!base) { next(i + 1, 'The built-in torrent engine did not start'); return; }
          var go = function () { if (tk === state.token) startVideo({ url: base + '/' + x.hash + '/auto', proxyUrl: '', type: 'mp4', mp4: true, headers: {}, subtitles: [], quality: 'P2P', matched: 'Built-in engine: ' + x.name, provider: 'magnet' }, startAt, tk); };
          if (engineKind() === 'android') { pmsg('Finding peers… (the first start of a torrent can take up to a minute)', true); go(); return; }
          pmsg('Finding peers and the torrent details… (up to a minute)', true);
          fetch(base + '/' + x.hash + '/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ magnet: x.magnet }) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status); return j; }); })
            .then(go, function (e) { next(i + 1, e.message); });
        });
      } else if (w === 'server') {
        pmsg('Starting the torrent on your streaming server…', true);
        var pick = function (idx) { if (tk === state.token) startVideo({ url: srv + '/' + x.hash + '/' + idx, proxyUrl: '', type: 'mp4', mp4: true, headers: {}, subtitles: [], quality: 'P2P', matched: 'Streaming server: ' + x.name, provider: 'magnet' }, startAt, tk); };
        fetch(srv + '/' + x.hash + '/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ torrent: { infoHash: x.hash }, magnet: x.magnet }) }).then(function (r) { return r.json(); }).then(function (info) {
          var best = -1, size = -1; (info.files || []).forEach(function (f, k) { if (wtVideo({ name: f.path || f.name }) && (f.length || 0) > size) { size = f.length || 0; best = k; } });
          pick(best >= 0 ? best : 0);
        }, function () { pick(0); });
      } else wtStart([{ infoHash: x.hash, fileIdx: -1, name: x.name, magnet: x.magnet }], 0, [], tk, startAt);
    }
    next(0, '');
  }
  // ---- MollyMax (v1.59): films from the InMax add-on (recent Indian films, several languages), played by the torrent engine built into the app ----
  function mollyStart(a, tk, startAt) {
    if ($('pSub')) $('pSub').textContent = 'Server: MollyMax';
    pmsg('Asking MollyMax for this film… (the first request can take half a minute)', true);
    api({ action: 'mollymax', id: a.id }).then(function (d) {
      if (tk !== state.token) return;
      var s = (d.streams || [])[0];
      if (!s) { state.playFail = true; pmsg('MollyMax has no stream for this film (it lists recent Indian films).   Up: choose another server   ·   Back: leave', false); return; }
      if (!debridCfg() && !engineKind() && !magnetServer() && !wtOk()) { state.playFail = true; pmsg('MollyMax plays with the torrent engine built into the Android TV app and the Samsung P2P app (or on a computer running the AniUltimatium engine). This device has none.   Up: choose another server   ·   Back: leave', false); return; }
      toast('MollyMax: ' + [s.q, s.size, s.seeds ? s.seeds + ' seeders' : ''].filter(Boolean).join(' · '));
      var mg = 'magnet:?xt=urn:btih:' + s.hash + '&dn=' + encodeURIComponent(a.title) + (s.trackers || []).map(function (t) { return '&tr=' + encodeURIComponent(t); }).join('');
      torrentStart({ hash: s.hash, magnet: mg, name: a.title }, tk, startAt);
    }, function (e) { if (tk === state.token) { state.playFail = true; pmsg('MollyMax: ' + e.message + '.   OK: try again   ·   Up: choose another server   ·   Back: leave', false); } });
  }
  function magnetPhone() {
    clearInterval(state.mgPoll); $('mgInfo').textContent = 'Getting a code…';
    api({ action: 'pair_start' }).then(function (p) {
      $('mgInfo').innerHTML = 'Scan the QR code with your phone (or open <b>' + esc(p.url.replace(/^https?:\/\//, '')) + '</b> and enter <b>' + esc(p.code) + '</b>), paste a magnet or a video link and send.';
      if (EA.qr) EA.qr($('mgQr'), p.url + '?code=' + p.code + '&kind=magnet');
      var until = Date.now() + p.expiresIn * 1000;
      state.mgPoll = setInterval(function () {
        if (Date.now() > until || state.tab !== 'magnet') { clearInterval(state.mgPoll); if (state.tab === 'magnet') { $('mgQr').innerHTML = ''; $('mgInfo').textContent = 'The code expired. Press “Send from phone” again.'; } return; }
        api({ action: 'pair_poll', code: p.code }).then(function (r) {
          if (r.status !== 'ok' || !r.playlist || (r.playlist.type !== 'magnet' && r.playlist.type !== 'link')) return;
          clearInterval(state.mgPoll); $('mgQr').innerHTML = ''; $('mgInfo').textContent = 'Received from your phone.';
          if (r.playlist.type === 'link') linkAsk(r.playlist.url, r.playlist.name); else magnetAsk(r.playlist.magnet, r.playlist.name);
        }).catch(function () {});
      }, 3000);
    }).catch(function (e) { $('mgInfo').textContent = e.message; });
  }
  function magnetRename(hash) {
    var x = magnets().filter(function (y) { return y.hash === hash; })[0]; if (!x) return;
    state.mgPending = { hash: x.hash, magnet: x.magnet, dn: x.name, rename: true, at: x.at, t: x.t };
    $('mgAskTitle').textContent = 'Rename'; $('mgAskName').value = x.name; $('mgAskInfo').textContent = 'Rename · ' + x.hash.slice(0, 12) + '…'; $('mgAsk').className = ''; setFocus($('mgAskName'));
  }
  function paintDetailButtons() {
    var a = state.anime, p = progOf(a), movie = isVid(a);
    $('dPlay').innerHTML = ic('play') + (isTv(a) ? (p ? 'Continue ' + epLabel(a, p.ep) + (p.time > 10 ? ' · ' + fmt(p.time) : '') : 'Play ' + epLabel(a, tvFirst(a)))
      : movie ? (p ? 'Resume' + (p.time > 10 ? ' · ' + fmt(p.time) : '') : 'Play Movie')
      : (p ? 'Continue EP ' + p.ep + (p.time > 10 ? ' · ' + fmt(p.time) : '') : alNextEp(a) > 1 ? 'Continue EP ' + alNextEp(a) + ' (AniList)' : 'Play EP 1'));
    $('dList').innerHTML = ic(inList(a) ? 'check' : 'plus') + (inList(a) ? 'In My List' : 'My List');
    $('dPhone').innerHTML = ic('fs') + 'Watch on phone';
    var stb = $('dStatus'); if (stb) { var cs = statusOf(a); stb.style.display = cs && !isVid(a) ? '' : 'none'; stb.innerHTML = 'Status: ' + (ST_LABEL[cs] || ''); }
    $('dRemove').innerHTML = '✕ Remove from Continue Watching';
    $('dRemove').style.display = p ? '' : 'none';
  }
  function renderEpisodes() {
    var a = state.anime, ranges = $('dRanges'), box = $('dEps');
    ranges.innerHTML = ''; box.innerHTML = '';
    if (a.kind === 'movie') return;
    if (isTv(a)) { renderTvEpisodes(a, ranges, box); return; }
    var n = a.episodes || 12, per = 50;
    if (n > per) {
      for (var r = 0; r * per < n; r++) {
        var b = el('button', 'chip focusable' + (r === state.epRange ? ' on' : ''), (r * per + 1) + '–' + Math.min(n, (r + 1) * per));
        b.__range = r; ranges.appendChild(b);
      }
    }
    var p = progOf(a);
    for (var i = state.epRange * per + 1; i <= Math.min(n, (state.epRange + 1) * per); i++) {
      var e = el('div', 'ep focusable', 'EP ' + i);
      if (p && i === p.ep) { e.className += ' cur'; if (p.dur) e.appendChild(el('div', 'pbar', '<i style="width:' + Math.min(100, p.time / p.dur * 100) + '%"></i>')); }
      else if (p && i < p.ep) e.className += ' seen';
      e.__ep = i; box.appendChild(e);
    }
  }
  // ----- TV shows: seasons and episodes from Cinemeta -----
  state.tvMeta = {};
  function loadTvMeta(a) {
    var c = state.tvMeta[a.id]; if (c && c.seasons) return Promise.resolve(c); if (c && c.then) return c;
    var p = api({ action: 'tv_meta', id: a.id }).then(function (m) { state.tvMeta[a.id] = m; return m; }, function (e) { delete state.tvMeta[a.id]; throw e; });
    state.tvMeta[a.id] = p; return p;
  }
  function tvSeasons(a) { var m = state.tvMeta[a.id]; return m && m.seasons ? m.seasons : null; }
  function tvFirst(a) { var ss = tvSeasons(a); return ss && ss[0] ? ss[0].s * 1000 + ss[0].eps[0].e : 1001; }
  function tvStep(a, ep, d) {                                        // next / previous episode code, 0 when there is none
    var ss = tvSeasons(a), list = [];
    if (!ss) return d > 0 ? ep + 1 : (tvE(ep) > 1 ? ep - 1 : 0);
    ss.forEach(function (x) { x.eps.forEach(function (v) { list.push(x.s * 1000 + v.e); }); });
    var i = list.indexOf(ep); if (i < 0) return d > 0 ? list[0] || 0 : 0;
    return list[i + d] || 0;
  }
  function renderTvEpisodes(a, ranges, box) {
    var ss = tvSeasons(a);
    if (!ss) { box.textContent = 'Loading episodes…'; return; }
    if (!ss.length) { box.textContent = 'No episodes listed for this show yet.'; return; }
    if (state.tvSeason >= ss.length) state.tvSeason = 0;
    ss.forEach(function (x, i) { var b = el('button', 'chip focusable' + (i === state.tvSeason ? ' on' : ''), 'Season ' + x.s); b.__season = i; ranges.appendChild(b); });
    var se = ss[state.tvSeason], p = progOf(a), cur = p ? p.ep : 0, now = Date.now();
    se.eps.forEach(function (v) {
      var code = se.s * 1000 + v.e, future = v.aired && Date.parse(v.aired) > now;
      var e = el('div', 'ep focusable' + (future ? ' seen' : ''), 'E' + v.e);
      e.title = (v.name || '') + (future ? ' (not aired yet)' : '');
      if (code === cur) { e.className += ' cur'; if (p.dur) e.appendChild(el('div', 'pbar', '<i style="width:' + Math.min(100, p.time / p.dur * 100) + '%"></i>')); }
      else if (cur && code < cur) e.className += ' seen';
      e.__ep = code; box.appendChild(e);
    });
  }
  function closeDetail() {
    stopTrailerBg();
    state.view = state.tab;
    $('detail').className = 'hidden';
    if (isHomeTab(state.tab)) renderContinue();
    if (state.tab === 'history') renderHistory();
    if (state.tab === 'list') renderList();
    var f = state.returnFocus;
    if (f && document.body.contains(f)) setFocus(f); else setFocus($('heroPlay'));
  }
  function alNextEp(a) { var n = state.alProg[a.id]; return n ? Math.min(n + 1, a.episodes || n + 1) : 0; }
  function startFromDetail() {
    var a = state.anime, p = progOf(a), al = !p && !isVid(a) ? alNextEp(a) : 0;
    play(a, a.kind === 'movie' ? 1 : isTv(a) ? (p ? p.ep : tvFirst(a)) : (p ? p.ep : al || 1));
  }

  // ======================= Player =======================
  var video = $('video');
  function hud(show) {
    if (state.view !== 'player') return;
    var h = $('phud'); clearTimeout(state.hudTimer);
    if (show === false) { h.className = 'fade'; $('player').className = 'idle'; $('player').removeAttribute('data-hud'); return; }
    h.className = ''; $('player').className = ''; $('player').setAttribute('data-hud', '1');
    state.hudTimer = setTimeout(function () { if (!video.paused && !(state.hudIdx >= 0)) hud(false); }, 3500);
  }
  function pmsg(t, busy) { $('pMsg').textContent = t || ''; $('spinner').className = busy ? 'on' : ''; hud(); }
  function paintPlayBtn() {
    document.querySelector('[data-act="toggle"]').innerHTML = ic(video.paused ? 'play' : 'pause');
  }
  function initPlayerIcons() {
    var map = { back: 'back', prev: 'prev', next: 'next', cc: 'cc', fs: 'fs', pip: 'pip' };
    Object.keys(map).forEach(function (k) { document.querySelector('[data-act="' + k + '"]').innerHTML = ic(map[k]); });
    paintPlayBtn(); paintMute(); paintSpeed(); paintCC();
    var ap = document.querySelector('[data-act="airplay"]'); if (ap && window.WebKitPlaybackTargetAvailabilityEvent) ap.style.display = '';          // Safari / Mac: AirPlay
    if (!(document.pictureInPictureEnabled || video.webkitSetPresentationMode)) { var pb = document.querySelector('[data-act="pip"]'); if (pb) pb.style.display = 'none'; }
  }
  // D-pad control of the on-screen buttons: Down opens the row, Left / Right move, OK presses, Up or Back returns to seek mode
  function hudBtns() { var all = document.querySelectorAll('#phud .pbtn'), out = [], i; for (i = 0; i < all.length; i++) if (all[i].offsetParent !== null) out.push(all[i]); return out; }
  function hudPaint() { var b = hudBtns(), i; for (i = 0; i < b.length; i++) b[i].className = b[i].className.replace(/\s*\bhf\b/g, '') + (i === state.hudIdx ? ' hf' : ''); }
  function hudFocusEnter() {
    hud(); var b = hudBtns(), i; if (!b.length) return;
    if (!(state.hudIdx >= 0)) { state.hudIdx = 0; for (i = 0; i < b.length; i++) if (b[i].getAttribute('data-act') === 'toggle') state.hudIdx = i; }
    hudPaint();
  }
  function hudFocusLeave() { state.hudIdx = -1; hudPaint(); hud(); }
  function hudFocusKey(k) {
    var b = hudBtns(); if (!b.length) { state.hudIdx = -1; return false; }
    if (k === KEY.LEFT || k === KEY.RW) state.hudIdx = Math.max(0, state.hudIdx - 1);
    else if (k === KEY.RIGHT || k === KEY.FF) state.hudIdx = Math.min(b.length - 1, state.hudIdx + 1);
    else if (k === KEY.ENTER || k === KEY.SPACE) { var act = b[Math.min(state.hudIdx, b.length - 1)].getAttribute('data-act'); playerAct(act); if (state.view !== 'player') { state.hudIdx = -1; return true; } }
    else if (k === KEY.UP || isBackKey(k) || k === KEY.STOP) { if (isBackKey(k)) state.lastBack = Date.now(); hudFocusLeave(); return true; }
    else if (k === KEY.DOWN) { /* already on the row */ }
    else return false;
    hudPaint(); hud(); return true;
  }
  function paintMute() { var b = document.querySelector('[data-act="mute"]'); if (b) b.innerHTML = ic(video.muted || video.volume === 0 ? 'mute' : 'vol'); }
  function paintSpeed() { var b = document.querySelector('[data-act="speed"]'); if (b) b.innerHTML = (state.speed || 1) + '&times;'; }
  function volume(d) {                                                                            // wheel / keys: 5 % steps; unmutes
    try { video.muted = false; video.volume = Math.max(0, Math.min(1, Math.round((video.volume + d) * 100) / 100)); } catch (e) { return; }
    paintMute(); toast('Volume ' + Math.round(video.volume * 100) + '%'); hud();
  }
  function cycleSpeed(dir) { var i = Math.max(0, SPEEDS.indexOf(state.speed || 1)); state.speed = SPEEDS[(i + dir + SPEEDS.length) % SPEEDS.length]; try { video.playbackRate = state.speed; } catch (e) {} paintSpeed(); toast('Speed ' + state.speed + '×'); hud(); }
  function togglePip() {
    try {
      if (document.pictureInPictureElement && document.exitPictureInPicture) { document.exitPictureInPicture(); return; }
      if (video.requestPictureInPicture) { video.requestPictureInPicture().catch(function () { toast('Picture in picture is not available here'); }); return; }
      if (video.webkitSetPresentationMode) { video.webkitSetPresentationMode(video.webkitPresentationMode === 'picture-in-picture' ? 'inline' : 'picture-in-picture'); return; }
    } catch (e) { /* fall through */ }
    toast('Picture in picture is not available here');
  }
  function airplay() { try { if (video.webkitShowPlaybackTargetPicker) video.webkitShowPlaybackTargetPicker(); else toast('AirPlay is not available here'); } catch (e) { toast('AirPlay is not available here'); } }
  // Fullscreen on every browser (Safari on Mac needs the webkit names; some need the video itself)
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function leaveFS() { try { if (document.exitFullscreen) document.exitFullscreen(); else if (document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch (e) { /* ignore */ } }
  // ---- Auto: the "checking sources" card. One row per source (codenames): a spinner while it is checked, a cross when it does not have the title, a tick on the one that plays.
  // Anime: the rows follow the backend's own trace (what each source really answered). Movies / TV: the hosted players are tried one by one; a player gets its tick only
  // once it reports the video's length (the title really loaded). Players that never report back cannot be checked: they are marked "opened" instead.
  var chk = { on: false, kind: '', rows: [], title: '', msg: '' };
  var CHK_LBL = { wait: '', check: 'checking…', no: 'not here', slow: 'too slow', ok: 'playing', skip: 'not needed', open: 'opened', hard: 'subtitles in the picture', start: 'starting…', fail: 'did not play here' };
  function chkPaint() {
    var el = $('chk'); if (!el) return;
    var rows = chk.rows, last = -1, i;
    for (i = 0; i < rows.length; i++) if (rows[i].s !== 'wait' && rows[i].s !== 'skip') last = i;
    var upto = Math.min(rows.length, Math.max(last + (chk.on ? 4 : 2), 5)), done = 0;
    for (i = 0; i < rows.length; i++) if (/^(no|slow|ok|open|hard|fail)$/.test(rows[i].s)) done++;
    var pct = chk.on ? Math.round(100 * done / Math.max(1, rows.length)) : 100;
    var h = '<div class="ck-over">Auto · SourceIQ</div><div class="ck-head">' + esc(chk.title) + '<span class="ck-cnt">' + (chk.on ? done + ' of ' + rows.length + ' checked' : '') + '</span></div>'
      + '<div class="ck-bar"><i style="width:' + pct + '%"></i></div>';
    for (i = 0; i < upto; i++) {
      if (rows[i].s === 'check' || rows[i].s === 'start') { if (!rows[i].t0) rows[i].t0 = Date.now(); } else rows[i].t0 = 0;
      var sec = rows[i].t0 ? Math.floor((Date.now() - rows[i].t0) / 1000) : 0;          // a counter, so a slow check never looks frozen
      h += '<div class="ck-row ck-' + rows[i].s + '"><i></i><span>' + esc(rows[i].n) + '</span><b>' + CHK_LBL[rows[i].s] + (sec >= 2 ? ' ' + sec + 's' : '') + '</b></div>';
    }
    if (rows.length > upto) h += '<div class="ck-more">+' + (rows.length - upto) + ' more</div>';
    if (chk.msg) h += '<div class="ck-msg">' + esc(chk.msg) + '</div>';
    el.innerHTML = h;
  }
  function chkOpen(kind, title, names) {
    clearTimeout(chk.hide); clearInterval(chk.iv);
    chk.playKey = null; chk.on = true; chk.kind = kind; chk.title = title; chk.msg = ''; chk.rows = names.map(function (n) { return { n: n, s: 'wait' }; });
    $('chk').className = 'show'; chkPaint();
  }
  function chkRow(n) { for (var i = 0; i < chk.rows.length; i++) if (chk.rows[i].n === n) return chk.rows[i]; chk.rows.push({ n: n, s: 'wait' }); return chk.rows[chk.rows.length - 1]; }
  function chkSet(n, st) { if (!chk.on) return; chkRow(n).s = st; chkPaint(); }
  function chkDone(msg, ok) {
    if (!chk.on) return;
    chk.on = false; clearInterval(chk.iv); chk.title = ok ? 'Source found' : 'Nothing found';
    chk.rows.forEach(function (r) { if (r.s === 'check' || (ok && r.s === 'wait')) r.s = ok ? 'skip' : 'no'; });
    chk.msg = msg || ''; chkPaint();
    $('chk').className = 'show' + (ok ? ' done' : '');
    chk.hide = setTimeout(function () { $('chk').className = ''; }, ok ? 1800 : 2600);
  }
  function chkClose() { chk.on = false; clearTimeout(chk.hide); clearInterval(chk.iv); if ($('chk')) $('chk').className = ''; }
  function chkTrace(trace, winner) {                                              // anime: what each source answered, from the backend
    (trace || []).forEach(function (t) {
      var n = SRC_NAMES[t.k] || t.k;
      if (t.k === winner) chkSet(n, 'ok');
      else if (t.kind === 'cancelled') chkSet(n, 'skip');
      else if (t.kind === 'budget') chkSet(n, 'wait');                            // not reached this round: the next round asks it
      else if (!t.ok) chkSet(n, t.kind === 'timeout' ? 'slow' : 'no');
    });
  }
  function chkAnimeStart(keepVia) {                                               // rows appear as the backend starts them: two at once, then one more every 1.2 s
    if (!chk.on || chk.kind !== 'anime' || !keepVia) chkOpen('anime', 'Checking sources', iqOrder().split(',').map(function (k) { return SRC_NAMES[k] || k; }));
    chk.title = 'Checking sources';
    (state.srcSkip || []).forEach(function (k) { var r = chkRow(SRC_NAMES[k] || k); if (r.s === 'start' || r.s === 'ok') r.s = 'fail'; else if (r.s === 'wait' || r.s === 'check') r.s = 'no'; });     // a stream that was found but did not play here
    function next() { for (var i = 0; i < chk.rows.length; i++) if (chk.rows[i].s === 'wait') { chk.rows[i].s = 'check'; chkPaint(); return; } clearInterval(chk.iv); }
    clearInterval(chk.iv); next(); next(); chk.iv = setInterval(function () { if (chk.on && chk.kind === 'anime') next(); else clearInterval(chk.iv); }, 1200);
  }
  function chkMovieTick() {                                                       // movies: the current player is checked until it reports the video's length
    if (!chk.on || chk.kind !== 'movie' || !state.embed) return;
    var r = chk.rows[state.embedIdx || 0]; if (!r) return;
    if (state.cin && (state.cin.d > 0 || state.embedMoved)) { r.s = 'ok'; srvOk(curKey()); chkDone('Playing on ' + r.n, true); return; }
    chk.tk2 = (chk.tk2 || 0) + 1; if (chk.tk2 % 2 === 0) chkPaint();                  // the seconds counter, once a second
  }
  function chkMovieStart(i) {                                                     // called by startEmbed: the players before this one did not have it
    if (!chk.on || chk.kind !== 'movie') return;
    chk.rows.forEach(function (r, j) { if (j < i && r.s !== 'ok') r.s = 'no'; });
    if (chk.rows[i]) chk.rows[i].s = 'check';
    chkPaint();
    clearInterval(chk.iv); chk.iv = setInterval(chkMovieTick, 500);
  }

  function play(a, ep, startAt, keepVia, skip) {
    if (!keepVia && isVid(a) && ANI_LINK[a.id]) { var an = ANI_LINK[a.id], ap = progOf(an); return play(an, ap ? ap.ep : 1, ap ? ap.time : 0); }   // v1.56: an anime from the movie / TV catalogue plays as anime
    if (!keepVia && isVid(a) && ANI_LINK[a.id] === undefined && !a.direct && !a.magnet) { animeCheck(a).then(function (m) { ANI_LINK[a.id] = m; play(a, ep, startAt); }); return; }
    var tk = ++state.token, movie = isVid(a);
    if (typeof stopTrailerBg === 'function') stopTrailerBg();
    abortSources(); hideOldEng();                                                               // the previous lookup is not needed any more
    state.srcSkip = skip || [];                                                   // sources already tried for this episode
    if (!keepVia) { state.dubFailed = false; state.preRetried = false; state.oldTry = false; state.liteSkip = []; state.liteOnly = ''; state.capTried = false; state.hardFb = null; chkClose(); }
    if (!keepVia && state.via && state.anime && state.anime.id !== a.id) state.via = 'auto';
    state.anime = a; state.ep = ep; state.view = 'player'; state.skip = null; hideEmbed();
    if (state.os.key !== osKey()) state.os = newOs(osKey());
    $('player').className = ''; $('player').setAttribute('data-kind', movie ? a.kind : 'anime');
    $('skipBtn').className = 'skipbtn hidden';
    if ($('pSub')) $('pSub').textContent = '';
    $('pTitle').textContent = a.kind === 'movie' ? a.title : isTv(a) ? a.title + ' — ' + epLabel(a, ep) : a.title + ' — Episode ' + ep;
    if (isTv(a)) loadTvMeta(a).catch(function () {});
    stopVideo();
    var pr = progOf(a);
    if (startAt == null) startAt = pr && pr.ep === ep ? pr.time : 0;
    if (!keepVia && !a.direct && !a.magnet) { addHist(a, ep); autoStatus(a, ep, false); }
    if (window.AVP && AVP.prefer) AVP.prefer(!!a.direct);                                  // a typed-in address: the Samsung player first (it has no cross-origin limits and plays HLS, TS, MP4, MKV)
    $('player').setAttribute('data-direct', a.direct ? '1' : '');
    if (a.magnet) { state.liteList = []; state.liteChosen = null; magnetStart(a, tk, startAt || 0); return; }       // Magnet Player
    if (a.direct) { state.liteList = []; state.liteChosen = null; if ($('pSub')) $('pSub').textContent = 'Direct stream'; pmsg('Opening the stream…', true); startVideo(directSrc(a.direct, a.directRef), startAt || 0, tk); return; }
    pmsg(movie ? 'Finding a stream…' : state.srcSkip.length ? 'Trying more sources… (' + state.srcSkip.length + ' checked)' : 'Finding an English-subbed stream…', true);
    state.srcCtl = !movie && window.AbortController ? new AbortController() : null;                  // Tizen 4 has no AbortController: stale answers are ignored instead
    var usedPre = false;
    if (ED_LITE && !movie) { pmsg('Not available in AniUltimatium Lite.   Back: leave', false); return; }
    if (!movie && state.via === 'capella') { capellaPlay(a, ep, startAt); return; }
    if (movie && !ED_LITE && state.mvia === 'mollymax' && !isTv(a)) { mollyStart(a, tk, startAt); return; }     // MollyMax: films only        // Capella (BeamCube) picked in the Source menu: its player, keyed by AniList id
    if (!movie && !ED_LITE && (!state.via || state.via === 'auto')) chkAnimeStart(keepVia);        // Auto: the checking-sources card
    var lp = ED_LITE ? litePick() : null;
    if (ED_LITE && !lp) { pmsg('None of your add-ons gives streams yet.   Settings → Extra sources → Add-ons: add one such as Torrentio or MediaFusion, or sign in to Stremio from your phone.   Back: leave', false); return; }
    if (lp && lp.url) toast('Source: ' + lp.name);
    var lonly = state.liteOnly || ''; state.liteOnly = '';
    var req = ED_LITE ? api(ext({ action: 'lite_sources', id: a.id, quality: state.mq !== 'auto' ? state.mq : '', addons: addonsParam(), names: addonNamesParam(), pick: lp.url, strict: String(state.mvia || '').indexOf('u:') === 0 ? 1 : 0, skip: (state.liteSkip || []).join(','), only: lonly, p2p: p2pOn() ? 1 : 0 }, isTv(a) ? { type: 'series', s: tvS(ep), e: tvE(ep) } : {}), { headers: debridHdr() })
      : movie ? cmTmdb(a).then(function (tm) { return api(ext({ action: 'movie_sources', tmdb: tm, via: isTv(a) && state.mvia === 'archive' ? 'auto' : state.mvia || 'auto', id: a.id, title: a.title, year: a.year || '', quality: state.mq !== 'auto' ? state.mq : '', t: startAt > 5 ? Math.floor(startAt) : '', addons: state.mvia === 'addon' ? addonsParam() : '', cinepro: state.mvia === 'addon' ? cineproUrl() : '' },
        isTv(a) ? { type: 'series', s: tvS(ep), e: tvE(ep) } : {}), { headers: debridHdr() }); })
      : (function () { var pre = takePrefetch(a, ep); if (pre) { usedPre = true; return pre; } var sp = sourceParams(a, ep); sp.skip = state.srcSkip.join(','); return api(sp, { signal: state.srcCtl && state.srcCtl.signal }); })();
    req.then(function (d) {
      if (tk !== state.token) return;
      if (!movie && d.trace) iq.recordTrace(d.trace);                             // which sources answered / failed / timed out, as seen by the backend
      if (!movie && d.hardsub && d.key && subRep() && !state.hardFb && (!state.via || state.via === 'auto') && !ED_LITE && state.srcSkip.length < 10) {   // subtitles burned into the picture (cannot be synced or replaced): another source first, this one if nothing else has it
        state.hardFb = d; if (chk.on && chk.kind === 'anime') { chkTrace(d.trace); chkSet(SRC_NAMES[d.key] || d.key, 'hard'); }
        return play(a, ep, startAt, true, state.srcSkip.concat([d.key]));
      }
      if (!movie && chk.on && chk.kind === 'anime') { chkTrace(d.trace, d.key); if (d.key) chkSet(SRC_NAMES[d.key] || d.key, 'start'); clearInterval(chk.iv); chk.rows.forEach(function (r) { if (r.s === 'check') r.s = 'wait'; }); chk.title = 'Starting ' + (SRC_NAMES[d.key] || d.key || 'the stream'); chk.playKey = d.key; chkPaint(); }     // the tick comes when the picture really plays on this TV
      if (usedPre) d.pre = true;
      if (movie && d.addonError && state.mvia === 'addon') toast('Your add-ons: ' + (/Unexpected token|not valid JSON|<!DOCTYPE|HTTP 40[13]/i.test(d.addonError) ? 'an add-on\u2019s server sent a web page instead of streams (it may be down or blocking us). Using the players instead.' : d.addonError));   // Auto never asks add-ons (v1.54)
      if (movie) state.thMode = false;
      if (ED_LITE) { state.liteList = d.list || []; state.liteChosen = d.chosen || null; state.litePer = d.perAddon || []; paintLiteInfo(d);
        if (d.unverified) toast('Could not check this source from the server: trying it on the TV'); }
      if (movie && d.mode === 'p2p' && d.torrents && d.torrents.length) {             // P2P: torrent-only title, played through the viewer's own streaming server (Stremio service), never ours
        var srv = p2pServer();
        if (!srv) {                                                                        // no streaming server: P2P inside this page (WebTorrent), where the browser allows it
          if (!wtOk()) throw new Error('This title is only shared peer-to-peer. This device cannot do P2P inside the app: add a debrid service, or a P2P streaming server (the Stremio service on your computer, e.g. http://192.168.1.20:11470) in Settings → Extra sources');
          return wtStart(d.torrents, 0, d.subtitles || [], tk, startAt);
        }
        var t0 = d.torrents[0]; d = { url: srv + '/' + t0.infoHash + '/' + (t0.fileIdx >= 0 ? t0.fileIdx : (srv === BUILTIN_P2P ? 'auto' : 0)), mp4: true, headers: {}, subtitles: d.subtitles || [], quality: t0.q ? t0.q + 'p' : 'P2P', matched: 'P2P: ' + (t0.name || 'torrent'), provider: 'p2p' };
      }
      if (movie && d.mode === 'embed' && d.embeds && d.embeds.length) {
        var elist = embedOrder(d.embeds);
        if (state.mvia === 'custom') { var cu = customUrl(d, a, ep); if (cu) elist = [{ key: 'custom', name: customSrc().name, url: cu }].concat(elist); else toast('The custom player needs a TMDB id this title does not have — using another source'); }
        state.embeds = elist; state.embedIdx = 0;
        if (OLD_ENGINE && !state.oldTry) { showOldEng(false); return; }          // this TV cannot run the hosted players: say so instead of hanging on "fetching media"
        if (tvPlayerPage(elist[0], a, ep)) return;                                // Eclipse on a TV app: the website's TV player page, with all of Streambert's players as channels
        if (!state.mvia || state.mvia === 'auto') chkOpen('movie', 'Checking servers', elist.map(function (x) { return x.key === 'custom' ? x.name : srvName(x.name); }));
        startEmbed(elist[0].url, elist[0].key === 'custom' ? elist[0].name : null); return;
      }
      if (!d.url) throw new Error(d.error || 'No stream found');
      startVideo(d, startAt, tk);
      if (!(d.subtitles && d.subtitles.length) && !d.hardsub) osFetchList(function () { if (tk === state.token) subAuto(); });   // OpenSubtitles automatically
      if (d.skip) state.skip = d.skip;                                              // the source's own intro/outro times
      var spk = partFor(a, ep); if (!movie && spk.a.mal) api({ action: 'skip', mal: spk.a.mal, ep: spk.ep }).then(function (sk) { if (tk === state.token && sk && (sk.op || sk.ed)) state.skip = sk; }).catch(function () {});
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return;
      if (tk === state.token && !movie && e.data && e.data.trace) { iq.recordTrace(e.data.trace); chkTrace(e.data.trace); }
      if (tk === state.token && !movie && e.nojson && e.status >= 500 && state.srcSkip.length < 3) {   // the backend call died without an answer (e.g. Cloudflare CPU limit): drop the lead source and ask again
        var lead = iqOrder().split(',').filter(function (k) { return state.srcSkip.indexOf(k) < 0; })[0];
        if (lead && (!state.via || state.via === 'auto')) { iq.recordTrace([{ k: lead, ok: false, ms: 0, kind: 'fail' }]); return play(a, ep, startAt, true, state.srcSkip.concat([lead])); }
      }
      if (tk === state.token && !movie && e.data && e.data.retry && e.data.skip && state.srcSkip.length < 12) {   // server ran out of its per-call budget: continue with the remaining sources
        return play(a, ep, startAt, true, String(e.data.skip).split(','));
      }
      if (tk === state.token && !movie && state.audioPref === 'dub' && !state.dubFailed) {   // no English dub here: fall back to Japanese audio
        state.dubFailed = true; state.audioPref = 'sub'; toast('No English dub for this episode — using Japanese audio');
        return play(a, ep, startAt, true);
      }
      if (ED_LITE && e && e.data && e.data.perAddon) state.litePer = e.data.perAddon;
      if (tk === state.token && !movie && state.hardFb) {                            // nothing without burned-in subtitles: play the one found first
        var hf = state.hardFb; state.hardFb = null; state.hardUsed = true;
        if (chk.on) { chkSet(SRC_NAMES[hf.key] || hf.key, 'start'); chk.title = 'Starting ' + (SRC_NAMES[hf.key] || hf.key) + ' (subtitles in the picture)'; chk.playKey = hf.key; chkPaint(); }
        startVideo(hf, startAt, tk); if (hf.skip) state.skip = hf.skip; return;
      }
      if (tk === state.token && !movie && !ED_LITE && !state.capTried && e.status === 502 && /^\d+$/.test(String(a.id))) {   // no anime source has it: Capella (BeamCube) as the last resort, if it lists the episode
        state.capTried = true; pmsg('Trying Capella…', true); chkSet('Capella', 'check');
        var cpk = partFor(a, ep); return fetch(BCU + '/embed/anime/' + cpk.a.id + '/' + cpk.ep + '.json').then(function (r) { return r.json(); }).then(function (j) {
          if (tk !== state.token) return;
          if (j && j.available) { chkSet('Capella', 'ok'); chkDone('Playing on Capella', true); toast('Playing with Capella'); capellaPlay(a, ep, startAt); }
          else { chkDone('No source has this episode', false); state.playFail = true; state.failAt = startAt || 0; pmsg('Could not start playback: ' + e.message + '.   OK: try again   ·   Up: choose another source   ·   Back: leave', false); }
        }).catch(function () { if (tk === state.token) { state.playFail = true; pmsg('Could not start playback: ' + e.message + '.   OK: try again   ·   Up: choose another source   ·   Back: leave', false); } });
      }
      if (tk === state.token) chkDone('No source has this episode', false);
      if (tk === state.token) { state.playFail = true; state.failAt = startAt || 0; pmsg('Could not start playback: ' + e.message + (ED_LITE ? litePerText() : '') + '.   OK: try again   ·   Up: choose another source   ·   Back: leave', false); }
    });
  }
  // Capella for anime: BeamCube's player by AniList id and episode (English subtitles, our accent colour, no episode list / auto-next of its own: the app moves on).
  // On the TV apps it opens on the TV player page (its "frame-ancestors *" does not cover a local page); hosted players need a 2020+ browser.
  function capellaPlay(a, ep, startAt) {
    var cpp = partFor(a, ep), url = BCU + '/embed/anime/' + encodeURIComponent(cpp.a.id) + '/' + cpp.ep + '?autoplay=1&sub=en&color=ff3d7f&next=0&episodes=0' + (startAt > 5 ? '&start=' + Math.floor(startAt) : '');
    var e = { key: 'beamcube', name: 'BeamCube', url: url, feeds: [['Capella', url]] };
    state.embeds = [e]; state.embedIdx = 0;
    if (OLD_ENGINE && !state.oldTry) { showOldEng(false); return; }
    if (tvPlayerPage(e, a, ep)) return;
    startEmbed(url);
  }
  // Sponsor pre-roll (public/sponsor.js): one labelled video before a title, anime once per session, movies / TV once per different title; retries and source switches never show another
  var play0 = play;
  play = function (a, ep, startAt, keepVia, skip) {
    if (!keepVia && !(skip && skip.length) && EA.sponsor && EA.sponsor.wants(a)) { EA.sponsor.preroll(a, function (go) { if (go) play0(a, ep, startAt, keepVia, skip); }); return; }
    return play0(a, ep, startAt, keepVia, skip);
  };
  // ---- Old TV engines (Tizen 4/5/5.5/6): the hosted movie/TV players are written for 2020+ browsers and do not run there ----
  function showOldEng(failed) {
    pmsg('', false);
    var b = $('oldEng'), has = hasExtra(), tz = CHROME_V >= 76 ? '6' : CHROME_V >= 69 ? '5.5' : CHROME_V >= 63 ? '5' : '4';
    b.innerHTML = '<h3>' + (failed ? 'The player did not start on this TV' : 'This TV\'s browser is too old for these players') + '</h3>' +
      '<p>The hosted movie and TV players need a 2020 or newer browser. This TV has Chromium ' + (CHROME_V || '56') + ' (Tizen ' + tz + '), which cannot run them.</p>' +
      '<p>' + (has ? 'Your extra sources had no stream for this title.' : 'You can still watch here: add a <b>Stremio / Nuvio add-on</b> address below (or a debrid service in Settings → Extra sources). It gives us a plain video file that plays in our own player, which this TV can run.') + '</p>' +
      '<input id="oeUrl" class="focusable" type="text" placeholder="https://your-addon.example/manifest.json" value="" autocomplete="off" spellcheck="false">' +
      '<div class="setrow"><button id="oeSave" class="btn primary focusable">Save add-on and play</button><button id="oeTry" class="btn focusable">' + (failed ? 'Try the next player' : 'Try the player anyway') + '</button></div>' +
      '<p class="hint">Up / Down to move · OK to type or press · Back to return. Public-domain films and all anime play normally.</p>';
    b.className = ''; state.oldEng = { failed: failed }; setFocus($('oeUrl'));
  }
  function hideOldEng() { $('oldEng').className = 'hidden'; state.oldEng = null; }
  function oldEngGo(useAddon) {
    var failed = state.oldEng && state.oldEng.failed;
    if (useAddon) {
      var u = $('oeUrl').value.trim();
      if (!/^(https?|stremio):\/\/\S+$/i.test(u)) { toast('Enter the add-on address first (it starts with https://)'); setFocus($('oeUrl')); return; }
      addAddon(u, hostOf(u)); state.mvia = 'addon'; store.set('ea_msrc', 'addon'); hideOldEng(); play(state.anime, state.ep, 0, true); return;
    }
    var list = state.embeds || [], i = failed ? (state.embedIdx || 0) + 1 : (state.embedIdx || 0);
    hideOldEng();
    if (!list[i]) { pmsg('None of the players started on this TV. Press Back to return.', false); return; }
    state.embedIdx = i; state.oldTry = true; startEmbed(list[i].url);
  }
  function oldEngKey(e) {
    var k = e.keyCode, ids = ['oeUrl', 'oeSave', 'oeTry'], cur = state.focusEl ? ids.indexOf(state.focusEl.id) : -1;
    if (isBackKey(k) || k === KEY.STOP) { e.preventDefault(); state.lastBack = Date.now(); hideOldEng(); closePlayer(); return; }
    if (k === KEY.UP || k === KEY.DOWN) { e.preventDefault(); setFocus($(ids[Math.max(0, Math.min(2, (cur < 0 ? 0 : cur) + (k === KEY.DOWN ? 1 : -1)))])); return; }
    if (cur === 0) { if (k === KEY.ENTER && !(document.activeElement && document.activeElement.tagName === 'INPUT')) { e.preventDefault(); $('oeUrl').focus(); } return; }   // OK opens the TV keyboard; while typing, keys go to it
    if (k === KEY.ENTER) { e.preventDefault(); if (cur === 1) oldEngGo(true); else oldEngGo(false); }
  }
  // ---- The TV player page (public/player.html, on the website): the TV apps run from a local file, where many hosted players refuse to load (frame-ancestors) or miss
  // their referrer. That page frames them over https, draws a pointer the remote drives, and CH+/CH- (or Red/Green) switches players; Back returns here.
  // Used for Eclipse (Streambert's players) and Perseus (cinextma's players) on the Samsung and Android TV apps; in a web browser they play in the normal frame.
  var TV_PAGE = { streambert: 1, cinextma: 1, beamcube: 1 };                                   // Eclipse (Streambert) and Perseus (cinextma): many players, one channel list
  function onTvApp() { return !/^https?:$/.test(location.protocol); }
  function tvPlayerPage(e, a, ep) {
    if (!e || !TV_PAGE[e.key] || !onTvApp() || !(e.feeds && e.feeds.length)) return false;
    var title = tname(a) + (isTv(a) ? ' · S' + tvS(ep) + ' E' + tvE(ep) : !isVid(a) ? ' · Episode ' + ep : '');
    addHist(a, ep);                                                                 // it leaves this page: remember it in History first
    closePlayer();
    location.href = VERCEL_API_URL.replace(/\/+$/, '') + '/player.html?f=' + encodeURIComponent(JSON.stringify(e.feeds.slice(0, 40))) + '&i=0&t=' + encodeURIComponent(title);
    return true;
  }
  // Hosted embed player (iframe). Used for movies when no direct file exists; Back always exits.
  var EMBED_NAMES = [[/embed\.beamcube\.top/, 'BeamCube'], [/vsembed\.su|vidnest|vidrift|vidlove/, 'Streambert'], [/vidking|autoembed\.co|filmku|vidsrc\.(cc|to|icu)|vidlink\.pro\/[^?]*\?primaryColor=(006fee|f5a524)/, 'Cinextma'], [/vidfast/, 'VidFast'], [/videasy/, 'Videasy'], [/cinesrc/, 'CineSrc'], [/vidlink/, 'VidLink'], [/2embed/, '2Embed'], [/multiembed|streamingnow/, 'SuperEmbed'],
                     [/vidsrc\.mov/, 'VidSrc.mov'], [/bingeapi/, 'BingeAPI'], [/vidzee/, 'VidZee'], [/vidrock/, 'VidRock'], [/111movies/, '111Movies'], [/cinemaos/, 'CinemaOS'], [/nontongo/, 'NontonGo'], [/rivestream/, 'Rive'], [/vidsrc\.su/, 'VidSrc.su'], [/embed\.su/, 'Embed.su'], [/moviesapi\.club/, 'MoviesAPI']];
  function embedNameOf(url) { for (var i = 0; i < EMBED_NAMES.length; i++) if (EMBED_NAMES[i][0].test(url)) return EMBED_NAMES[i][1]; return 'VidCore'; }
  // Hosted players run WITHOUT a sandbox: nearly all of them detect the sandbox attribute and stop with a "sandbox not allowed" message, so the popup-blocking sandbox was removed.
  // Pop-ups and whole-app redirects are still refused by the Android app itself (MainActivity); in a web browser the browser's own pop-up blocker applies.
  function startEmbed(url, customName) {
    if (!customName && /^https:\/\/embed\.beamcube\.top\//.test(url) && subRep() && state.bcChecked !== url) {   // Capella: its own subtitles off when AniUltimatium has synced ones for this title
      var bt0 = state.token, fin = false; state.bcChecked = url; pmsg('Loading player…', true);
      var go = function () {
        if (fin || bt0 !== state.token) return; fin = true;
        var pref = store.get('ea_sublang', 'en'), has = itemsOf(pref === 'off' ? 'en' : pref, 'os').length > 0;
        var u = !has ? url : /[?&]sub=/.test(url) ? url.replace(/([?&])sub=[^&]*/, '$1sub=off') : url + (url.indexOf('?') >= 0 ? '&' : '?') + 'sub=off';
        state.bcChecked = u; startEmbed(u, customName);
      };
      osFetchList(go); setTimeout(go, 2500); return;
    }
    stopVideo();
    state.mclock = null; state.embed = true; state.embedKind = !customName && /cinesrc\.st/.test(url) ? 'cinesrc' : !customName && /^https:\/\/embed\.beamcube\.top\//.test(url) ? 'beamcube' : 'vidcore';   // 'vidcore' = the VidCore/VidFast/Videasy message API (a custom player is treated the same way)
    state.embedName = customName || embedNameOf(url);
    if ($('pSub')) $('pSub').textContent = 'Server: ' + srvName(state.embedName);
    state.cin = { t: 0, d: 0, paused: true, stamp: performance.now(), live: false };
    state.vcNoCmd = false; state.vcChk = null; state.embedHeard = false;
    chkMovieStart(state.embedIdx || 0);
    if (!customName && state.embedKind === 'beamcube' && (!state.mvia || state.mvia === 'auto') && state.embeds && state.embeds[(state.embedIdx || 0) + 1]) {   // Capella in Auto: ask BeamCube first whether it has the title
      var bt = state.token, bi = state.embedIdx || 0;
      fetch(url.split('?')[0] + '.json').then(function (r) { return r.json(); }).then(function (j) {
        if (bt !== state.token || !state.embed || (state.embedIdx || 0) !== bi || !j || j.available !== false) return;
        state.embedIdx = bi + 1; startEmbed(state.embeds[bi + 1].url);
      }).catch(function () {});
    }
    var f = $('embedFrame');
    f.className = 'show';
    f.removeAttribute('sandbox');                                                  // never sandboxed (see above); an old attribute is cleared before the address is set
    f.src = url;
    pmsg('Loading player… (press Enter to focus it, Back to exit)', true);
    f.onload = function () {
      if (state.embed) pmsg('', false);
      var ot = state.token, oi = state.embedIdx || 0;
      if (chk.on && chk.kind === 'movie' && !/^(CineSrc|VidFast|VidCore|Videasy|BeamCube)$/.test(state.embedName)) setTimeout(function () {   // this player never reports back: it cannot be checked
        if (ot !== state.token || !chk.on || chk.kind !== 'movie' || (state.embedIdx || 0) !== oi || state.embedHeard) return;
        var r = chk.rows[oi]; if (r) r.s = 'open';
        chkDone(srvName(state.embedName) + ' opened. It cannot be checked from here: if it shows nothing, press Up, then Server', true);
      }, 2500);
    };
    $('player').setAttribute('data-embed', '1');
    $('embedCtl').className = '';                    // bottom control bar: Down opens it
    state.ebar = { open: false, idx: 2 };
    clearInterval(state.ebarTick); state.ebarTick = setInterval(paintEbar, 500);
    clearInterval(state.vcPoll); if (state.embedKind === 'vidcore') state.vcPoll = setInterval(function () { cinSend('getStatus'); }, 2000);
    setTimeout(function () { if (state.embed) pmsg('', false); }, 6000);
    var etk = state.token; clearTimeout(state.embedDog);                  // watchdog: a player that never says a word did not start
    state.embedDog = setTimeout(function () {
      if (etk !== state.token || !state.embed || state.embedHeard) return;
      if (OLD_ENGINE) { hideEmbed(); showOldEng(true); }
      else if (/^(CineSrc|VidFast|VidCore|Videasy|BeamCube)$/.test(state.embedName) && state.embeds && state.embeds[(state.embedIdx || 0) + 1]) {         // these players always report back: silence means a dead player, so move on
        srvFail(curKey()); state.embedIdx = (state.embedIdx || 0) + 1; var nx = state.embeds[state.embedIdx]; toast(srvName(state.embedName) + ' did not load — trying ' + srvName(nx.name)); startEmbed(nx.url);
      }
      else toast('Player not responding? Press Up, then Server, to try another server');
    }, OLD_ENGINE ? 20000 : /^(CineSrc|VidFast|VidCore|Videasy|BeamCube)$/.test(state.embedName) && (!state.mvia || state.mvia === 'auto') ? (IS_TV ? 12000 : 10000) : 30000);      // v1.55: a talking player silent for 10 s did not load (CineSrc's 500s)
    // Auto: a player that answers but never gets the film moving (stuck on its loading circle) is replaced after 1 minute (CineSrc: 2.5 minutes, it is slow to start) by the next server in the list. This is not a failure: nothing is recorded against the server.
    // "Moving" = its playback clock went forward; players that never report their clock cannot be judged, so they are left alone (Source menu to change).
    clearTimeout(state.embedStall); clearInterval(state.embedMoveIv);
    state.embedMoved = false; state.embedLastT = null;
    state.embedMoveIv = setInterval(function () {
      var t = state.cin ? +state.cin.t || 0 : 0;
      if (state.embedLastT !== null && t > state.embedLastT + 0.5) state.embedMoved = true;
      state.embedLastT = t;
    }, 1000);
    var stallMs = 60000;
    clearTimeout(state.embedNoVid);                                                   // Auto: a player that talks but has not found the video (no length reported) in 20 s (25 s on TVs) does not have it: next server (v1.54)
    if (/^(CineSrc|VidFast|VidCore|Videasy|BeamCube)$/.test(state.embedName) && (!state.mvia || state.mvia === 'auto') && !OLD_ENGINE) state.embedNoVid = setTimeout(function () {
      if (etk !== state.token || !state.embed || (state.cin && state.cin.d > 0) || state.embedMoved) return;
      var nv = state.embeds && state.embeds[(state.embedIdx || 0) + 1];
      if (!nv) { if (chk.on) { var lr = chk.rows[state.embedIdx || 0]; if (lr) lr.s = 'no'; chkDone('No server has found this title yet. Press Up, then Server, to pick one', false); } return; }
      srvFail(curKey()); state.embedIdx = (state.embedIdx || 0) + 1; toast(srvName(state.embedName) + ' did not find the video — trying ' + srvName(nv.name)); startEmbed(nv.url);
    }, IS_TV ? 25000 : 20000);
    state.embedStall = setTimeout(function () {
      if (etk !== state.token || !state.embed || state.embedMoved || OLD_ENGINE) return;
      if (state.mvia && state.mvia !== 'auto') return;                                 // a source the viewer picked is kept
      if (!state.embedHeard) return;                                                   // silent players: the 30 s watchdog above handles the ones that should talk
      var nx = state.embeds && state.embeds[(state.embedIdx || 0) + 1];
      if (!nx) { toast(srvName(state.embedName) + ' is still not playing — press Up, then Server, to pick another'); return; }
      srvFail(curKey()); state.embedIdx = (state.embedIdx || 0) + 1; toast(srvName(state.embedName) + ' did not start in 1 minute — trying ' + srvName(nx.name)); startEmbed(nx.url);
    }, stallMs);
    startSubLoop();                                  // OpenSubtitles overlay, locked to the player clock
    osFetchList(function () { subAuto(); });
  }
  function hideEmbed() {
    state.mclock = null; state.embed = false; state.embedKind = null; $('player').removeAttribute('data-embed');
    $('embedSubs').textContent = ''; $('embedCtl').className = 'hidden'; state.ebar = { open: false, idx: 2 };
    clearInterval(state.ebarTick); clearInterval(state.vcPoll); clearTimeout(state.ebarHide); clearTimeout(state.embedDog); clearTimeout(state.embedStall); clearTimeout(state.embedNoVid); clearInterval(state.embedMoveIv);
    var f = $('embedFrame');
    if (f.className !== '') { f.className = ''; f.removeAttribute('src'); }
  }
  function clearTracks() {
    while (video.firstChild) video.removeChild(video.firstChild);
    state.trackUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
    state.trackUrls = [];
  }
  // Start at the best quality the connection can sustain (hls.js default starts low)
  function newHls() {
    var h = new Hls({ maxBufferLength: 45, maxMaxBufferLength: 90, backBufferLength: 60, abrEwmaDefaultEstimate: 10000000, startLevel: -1, capLevelToPlayerSize: false,
                      manifestLoadingMaxRetry: 4, levelLoadingMaxRetry: 4, fragLoadingMaxRetry: 6, fragLoadingRetryDelay: 600 });
    h.on(Hls.Events.MANIFEST_PARSED, function () { applyQualityPref(); setQualityLabel(); });
    h.on(Hls.Events.AUDIO_TRACKS_UPDATED, function () { var i = hlsAudio(state.audioPref === 'dub' ? 'dub' : 'sub'); if (i >= 0 && h.audioTrack !== i) h.audioTrack = i; if (state.menuOpen) renderMenu(); });
    h.on(Hls.Events.LEVEL_SWITCHED, function () { setQualityLabel(); });
    return h;
  }
  // ---- Anime4K (public/a4k.js): "2160p (Anime4K)" in the Quality menu upscales the anime picture x2 on the GPU. Anime only, our own player only (not
  // Samsung AVPlay, whose picture is behind the page, and not the hosted movie players). A picture from another site without CORS is switched to our relay
  // (CORS-open) once; a device that cannot keep up turns it off by itself and says so. The choice is remembered with the other qualities (ea_q = 'a4k').
  function topLevel(h) { var b = 0; h.levels.forEach(function (l, i) { if (l.height > h.levels[b].height || (l.height === h.levels[b].height && l.bitrate > h.levels[b].bitrate)) b = i; }); return b; }
  function a4kAvail() { return !!(window.A4K && A4K.available()) && !(window.AVP && AVP.use()) && !!state.anime && !isVid(state.anime) && !state.embed; }
  function a4kOff(keepWait) {
    if (!keepWait) state.a4kWait = false;
    if (state.a4k) { try { state.a4k.stop(); } catch (e) { /* ignore */ } state.a4k = null; setQualityLabel(); }
  }
  function a4kOn(quiet) {
    if (!a4kAvail()) { if (!quiet) toast('Anime4K is not available with this player'); return; }
    a4kOff(true);
    if (video.readyState < 2 || !video.videoWidth) {                             // no picture yet: start as soon as there is one
      state.a4kWait = true;
      video.addEventListener('loadeddata', function once() { video.removeEventListener('loadeddata', once); if (state.a4kWait) a4kOn(quiet); });
      return;
    }
    state.a4kWait = false;
    try {
      state.a4k = A4K.start(video, video.parentNode, { onError: function (kind, msg) { state.a4k = null; a4kFail(kind, msg); } });
      if (state.a4k && state.a4k.stopped) state.a4k = null;
      else if (!quiet) toast('Anime4K on · upscaling to ' + state.a4k.height + 'p');
    } catch (e) { state.a4k = null; a4kFail(e.kind, e.message); }
    setQualityLabel();
  }
  function a4kFail(kind, msg) {
    var d = state.src;
    if (kind === 'cors' && d && d.proxyUrl && !state.a4kRelay && !state.hls) {    // a file from another site the GPU may not read: the same file through our relay
      state.a4kRelay = true; var at = video.currentTime;
      video.crossOrigin = 'anonymous'; video.src = d.proxyUrl;
      video.onloadedmetadata = function () { if (at > 1) video.currentTime = at; };
      var pr = video.play(); if (pr && pr.catch) pr.catch(function () {});
      a4kOn(true); return;
    }
    if (kind === 'slow') store.set('ea_q', 'auto');                                // never start it again by itself on a device that cannot keep up
    toast('Anime4K is off: ' + (msg || 'it could not start on this device'));
    setQualityLabel();
  }
  function a4kAuto() { if (store.get('ea_q', 'auto') === 'a4k' && !state.a4k && !state.a4kWait && a4kAvail()) a4kOn(true); }
  // saved choice: 'auto' or a height (e.g. 1080). Locks to the best level <= that height.
  function applyQualityPref() {
    var movie = isVid(state.anime);
    var pref = movie ? store.get('ea_mq', 'auto') : store.get('ea_q', 'auto'), h = state.hls;
    if (pref === 'a4k') { if (h && h.levels && h.levels.length) h.currentLevel = topLevel(h); return; }       // Anime4K: starts on the best level once the picture plays (a4kAuto)
    if (pref !== 'auto') pref = parseInt(pref, 10) || 'auto';
    if (!h || !h.levels || pref === 'auto') return;
    var best = -1, bh = 0;
    h.levels.forEach(function (l, i) { if (l.height <= pref && l.height >= bh) { bh = l.height; best = i; } });
    if (best < 0) best = 0;
    h.currentLevel = best;
  }
  function qualityOptions() {
    var h = state.hls, d = state.src, out = [];
    if (h && h.levels && h.levels.length) {
      out.push({ label: 'Auto', pref: 'auto', apply: function () { h.currentLevel = -1; } });
      h.levels.map(function (l, i) { return { i: i, h: l.height, bw: l.bitrate }; })
        .sort(function (a, b) { return b.h - a.h || b.bw - a.bw; })
        .filter(function (x, k, arr) { return !k || arr[k - 1].h !== x.h; })
        .forEach(function (x) { out.push({ label: x.h + 'p', pref: x.h, apply: function () { h.currentLevel = x.i; } }); });
    } else if (d && d.qualities && d.qualities.length > 1) {
      d.qualities.forEach(function (q, i) {
        out.push({ label: q.label, pref: parseInt(q.label, 10) || 'auto', apply: function () {
          state.qIdx = i; var at = video.currentTime; video.src = q.url;
          var sv = store.get('ea_vol', null); if (sv) { try { video.volume = sv.v; video.muted = !!sv.m; } catch (e) {} }
    try { video.playbackRate = state.speed || 1; } catch (e) {}
    video.onloadedmetadata = function () { if (at > 1) video.currentTime = at; };
          var pr = video.play(); if (pr && pr.catch) pr.catch(function () {});
        } });
      });
    }
    if (a4kAvail()) {                                                          // 2160p (Anime4K): x2 upscale on the GPU (a4k.js); any other choice turns it off
      if (!out.length) out.push({ label: 'Original', pref: 'auto', apply: function () {} });
      out.forEach(function (o) { var f = o.apply; o.apply = function () { a4kOff(); f(); }; });
      out.push({ label: '2160p (Anime4K)', pref: 'a4k', apply: function () { if (h && h.levels && h.levels.length) h.currentLevel = topLevel(h); a4kOn(false); } });
    }
    return out;
  }
  function curQualityIndex(opts) {
    if (state.a4k || state.a4kWait) for (var j = 0; j < opts.length; j++) if (opts[j].pref === 'a4k') return j;
    var h = state.hls;
    if (h && h.levels && h.levels.length) {
      // hls.js: currentLevel = the level PLAYING now (changes only after the next fragment), loadLevel = the level asked for.
      // Reading currentLevel made the row lag one press behind, so Left/Right seemed stuck on the same quality.
      if (h.autoLevelEnabled) return 0;
      var lv = h.levels[h.loadLevel >= 0 ? h.loadLevel : h.currentLevel];
      for (var i = 1; i < opts.length; i++) if (lv && opts[i].label === lv.height + 'p') return i;
      return 0;
    }
    return state.qIdx || 0;
  }
  function setQualityLabel() {
    var b = document.querySelector('[data-act="menu"]'); if (!b) return;
    var opts = qualityOptions();
    if (state.a4k) { b.textContent = 'Anime4K ' + state.a4k.height + 'p'; return; }        // the real output size (x2 of the stream)
    if (!opts.length) { b.textContent = 'HD'; return; }
    var h = state.hls;
    if (h && h.levels && h.levels.length) {
      var auto = h.autoLevelEnabled, live = h.levels[auto ? (h.currentLevel >= 0 ? h.currentLevel : h.loadLevel) : (h.loadLevel >= 0 ? h.loadLevel : h.currentLevel)];
      b.textContent = (auto ? 'Auto ' : '') + (live ? live.height + 'p' : '');
    } else b.textContent = opts[curQualityIndex(opts)].label;
  }
  // ======================= Subtitles (OpenSubtitles) & CineSrc control =======================
  function parseVtt(text) {
    var cues = [], blocks = String(text).replace(/\r/g, '').split(/\n\n+/);
    function tm(x) { var m = x.match(/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (+('0.' + m[4])) : 0; }
    blocks.forEach(function (b) {
      var lines = b.split('\n'), i = 0;
      while (i < lines.length && lines[i].indexOf('-->') < 0) i++;
      if (i >= lines.length) return;
      var t = lines[i].split('-->');
      var txt = lines.slice(i + 1).join('\n').replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '').trim();
      if (txt) cues.push({ s: tm(t[0]), e: tm(t[1]), text: txt });
    });
    cues.sort(function (a, b) { return a.s - b.s; });
    return cues;
  }
  function vttTime(x) { x = Math.max(0, x); var h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), sec = x % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec.toFixed(3); }
  function cuesToVtt(cues, off) { return 'WEBVTT\n\n' + cues.map(function (c, i) { return (i + 1) + '\n' + vttTime(c.s + off) + ' --> ' + vttTime(c.e + off) + '\n' + c.text; }).join('\n\n') + '\n'; }
  // One subtitle model for every player: items = tracks shipped with the stream (any language) + OpenSubtitles (English / Japanese).
  // They are drawn by our own overlay, locked to the real playback clock (video.currentTime, or CineSrc's clock) — no native <track>
  // (which is what made subtitles unreliable), so sync is exact and works the same on TV, laptop and embeds.
  var LANG_NAMES = { en: 'English', ja: 'Japanese', ml: 'Malayalam', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', bn: 'Bengali', es: 'Spanish', pt: 'Portuguese', fr: 'French', de: 'German', ar: 'Arabic',
                     it: 'Italian', id: 'Indonesian', ru: 'Russian', ko: 'Korean', zh: 'Chinese', tr: 'Turkish', vi: 'Vietnamese', ms: 'Malay', fa: 'Persian', pl: 'Polish', nl: 'Dutch', th: 'Thai' };
  var LANG_ORDER = ['en', 'ja', 'ml', 'hi', 'ta', 'te'];
  function newOs(key) { return { key: key, items: [], idx: -1, off: 0, cues: [], osLoaded: false, osLoading: false, userPick: false, auto: false }; }
  state.os = newOs('');
  function osKey() { var a = state.anime; return a ? (a.kind === 'movie' ? 'm:' + a.id : (isTv(a) ? 't:' : 'a:') + a.id + ':' + state.ep) : ''; }
  function subCode(it) { return it.lang || 'en'; }
  function subLabel(it) { return it.label; }
  // stream-provided tracks (replaces only the stream items, keeps OpenSubtitles ones)
  function subSetStream(list) {
    var o = state.os, keep = o.items.filter(function (x) { return x.kind === 'os'; }), n = {};
    var st = (list || []).map(function (t) {
      n[t.lang] = (n[t.lang] || 0) + 1;
      return { kind: 'stream', lang: t.lang || 'en', label: (LANG_NAMES[t.lang] || t.label || 'Subtitles') + (t.label && /sdh|cc/i.test(t.label) ? ' (SDH)' : '') + (n[t.lang] > 1 && !/sdh/i.test(t.label || '') ? ' #' + n[t.lang] : ''), url: t.url, short: 'Stream' + (t.label && /sdh|cc/i.test(t.label) ? ' (SDH)' : ''), cues: null };
    });
    o.items = st.concat(keep); o.idx = -1; o.cues = [];
  }
  function osFetchList(cb) {
    var a = state.anime, k = osKey();
    if (state.os.key === k && (state.os.osLoaded || state.os.osLoading)) { if (state.os.osLoaded && cb) cb(); return; }
    if (state.os.key !== k) state.os = newOs(k);
    state.os.osLoading = true;
    var req = a.kind === 'movie' ? api({ action: 'subs', imdb: a.id }) : isTv(a) ? api({ action: 'subs', imdb: a.id, season: tvS(state.ep), episode: tvE(state.ep) })
      : (function () { var sb = partFor(a, state.ep); return api({ action: 'subs', anilist: sb.a.id, ep: sb.ep }); })();
    req.then(function (r) {
      if (state.os.key !== k) return;
      var cnt = {};
      (r.subtitles || []).forEach(function (x) {
        var code = x.lang || 'en'; cnt[code] = (cnt[code] || 0) + 1;
        state.os.items.push({ kind: 'os', lang: code, label: (LANG_NAMES[code] || code) + ' · OpenSubtitles #' + cnt[code], short: 'OpenSubtitles #' + cnt[code], release: x.release || '', url: x.url, cues: null });
      });
      state.os.osLoaded = true; state.os.osLoading = false;
      if (cb) cb();
      if (state.menuOpen) renderMenu();
    }).catch(function () {
      if (state.os.key !== k) return;
      if (!state.os.retried) { state.os.retried = true; state.os.osLoading = false; setTimeout(function () { if (state.os.key === k && !state.os.osLoaded) osFetchList(cb); }, 1500); return; }
      state.os.osLoaded = true; state.os.osLoading = false; if (state.menuOpen) renderMenu();
    });
  }
  // choose an item (idx -1 = off)
  function paintCC() {                                               // the subtitles button shows whether subtitles are on and which language
    var on = state.os && state.os.idx >= 0 && state.os.items[state.os.idx], lang = on ? String(on.lang || '').toUpperCase().slice(0, 3) : '';
    var bs = document.querySelectorAll('[data-act="cc"],[data-ec="cc"]'), i;
    for (i = 0; i < bs.length; i++) { bs[i].className = bs[i].className.replace(/\s*\bccon\b/g, '') + (on ? ' ccon' : ''); if (on) bs[i].setAttribute('data-lang', lang); else bs[i].removeAttribute('data-lang'); }
  }
  function subSelect(idx, quiet) {
    var o = state.os, it = o.items[idx];
    o.idx = it ? idx : -1; paintCC();
    if (!it) { o.cues = []; return Promise.resolve(); }
    if (it.cues) { o.cues = it.cues; if (!quiet) toast(subLabel(it)); return Promise.resolve(); }
    var k = o.key; o.cues = [];
    return fetch(it.url).then(function (r) { return r.text(); }).then(function (t) {
      it.cues = parseVtt(t);
      if (state.os.key === k && state.os.idx === idx) { state.os.cues = it.cues; if (!quiet) toast(subLabel(it) + ' · ' + it.cues.length + ' lines'); }
    }).catch(function () { toast('Could not load that subtitle'); });
  }
  function loadCues(it) {
    if (it.cues) return Promise.resolve(it.cues);
    return fetch(it.url).then(function (r) { return r.text(); }).then(function (t) { it.cues = parseVtt(t); return it.cues; }).catch(function () { it.cues = []; return it.cues; });
  }
  // How far OpenSubtitles cues sit from a reference track (the stream's own subtitles, perfectly synced to the picture).
  // Nearest-start matching, histogram in 0.25 s bins; returns {off, share} where off = seconds to ADD to the video clock.
  function alignOffset(os, ref) {
    var diffs = [], j = 0, i;
    for (i = 0; i < os.length; i++) {
      while (j + 1 < ref.length && Math.abs(ref[j + 1].s - os[i].s) <= Math.abs(ref[j].s - os[i].s)) j++;
      var d = os[i].s - (ref[j] ? ref[j].s : 1e9); if (Math.abs(d) <= 120) diffs.push(d);
    }
    if (diffs.length < 8) return null;
    var bins = {}, best = null;
    diffs.forEach(function (d) { var k = Math.round(d / 0.25); bins[k] = (bins[k] || 0) + 1; });
    Object.keys(bins).forEach(function (k) { var c = (bins[k] || 0) + (bins[+k - 1] || 0) + (bins[+k + 1] || 0); if (!best || c > best.c) best = { k: +k, c: c }; });
    var near = diffs.filter(function (d) { return Math.abs(d - best.k * 0.25) <= 0.6; });
    var off = near.reduce(function (a, b) { return a + b; }, 0) / near.length;
    return { off: Math.round(off * 10) / 10, share: best.c / diffs.length };
  }
  function itemsOf(lang, kind) { var out = []; state.os.items.forEach(function (it, i) { if (it.lang === lang && (!kind || it.kind === kind)) out.push(i); }); return out; }
  // Automatic choice, no clicks needed: OpenSubtitles in the remembered language (English by default).
  // When the stream carries its own English track, every OpenSubtitles candidate is scored against it and the best-aligned one wins
  // (its offset is applied), so the text is OpenSubtitles' but the timing is locked to this exact release.
  function subAuto() {
    var o = state.os, pref = store.get('ea_sublang', 'en'), kind = store.get('ea_subkind', 'os');
    if (pref === 'off') pref = 'en';                                    // legacy value: "Off" is per-title now
    if (o.userPick) return;
    var key = o.key, st = itemsOf(pref, 'stream'), os = itemsOf(pref, 'os'), hard = state.src && state.src.hardsub;
    if (hard && !st.length) return;                                    // picture already has burned-in subtitles
    if (kind === 'stream' && st.length) { if (o.idx < 0) { subSelect(st[0], true); o.auto = true; } return; }   // you explicitly prefer the stream's own track
    if (!os.length) {                                                  // OpenSubtitles not (yet) available: show the stream track meanwhile
      if (st.length && o.idx < 0) { subSelect(st[0], true); o.auto = true; }
      return;
    }
    if (!st.length) { if (o.idx < 0 || o.auto) { o.off = 0; subSelect(os[0], true); o.auto = true; } return; }   // no reference: first OpenSubtitles file
    if (o.idx < 0) { subSelect(st[0], true); o.auto = true; }           // instant: stream English while OpenSubtitles are compared
    loadCues(o.items[st[0]]).then(function (ref) {
      return Promise.all(os.slice(0, 6).map(function (i) { return loadCues(o.items[i]).then(function (c) { return { i: i, a: alignOffset(c, ref), n: c.length }; }); }));
    }).then(function (res) {
      if (state.os.key !== key || state.os.userPick) return;
      var best = null; res.forEach(function (r) { if (!best || (r.a ? r.a.share : -1) > (best.a ? best.a.share : -1)) best = r; });
      if (!best) best = { i: os[0], a: null };
      state.os.off = best.a && best.a.share >= 0.3 ? best.a.off : 0; state.os.auto = true;
      subSelect(best.i, true);                                          // ALWAYS OpenSubtitles (best-aligned file), never left on the stream track
      if (Math.abs(state.os.off) >= 0.3) toast('OpenSubtitles auto-aligned (' + (state.os.off > 0 ? '+' : '') + state.os.off.toFixed(1) + 's)');
      if (state.menuOpen) renderMenu();
    });
  }
  function rememberSub(idx) { var it = state.os.items[idx]; if (it) { store.set('ea_sublang', it.lang); store.set('ea_subkind', it.kind); } }

  // ---- Embeds with a documented postMessage API: CineSrc (cinesrc:*) and VidCore (timeupdate / PLAYER_EVENT / ended) ----
  var CIN = 'https://cinesrc.st', VCO = 'https://vidcore.io', BCU = 'https://embed.beamcube.top';
  state.cin = { t: 0, d: 0, paused: true, stamp: 0, last: 0 };
  function isCin() { return state.embed && (state.embedKind === 'cinesrc' || state.embedKind === 'beamcube' || (state.embedKind === 'vidcore' && state.cin.live)); }
  function cinSend(cmd, args) {
    try {
      var w = $('embedFrame').contentWindow;
      if (state.embedKind === 'beamcube') {                                      // BeamCube: { player: 'beamcube', command, time }
        var bm = { player: 'beamcube', command: cmd }; if (cmd === 'seek') bm.time = args && args.length ? args[0] : cinNow();
        w.postMessage(bm, BCU); return;
      }
      if (state.embedKind === 'vidcore') {
        var t = args && args.length ? args[0] : cinNow();
        w.postMessage({ command: cmd, time: t }, '*');
        w.postMessage({ action: cmd, time: t }, '*');
      }
      else w.postMessage({ type: 'cinesrc:command', command: cmd, args: args || [] }, CIN);
    } catch (e) {}
  }
  function vcFocus() {
    hideEbar();
    try { $('embedFrame').focus(); } catch (e) {}
    toast(srvName(state.embedName) + ' selected — use its own controls; press Back to leave');
  }
  // Subtitle timer: servers that never report their playback clock (the plain players) get subtitles from a timer the viewer starts when the film starts (new setting keys use the prefix ea_au_)
  function mNow() { var m = state.mclock; return m ? m.t + (m.on ? (performance.now() - m.stamp) / 1000 : 0) : 0; }
  function mToggle() { var m = state.mclock || (state.mclock = { t: 0, on: false, stamp: 0 }); m.t = mNow(); m.stamp = performance.now(); m.on = !m.on; toast(m.on ? 'Subtitle timer started' : 'Subtitle timer paused'); }
  function mBack(sec) { var m = state.mclock || (state.mclock = { t: 0, on: false, stamp: 0 }); m.t = Math.max(0, mNow() - sec); m.stamp = performance.now(); toast('Subtitle timer ' + fmt(m.t)); }
  function subClock() { return isCin() ? cinNow() : mNow(); }
  function subClockOn() { return isCin() || !!(state.mclock && (state.mclock.on || state.mclock.t > 0)); }
  function cinNow() { return state.cin.t + (state.cin.paused ? 0 : (performance.now() - state.cin.stamp) / 1000); }
  // VidCore documents seek/play/pause commands, but if its player ignores them we say so instead of failing silently
  function vcExpect(target) {
    if (state.embedKind !== 'vidcore') return;
    var chk = { target: target, sent: Date.now(), ok: false, seen: false }; state.vcChk = chk;
    setTimeout(function () {
      if (state.vcChk !== chk || chk.ok || !state.embed || !chk.seen) return;
      state.vcNoCmd = true;
      toast(srvName(state.embedName) + ' is not following remote commands — press OK to use its own controls, or pick another server in ⚙ Settings');
    }, 3500);
  }
  function cinSeek(delta) {
    if (state.embedKind === 'vidcore' && state.vcNoCmd) { vcFocus(); return; }
    if (state.embedKind === 'vidcore' && !state.cin.live) { cinSend('getStatus'); toast('The player has not reported its position yet — try again in a moment'); return; }
    var t = Math.max(0, cinNow() + delta); state.cin.t = t; state.cin.stamp = performance.now(); cinSend('seek', [t]); vcExpect(t); toast((delta > 0 ? '+' : '') + delta + 's'); }
  function cinToggle() {
    if (state.cin.paused) { cinSend('play'); state.cin.paused = false; state.cin.stamp = performance.now(); }
    else { state.cin.t = cinNow(); cinSend('pause'); state.cin.paused = true; }
  }
  window.addEventListener('message', function (e) {
    var fromFrame = false; try { fromFrame = e.source === $('embedFrame').contentWindow; } catch (er) {}
    var raw = e.data; if (typeof raw === 'string' && /^\s*\{/.test(raw)) { try { raw = JSON.parse(raw); } catch (er2) {} }   // some players post JSON strings
    if (e.origin === BCU && raw && raw.player === 'beamcube') {                    // BeamCube: ready, play, pause, seeked, ended, time (time + duration), episode, error
      if (!state.embed || state.embedKind !== 'beamcube') return;
      var bc = state.cin; state.embedHeard = true; bc.live = true;
      if (raw.time != null) { bc.t = +raw.time || 0; bc.stamp = performance.now(); }
      if (raw.duration) bc.d = +raw.duration;
      if (raw.event === 'ready') pmsg('', false);
      else if (raw.event === 'play') { bc.paused = false; bc.stamp = performance.now(); }
      else if (raw.event === 'pause') { bc.paused = true; }
      else if (raw.event === 'time') { bc.paused = false; saveEmbedProgress(); }
      else if (raw.event === 'ended') embedEnded();
      else if (raw.event === 'error') {
        var nx2 = state.embeds && state.embeds[(state.embedIdx || 0) + 1];
        if (nx2) { state.embedIdx = (state.embedIdx || 0) + 1; toast('Capella could not start — trying ' + srvName(nx2.name)); startEmbed(nx2.url); }
        else pmsg('Capella could not start this title.   Up: choose another source   ·   Back: leave', false);
      }
      return;
    }
    if ((fromFrame || /vidcore|vidfast|videasy/i.test(e.origin)) && state.embed && state.embedKind === 'vidcore' && raw && typeof raw === 'object') {
      var v = raw, vd = v.data || {}, vc = state.cin; state.embedHeard = true;
      if (!vc.live && (v.type === 'timeupdate' || v.type === 'PLAYER_EVENT')) { vc.live = true; pmsg('', false); }
      if (v.type === 'timeupdate') {
        var vt = +vd.currentTime || 0, ck = state.vcChk;
        if (ck && !ck.ok && Date.now() - ck.sent > 400) { ck.seen = true; if (Math.abs(vt - ck.target) < 4) { ck.ok = true; state.vcNoCmd = false; } }
        if (Math.abs(vt - vc.t) > 0.05 && vt > vc.t) vc.paused = false;
        vc.t = vt; vc.d = +vd.duration || vc.d; vc.stamp = performance.now(); saveEmbedProgress();
      } else if (v.type === 'PLAYER_EVENT') {
        if (vd.currentTime != null) { vc.t = +vd.currentTime || 0; vc.stamp = performance.now(); }
        if (vd.duration) vc.d = +vd.duration;
        if (vd.event === 'playerstatus' && vd.paused != null) vc.paused = !!vd.paused;
        if (vd.event === 'play' || vd.event === 'playing') vc.paused = false;
        else if (vd.event === 'pause') vc.paused = true;
        else if (vd.event === 'ended') embedEnded();
      } else if (v.type === 'ended') embedEnded();
      return;
    }
    if (!(fromFrame || e.origin === CIN) || state.embedKind !== 'cinesrc' || !state.embed || !e.data || typeof e.data !== 'object') return;
    var m = e.data, c = state.cin;
    if (/^cinesrc:/.test(m.type || '')) state.embedHeard = true;
    switch (m.type) {
      case 'cinesrc:timeupdate': {                                   // only counts as "playing" while the time is actually moving
        var nt = +m.currentTime || 0;
        if (Math.abs(nt - c.t) > 0.05 && nt > c.t) c.paused = false;
        c.t = nt; c.d = +m.duration || c.d; c.stamp = performance.now(); saveEmbedProgress(); break;
      }
      case 'cinesrc:seeked': case 'cinesrc:seeking': c.t = +m.currentTime || 0; c.stamp = performance.now(); break;
      case 'cinesrc:play': c.paused = false; c.stamp = performance.now(); break;
      case 'cinesrc:pause': c.t = cinNow(); c.paused = true; break;
      case 'cinesrc:loadedmetadata': c.d = +m.duration || c.d; break;
      case 'cinesrc:ended': embedEnded(); break;
      case 'cinesrc:ready': pmsg('', false); break;
    }
  });
  // ---- Bottom control bar for embedded movie players (Down opens it) ----
  function ebarItems() { return [].slice.call(document.querySelectorAll('#embedCtl .ectl')); }
  function paintEbar() {
    if (!state.embed) return;
    var c = state.cin, now = cinNow(), known = state.embedKind === 'cinesrc' || state.embedKind === 'beamcube' || c.live;
    $('eTime').textContent = known ? fmt(now) : '--:--';
    $('eDur').textContent = known && c.d ? fmt(c.d) : '--:--';
    $('eFill').style.width = known && c.d ? Math.min(100, now / c.d * 100) + '%' : '0';
    var pb = document.querySelector('#embedCtl .eplay'); if (pb) pb.textContent = c.paused ? '▶' : '❚❚';
    ebarItems().forEach(function (b, i) { b.className = b.className.replace(/ ?sel/g, '') + (state.ebar.open && i === state.ebar.idx ? ' sel' : ''); });
  }
  function showEbar() {
    if (!state.embed) return;
    if (!state.ebar.open) state.ebar.idx = 2;                       // always starts on play/pause
    state.ebar.open = true; $('embedCtl').className = 'open'; paintEbar();
    clearTimeout(state.ebarHide); state.ebarHide = setTimeout(hideEbar, 8000);
  }
  function hideEbar() {
    clearTimeout(state.ebarHide); state.ebar.open = false;
    if (state.embed) { $('embedCtl').className = ''; paintEbar(); }
  }
  function ebarAct(a) {
    if (a === 'back10') cinSeek(-10); else if (a === 'fwd10') cinSeek(10); else if (a === 'toggle') cinToggle();
    else if (a === 'cc') { var so = subOptions(); so.opts[(so.cur + 1) % so.opts.length].apply(); }
    else if (a === 'syncm' || a === 'syncp') { state.os.off = Math.max(-15, Math.min(15, Math.round((state.os.off + (a === 'syncp' ? 0.5 : -0.5)) * 10) / 10)); toast('Subtitle sync ' + (state.os.off >= 0 ? '+' : '') + state.os.off.toFixed(1) + 's'); }
    else if (a === 'menu') { hideEbar(); openMenu(); }
    else if (a === 'exit') closePlayer();
    else if (a === 'seek') toast('Use Left / Right to seek 10s');
    paintEbar();
  }
  function ebarKey(k) {
    var items = ebarItems(), cur = items[state.ebar.idx], onSeek = cur && cur.getAttribute('data-ec') === 'seek';
    clearTimeout(state.ebarHide); state.ebarHide = setTimeout(hideEbar, 8000);
    if (k === KEY.LEFT || k === KEY.RIGHT) {
      if (onSeek) cinSeek(k === KEY.LEFT ? -10 : 10);
      else state.ebar.idx = Math.max(1, Math.min(items.length - 1, state.ebar.idx + (k === KEY.LEFT ? -1 : 1)));
    }
    else if (k === KEY.UP) { if (!onSeek) state.ebar.idx = 0; else hideEbar(); }
    else if (k === KEY.DOWN) { if (onSeek) state.ebar.idx = 2; }
    else if (k === KEY.ENTER) ebarAct(cur.getAttribute('data-ec'));
    else if (k === KEY.RW) cinSeek(-30); else if (k === KEY.FF) cinSeek(30);
    else if (k === KEY.PLAY || k === KEY.PAUSE || k === KEY.PLAYPAUSE || k === KEY.SPACE) cinToggle();
    paintEbar();
  }
  function saveEmbedProgress() {
    var c = state.cin; if (!state.anime || Date.now() - state.lastSave < 5000 || c.t < 5 || !c.d) return;
    state.lastSave = Date.now(); setProg(state.anime, state.ep, c.t, c.d);
  }
  function embedEnded() {                                            // movie: done; TV: next episode
    var a = state.anime; if (!a) return;
    if (!isVid(a)) {                                                    // anime in Capella: the next episode, the same source
      if (a.episodes && state.ep < a.episodes && store.get('ea_autonext', true) !== false) { setProg(a, state.ep + 1, 0, 0); play(a, state.ep + 1, 0); return; }
      removeProg(keyOf(a)); closePlayer(); return;
    }
    if (isTv(a)) { var n = tvStep(a, state.ep, 1); if (n) { setProg(a, n, 0, 0); if (store.get('ea_autonext', true) === false) { closePlayer(); toast('Episode finished'); return; } play(a, n, 0); return; } setProg(a, state.ep, 0, 0); closePlayer(); return; }
    removeProg(keyOf(a)); closePlayer();
  }
  // BETA - subtitle layers: a hosted player draws its own subtitles inside its frame (the app cannot touch those) and AniUltimatium draws one more layer in front of it.
  // When two layers show the same lines, this removes the front one (AniUltimatium's). Saved on the device; off by default.
  function hideOverlay() { return state.hideOv === undefined ? (state.hideOv = store.get('ea_ovl_off', false) === true) : state.hideOv; }
  function layerRow() {
    return { key: 'layers', label: 'Subtitle layers (beta)', value: hideOverlay() ? 'Player only (front layer removed)' : 'Player + AniUltimatium',
      change: function () { state.hideOv = !hideOverlay(); store.set('ea_ovl_off', state.hideOv); $('embedSubs').textContent = ''; toast('Subtitle layers (beta): ' + (state.hideOv ? 'AniUltimatium\u2019s front layer removed' : 'both layers shown')); } };
  }
  function renderSubs() {
    state.subRaf = requestAnimationFrame(renderSubs);
    var box = $('embedSubs'), o = state.os;
    if (state.view !== 'player' || o.idx < 0 || !o.cues.length || (state.embed && !subClockOn()) || hideOverlay()) { if (box.textContent) box.textContent = ''; return; }
    var t = (state.embed ? subClock() : video.currentTime) + o.off, cues = o.cues, lo = 0, hi = cues.length - 1, hit = null, lead = subLead();
    while (lo <= hi) {                                               // last cue starting at or before t; each line comes up "lead" seconds before it is spoken (reading time), and still goes on time
      var mid = (lo + hi) >> 1;
      if (cues[mid].s - lead <= t) { hit = mid; lo = mid + 1; } else hi = mid - 1;
    }
    var txt = '';
    for (var i = hit; i !== null && i >= 0 && i > hit - 3; i--) if (cues[i].e >= t) { txt = cues[i].text; break; }
    if (box.textContent !== txt) box.textContent = txt;
  }
  function subLead() { if (state.subLead === undefined) state.subLead = +store.get('ea_sublead', 0.75) || 0; return state.subLead; }
  function subRep() { return store.get('ea_subrep', true) !== false; }
  function startSubLoop() { cancelAnimationFrame(state.subRaf); state.subRaf = requestAnimationFrame(renderSubs); }

  // Anime sources in Auto order (Polaris is the default; the rest are fallbacks, also pickable here). Codenames, like the movie servers;
  // Only codenames are shown; which site each one reads is in lib/anisrc.js.
  var SOURCES = ['auto', 'polaris', 'aurora', 'andromeda', 'eclipse', 'solaris', 'meteor', 'capella'];
  var SRC_NAMES = { auto: 'Auto (Polaris first)', polaris: 'Polaris', aurora: 'Aurora', andromeda: 'Andromeda', eclipse: 'Eclipse', solaris: 'Solaris', meteor: 'Meteor', capella: 'Capella' };
  // subtitle languages available now (English, Japanese, Malayalam, Hindi, Tamil, Telugu first), plus Off
  function subLangs() {
    var seen = {}, langs = [];
    state.os.items.forEach(function (it) { if (!seen[it.lang]) { seen[it.lang] = 1; langs.push(it.lang); } });
    langs.sort(function (a, b) { var x = LANG_ORDER.indexOf(a), y = LANG_ORDER.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || (LANG_NAMES[a] || a).localeCompare(LANG_NAMES[b] || b); });
    return langs;
  }
  function pickLang(lang) {                                           // default file for a language: OpenSubtitles #1, else the stream track
    var os = itemsOf(lang, 'os'), st = itemsOf(lang, 'stream'), i = os.length ? os[0] : st[0];
    state.os.userPick = true; state.os.off = 0; subSelect(i); rememberSub(i);
  }
  function subOptions() {                                             // used by the quick toggle (green key / CC button)
    var o = state.os, opts = [{ label: 'Off', apply: function () { o.userPick = true; subSelect(-1); } }];
    subLangs().forEach(function (l) { opts.push({ label: LANG_NAMES[l] || l, apply: function () { pickLang(l); } }); });
    var cur = 0; if (o.idx >= 0) { var l2 = o.items[o.idx].lang, k = subLangs().indexOf(l2); cur = k + 1; }
    return { opts: opts, cur: cur };
  }
  // ----- audio: Japanese (original) / English (dub) -----
  function hlsAudio(kind) {                                          // find an HLS audio track for 'sub' (Japanese) or 'dub' (English)
    var h = state.hls, tr = (h && h.audioTracks) || [], i;
    if (tr.length < 2) return -1;
    var re = kind === 'dub' ? /^en|engl/i : /^ja|^jp|japan/i;
    for (i = 0; i < tr.length; i++) if (re.test(tr[i].lang || '') || re.test(tr[i].name || '')) return i;
    return -1;
  }
  function audioCur() {
    var h = state.hls;
    if (h && h.audioTracks && h.audioTracks.length > 1 && h.audioTrack >= 0) {
      var t = h.audioTracks[h.audioTrack] || {};
      return /^en|engl/i.test((t.lang || '') + ' ' + (t.name || '')) ? 'dub' : 'sub';
    }
    return state.srcAudio === 'dub' ? 'dub' : 'sub';
  }
  function setAudio(kind) {
    store.set('ea_audio', kind); state.audioPref = kind;
    var i = hlsAudio(kind);
    if (i >= 0) { state.hls.audioTrack = i; toast('Audio: ' + (kind === 'dub' ? 'English (dub)' : 'Japanese')); return; }
    if (audioCur() === kind) return;
    toast(kind === 'dub' ? 'Looking for an English dub…' : 'Switching to Japanese audio…');
    var at = video.currentTime; closeMenu(); play(state.anime, state.ep, at > 5 ? at : 0, true);
  }
  // ----- subtitle position & size (every player: our overlay is drawn by renderSubs) -----
  var SUBPOS = ['Lowest', 'Low (default)', 'Medium', 'Classic (v1.04)', 'High', 'Highest'];
  var SUBSIZE = [['s', 'Small'], ['m', 'Medium (default)'], ['l', 'Large'], ['xl', 'Extra large']];
  function subPos() { var v = store.get('ea_subpos', 1); return v >= 0 && v < SUBPOS.length ? v : 1; }
  function subSize() { var v = store.get('ea_subsize', 'm'); return /^(s|m|l|xl)$/.test(v) ? v : 'm'; }
  function applySubStyle() { $('player').setAttribute('data-subpos', String(subPos())); $('player').setAttribute('data-subsize', subSize()); }
  function setSubPos(v) { store.set('ea_subpos', v); applySubStyle(); toast('Subtitle position: ' + SUBPOS[v]); }
  // ----- app settings: one row per setting, OK cycles through the choices -----
  var ACCENTS = { coral: '255,77,87', pink: '255,61,127', cyan: '0,200,230', violet: '150,110,255', green: '61,220,151', orange: '255,150,50', red: '235,64,64', blue: '64,132,255', gold: '240,190,50', teal: '20,184,166', white: '230,230,238' };
  function applyAccent() {
    var k = store.get('ea_accent', 'coral'), rgb = ACCENTS[k] || ACCENTS.coral, p = rgb.split(',');
    if (window.EA_setVars) { window.EA_setVars({ '--accent-rgb': rgb, '--accent': 'rgb(' + rgb + ')' }); return; }        // Tizen 3: no CSS variables (novars.js)
    var r = document.documentElement.style; r.setProperty('--accent-rgb', rgb); r.setProperty('--accent', 'rgb(' + rgb + ')');
  }
  var QOPTS = [['auto', 'Auto'], ['1080', '1080p'], ['720', '720p'], ['480', '480p']];
  var APPSET = [
    ['ea_engine', 'Player engine (Samsung TVs)', 'auto', [['auto', 'Auto (AVPlay on Tizen 4)'], ['avplay', 'Samsung AVPlay'], ['html5', 'Standard HTML5']]],
    ['ea_tlang', 'Titles', 'en', [['en', 'English'], ['romaji', 'Romaji (Japanese)']]],
    ['ea_pz', 'Poster size', 'normal', [['small', 'Small'], ['normal', 'Normal'], ['large', 'Large']], function () { document.body.className = bodyCls(); }],
    ['ea_airbadge', 'Airing badges (episode countdown)', true, [[true, 'On'], [false, 'Off']], function () { paintAirBadges(); }],
    ['ea_alerts', 'New-episode alerts on the home page', true, [[true, 'On'], [false, 'Off']]],
    ['ea_recs', 'Recommendations on the home page', true, [[true, 'On'], [false, 'Off']]],
    ['ea_ui', 'Look', 'classic', (window.EA_NOVARS ? [['classic', 'Classic · low-end devices']] : window.EA_LITE ? [['classic', 'Classic · low-end devices'], ['modern', 'Modern · better looking']] : [['classic', 'Classic · low-end devices'], ['cine', 'Modern · top bar'], ['alt', 'Modern Alternate · side bar']]), function (v) { UI_ALT = !ED_LITE && v === 'alt'; UI_MODERN = v === 'modern' || UI_ALT; UI_CINE = v === 'cine'; document.body.className = bodyCls(); if (state.hero.length) showHero(state.heroIdx, true); if (state.cache[state.mode]) state.rowsDirty = true; }],
    ['ea_intro', 'Opening animation', true, [[true, 'On'], [false, 'Off']]],
    ['ea_start', 'Start on', 'home', [['home', 'Anime'], ['movies', 'Movies'], ['tv', 'TV Shows'], ['live', 'Live TV'], ['sports', 'Sports']]],
    ['ea_autonext', 'Play the next episode automatically', true, [[true, 'On'], [false, 'Off']]],
    ['ea_autoskip', 'Skip intro, recap and outro automatically', false, [[false, 'Off'], [true, 'On']]],
    ['ea_sublead', 'Subtitles: show each line early', 0.75, [[0, 'Off (exactly on time)'], [0.5, '0.5 s before it is spoken'], [0.75, '0.75 s before it is spoken'], [1, '1 s before it is spoken']], function (v) { state.subLead = +v || 0; }],
    ['ea_subrep', 'Replace late player subtitles with AniUltimatium\u2019s (synced)', true, [[true, 'On'], [false, 'Off']]],
    ['ea_audio', 'Default audio (anime)', 'sub', [['sub', 'Japanese (sub)'], ['dub', 'English (dub)']], function (v) { state.audioPref = v; }],
    ['ea_q', 'Default quality (anime)', 'auto', QOPTS],
    ['ea_mq', 'Default quality (movies and TV)', 'auto', [['auto', 'Auto'], ['2160', '4K'], ['1080', '1080p'], ['720', '720p'], ['480', '480p']], function (v) { state.mq = v; }],
    ['ea_hero', 'Rotate the home banner', true, [[true, 'On'], [false, 'Off']]],
    ['ea_trailerbg', 'Trailer behind title pages (Modern looks)', true, [[true, 'On'], [false, 'Off']], function (v) { if (!v) stopTrailerBg(); }],
    ['ea_adwarn', 'Show an “Ads” tag on sources with popups', true, [[true, 'Show'], [false, 'Hide']]],
    ['ea_noads', 'Movies and TV: try ad-free sources first', false, [[false, 'Off'], [true, 'On']]],
    ['ea_offbar', 'Official notice bar at the top', 'show', [['show', 'Show'], ['scroll', 'Scrolling (no fixed text)'], ['hide', 'Hide']], function () { document.body.className = bodyCls(); }]
  ];
  if (ED_LITE) APPSET.forEach(function (r) { if (r[0] === 'ea_start') { r[2] = 'movies'; r[3] = [['movies', 'Movies'], ['tv', 'TV Shows'], ['live', 'Live TV'], ['direct', 'Direct stream']]; } });
  // ----- Customize: colour, categories (each can be switched off; at least one stays on), ads -----
  var CATS = [['home', 'ea_c_anime'], ['movies', 'ea_c_movies'], ['tv', 'ea_c_tv'], ['live', 'ea_c_live'], ['sports', 'ea_c_sports'], ['dream', 'ea_c_dream'], ['games', 'ea_c_games']];
  function catOn(tab) {
    if (tab === 'direct') return ED_LITE;
    if (tab === 'magnet') return !ED_LITE && !!$('viewMagnet') && store.get('ea_c_magnet', true) !== false;             // Magnet Player (v1.57), full app
    if (tab === 'dream') return !ED_LITE && store.get('ea_c_dream', true) !== false;                      // opens an outside website: not in Lite
    if (tab === 'sports') return !ED_LITE && store.get('ea_c_sports', true) !== false;                  // Lite has no hosted players: Matchora's player is one
    if (ED_LITE && (tab === 'home' || tab === 'schedule')) return false;
    if (tab === 'schedule') return catOn('home');                                  // the airing schedule is anime only
    for (var i = 0; i < CATS.length; i++) if (CATS[i][0] === tab) return store.get(CATS[i][1], true) !== false;
    return true;
  }
  function firstCat() { for (var i = 0; i < CATS.length; i++) if (catOn(CATS[i][0])) return CATS[i][0]; return 'search'; }
  function applyCats(v, row) {
    if (!CATS.some(function (c) { return catOn(c[0]); })) { store.set(row[0], true); toast('Keep at least one category on'); }
    paintTabs(); buildChips();
    if (!catOn(state.smode === 'anime' ? 'home' : state.smode)) { state.smode = ['anime', 'movies', 'tv'].filter(function (m) { return catOn(m === 'anime' ? 'home' : m); })[0] || state.smode; paintTypeChips(); }
    if (!catOn(state.tab) && state.tab !== 'settings') showTab(firstCat(), false);
  }
  var SHOWN = [[true, 'Shown'], [false, 'Hidden']];
  var CUSTOMSET = [
    ['ea_accent', 'Accent colour', 'coral', [['coral', 'Coral'], ['pink', 'Pink'], ['red', 'Red'], ['orange', 'Orange'], ['gold', 'Gold'], ['green', 'Green'], ['teal', 'Teal'], ['cyan', 'Cyan'], ['blue', 'Blue'], ['violet', 'Violet'], ['white', 'White']], applyAccent],
    ['ea_c_anime', 'Anime (and its Schedule)', true, SHOWN, applyCats],
    ['ea_c_movies', 'Movies', true, SHOWN, applyCats],
    ['ea_c_magnet', 'Magnet Player', true, SHOWN, applyCats],
    ['ea_c_tv', 'TV Shows', true, SHOWN, applyCats],
    ['ea_c_live', 'Live TV (IPTV)', true, SHOWN, applyCats],
    ['ea_c_sports', 'Live Sports', true, SHOWN, applyCats],
    ['ea_c_dream', 'DreamStream (FlyStream)', true, SHOWN, applyCats],
    ['ea_c_games', 'Gamehub', true, SHOWN, applyCats],
    ['ea_ads', 'Ads', true, [[true, 'On · supports the app'], [false, 'Off']], function () { if (EA.sponsor && EA.sponsor.hidePause) EA.sponsor.hidePause(); }]
  ];
  function setLabel(row) { var cur = store.get(row[0], row[2]), o = row[3].filter(function (x) { return String(x[0]) === String(cur); })[0]; return o ? o[1] : String(cur); }
  function SHEET() { return UI_CINE && !ED_LITE; }                                 // Modern (top bar): settings as one sheet of grouped cards (v1.53)
  function isBoolRow(row) { return row[3].length === 2 && typeof row[3][0][0] === 'boolean' && typeof row[3][1][0] === 'boolean'; }
  function setRowHtml(row) {
    if (!SHEET()) return '<span>' + esc(row[1]) + '</span><b>' + esc(setLabel(row)) + '</b>';
    var d = SETDESC[row[0]], on = store.get(row[0], row[2]) === true;
    return '<span>' + esc(row[1]) + (d ? '<em>' + esc(d) + '</em>' : '') + '</span>' + (isBoolRow(row) ? '<i class="stg' + (on ? ' on' : '') + '"></i>' : '<b>' + esc(setLabel(row)) + '</b>');
  }
  function paintSettingsApp() {
    var cbx = $('setCustomize'); if (cbx) { cbx.innerHTML = ''; CUSTOMSET.forEach(function (row, i) { if (ED_LITE && (row[0] === 'ea_c_anime' || row[0] === 'ea_ads' || row[0] === 'ea_c_magnet')) return; var b = el('button', 'setr focusable', setRowHtml(row)); b.__set = 'c' + i; cbx.appendChild(b); }); }
    var box = $('setApp'); if (!box) return; box.innerHTML = '';
    var LHIDE = { ea_tlang: 1, ea_airbadge: 1, ea_alerts: 1, ea_audio: 1, ea_q: 1, ea_adwarn: 1, ea_noads: 1, ea_autoskip: 1 };
    APPSET.forEach(function (row, i) { if (ED_LITE && LHIDE[row[0]]) return; var b = el('button', 'setr focusable', setRowHtml(row)); b.__set = i; box.appendChild(b); });
    var c = customSrc(), cb = el('button', 'setr focusable', '<span>Custom movie player</span><b>' + (c ? esc(c.name) : 'None') + '</b>'); cb.__set = 'custom'; if (!ED_LITE) box.appendChild(cb);
    if ((UI_CINE || ED_LITE) && cineQ && $('setRail')) cineSearch();
    $('setCustomHelp').textContent = c ? c.url : 'Add a player of your own with an address like https://player.example/movie/{tmdb} ({imdb} {tmdb} {s} {e} are filled in).';
  }

  // ----- Cinematic settings: categories on the left, the options of one category in the middle, an explanation on the right -----
  var SETDESC = {
    ea_accent: 'The colour of buttons, highlights and progress bars across the whole app.',
    ea_c_anime: 'Turn off the categories you never watch. They disappear from the top bar. One always stays on.',
    ea_ads: 'Short sponsor videos and a small banner help keep the app free. Turning them off changes nothing else.',
    ea_engine: 'Auto uses Samsung AVPlay on 2018 TVs and the standard player elsewhere. Change it only if playback fails.',
    ea_tlang: 'Show anime titles in English or in Romaji (the Japanese name written in Latin letters).',
    ea_pz: 'How big the posters are in the rows. Smaller shows more titles at once.',
    ea_airbadge: 'A small badge on anime that shows the countdown to the next episode.',
    ea_ui: 'Classic is the light look for older or low-end TVs. Modern is the full look for normal devices: glass top bar, big banner, animations. Modern Alternate is the same with a slim icon side bar and titles under the posters. Each profile keeps its own look.',
    ea_start: 'The page that opens when you start the app.',
    ea_autonext: 'When an episode ends, the next one starts by itself after a short countdown.',
    ea_autoskip: 'Jumps over openings and endings when the player knows where they are.',
    ea_hero: 'The big banner at the top changes title every few seconds. Off keeps it still and saves power.',
    ea_trailerbg: 'On a movie, show or anime page the trailer plays without sound behind the page after a moment. The round button at the top right turns the sound on.',
    ea_noads: 'Movies and TV try the sources with fewer popups before the others.',
    ea_sublead: 'Each subtitle line comes up a moment before it is spoken, so you can read it in time. It still goes away on time.',
    ea_subrep: 'When a player\u2019s own subtitles run late, AniUltimatium\u2019s synced subtitles are used instead: Capella\u2019s are switched off, and anime sources with subtitles burned into the picture are tried last.',
    ea_intro: 'The short animation when the app opens.',
    ea_alerts: 'A note on the home page when a new episode of something you watch is out.',
    ea_recs: 'Rows of titles picked from what you have watched.',
    ea_audio: 'Japanese with subtitles, or the English dub when there is one.',
    ea_q: 'The picture quality anime starts in. Auto picks the best your connection can keep up with.',
    ea_mq: 'The picture quality movies and shows ask for, where the player lets the app choose.',
    ea_adwarn: 'Marks the servers that were seen opening popup ads.',
    ea_offbar: 'The bar at the top that says where the official apps are. It is always hidden while a video plays. Scrolling moves the text slowly and removes the fixed underline; Hide removes the bar. Both help against screen burn-in.',
  };
  var cineGroup = 0, cineQ = '';
  function cineSearch() {                                                         // Cinematic settings search: while something is typed, every matching option from every category is listed
    var p = $('setPanel'), q = cineQ.trim().toLowerCase(), rows = p.querySelectorAll('.setr'), i, hit = 0, t;
    p.className = p.className.replace(/\s*\bsearching\b/g, '') + (q ? ' searching' : '');
    for (i = 0; i < rows.length; i++) { t = rows[i].textContent.toLowerCase(); var on = q && t.indexOf(q) >= 0; if (on) hit++; rows[i].className = rows[i].className.replace(/\s*\bsmatch\b/g, '') + (on ? ' smatch' : ''); }
    var no = $('setNone'); if (!no) { no = el('div', 'hint'); no.id = 'setNone'; p.insertBefore(no, p.firstChild); }
    no.textContent = q ? (hit ? hit + ' result' + (hit > 1 ? 's' : '') + ' for “' + cineQ.trim() + '”' : 'No setting matches “' + cineQ.trim() + '”') : ''; no.style.display = q ? 'block' : 'none';
  }
  function cineKey(e) { var s = e.__set; if (s === undefined) return ''; var c = typeof s === 'string' && s.charAt(0) === 'c' && s !== 'custom'; var row = s === 'custom' ? null : (c ? CUSTOMSET[+s.slice(1)] : APPSET[s]); return row ? row[0] : ''; }
  function cineDiff() { var n = 0; APPSET.concat(CUSTOMSET).forEach(function (r) { if (String(store.get(r[0], r[2])) !== String(r[2])) n++; }); return n; }
  function sheetSettings() {                                                      // Modern (top bar): one centred sheet, grouped cards, switches; Alternate Modern and Lite keep their layouts
    var v = $('viewSettings'), p = $('setPanel'), i;
    v.setAttribute('data-sheet', '1');
    ['setRail', 'setInfo'].forEach(function (id) { var x = $(id); if (x) x.parentNode.removeChild(x); });
    for (i = 0; i < p.children.length; i++) p.children[i].className = p.children[i].className.replace(/\s*\b(sg|gon)\b/g, '');
    var head = v.querySelector('.pagehead');
    if (head && !$('setClose')) { var x = el('button', 'focusable', '<svg class="ic" viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12 19 17.6 17.6 19 12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z"/></svg>'); x.id = 'setClose'; x.title = 'Close'; head.appendChild(x); }
    var acc = $('setAcct');
    if (!acc) { acc = el('div', ''); acc.id = 'setAcct'; p.insertBefore(acc, p.firstChild); }
    var au = auth();
    acc.innerHTML = '<h3>Account</h3>';
    var card = el('div', 'msets sacct', '<div class="sat"><b>' + (au ? 'Signed in as ' + esc(au.username) : 'Take AniUltimatium everywhere') + '</b><span>' + (au ? 'Your list, progress and history sync by themselves.' : 'Sign in to keep your list, progress and history on every device.') + '</span></div>');
    var btns = el('div', 'sab');
    (au ? [['acct', 'Account', 1]] : [['login', 'Sign In', 1], ['register', 'Create Account', 0]]).forEach(function (o) { var b = el('button', 'btn focusable' + (o[2] ? ' primary' : ''), esc(o[1])); b.__acct = o[0]; btns.appendChild(b); });
    card.appendChild(btns); acc.appendChild(card);
  }
  function cineSettings() {
    if (SHEET()) return sheetSettings();
    if (!UI_CINE && !ED_LITE) return;
    var v = $('viewSettings'), p = $('setPanel'), kids = p.children, g = -1, names = [], i, k;
    for (i = 0; i < kids.length; i++) { k = kids[i]; if (k.tagName === 'H3') { g++; names.push(k.textContent.replace(/\s*\(.*\)/, '')); } k.__g = Math.max(g, 0); k.className = k.className.replace(/\s*\bsg\b/g, '') + ' sg'; }
    var rail = $('setRail'), info = $('setInfo');
    if (!rail) { rail = el('div', ''); rail.id = 'setRail'; v.appendChild(rail); info = el('div', ''); info.id = 'setInfo'; v.appendChild(info); }
    if (cineGroup >= names.length) cineGroup = 0;
    var n = cineDiff();
    rail.innerHTML = '<div class="srh">Categories</div><div class="srd">' + (n ? n + ' different from default' : 'Everything is on default') + '</div>';
    var SI = { Customize: 'star', Interface: 'tv', Home: 'home', Support: 'heart', Profile: 'person', Extra: 'film', Stream: 'live', Subtitles: 'cc', Performance: 'fs', Tips: 'info' };
    var sb = el('input', 'focusable'); sb.id = 'setSearch'; sb.type = 'text'; sb.placeholder = 'Search settings'; sb.autocomplete = 'off'; sb.spellcheck = false; sb.value = cineQ; sb.oninput = function () { cineQ = sb.value; cineSearch(); };
    rail.insertBefore(sb, rail.children[2]);
    names.forEach(function (nm, j) { var b = el('button', 'srb focusable', ic(SI[nm.split(' ')[0]] || 'gear') + '<span>' + esc(nm) + '</span>'); b.__rg = j; b.onclick = function () { cineShow(j); }; rail.appendChild(b); });
    cineShow(cineGroup); cineSearch();
  }
  function cineShow(j) {
    cineGroup = j; var kids = $('setPanel').children, i, rb = $('setRail').querySelectorAll('.srb');
    for (i = 0; i < kids.length; i++) kids[i].className = kids[i].className.replace(/\s*\bgon\b/g, '') + (kids[i].__g === j ? ' gon' : '');
    for (i = 0; i < rb.length; i++) rb[i].className = rb[i].className.replace(/\s*\bon\b/g, '') + (i === j ? ' on' : '');
  }
  function cineFocus(e) {
    var info = $('setInfo'); if (!info) return;
    var pc = e; while (pc && pc.parentNode && pc.parentNode.id !== 'setPanel') pc = pc.parentNode;
    if (e.__rg !== undefined) { if (e.__rg !== cineGroup) cineShow(e.__rg); var h = $('setPanel').querySelector('.gon.hint'); info.innerHTML = '<div class="sit">' + esc(e.textContent) + '</div><p>' + esc(h ? h.textContent : '') + '</p><div class="sik">Right: open this category</div>'; return; }
    if (pc && pc.__g !== undefined && pc.__g !== cineGroup) cineShow(pc.__g);
    var sp = e.querySelector ? e.querySelector('span') : null, vb = e.querySelector ? e.querySelector('b') : null, key = cineKey(e), h2 = $('setPanel').querySelector('.gon.hint');
    var title = sp ? sp.textContent : (e.id === 'serverInput' ? 'Stream server address' : e.textContent), val = vb ? vb.textContent : '';
    var row = null; if (e.__set !== undefined && e.__set !== 'custom') { row = String(e.__set).charAt(0) === 'c' ? CUSTOMSET[+String(e.__set).slice(1)] : APPSET[e.__set]; }
    var def = ''; if (row) { var d = row[3].filter(function (x) { return String(x[0]) === String(row[2]); })[0]; def = d ? d[1] : ''; }
    info.innerHTML = '<div class="sit">' + esc(title) + '</div>' + (val ? '<div class="siv">' + esc(val) + '</div>' : '') +
      '<p>' + esc(SETDESC[key] || (h2 ? h2.textContent : '')) + '</p>' + (def ? '<div class="sid">Default · ' + esc(def) + '</div>' : '') +
      '<div class="sik"><b>OK</b> change · <b>Back</b> leave</div>';
  }
  function cineMove(cur, dir) {
    var rail = $('setRail'); if (!rail) return false;
    if (cur.id === 'setSearch' && dir === 'right') { var f0 = $('setPanel').querySelector('.setr.smatch, .gon.focusable, .gon .focusable'); if (f0) setFocus(f0); return true; }
    if (cur.__rg !== undefined) {
      if (dir === 'right') { var f = $('setPanel').querySelector('.gon.focusable, .gon .focusable'); if (f) { setFocus(f); return true; } return true; }
      if (dir === 'left') return true;
      if (dir === 'down' && cur.__rg === rail.querySelectorAll('.srb').length - 1) return true;
      return false;
    }
    if ($('setPanel').contains(cur) && (dir === 'up' || dir === 'down')) {
      var all = $('setPanel').querySelectorAll('.focusable'), list = [], at = -1;
      for (var q = 0; q < all.length; q++) if (all[q].offsetParent !== null) { if (all[q] === cur) at = list.length; list.push(all[q]); }
      if (at >= 0) {
        var nx = list[at + (dir === 'down' ? 1 : -1)];
        if (nx) { setFocus(nx); return true; }
        if (dir === 'up') { var tb = $('tabs').querySelector('.tab.active'); if (tb) setFocus(tb); }
        return true;
      }
    }
    if (dir === 'left' && $('setPanel').contains(cur) && cur.tagName !== 'INPUT') { var rb = rail.querySelectorAll('.srb')[cineGroup]; if (rb) { setFocus(rb); return true; } }
    return false;
  }
  function cycleAppSetting(i) {
    var cust = typeof i === 'string' && i.charAt(0) === 'c', idx = cust ? +i.slice(1) : i;
    var row = (cust ? CUSTOMSET : APPSET)[idx], cur = store.get(row[0], row[2]), opts = row[3], at = 0, k;
    for (k = 0; k < opts.length; k++) if (String(opts[k][0]) === String(cur)) at = k;
    var nv = opts[(at + 1) % opts.length][0]; store.set(row[0], nv); if (row[4]) row[4](nv, row);
    paintSettingsApp(); var kids = $(cust ? 'setCustomize' : 'setApp').children, nb = null; for (var q = 0; q < kids.length; q++) if (kids[q].__set === i) nb = kids[q]; if (nb) setFocus(nb, true);
    if (row[0] === 'ea_hero' && state.hero.length > 1) setHeroList(state.hero);
  }
  function editCustomSource() {
    var c = customSrc() || {};                                                              // the TV keyboard works on input fields: use the two fields in the settings page
    $('setCustomName').value = c.name || ''; $('setCustomUrl').value = c.url || ''; $('setCustomBox').className = ''; setFocus($('setCustomName'));
  }
  // ---- Profiles (start.js owns the screens; these are the Settings entry points) ----
  function paintProf() {
    var box = $('setProf'); if (!box || !window.EA_PROF) return; box.innerHTML = '';
    var p = EA_PROF.current(); if (!p) return;
    var rows = [['switch', 'Profile', p.name, '<span class="pav">' + EA_PROF.avatarOf(p) + '</span>'], ['lock', 'Profile lock (4-digit PIN)', p.pin ? 'On' : 'Off', ''], ['padd', 'Add a profile', EA_PROF.list().length >= 6 ? 'Up to 6' : '', '']];
    if (EA_PROF.list().length > 1 && EA_PROF.manage) rows.push(['pman', 'Remove another profile', EA_PROF.list().length + ' profiles', '']);
    if (EA_PROF.removeCurrent) rows.push(['pdel', 'Delete this profile', p.name, '']);
    rows.forEach(function (r) { var b = el('button', 'setr focusable', r[3] + '<span>' + esc(r[1]) + '</span><b>' + esc(r[2]) + '</b>'); b.__p = r[0]; box.appendChild(b); });
    paintProfBtn();
  }
  function paintProfBtn() { var b = $('navProf'), p = window.EA_PROF && EA_PROF.current(); if (b && p) { b.innerHTML = EA_PROF.avatarOf(p); b.title = p.name; } }
  function profAct(k) {
    if (k === 'switch') { EA_PROF.switchTo(); return; }
    if (k === 'lock') { var p = EA_PROF.current(); if (p.pin) EA_PROF.clearPin(function () { toast('Profile lock off'); paintProf(); }); else EA_PROF.setPin(function () { toast('Profile lock on'); paintProf(); }); return; }
    if (k === 'padd') { if (EA_PROF.list().length >= 6) { toast('Up to 6 profiles — remove one first'); return; } EA_PROF.add(); return; }
    if (k === 'pman') { EA_PROF.manage(function () { paintProf(); var b = $('setProf').querySelector('button'); if (b) setFocus(b); }); return; }
    if (k === 'pdel' && EA_PROF.removeCurrent) { EA_PROF.removeCurrent(); return; }
    if (k === 'pdel') {
      if (!state.pdelAsk) { state.pdelAsk = true; paintProf(); clearTimeout(state.pdelT); state.pdelT = setTimeout(function () { state.pdelAsk = false; paintProf(); }, 4000); return; }
      state.pdelAsk = false; var cur = EA_PROF.current();
      var go = function () { EA_PROF.remove(cur.id); try { sessionStorage.setItem('ea_switch', '1'); } catch (e) { /* ignore */ } location.reload(); };
      if (cur.pin) EA_PROF.verify(go); else go();
    }
  }
  // ---- Settings -> Home rows ----
  function homeRowTitles() {
    var t = [], c = state.cache.anime; if (c && c.rows) c.rows.forEach(function (r) { t.push(r.title); });
    ['Continue Watching', 'New episodes for you', 'Because you watched'].forEach(function (x) { if (t.indexOf(x) < 0) t.push(x); });
    var pr = store.get('ea_rows', null), order = pr && pr.order || [];
    t.sort(function (a, b) { var x = order.indexOf(a), y = order.indexOf(b); return (x < 0 ? 999 : x) - (y < 0 ? 999 : y); });
    return t;
  }
  function openRows(keep) {
    var box = $('setXBox'); state.xk = 'rows'; clearInterval(state.xPoll);
    var pr = store.get('ea_rows', null) || { hide: {}, order: [] }, titles = homeRowTitles();
    pr.order = titles; store.set('ea_rows', pr);
    var h = '<p class="hint">Choose which rows appear on the Anime home page and in what order. Hidden rows are not loaded or drawn.</p>';
    var SPECIAL = { 'Continue Watching': 1, 'New episodes for you': 1, 'Because you watched': 1 };
    titles.forEach(function (t, i) { h += '<div class="rrow"><span class="rt">' + esc(t) + (SPECIAL[t] ? ' <i>(always at the top)</i>' : '') + '</span><button class="btn focusable" data-i="' + i + '" data-a="tog">' + (pr.hide[t] ? 'Hidden' : 'Shown') + '</button>' + (SPECIAL[t] ? '' : '<button class="btn focusable" data-i="' + i + '" data-a="up">Up</button><button class="btn focusable" data-i="' + i + '" data-a="dn">Down</button>') + '</div>'; });
    h += '<div class="setrow"><button id="xClose" class="btn primary focusable">Done</button></div>';
    box.innerHTML = h; box.className = '';
    var bs = box.querySelectorAll('button[data-a]'); for (var i = 0; i < bs.length; i++) bs[i].__rows = { i: +bs[i].getAttribute('data-i'), a: bs[i].getAttribute('data-a') };
    var f = keep ? box.querySelector('button[data-i="' + keep.i + '"][data-a="' + keep.a + '"]') : box.querySelector('button[data-a]'); setFocus(f || $('xClose'));
  }
  function rowsAct(r) {
    var pr = store.get('ea_rows', null) || { hide: {}, order: [] }, t = pr.order, i = r.i;
    if (r.a === 'tog') pr.hide[t[i]] = !pr.hide[t[i]] ? 1 : 0;
    else if (r.a === 'up' && i > 0) { var x = t[i]; t[i] = t[i - 1]; t[i - 1] = x; i--; }
    else if (r.a === 'dn' && i < t.length - 1) { var y = t[i]; t[i] = t[i + 1]; t[i + 1] = y; i++; }
    store.set('ea_rows', pr); state.rowsDirty = true; openRows({ i: i, a: r.a });
  }
  function addAddon(url, name, st) {
    var l = userAddons().filter(function (x) { return x.url !== url; }); l.unshift({ url: url, name: name || hostOf(url), st: st !== false }); store.set('ea_addons', l.slice(0, 8));
  }
  // ---- Settings -> Extra sources (all optional) ----
  function paintExtras() {
    var box = $('setExtra'); if (!box) return; box.innerHTML = '';
    var d = debridCfg(), l = addonList(), c = cineproUrl();
    [['debrid', 'Debrid service', d ? debridName(d.p) + ' · connected' : 'None'], ['addons', 'Add-ons (Stremio / Nuvio)', l.length + ' on' + (userAddons().length ? ' · ' + userAddons().length + ' yours' : ' · preinstalled')], ['cinepro', 'CinePro Core server', c ? hostOf(c) : 'None'], ['p2p', 'P2P (peer-to-peer) streams', p2pOn() ? 'On' : 'Off'], ['p2psrv', 'P2P streaming server', p2pServer() === BUILTIN_P2P && BUILTIN_P2P ? 'Built into this app' : p2pServer() ? hostOf(p2pServer()) : 'None']].filter(function (r) { return !(ED_LITE && r[0] === 'cinepro') && (ED_LITE || !/^p2p/.test(r[0])); }).forEach(function (r) {
      var b = el('button', 'setr focusable', '<span>' + r[1] + '</span><b>' + esc(r[2]) + '</b>'); b.__x = r[0]; box.appendChild(b);
    });
  }
  function closeExtra() { clearInterval(state.xPoll); state.xPoll = null; $('setXBox').className = 'hidden'; $('setXBox').innerHTML = ''; state.xk = null; paintExtras(); }
  function openExtra(kind) {
    var box = $('setXBox'); clearInterval(state.xPoll); state.xk = kind; state.xProv = (debridCfg() || { p: 'rd' }).p;
    var h = '';
    if (kind === 'debrid') {
      h = '<p class="hint">Use your own debrid account to play torrent entries that your add-ons list. The key stays on this device and is sent with each request; our server never stores it. Only files the service already has cached play.</p>' +
        '<button id="xProv" class="btn focusable"></button><input id="xKey" class="focusable" type="text" placeholder="API key" autocomplete="off" spellcheck="false">' +
        '<div class="setrow"><button id="xSave" class="btn primary focusable">Save and check</button><button id="xPhone" class="btn focusable">Send from phone</button><button id="xRemove" class="btn focusable">Remove</button><button id="xClose" class="btn focusable">Close</button></div>';
    } else if (kind === 'addons') {
      h = '<p class="hint">' + PRE.map(function (p) { return p.name; }).join(', ') + ' are <b>already preinstalled</b> and on. Switch one off here with OK, or remove or add it from your phone (Send from phone). Add your own below, or scan the QR code with Send from phone to sign in to your Stremio account and bring your add-ons. Stremio and Nuvio add-ons both work: paste the add-on\'s address (the link that ends in manifest.json). Add-ons are optional extra sources and are never required to play anything.</p><div id="xList"></div>' +
        '<input id="xUrl" class="focusable" type="text" placeholder="https://your-addon.example/manifest.json" autocomplete="off" spellcheck="false">' +
        '<div class="setrow"><button id="xSave" class="btn primary focusable">Add</button><button id="xPhone" class="btn focusable">Send from phone</button><button id="xClose" class="btn focusable">Close</button></div>';
    } else if (kind === 'p2psrv') {
      h = '<p class="hint">P2P titles (torrents from your add-ons) play through a streaming server you run yourself: the free Stremio service on a computer in your home (it listens on port 11470). Enter its address, for example http://192.168.1.20:11470. A debrid service works too and needs no server.</p>' +
        '<input id="xUrl" class="focusable" type="text" placeholder="http://192.168.1.20:11470" autocomplete="off" spellcheck="false">' +
        '<div class="setrow"><button id="xSave" class="btn primary focusable">Save</button><button id="xRemove" class="btn focusable">Remove</button><button id="xClose" class="btn focusable">Close</button></div>';
    } else {
      h = '<p class="hint">CinePro Core is an open-source streaming API that you (or someone you trust) host. Enter its address, for example https://cinepro.example. It is an optional extra source.</p>' +
        '<input id="xUrl" class="focusable" type="text" placeholder="https://your-cinepro.example" autocomplete="off" spellcheck="false">' +
        '<div class="setrow"><button id="xSave" class="btn primary focusable">Save</button><button id="xPhone" class="btn focusable">Send from phone</button><button id="xRemove" class="btn focusable">Remove</button><button id="xClose" class="btn focusable">Close</button></div>';
    }
    box.innerHTML = h + '<div id="xInfo" class="hint"></div><div id="xQr"></div>'; box.className = '';
    if (kind === 'debrid') { paintProv(); $('xKey').value = ''; setFocus($('xKey')); }
    else { if (kind === 'addons') paintAddonList(); else $('xUrl').value = kind === 'p2psrv' ? store.get('ea_p2psrv', '') : cineproUrl(); setFocus($('xUrl')); }
  }
  function paintProv() { $('xProv').textContent = 'Service: ' + debridName(state.xProv); }
  function paintAddonList() {
    var l = userAddons(), box = $('xList'); box.innerHTML = '';
    var gone = 0; PRE.forEach(function (p) { var s = preState(p.id); if (s === 'gone') { gone++; return; } var b = el('button', 'setr focusable', '<span>' + esc(p.name) + ' <small>preinstalled' + (p.note ? ' · ' + esc(p.note) : '') + '</small></span><b>' + (s === 'on' ? 'On' : 'Off') + '</b>'); b.__pre = p.id; box.appendChild(b); });
    if (gone) { var rb = el('button', 'setr focusable', '<span>Restore preinstalled add-ons</span><b>' + gone + ' removed</b>'); rb.id = 'xRestore'; box.appendChild(rb); }
    l.forEach(function (x, i) { var b = el('button', 'setr focusable', '<span>' + esc(x.name) + '</span><b>Remove</b>'); b.__xdel = i; box.appendChild(b); });
  }
  function xmsg(t) { var i = $('xInfo'); if (i) i.textContent = t; toast(t); }
  function saveExtra() {
    var k = state.xk;
    if (k === 'debrid') {
      var key = $('xKey').value.trim(); if (key.length < 8) { xmsg('Paste your API key first'); return; }
      xmsg('Checking the key…');
      api({ action: 'debrid_check' }, { headers: { 'x-debrid': state.xProv + ':' + key } }).then(function (r) {
        store.set('ea_debrid', { p: state.xProv, k: key });
        xmsg(debridName(state.xProv) + ' connected' + (r.user ? ' as ' + r.user : '') + (r.premium === false ? ' — but the account is not premium' : ''));
        $('xKey').value = ''; paintExtras();
      }).catch(function (e) { xmsg('Could not use that key: ' + e.message); });
    } else if (k === 'addons') {
      var u = $('xUrl').value.trim(); if (!/^(https?|stremio):\/\/\S+$/i.test(u)) { xmsg('Enter the add-on address (https://…/manifest.json)'); return; }
      xmsg('Checking the add-on…');
      api({ action: 'addon_check', url: u }).then(function (r) {
        if (r.streams === false && !ED_LITE) { xmsg((r.name || 'That add-on') + ' does not provide streams'); return; }
        addAddon(u, r.name, r.streams !== false); $('xUrl').value = ''; paintAddonList(); paintExtras();
        xmsg(r.name + ' added' + (r.config ? ' (it may need configuring on its own page first)' : ''));
      }).catch(function (e) { xmsg('Could not use that add-on: ' + e.message); });
    } else if (k === 'p2psrv') {
      var ps = $('xUrl').value.trim(); if (!/^(https?:\/\/)?[^\s\/]+(:\d+)?\/?$/i.test(ps)) { xmsg('Enter the server address, e.g. http://192.168.1.20:11470'); return; }
      store.set('ea_p2psrv', ps); paintExtras(); xmsg('P2P streaming server saved');
    } else {
      var c = $('xUrl').value.trim();
      if (!/^https?:\/\/\S+$/i.test(c)) { xmsg('Enter the server address (https://…)'); return; }
      store.set('ea_cinepro', c); paintExtras(); xmsg('CinePro Core saved');
    }
  }
  function removeExtra() {
    if (state.xk === 'debrid') { store.set('ea_debrid', null); xmsg('Debrid service removed'); }
    else if (state.xk === 'p2psrv') { store.set('ea_p2psrv', ''); $('xUrl').value = ''; xmsg('P2P streaming server removed'); }
    else if (state.xk === 'cinepro') { store.set('ea_cinepro', ''); $('xUrl').value = ''; xmsg('CinePro Core removed'); }
    if (state.mvia === 'addon' && !hasExtra()) { state.mvia = 'auto'; store.set('ea_msrc', 'auto'); }
    paintExtras();
  }
  function phoneExtra() {                                                          // like the IPTV "Add with your phone": scan the QR, type there, it arrives here
    var kind = state.xk; clearInterval(state.xPoll); $('xInfo').textContent = 'Getting a code…';
    api({ action: 'pair_start' }).then(function (p) {
      if (state.xk !== kind) return;
      $('xInfo').textContent = 'On your phone open ' + p.url.replace(/^https?:\/\//, '') + ' and enter the code ' + p.code + ' (or scan the QR code), then choose ' + (kind === 'debrid' ? 'Debrid key' : kind === 'addons' ? 'Stremio account or Add-on' : 'CinePro') + '.';
      if (EA.qr) EA.qr($('xQr'), p.url + '?code=' + p.code + (ED_LITE ? '&lite=1' : '') + (kind === 'addons' ? '&kind=stremio' : kind === 'debrid' ? '&kind=debrid' : ''));
      var until = Date.now() + p.expiresIn * 1000;
      state.xPoll = setInterval(function () {
        if (Date.now() > until) { clearInterval(state.xPoll); $('xInfo').textContent = 'The code expired. Press Send from phone again.'; return; }
        api({ action: 'pair_poll', code: p.code }).then(function (x) {
          if (x.status === 'expired') { clearInterval(state.xPoll); $('xInfo').textContent = 'The code expired. Press Send from phone again.'; return; }
          if (x.status !== 'ok' || !x.playlist) return;
          clearInterval(state.xPoll); var d = x.playlist;
          if (d.type === 'debrid') { store.set('ea_debrid', { p: d.p, k: d.k }); xmsg(debridName(d.p) + ' key received'); }
          else if (d.type === 'addon') { addAddon(d.url, hostOf(d.url)); xmsg('Add-on received'); if (state.xk === 'addons') paintAddonList(); }
          else if (d.type === 'stremio') { applyStremio(d); xmsg('Stremio add-ons received: ' + (d.addons || []).length); if (state.xk === 'addons') paintAddonList(); }
          else if (d.type === 'cinepro') { store.set('ea_cinepro', d.url); xmsg('CinePro Core received'); }
          paintExtras();
        }).catch(function () {});
      }, 3000);
    }).catch(function (e) { $('xInfo').textContent = e.message; });
  }
  function applyStremio(d) {                                                      // add-ons from the phone's Stremio sign-in: replace the ones synced last time, keep the ones typed in, never touch Torrentio/Peerflix except as asked
    var keep = userAddons().filter(function (x) { return !x.stremio; }), add = [];
    (d.addons || []).slice(0, 20).forEach(function (x) { if (x && /^https?:\/\/\S+$/i.test(x.url || '') && !PRE.some(function (p) { return p.url === x.url; })) add.push({ url: x.url, name: String(x.name || hostOf(x.url)).slice(0, 60), stremio: 1, st: x.st !== false, sub: !!x.sub }); });
    store.set('ea_addons', add.concat(keep).slice(0, 12));
    if (d.pre) PRE.forEach(function (p) { if (d.pre[p.id] === false) setPre(p.id, 'gone'); else if (d.pre[p.id] === true && preState(p.id) === 'gone') setPre(p.id, 'on'); });
  }
  function saveCustomSource() {
    var n = $('setCustomName').value.trim(), u = $('setCustomUrl').value.trim();
    if (!u) { store.set('ea_custom_src', null); if (state.mvia === 'custom') { state.mvia = 'auto'; store.set('ea_msrc', 'auto'); } toast('Custom player removed'); }
    else if (!/^https?:\/\/\S+$/i.test(u) || !/\{(imdb|tmdb|id)\}/.test(u)) { toast('The address must start with http(s):// and contain {imdb} or {tmdb}'); return; }
    else { store.set('ea_custom_src', { name: n || 'Custom', url: u }); toast('Custom player saved — pick it under Source on a movie page'); }
    $('setCustomBox').className = 'hidden'; paintSettingsApp(); setFocus($('setApp').lastChild);
  }
  function resetAppSettings() {
    APPSET.forEach(function (row) { try { localStorage.removeItem(row[0]); } catch (e) { /* ignore */ } });
    ['ea_custom_src', 'ea_adseen', 'ea_lite', 'ea_subpos', 'ea_subsize', 'ea_live_set'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } });
    state.audioPref = 'sub'; state.mq = 'auto'; applyAccent(); applySubStyle(); paintSettingsApp(); paintSetSubs(); toast('Settings reset (playlists, favorites and progress are kept)');
  }
  function paintSetSubs() {
    $('setSubPos').innerHTML = 'Position: ' + SUBPOS[subPos()]; $('setSubSize').innerHTML = 'Size: ' + optName(SUBSIZE, subSize());
    $('setLite').innerHTML = (LITE ? '✔ Fast mode: On' : '✕ Fast mode: Off');
  }
  var SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  function menuRows() {                                              // the hosted-player menu also gets the subtitle layers row (beta)
    var rows = menuRows0();
    if (rows && isVid(state.anime) && state.embed) { var at = rows.length; rows.forEach(function (r, i) { if (r && r.key === 'subs' && at === rows.length) at = i + 1; }); rows.splice(at, 0, layerRow()); }
    return rows;
  }
  function menuRows0() {
    var opts = qualityOptions(), qi = curQualityIndex(opts);
    var movie = isVid(state.anime);
    var vias = movie ? srcOpts().map(function (o) { return o[0]; }) : SOURCES, cur = movie ? (state.mvia || 'auto') : (state.via || 'auto'), vi = Math.max(0, vias.indexOf(cur));
    var names = movie ? (function () { var n = {}; srcOpts().forEach(function (o) { n[o[0]] = o[1]; }); return n; })() : SRC_NAMES;
    function srcLabel(k) {                                          // SourceIQ status: Recommended / Reliable / Untested / Temporarily unavailable
      if (movie) return names[k] || k;                                               // codenames only: the real player stays hidden
      if (k === 'auto') return 'Auto · ' + (SRC_NAMES[iq.order(SRC_KEYS)[0]] || 'Polaris') + ' first';
      var st = iq.status(k, SRC_KEYS); return (SRC_NAMES[k] || k) + (st && st.short ? ' · ' + st.short : '');
    }
    var litePre = ED_LITE || state.thMode ? [{ key: 'sources', label: 'Sources', value: (state.liteList || []).length ? (state.liteList.length + ' found') : 'none yet', change: function () { openSources(); } }] : [];
    var srcRow = { key: 'source', label: movie ? 'Server' : 'Source', value: srcLabel(vias[vi]),
      change: function (dir) {
        var nv = vias[(vi + dir + vias.length) % vias.length];
        if (movie) { state.mvia = nv; store.set('ea_msrc', nv); } else state.via = nv;
        var at = state.embed ? (isCin() ? cinNow() : 0) : video.currentTime; toast((movie ? 'Server: ' : 'Source: ') + srcLabel(nv));
        closeMenu(); state.oldTry = false; play(state.anime, state.ep, at > 5 ? at : 0, true);
      } };
    var posRow = { key: 'subpos', label: 'Subtitle position', value: SUBPOS[subPos()],
      change: function (dir) { setSubPos(Math.max(0, Math.min(SUBPOS.length - 1, subPos() - dir))); } };    // Right = lower
    var syncRow = { key: 'sync', label: 'Subtitle sync', value: (state.os.off >= 0 ? '+' : '') + state.os.off.toFixed(1) + 's',
      change: function (dir) { state.os.userPick = true; state.os.off = Math.max(-15, Math.min(15, Math.round((state.os.off + dir * 0.5) * 10) / 10)); } };
    function subRow() {
      var so = subOptions(), loading = state.os.osLoading && !state.os.osLoaded;
      return { key: 'subs', label: 'Subtitles', value: so.opts[so.cur].label + (loading ? ' · loading…' : ''),
        change: function (dir) {
          if (!state.os.osLoaded && !state.os.osLoading) { osFetchList(); toast('Fetching OpenSubtitles…'); }
          var n = (so.cur + dir + so.opts.length) % so.opts.length; so.opts[n].apply();
        } };
    }
    function timerRow() {                                             // plain players: subtitles run on a timer the viewer starts with the film
      var m = state.mclock, on = !!(m && m.on);
      return { key: 'timer', label: 'Subtitle timer', value: on ? 'Running ' + fmt(mNow()) + ' · OK pauses · ◀ back 10 s' : (m && m.t > 0 ? 'Paused ' + fmt(m.t) + ' · OK resumes' : 'Press OK when the film starts'),
        change: function (dir) { if (dir < 0) mBack(10); else mToggle(); } };
    }
    function fileRow() {                                              // which file of the chosen language (OpenSubtitles #1..#n / stream track)
      var o = state.os; if (o.idx < 0) return null;
      var lang = o.items[o.idx].lang, group = itemsOf(lang); if (group.length < 2) return null;
      var pos = group.indexOf(o.idx), it = o.items[o.idx];
      return { key: 'file', label: 'Subtitle file', value: (it.short || it.label) + ' (' + (pos + 1) + '/' + group.length + ')',
        change: function (dir) { o.userPick = true; o.off = 0; var ni = group[(pos + dir + group.length) % group.length]; subSelect(ni); rememberSub(ni); } };
    }
    if (movie && state.embed) {
      if (state.embedKind === 'vidcore') return isCin() ? [srcRow, subRow(), fileRow(), syncRow, posRow,
        { key: 'q', label: 'Quality', value: 'Auto (up to 4K)', change: function () { toast(srvName(state.embedName) + ' picks quality automatically'); } }] : [srcRow,
        subRow(), fileRow(), timerRow(), syncRow, posRow,
        { key: 'q', label: 'Quality', value: 'Auto (up to 4K)', change: function () { toast(srvName(state.embedName) + ' picks quality automatically'); } }];
      return [srcRow, subRow(), fileRow(), syncRow, posRow,
        { key: 'q', label: 'Quality', value: optName(MOVIE_QUALITIES, String(state.mq)),
          change: function (dir) {
            var qs = MOVIE_QUALITIES.map(function (o) { return o[0]; }), n = qs[(qs.indexOf(String(state.mq)) + dir + qs.length) % qs.length];
            state.mq = n; store.set('ea_mq', n); var at = cinNow(); closeMenu(); toast('Quality: ' + optName(MOVIE_QUALITIES, n)); play(state.anime, state.ep, at > 5 ? at : 0, true);
          } }];
    }
    var rows = [
      { key: 'quality', label: 'Quality', value: opts.length ? opts[qi].label : 'Single stream',
        change: function (dir) { if (opts.length < 2) { toast('This source has a single quality'); return; }
          var n = (qi + dir + opts.length) % opts.length; opts[n].apply(); store.set(movie ? 'ea_mq' : 'ea_q', String(opts[n].pref)); setQualityLabel(); toast('Quality: ' + opts[n].label); } }
    ];
    if (!movie) rows.push({ key: 'audio', label: 'Audio', value: audioCur() === 'dub' ? 'English (dub)' : 'Japanese (sub)', change: function () { setAudio(audioCur() === 'dub' ? 'sub' : 'dub'); } });
    rows.push(subRow());
    var fr = fileRow(); if (fr) rows.push(fr);
    if (state.os.idx >= 0) rows.push(syncRow);
    rows.push(posRow);
    rows.push({ key: 'speed', label: 'Speed', value: (state.speed || 1) + '×', change: function (dir) {
      var i = Math.max(0, SPEEDS.indexOf(state.speed || 1)); state.speed = SPEEDS[(i + dir + SPEEDS.length) % SPEEDS.length]; video.playbackRate = state.speed; } });
    if (litePre.length && movie) rows.push(litePre[0]);
    rows.push(srcRow);
    return rows;
  }
  function renderMenu() {
    var rows = menuRows().filter(Boolean), box = $('mrows'); box.innerHTML = '';
    if (state.menuIdx >= rows.length) state.menuIdx = rows.length - 1;
    state.menuRows = rows;
    rows.forEach(function (r, i) {
      var d = el('div', 'mrow' + (i === state.menuIdx ? ' sel' : ''), '<span class="ml">' + esc(r.label) + '</span><span class="mv">◀ ' + esc(r.value) + ' ▶</span>');
      d.onclick = function () { state.menuIdx = i; r.change(1); if (!$('pmenu').className.match(/hidden/)) renderMenu(); };
      box.appendChild(d);
    });
  }
  function openMenu() { state.menuIdx = Math.min(state.menuIdx || 0, 6); if (!state.os.osLoaded && !state.os.osLoading && state.anime) osFetchList(); state.menuOpen = true; $('pmenu').className = ''; renderMenu(); hud(); clearTimeout(state.hudTimer); }
  function closeMenu() { state.menuOpen = false; $('pmenu').className = 'hidden'; hud(); }
  function menuKey(k) {
    var n = state.menuRows.length;
    if (k === KEY.UP) state.menuIdx = (state.menuIdx + n - 1) % n;
    else if (k === KEY.DOWN) state.menuIdx = (state.menuIdx + 1) % n;
    else if (k === KEY.LEFT) state.menuRows[state.menuIdx].change(-1);
    else if (k === KEY.RIGHT || k === KEY.ENTER) state.menuRows[state.menuIdx].change(1);
    else if (k === KEY.PLAY || k === KEY.PAUSE || k === KEY.PLAYPAUSE) { if (!state.embed) togglePlay(); return; }   // media keys never close the menu
    else return;                                                                  // only Back closes it
    if (state.menuOpen) renderMenu();
  }
  function startVideo(d, startAt, tk) {
    a4kOff(); state.a4kRelay = false; try { video.removeAttribute('crossorigin'); } catch (e) { /* ignore */ }
    clearTracks();
    state.src = d; state.pPlay = { key: d.key, t0: performance.now(), ok: false, failed: false }; qInit(); state.playFail = false; guardStart(); state.triedProxy = false; state.startAt = startAt; state.qIdx = 0; state.menuOpen = false; $('pmenu').className = 'hidden';
    // Subtitle tracks from the stream are fetched through the API (CORS-open) and drawn by our overlay (exact sync)
    state.srcAudio = d.audio || 'sub';
    subSetStream(d.subtitles || []);
    subAuto();
    startSubLoop();
    state.hasSoftSubs = !!(d.subtitles && d.subtitles.length);
    if (state.hasSoftSubs) osFetchList(function () { subAuto(); });
    var isHls = d.type === 'hls' || /m3u8/i.test(d.url);
    var safariNative = IS_SAFARI && isHls && !!video.canPlayType('application/vnd.apple.mpegurl') && d.provider !== 'direct';          // Safari (Mac, iPad) plays HLS natively: smoother and AirPlay-ready
    if (isHls && window.Hls && Hls.isSupported() && !safariNative && !(window.AVP && AVP.use())) {   // Samsung AVPlay (avp.js) plays HLS itself
      state.hls = newHls();
      state.hls.loadSource(d.url);
      state.hls.attachMedia(video);
      state.netRetry = 0; state.mediaRetry = 0;
      state.hls.on(Hls.Events.ERROR, function (_, e) {                       // self-heal before giving up
        if (!e.fatal) return;
        if (state.src && state.src.provider === 'direct' && !state.triedProxy && /manifestLoad|levelLoad/.test(e.details || '') && fallbackToProxy()) return;      // a typed-in address that the browser may not read (no cross-origin permission): the relay at once
        if (e.type === Hls.ErrorTypes.NETWORK_ERROR && state.netRetry++ < 3) { state.hls.startLoad(); return; }
        if (e.type === Hls.ErrorTypes.MEDIA_ERROR && state.mediaRetry++ < 3) { state.hls.recoverMediaError(); return; }
        if (!fallbackToProxy() && !streamDead()) showPlayFail(e.details || 'playback error', video.currentTime);
      });
    } else {
      video.src = d.url; // native HLS (Tizen/Safari) or mp4 (a WebTorrent file: its address is served by the page's own service worker)
    }
    video.onloadedmetadata = function () {
      if (startAt > 5 && startAt < video.duration - 30) video.currentTime = startAt;
    };
    setQualityLabel();
    var pr = video.play(); if (pr && pr.catch) pr.catch(function () { pmsg('Press Enter / Space to play', false); });
    clearTimeout(state.startTimer);                                          // never started after 25s: other route, then next source
    state.startTimer = setTimeout(function startCheck() {
      if (tk !== state.token || state.view !== 'player' || video.paused || video.readyState >= 3 || video.currentTime > 0.5) return;
      if (fallbackToProxy()) { toast('Slow source — switching route'); state.startTimer = setTimeout(startCheck, 20000); } else streamDead();
    }, 25000);
  }
  video.addEventListener('playing', function () {
    if (state.liveOn) return;
    clearTimeout(state.waitTimer); pmsg('', false); paintPlayBtn();
    if (chk.on && chk.kind === 'anime' && chk.playKey) { var pn = SRC_NAMES[chk.playKey] || chk.playKey; chk.playKey = null; chkSet(pn, 'ok'); chkDone('Playing on ' + pn, true); }   // the picture moves: now it gets its tick
    a4kAuto();                                                                        // "2160p (Anime4K)" chosen before: start it on the new picture
    if (state.pq && state.pq.waitAt) { state.pq.stallMs += Date.now() - state.pq.waitAt; state.pq.waitAt = 0; }
    var p = state.pPlay;
    if (p && !p.ok && p.key && state.anime && !isVid(state.anime)) { p.ok = true; iq.recordPlay(p.key, true, performance.now() - p.t0); }      // time to first frame
  });
  video.addEventListener('pause', function () { if (state.liveOn) return; paintPlayBtn(); hud(); });
  video.addEventListener('waiting', function () {
    if (state.liveOn) return;
    pmsg('', true);
    if (state.pq && state.pPlay && state.pPlay.ok && !state.pq.waitAt && !video.seeking) { state.pq.stalls++; state.pq.waitAt = Date.now(); }       // a stall (not a seek)
    clearTimeout(state.waitTimer);                                           // stalled for 15s -> try the server relay once
    state.waitTimer = setTimeout(function () { if (state.view === 'player' && video.readyState < 3 && !video.paused) { if (fallbackToProxy()) toast('Slow connection — switching route'); } }, 15000);
  });
  video.addEventListener('volumechange', function () { store.set('ea_vol', { v: video.volume, m: video.muted }); });
  // Look up the next episode's stream while this one plays, so "next episode" starts instantly
  function sourceParams(a, ep) {
    var r = partFor(a, ep), b = r.a;                                             // a merged anime: that season's id and titles, its own episode number
    return { action: 'sources', via: state.via || 'auto', audio: state.audioPref === 'dub' ? 'dub' : '', id: b.id, mal: b.mal || '', title: b.title, alt: b.titleRomaji || '', syn: (b.synonyms || []).join('|'), ep: r.ep, skip: '', order: iqOrder() };
  }
  function abortSources() {                         // leaving a search / episode: stop work nobody is waiting for
    if (state.srcCtl) { try { state.srcCtl.abort(); } catch (e) {} state.srcCtl = null; }
  }
  function dropPrefetch() {
    if (state.pre && state.pre.ctl) { try { state.pre.ctl.abort(); } catch (e) {} }
    state.pre = null;
  }
  function prefetchNext() {
    var a = state.anime; if (!a || isVid(a) || (a.episodes && state.ep >= a.episodes)) return;
    var key = a.id + ':' + (state.ep + 1) + ':' + state.audioPref + ':' + (state.via || 'auto');
    if (state.pre && state.pre.key === key) return;
    var ctl = window.AbortController ? new AbortController() : null;
    var p = api(sourceParams(a, state.ep + 1), { signal: ctl && ctl.signal }); p.catch(function () {});
    state.pre = { key: key, p: p, at: Date.now(), ctl: ctl };
  }
  function takePrefetch(a, ep) {
    var pre = state.pre, key = a.id + ':' + ep + ':' + state.audioPref + ':' + (state.via || 'auto');
    if (!pre || pre.key !== key || state.srcSkip.length || Date.now() - pre.at > 10 * 60000) return null;   // older links may be stale
    state.pre = null; return pre.p;
  }
  // This source's stream does not play here: ask the server for the next source (Auto mode only)
  function nextSource() {
    var d = state.src, a = state.anime;
    if (!d || !d.key || !a || isVid(a) || (state.via && state.via !== 'auto') || state.srcSkip.length >= 12) return false;
    var at = video.currentTime > 5 ? video.currentTime : state.startAt;
    toast('That source did not play — trying the next one');
    play(a, state.ep, at, true, state.srcSkip.concat([d.key]));
    return true;
  }
  // If the direct link fails in this viewer's browser/TV, retry once through our own server
  function fallbackToProxy() {
    var d = state.src;
    if (!d || !d.proxyUrl || state.triedProxy || d.proxyUrl === d.url) return false;
    state.triedProxy = true;
    pmsg('Switching route…', true);
    var at = video.currentTime > 5 ? video.currentTime : state.startAt;
    state.startAt = at;
    if (state.hls) { state.hls.destroy(); state.hls = null; }
    if (d.type === 'auto' && window.fetch) {                                              // an address with no .m3u8 / .mp4 in it: look at the first bytes through the relay to see whether it is an HLS playlist
      var tk0 = state.token;
      fetch(d.proxyUrl, { headers: { Range: 'bytes=0-511' } }).then(function (r) {
        var rd = r.body && r.body.getReader ? r.body.getReader() : null;
        if (!rd) return r.text().then(function (t) { return t; });
        return rd.read().then(function (x) { try { rd.cancel(); } catch (e) { /* ignore */ } var b = x.value || [], s = ''; for (var i = 0; i < Math.min(b.length, 7); i++) s += String.fromCharCode(b[i]); return s; });
      }).then(function (head) {
        if (tk0 !== state.token) return;
        var hls = String(head).indexOf('#EXTM3U') === 0; d.type = hls ? 'hls' : 'file';
        if (hls) d.proxyUrl += '&hls=1';
        state.triedProxy = false; fallbackToProxy();
      }).catch(function () { if (tk0 === state.token) { d.type = 'file'; state.triedProxy = false; fallbackToProxy(); } });
      return true;
    }
    if (/m3u8/i.test(d.proxyUrl) || d.type === 'hls') {
      if (window.Hls && Hls.isSupported() && !(window.AVP && AVP.use())) { state.hls = newHls(); state.hls.loadSource(d.proxyUrl); state.hls.attachMedia(video); }
      else video.src = d.proxyUrl;
    } else video.src = d.proxyUrl;
    var pr = video.play(); if (pr && pr.catch) pr.catch(function () {});
    return true;
  }
  // ---- Playback guard: a stream that stalls, freezes or shows no picture is noticed within seconds and recovered step by step, and a final failure always leaves a visible message and choices ----
  //   1) re-fetch / recover in place   2) switch route (server relay)   3) next source (SourceIQ marks this one)   4) a clear panel: OK = retry, Up = choose another source, Back = leave
  var guard = { timer: null, last: -1, moveAt: 0, rung: 0, calm: 0, startAt: 0 };
  function guardStart() { clearInterval(guard.timer); guard.last = -1; guard.moveAt = Date.now(); guard.rung = 0; guard.calm = 0; guard.startAt = Date.now(); guard.timer = setInterval(guardTick, 2000); }
  function guardStop() { clearInterval(guard.timer); guard.timer = null; }
  function guardTick() {
    if (state.view !== 'player' || state.liveOn || state.embed || !state.src || state.oldEng || state.playFail) return;
    var now = Date.now(), t = video.currentTime;
    if (video.paused || video.seeking || state.menuOpen) { guard.moveAt = now; guard.last = t; return; }       // the viewer paused or is seeking
    if (Math.abs(t - guard.last) > 0.05) {                                                                      // the picture is moving
      guard.last = t; guard.moveAt = now; guard.calm += 2000;
      if (guard.calm > 20000) guard.rung = 0;                                                                   // healthy for 20 s: the next problem starts again at step 1
      var blind = !(window.AVP && AVP.active()) && state.pPlay && state.pPlay.ok && video.videoWidth === 0 && video.videoHeight === 0 && now - guard.startAt > 9000;   // sound but no picture
      if (blind && !guard.blindAt) guard.blindAt = now;
      if (blind && now - guard.blindAt > 8000) { guard.blindAt = 0; guardEscalate('no picture'); }
      if (!blind) guard.blindAt = 0;
      return;
    }
    guard.last = t; guard.calm = 0;
    var limit = state.pPlay && state.pPlay.ok ? 12000 : 30000;                                                   // frozen while playing / never started
    if (now - guard.moveAt > limit) { guard.moveAt = now; guardEscalate(state.pPlay && state.pPlay.ok ? 'stalled' : 'did not start'); }
  }
  function guardEscalate(why) {
    var r = guard.rung++, at = video.currentTime > 5 ? video.currentTime : state.startAt;
    if (r === 0 && state.hls) {                                              // 1) in place
      toast('Reconnecting…');
      try { if (why === 'no picture') state.hls.recoverMediaError(); else state.hls.startLoad(); } catch (e) { /* ignore */ }
      var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); return;
    }
    if (r <= 1 && fallbackToProxy()) { toast('Trying another route…'); return; }                               // 2) route
    if (r <= 2 && streamDead()) return;                                                                         // 3) next source (Auto), SourceIQ remembers
    showPlayFail(why, at);                                                                                      // 4) never a silent black screen
  }
  function showPlayFail(why, at) {
    guardStop(); playFailed(); state.playFail = true; state.failAt = at || 0; $('spinner').className = '';
    pmsg('Playback stopped (' + why + ').   OK: try again   ·   Up: choose another source   ·   Back: leave', false); hud();
  }
  function retryPlay() {
    state.playFail = false; var a = state.anime; if (!a) return;
    if (ED_LITE && state.src && state.src.liteId) state.liteSkip = (state.liteSkip || []).concat([state.src.liteId]);
    pmsg('Trying again…', true); state.srcSkip = []; state.triedProxy = false;
    play(a, state.ep, state.failAt || 0, true, []);
  }
  video.addEventListener('error', function () {
    if (state.liveOn || !video.getAttribute('src')) return;
    if (!fallbackToProxy() && !streamDead()) showPlayFail('the stream could not be played', video.currentTime);
  });
  video.addEventListener('progress', function () {
    if (state.liveOn) return;
    if (video.duration && video.buffered.length) $('seekBuf').style.width = video.buffered.end(video.buffered.length - 1) / video.duration * 100 + '%';
  });
  video.addEventListener('timeupdate', function () {
    if (state.liveOn) return;                                                  // live TV: infinite duration, nothing to save
    var d = video.duration, t = video.currentTime;
    if (state.pq) { var dt = t - state.pq.lastT; if (state.pq.lastT >= 0 && dt > 0 && dt < 2.5) state.pq.played += dt; state.pq.lastT = t; var qh = qHeight(); if (qh) state.pq.h = qh; }
    if (d) $('seekBar').style.width = t / d * 100 + '%';
    $('pTime').textContent = fmt(t) + ' / ' + fmt(d);
    if (Date.now() - state.lastSave > 5000 && t > 3 && d) { state.lastSave = Date.now(); setProg(state.anime, state.ep, t, d); alMaybeUpdate(state.anime, state.ep, t, d); }
    updateSkip(t);
    if (d && t > d * 0.6 && t > 60) prefetchNext();
  });
  // Skip intro / outro (AniSkip timestamps)
  function updateSkip(t) {
    var sk = state.skip, b = $('skipBtn'), hit = null;
    if (sk && sk.op && t >= sk.op.start - 1 && t < sk.op.end - 1) hit = { to: sk.op.end, label: 'Skip Intro' };
    else if (sk && sk.recap && t >= sk.recap.start - 1 && t < sk.recap.end - 1) hit = { to: sk.recap.end, label: 'Skip Recap' };
    else if (sk && sk.ed && t >= sk.ed.start - 1 && t < sk.ed.end - 1) hit = { to: sk.ed.end, label: 'Skip Outro' };
    if (hit && store.get('ea_autoskip', false) === true && state.skipTo !== hit.to) { state.skipTo = hit.to; video.currentTime = hit.to; toast(hit.label + ' skipped'); return; }      // Settings: skip automatically
    if (hit) { state.skipTo = hit.to; b.innerHTML = hit.label + ' ' + ic('next'); if (b.className !== 'skipbtn show') b.className = 'skipbtn show'; }
    else if (b.className !== 'skipbtn hidden') b.className = 'skipbtn hidden';
  }
  function doSkip() { if (state.skipTo) { video.currentTime = state.skipTo; $('skipBtn').className = 'skipbtn hidden'; hud(); } }
  video.addEventListener('ended', function () {
    if (state.liveOn) return;
    var a = state.anime;
    if (isVid(a)) { embedEnded(); return; }
    if (a.episodes && state.ep >= a.episodes) { setProg(a, state.ep, 0, 0); autoStatus(a, state.ep, true); closePlayer(); toast('Series finished — marked Completed'); return; }
    setProg(a, state.ep + 1, 0, 0);
    if (store.get('ea_autonext', true) === false) { closePlayer(); toast('Episode finished'); return; }       // Settings: play the next episode automatically
    play(a, state.ep + 1, 0);
  });
  function stopVideo() {
    a4kOff(); state.a4kRelay = false; try { video.removeAttribute('crossorigin'); } catch (e) { /* ignore */ }
    guardStop(); flushQuality(false); wtStop();
    if (state.hls) { state.hls.destroy(); state.hls = null; }
    try { video.pause(); video.removeAttribute('src'); video.load(); } catch (e) {}
    clearTracks();
    $('seekBar').style.width = '0'; $('seekBuf').style.width = '0';
  }
  function closePlayer() {
    if (EA.sponsor) EA.sponsor.hidePause();
    state.token++; abortSources(); dropPrefetch(); chkClose(); state.menuOpen = false; $('pmenu').className = 'hidden'; $('skipBtn').className = 'skipbtn hidden'; hideEmbed();
    if (video.duration && video.currentTime > 3) setProg(state.anime, state.ep, video.currentTime, video.duration);
    stopVideo();
    state.hudIdx = -1; if (fsElement()) leaveFS();
    $('player').className = 'hidden';
    if (state.sportsPlay && state.anime && state.anime.sports && EA.sports) { EA.sports.afterPlayer(); return; }                   // Live Sports (add-on channel): back to the match sheet
    state.view = 'detail';
    paintDetailButtons(); renderEpisodes();
    var cur = $('dEps').querySelector('.cur');
    setFocus(cur || $('dPlay'));
  }
  function seek(sec) { if (video.duration) { video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + sec)); } toast((sec > 0 ? '+' : '') + sec + 's'); hud(); }
  function togglePlay() { if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else video.pause(); hud(); }
  function stepEp(d) {
    var a = state.anime, n = state.ep + d;
    if (a.kind === 'movie') return;
    if (isTv(a)) { n = tvStep(a, state.ep, d); if (!n) { toast(d > 0 ? 'This is the last episode' : 'This is the first episode'); return; } play(a, n, 0); return; }
    if (n < 1 || (a.episodes && n > a.episodes)) { toast(d > 0 ? 'This is the last episode' : 'This is the first episode'); return; }
    play(a, n, 0);
  }
  function toggleCC() {
    var so = subOptions();
    if (so.opts.length < 2) { toast(state.os.osLoading ? 'Looking for subtitles…' : 'English subtitles are built into this video'); if (!state.os.osLoaded) osFetchList(); return; }
    var n = so.cur === 0 ? Math.max(1, store.get('ea_lastsub', 1)) : 0;
    so.opts[n].apply(); if (n > 0) store.set('ea_lastsub', n);
    if (n === 0) toast('Subtitles off');
  }
  function toggleFS() {
    var p = $('player');
    if (fsElement()) leaveFS();
    else if (p.requestFullscreen) { var r = p.requestFullscreen(); if (r && r.catch) r.catch(function () {}); }
    else if (p.webkitRequestFullscreen) p.webkitRequestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  }
  function playerAct(a) {
    ({ back: closePlayer, toggle: togglePlay, rew: function () { seek(-10); }, ff: function () { seek(10); },
       prev: function () { stepEp(-1); }, next: function () { stepEp(1); }, cc: toggleCC, fs: toggleFS,
       mute: function () { video.muted = !video.muted; paintMute(); toast(video.muted ? 'Muted' : 'Unmuted'); hud(); }, speed: function () { cycleSpeed(1); }, pip: togglePip, airplay: airplay, sources: openSources, menu: function () { state.menuOpen ? closeMenu() : openMenu(); } })[a]();
  }
  $('embedCtl').addEventListener('click', function (e) {
    var b = up(e.target, 'ectl'); if (!b) return;
    var a = b.getAttribute('data-ec');
    if (a === 'seek') {                                                  // click on the bar = jump there
      var c = state.cin, r = b.getBoundingClientRect();
      if (c.d && (state.embedKind === 'cinesrc' || c.live)) { var t = Math.max(0, Math.min(c.d - 5, (e.clientX - r.left) / r.width * c.d)); c.t = t; c.stamp = performance.now(); cinSend('seek', [t]); }
      paintEbar(); return;
    }
    ebarAct(a);
  });
  $('player').addEventListener('mousemove', function () { if (state.embed && !state.menuOpen) showEbar(); });
  $('player').addEventListener('click', function (e) {
    if (e.target.id === 'skipBtn' || up(e.target, 'skipbtn')) { doSkip(); return; }
    var b = up(e.target, 'pbtn');
    if (b) { playerAct(b.getAttribute('data-act')); return; }
    if (e.target.id === 'seek' || e.target.parentNode.id === 'seek') {
      var r = $('seek').getBoundingClientRect();
      if (video.duration) video.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * video.duration;
      hud(); return;
    }
    if (state.menuOpen && !up(e.target, 'mrow') && e.target.id !== 'pmenu' && !up(e.target, 'pmenu') && !up(e.target, 'pbtn')) { closeMenu(); return; }
    if (e.target === video) togglePlay();
  });
  $('player').addEventListener('mousemove', function () { if (state.view === 'player') hud(); });
  $('player').addEventListener('dblclick', function (e) { if (e.target === video) toggleFS(); });
  $('player').addEventListener('wheel', function (e) { if (state.view !== 'player' || state.embed || state.menuOpen) return; e.preventDefault(); volume(e.deltaY < 0 ? 0.05 : -0.05); }, { passive: false });   // trackpad / wheel = volume
  $('seek').addEventListener('mousemove', function (e) {                                                  // hover: the time under the pointer
    var r = $('seek').getBoundingClientRect(), tip = $('seekTip'); if (!video.duration) return;
    var f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); tip.textContent = fmt(f * video.duration); tip.style.left = (f * 100) + '%'; tip.className = '';
  });
  $('seek').addEventListener('mouseleave', function () { $('seekTip').className = 'hidden'; });
  video.addEventListener('volumechange', paintMute);

  // ======================= Spatial navigation =======================
  function setFocus(e, noScroll) {
    if (!e) return;
    var tr = $('tour'); if (tr && tr.className === '' && !tr.contains(e)) return;
    var gt = $('gate'); if (gt && gt.className === '' && !gt.contains(e)) return;          // the tutorial is open: it keeps the highlight
    var prev = state.focusEl;
    if (prev) prev.className = prev.className.replace(/\s*\bfocused\b/g, '');
    if (document.activeElement && document.activeElement !== e && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
    state.focusEl = e;
    if (hasCls(e, 'card')) cardInfo(e);                                    // before "focused", so its panel fades in after the pause instead of popping up
    e.className += ' focused';
    var sxb = $('sxBar'); if (sxb) sxb.className = e.id === 'searchInput' ? 'has-focus' : '';          // the search bar lights up with its input
    if (hasCls(e, 'card')) warmNear(e);
    if ((UI_CINE || ED_LITE) && state.view === 'settings') cineFocus(e);
    if (EA.live) EA.live.onFocus(e);
    if (!noScroll) ensureVisible(e);
  }
  function scrollRoot(e) {
    return up(e, 'view') || ($('detail').contains(e) ? $('dScroll') : null);
  }
  // Remote moves glide: an eased scroll (about a quarter second, longer for long jumps) instead of a jump. CSS smooth scrolling is not there on Tizen 4 / 5
  // (Chromium 56 / 63) and cannot be retargeted while a key is held, so this is done here: each new target continues from where the page is now.
  function glide(el, prop, to) {
    var max = prop === 'scrollLeft' ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    to = Math.max(0, Math.min(max, Math.round(to)));
    var key = '__g' + prop, from = el[prop];
    if (!MOTION() || !window.requestAnimationFrame) { el[key] = 0; el[prop] = to; return; }
    if (Math.abs(to - from) < 2) { el[key] = 0; el[prop] = to; return; }
    el.style.scrollBehavior = 'auto';                                            // the browser's own smooth scroll would fight every frame
    var id = (el[key + 'n'] || 0) + 1, t0 = performance.now(), dur = IS_TV ? Math.min(260, 140 + Math.abs(to - from) * 0.12) : Math.min(460, 200 + Math.abs(to - from) * 0.22);     // TVs: shorter, fewer frames to draw
    el[key + 'n'] = id; el[key] = to;
    (function step(now) {
      if (el[key + 'n'] !== id) return;
      var k = Math.min(1, Math.max(0, (now - t0) / dur)), ease = 1 - Math.pow(1 - k, 3);
      el[prop] = from + (to - from) * ease;
      if (k < 1) requestAnimationFrame(step); else el[key] = 0;
    })(t0);
  }
  // A screen that appears (tab change, home rows drawn, detail page): its headings and its first cards rise in one after another (CSS: .vin)
  function animIn(el) {
    if (!el || !MOTION()) return;
    el.className = el.className.replace(/\s*\bvin\b/g, ''); void el.offsetWidth; el.className += ' vin';
    clearTimeout(el.__vinT); el.__vinT = setTimeout(function () { el.className = el.className.replace(/\s*\bvin\b/g, ''); }, 1400);
  }
  function ensureVisible(e) {
    var track = e.parentNode;
    if (track && hasCls(track, 'track')) glide(track, 'scrollLeft', e.offsetLeft - (track.clientWidth - e.offsetWidth) / 2);
    var root = scrollRoot(e);
    if (!root || up(e, 'tab') || $('nav').contains(e)) return;
    if (up(e, 'row') === null && $('hero').contains(e)) { glide(root, 'scrollTop', 0); return; }
    // The "camera": scroll only as far as needed to keep the focused card (and its row heading) on screen. The top bar only exists in the Classic look;
    // in the Modern look the nav is a full-height side rail, so it must not be counted as something covering the top of the page.
    var rem = parseFloat(document.documentElement.style.fontSize) || 16;
    var anchor = up(e, 'row') || e, r = anchor.getBoundingClientRect(), er = e.getBoundingClientRect(), vr = root.getBoundingClientRect();
    var barH = root === $('dScroll') || UI_MODERN ? 0 : $('nav').offsetHeight;
    var topSafe = vr.top + barH + rem * 1.2, bottomSafe = vr.bottom - rem * 1.2;
    if (r.top < topSafe) glide(root, 'scrollTop', root.scrollTop - (topSafe - r.top));          // the row heading is above the visible area: bring it back
    else if (er.bottom > bottomSafe) glide(root, 'scrollTop', root.scrollTop + Math.min(er.bottom - bottomSafe, Math.max(0, r.top - topSafe)));     // the card is cut off below: scroll down just enough (never past the row heading)
  }
  function candidates() {
    var roots = state.trailerOn ? [$('trailer')] : state.view === 'gate' ? [$('gate')] : state.view === 'tour' ? [$('tour')] : state.view === 'notice' ? [$('notice')] : state.view === 'modal' ? [$('liveModal')] : state.view === 'detail' ? [$('detail')] : [$('nav'), activeView()], out = [];
    roots.forEach(function (r) {
      var all = r.querySelectorAll('.focusable');
      for (var i = 0; i < all.length; i++) out.push(all[i]);
    });
    return out;
  }
  function activeView() { return $(VIEW_OF[state.tab]); }
  function center(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; }
  function move(dir) {
    var cur = state.focusEl;
    if (!cur || !document.body.contains(cur) || cur.offsetParent === null && !$('nav').contains(cur)) {
      var f = candidates()[0]; if (f) setFocus(f); return;
    }
    if ((UI_CINE || ED_LITE) && isHomeTab(state.view) && state.view === state.tab) {                       // Cinematic: Left on Play = previous title, Right on View Details = next title
      if (dir === 'left' && cur === $('heroPlay')) { stepHero(-1); return; }
      if (dir === 'right' && cur === ($('heroAdd') && $('heroAdd').offsetParent ? $('heroAdd') : $('heroInfo'))) { stepHero(1); return; }
    }
    if ((UI_CINE || ED_LITE) && state.view === 'settings' && cineMove(cur, dir)) return;
    var c = center(cur), best = null, bestScore = Infinity, nav = $('nav'), inNav = nav.contains(cur);
    if (UI_MODERN && inNav && dir === 'right') {                      // Modern look: the tabs are a side rail, so Right enters the content (the row that is nearest in height)
      var tgt = null, td = Infinity;
      candidates().forEach(function (e) {
        if (nav.contains(e) || e.offsetParent === null) return;
        var r = e.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0) return;
        var d = Math.abs((r.top + r.height / 2) - c.y) + Math.max(0, r.left) * 0.15; if (d < td) { td = d; tgt = e; }
      });
      if (tgt) { setFocus(tgt); return; }
    }
    candidates().forEach(function (e) {
      if (e === cur || e.offsetParent === null && !$('tabs').contains(e)) return;
      if (UI_MODERN && !inNav && (dir === 'up' || dir === 'down') && nav.contains(e)) return;      // side-bar looks: Up / Down stay in the page; Left is the way into the side bar
      var p = center(e), dx = p.x - c.x, dy = p.y - c.y, main, off;
      if (dir === 'left' || dir === 'right') {
        if (Math.abs(dy) > c.h * 0.6) return;            // same row only
        main = dir === 'left' ? -dx : dx; off = Math.abs(dy);
      } else {
        main = dir === 'up' ? -dy : dy; off = Math.abs(dx);
        if (main < 4) return;
      }
      if (main <= 1) return;
      var score = main + off * 3;
      if (score < bestScore) { bestScore = score; best = e; }
    });
    if (UI_MODERN && dir === 'left' && !inNav && (!best || nav.contains(best))) { var at = $('tabs').querySelector('.tab.active') || $('tabs').querySelector('.tab'); if (at) best = at; }   // Left from the content goes to the current tab, not to whatever sits at the same height
    if (best) setFocus(best);
  }

  function activate(e) {
    if (e.tagName === 'INPUT') { e.focus(); return; }
    if (e.__evf) { e.__evf(); return; }                                           // Everything grid: filter / sort / shuffle buttons
    if (e.__achip) { e.__achip(); return; }                                       // Airing this week: day chips
    if (e.__sxcat) { state.genre = e.__sxcat; $('searchInput').value = ''; runSearch(); return; }        // Search: a category tile
    if (e.__sxtry) { state.genre = null; $('searchInput').value = e.__sxtry; runSearch(); return; }      // Search: "Try …"
    if (e.__sxmic) { sxVoice(e); return; }
    if (e.__lk) { lkAct(e.__lk); return; }                                          // My List: link / import / unlink
    if (e.id === 'lkCancel') { lkClose(); return; }
    if (e.id === 'listOpenLib') { showTab('home'); return; }
    if (e.__live && EA.live) { EA.live.activate(e); return; }
    if (e.id && /^live[A-Z]/.test(e.id) && EA.live) { EA.live.activate(e); return; }
    if (e.__sports && EA.sports) { EA.sports.activate(e); return; }
    if (e.__dream && EA.dream) { EA.dream.activate(e); return; }
    if (e.id === 'spBack' && EA.sports) { EA.sports.activate({ __sports: { a: 'barback' } }); return; }
    if (e.__game) { openGame(e.__game); return; }
    if (e.id === 'gameExit') { closeGame(); return; }
    if (e.__tab) { showTab(e.__tab, e.__tab !== 'search'); if (e.__tab === 'search') setFocus($('searchInput')); return; }
    if (e.__stype) { state.smode = e.__stype; paintTypeChips(); $('searchGrid').innerHTML = ''; runSearch(); return; }
    if (e.id === 'heroPlay') { var h = state.hero[state.heroIdx]; if (h) { state.returnFocus = e; var p = progOf(h); state.anime = h;
      if (isTv(h) && !p) { loadTvMeta(h).then(function () { play(h, tvFirst(h)); }, function () { play(h, 1001); }); return; }
      play(h, h.kind === 'movie' ? 1 : (p ? p.ep : 1)); } return; }
    if (e.id === 'heroInfo') { var h2 = state.hero[state.heroIdx]; if (h2) openDetail(h2); return; }
    if (e.id === 'heroAdd') { var h3 = state.hero[state.heroIdx]; if (h3) e.innerHTML = toggleList(h3) ? '<b class="hadd-on">&#10003;</b>' : ic('plus'); return; }
    if (e.id === 'setSave') { store.set('ea_server', $('serverInput').value.trim()); $('setUsing').textContent = 'Currently using: ' + apiBase(); toast('Saved'); state.cache = {}; loadHome(true); return; }
    if (e.id === 'setReset') { store.set('ea_server', ''); $('serverInput').value = ''; $('setUsing').textContent = 'Currently using: ' + apiBase(); toast('Reset to default'); state.cache = {}; loadHome(true); return; }
    if (e.id === 'setTest') { testStreams(); return; }
    if (e.id === 'noticeOk') { hideNotice(false); return; }
    if (e.id === 'noticeNever') { hideNotice(true); return; }
    if (e.id === 'setTips') { store.set('ea_notice_off', !store.get('ea_notice_off', false)); paintTipsBtn(); toast(store.get('ea_notice_off', false) ? 'Startup tips off' : 'Startup tips on'); return; }
    if (e.id === 'retryHome') { loadHome(true); return; }
    if (e.id === 'accLogin') { doAuth('login'); return; }
    if (e.id === 'accRegister') { doAuth('register'); return; }
    if (e.id === 'accLogout') { logout(); return; }
    if (e.id === 'accSync') { syncNow(true); return; }
    if (e.id === 'alLink') { alStartLink(); return; }
    if (e.id === 'alAuto') { store.set('ea_al_auto', !alAutoOn()); renderAniList(); return; }
    if (e.id === 'alUnlink') { alUnlink(); return; }
    if (e.id === 'dAL') { alCycle(); return; }
    if (e.id === 'clearHist') { clearHist(); renderHistory(); toast('History cleared'); setFocus($('clearHist')); return; }
    if (e.id === 'dSrcBtn' || e.id === 'dQBtn') { var dk = e.id === 'dSrcBtn' ? 'src' : 'q'; openDropKey() === dk ? closeDrops(true) : openDrop(dk); return; }
    if (e.__dropval !== undefined) { pickDrop(e.__drop, e.__dropval); return; }
    if (e.id === 'gNew') { liteGate(); return; }
    if (e.id === 'gSkip') { store.set('ea_lite_skipped', true); liteGateDone(true); return; }
    if (e.id === 'tourNext') { if (state.tourI >= TOUR.length - 1) tourClose(); else tourShow(state.tourI + 1); return; }
    if (e.id === 'tourPrev') { tourShow(Math.max(0, state.tourI - 1)); return; }
    if (e.id === 'tourSkip') { tourClose(); return; }
    if (e.id === 'setTour') { tourShow(0); return; }
    if (e.id === 'dirPlay') { directSave(true); return; }
    if (e.id === 'dirSave') { directSave(false); return; }
    if (e.id === 'dirPhone') { directPhone(); return; }
    if (e.__dplay !== undefined) { directPlay(directList()[e.__dplay]); return; }
    if (e.__ddel !== undefined) { var dl = directList(); dl.splice(e.__ddel, 1); store.set('ea_direct', dl); renderDirect(false); setFocus($('dirUrl')); return; }
    if (e.id === 'dPhone') { phoneOpen(state.anime); return; }
    if (e.id === 'dRemove') { removeProg(keyOf(state.anime)); paintDetailButtons(); renderEpisodes(); toast('Removed from Continue Watching'); setFocus($('dPlay')); return; }
    if (e.id === 'dBack') { closeDetail(); return; }
    if (e.id === 'trailerClose') { closeTrailer(); return; }
    if (e.id === 'dTrailer') { openTrailer(); return; }
    if (e.id === 'dPlay') { startFromDetail(); return; }
    if (e.id === 'dList') { toggleList(state.anime); paintDetailButtons(); return; }
    if (e.id === 'dStatus') { var cs = statusOf(state.anime), nx = ST_CYCLE[(ST_CYCLE.indexOf(cs) + 1) % ST_CYCLE.length]; setStatus(state.anime, nx); paintDetailButtons(); toast('Marked ' + ST_LABEL[nx]); return; }
    if (e.__lst !== undefined) { state.lst = e.__lst; renderList(); var again = $('listChips').querySelectorAll('.chip'); for (var q = 0; q < again.length; q++) if (again[q].__lst === e.__lst) setFocus(again[q]); return; }
    if (e.__genre !== undefined) { state.genre = state.genre === e.__genre ? '' : e.__genre; paintChips(); runSearch(); return; }
    if (e.__season !== undefined) { state.tvSeason = e.__season; renderEpisodes(); setFocus($('dRanges').children[e.__season]); return; }
    if (e.id === 'setClose') { goBack(); return; }                                  // the sheet's close button
    if (e.id === 'dMute') { toggleTrailerMute(); return; }
    if (e.__mgplay) { magnetPlay(e.__mgplay); return; }                              // Magnet Player
    if (e.__mgren) { magnetRename(e.__mgren); return; }
    if (e.__lnplay) { linkPlay(e.__lnplay); return; }                                 // Direct links
    if (e.__lnren) { var lx = links().filter(function (y) { return y.id === e.__lnren; })[0]; if (lx) { state.mgPending = { link: true, rename: true, id: lx.id, url: lx.url }; $('mgAskTitle').textContent = 'Rename'; $('mgAskName').value = lx.name; $('mgAskInfo').textContent = hostOf(lx.url); $('mgAsk').className = ''; setFocus($('mgAskName')); } return; }
    if (e.__lndel) {
      if (!e.__mgsure) { e.__mgsure = 1; e.textContent = 'OK again to delete'; setTimeout(function () { e.__mgsure = 0; if (e.parentNode) e.textContent = 'Delete'; }, 3000); return; }
      var ldn = links().filter(function (y) { return y.id === e.__lndel; })[0]; saveLinks(links().filter(function (y) { return y.id !== e.__lndel; })); toast('Deleted' + (ldn ? ' “' + ldn.name + '”' : '')); renderMagnets(); return;
    }
    if (e.__mgdel) {                                                                   // Delete: OK twice (the first press asks)
      if (!e.__mgsure) { e.__mgsure = 1; e.textContent = 'OK again to delete'; setTimeout(function () { e.__mgsure = 0; if (e.parentNode) e.textContent = 'Delete'; }, 3000); return; }
      var dn = magnets().filter(function (y) { return y.hash === e.__mgdel; })[0]; saveMagnets(magnets().filter(function (y) { return y.hash !== e.__mgdel; })); toast('Deleted' + (dn ? ' “' + dn.name + '”' : '')); renderMagnets(); return;
    }
    if (e.id === 'mgPhone') { magnetPhone(); return; }
    if (e.id === 'mgType') { $('mgTypeBox').className = ''; setFocus($('mgUrl')); return; }
    if (e.id === 'mgUrlGo') { var mu = $('mgUrl').value.trim(), isL = /^https?:\/\/\S+$/i.test(mu); if (!parseMagnet(mu) && !isL) { toast('Type a magnet (magnet:?…) or a video link (https://…)'); setFocus($('mgUrl')); return; } $('mgUrl').value = ''; $('mgTypeBox').className = 'hidden'; if (isL) linkAsk(mu, ''); else magnetAsk(mu, ''); return; }
    if (e.id === 'mgSort') { var cur = store.get('ea_mgsort', 'new'), ix = 0; MG_SORT.forEach(function (o, i) { if (o[0] === cur) ix = i; }); store.set('ea_mgsort', MG_SORT[(ix + 1) % MG_SORT.length][0]); renderMagnets(false); setFocus($('mgSort')); return; }
    if (e.id === 'mgSrv') { $('mgSrvBox').className = ''; $('mgSrvUrl').value = store.get('ea_p2psrv', ''); setFocus($('mgSrvUrl')); return; }
    if (e.id === 'mgSrvSave') { var su = $('mgSrvUrl').value.trim(); store.set('ea_p2psrv', su); $('mgSrvBox').className = 'hidden'; toast(su ? 'Streaming server saved' : 'Streaming server removed'); renderMagnets(false); setFocus($('mgSrv')); return; }
    if (e.id === 'mgSrvClear') { store.set('ea_p2psrv', ''); $('mgSrvBox').className = 'hidden'; toast('Streaming server removed'); renderMagnets(false); setFocus($('mgSrv')); return; }
    if (e.id === 'mgAskSave') { magnetAskDone(false); return; }
    if (e.id === 'mgAskPlay') { magnetAskDone(true); return; }
    if (e.id === 'mgAskCancel') { state.mgPending = null; $('mgAsk').className = 'hidden'; setFocus($('mgPhone')); return; }
    if (e.__heroGo !== undefined) { stepHero(e.__heroGo - state.heroIdx); return; }   // Alternate Modern: an up-next card
    if (e.id === 'altSearch') { showTab('search'); setFocus($('searchInput')); return; }
    if (e.id === 'altBell') { showTab(catOn('home') ? 'schedule' : 'list'); return; }
    if (e.__acct) { showTab('account'); setFocus($(e.__acct === 'register' ? 'accUser' : e.__acct === 'login' ? 'accUser' : 'accSync') || $('accUser')); return; }
    if (e.__set !== undefined) { if (e.__set === 'custom') editCustomSource(); else cycleAppSetting(e.__set); return; }
    if (e.__feed && EA.feed) { EA.feed.activate(e); return; }
    if (e.__rows) { rowsAct(e.__rows); return; }
    if (e.id === 'setRowsBtn') { openRows(); return; }
    if (e.id === 'setAdChk') { if (EA.sponsor) EA.sponsor.check(); return; }
    if (e.id === 'setSupportBtn') { if (EA.sponsor) EA.sponsor.support(); else toast('Not available right now'); return; }
    if (e.__p) { profAct(e.__p); return; }
    if (e.id === 'navProf') { EA_PROF.switchTo(); return; }
    if (e.__x === 'p2p') { store.set('ea_p2p', !p2pOn()); paintExtras(); var pb2 = $('setExtra').querySelectorAll('.setr'); for (var q2 = 0; q2 < pb2.length; q2++) if (pb2[q2].__x === 'p2p') setFocus(pb2[q2], true); toast('P2P streams ' + (p2pOn() ? 'on' : 'off')); return; }
    if (e.__x) { openExtra(e.__x); return; }
    if (e.__pre !== undefined) { setPre(e.__pre, preState(e.__pre) === 'on' ? 'off' : 'on'); paintAddonList(); paintExtras(); var pb = $('xList').children[PRE.map(function (p) { return p.id; }).filter(function (id) { return preState(id) !== 'gone'; }).indexOf(e.__pre)]; if (pb) setFocus(pb, true); return; }
    if (e.id === 'xRestore') { PRE.forEach(function (p) { setPre(p.id, 'on'); }); paintAddonList(); paintExtras(); xmsg('Preinstalled add-ons restored'); return; }
    if (e.__xdel !== undefined) { var al = userAddons(); al.splice(e.__xdel, 1); store.set('ea_addons', al); paintAddonList(); paintExtras(); if (!hasExtra() && state.mvia === 'addon') { state.mvia = 'auto'; store.set('ea_msrc', 'auto'); } setFocus($('xUrl')); return; }
    if (e.id === 'xProv') { var pi = 0; DEBRIDS.forEach(function (d, i) { if (d[0] === state.xProv) pi = i; }); state.xProv = DEBRIDS[(pi + 1) % DEBRIDS.length][0]; paintProv(); return; }
    if (e.id === 'xSave') { saveExtra(); return; }
    if (e.id === 'xRemove') { removeExtra(); return; }
    if (e.id === 'xPhone') { phoneExtra(); return; }
    if (e.id === 'xClose') { closeExtra(); setFocus($('setExtra').firstChild); return; }
    if (e.id === 'setCustomSave') { saveCustomSource(); return; }
    if (e.id === 'setCustomCancel') { $('setCustomBox').className = 'hidden'; setFocus($('setApp').lastChild); return; }
    if (e.id === 'setResetAll') { resetAppSettings(); return; }
    if (e.id === 'setSubPos') { setSubPos((subPos() + 1) % SUBPOS.length); paintSetSubs(); return; }
    if (e.id === 'setSubSize') { var zs = SUBSIZE.map(function (x) { return x[0]; }); store.set('ea_subsize', zs[(zs.indexOf(subSize()) + 1) % zs.length]); applySubStyle(); paintSetSubs(); return; }
    if (e.id === 'setLite') { LITE = !LITE; store.set('ea_lite', LITE); document.body.className = bodyCls(); paintSetSubs(); toast('Fast mode ' + (LITE ? 'on' : 'off')); if (!LITE && state.hero.length > 1) setHeroList(state.hero); return; }
    if (e.__range !== undefined) { state.epRange = e.__range; renderEpisodes(); var rs = $('dRanges').children; setFocus(rs[e.__range]); return; }
    if (e.__ep) { play(state.anime, e.__ep); return; }
    if (e.__cont) { state.returnFocus = e; state.anime = e.__anime; play(e.__anime, e.__cont.ep); return; }
    if (e.__anime) { openDetail(e.__anime); }
  }

  function testStreams() {
    var out = $('setOut'); out.textContent = 'Testing every scraper (can take ~30s)…';
    store.set('ea_server', $('serverInput').value.trim());
    $('setUsing').textContent = 'Currently using: ' + apiBase();
    api({ action: 'debug', title: 'Solo Leveling', alt: 'Ore dake Level Up na Ken', ep: 1 }).then(function (d) {
      out.innerHTML = d.providers.map(function (p) {
        return p.ok ? '<span class="ok">✔ ' + esc(p.provider) + '  ' + p.ms + 'ms</span>'
                    : '<span class="bad">✘ ' + esc(p.provider) + ': ' + esc(String(p.error).slice(0, 160)) + '</span>';
      }).join('\n');
    }).catch(function (e) { out.innerHTML = '<span class="bad">Server unreachable: ' + esc(e.message) + '</span>'; });
  }

  // Remove a card from Continue Watching / History (mouse ✕, or Delete / X / red button on the remote)
  function removeCard(c) {
    if (!c) return false;
    var key = keyOf(c.__anime);
    if (c.__cont) { removeProg(key); toast('Removed from Continue Watching'); }
    else if (c.__hist) { removeHist(c.__hist.key || key, c.__hist.ep); toast('Removed from history'); }
    else return false;
    var next = c.nextSibling || c.previousSibling, track = c.parentNode;
    track.removeChild(c);
    if (hasCls(track, 'track') && !track.children.length) { var row = track.parentNode; row.parentNode.removeChild(row); }
    var hm = $('histMsg'); if (c.__hist && !$('histGrid').children.length) hm.textContent = 'Nothing watched yet.';
    setFocus(next || $('heroPlay'));
    return true;
  }

  // ----- first-run notice (controls) with "Don't show again" -----
  // ----- Navigation tutorial: a few cards with a drawn remote; first start of Lite, and Settings → Tips -----
  var TOUR = [
    ['Welcome' + (ED_LITE ? ' to AniUltimatium Lite' : ''), ED_LITE ? 'AniUltimatium Lite comes with nothing to watch built in: it plays what you add — your add-ons, your debrid account, your IPTV playlist and your own direct streams. This short tour shows how to get around with the remote.' : 'This short tour shows how to get around with the remote.', ''],
    ['Move and select', 'The arrow keys move the white highlight. OK opens or plays what is highlighted. Back (Return) goes one step back; on the first page it asks before closing the app.', 'arrows'],
    ED_LITE ? ['The side menu', 'Press Left until you reach the menu on the left. Up and Down move between pages (Movies, TV Shows, Live TV, Direct stream, Gamehub, Search, Settings…). Right goes back into the page.', 'arrows'] : ['The top bar', 'Press Up until you reach the bar at the top. Left and Right move between pages (Movies, TV Shows, Live TV, Gamehub, Search, Settings…). Down goes back into the page.', 'up'],
    ['The big banner', 'On Play, Left shows the previous title; on View Details, Right shows the next. Down moves to the rows, where Left and Right scroll through the titles.', 'lr'],
    ['Settings', 'Categories are on the left, their options in the middle, and an explanation on the right. Right enters a category, Left goes back to the list. The search box at the top finds any setting.', 'lr'],
    ['Your add-ons and sources', ED_LITE ? 'Next you connect your Stremio or Nuvio add-ons with a QR code. When you press Play, Lite picks one of your add-ons at random; press Up in the player (or use Source on the title page) to pick another, or the first in your list.' : 'Settings → Extra sources → Add-ons → Send from phone. Scan the QR code and sign in to your Stremio account on the phone to bring your add-ons, or switch the preinstalled ones on and off here.', 'ok'],
    ['In the player', 'OK pauses. Left and Right jump 10 seconds. Up opens the menu: quality, subtitles, audio and source. Back leaves the player.', 'ok']
  ];
  function tourRemote(k) {
    var on = function (x) { return k === x || (k === 'arrows' && /^(up|down|left|right)$/.test(x)) || (k === 'lr' && /^(left|right)$/.test(x)) ? ' on' : ''; };
    return '<div class="trem"><i class="tu' + on('up') + '"></i><i class="tl' + on('left') + '"></i><b class="tok' + on('ok') + '">OK</b><i class="tr' + on('right') + '"></i><i class="td' + on('down') + '"></i></div>';
  }
  function tourShow(i) {
    var t = $('tour'); if (!t) { t = el('div', ''); t.id = 'tour'; document.body.appendChild(t); }
    if (state.view !== 'tour') { state.tourPrev = state.view; state.tourFocus = state.focusEl; }
    state.view = 'tour'; state.tourI = i; var c = TOUR[i];
    t.innerHTML = '<div class="tbox"><div class="tstep">' + (i + 1) + ' / ' + TOUR.length + '</div>' + (c[2] ? tourRemote(c[2]) : '<div class="tlogo">' + ic('play') + '</div>') +
      '<h2>' + esc(c[0]) + '</h2><p>' + esc(c[1]) + '</p><div class="tdots">' + TOUR.map(function (x, j) { return '<i' + (j === i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '<div class="setrow">' + (i ? '<button id="tourPrev" class="btn focusable">Back</button>' : '<button id="tourSkip" class="btn focusable">Skip</button>') + '<button id="tourNext" class="btn primary focusable">' + (i === TOUR.length - 1 ? 'Start watching' : 'Next') + '</button></div></div>';
    t.className = ''; setFocus($('tourNext'));
  }
  function tourClose() {
    store.set('ea_tour_done', true); var t = $('tour'); if (t) t.className = 'hidden';
    if (ED_LITE && !store.get('ea_lite_linked', false) && !store.get('ea_lite_skipped', false)) { state.view = state.tab; liteGate(); return; }
    state.view = state.tourPrev && state.tourPrev !== 'tour' ? state.tourPrev : state.tab;
    if (state.tourFocus && document.body.contains(state.tourFocus)) setFocus(state.tourFocus); else { var f = isHomeTab(state.tab) ? $('heroPlay') : null; if (f) setFocus(f); }
  }
  // ----- Lite sign-in gate: Lite has nothing built in, so the first thing it needs is your add-ons. Scan, sign in to Stremio (or send Nuvio / Stremio add-on addresses) on the phone, done. -----
  function liteGate() {
    var g = $('gate'); if (!g) { g = el('div', ''); g.id = 'gate'; document.body.appendChild(g); }
    if (state.view !== 'gate') state.gatePrev = state.view;
    state.view = 'gate'; clearInterval(state.gPoll);
    g.innerHTML = '<div class="gbox"><div class="gleft"><div class="gbrand">AniUltimatium <b>Lite</b></div><h1>Connect your add-ons</h1>' +
      '<p>Lite plays only what you add. Scan the code with your phone, sign in to your <b>Stremio</b> account (or send your <b>Nuvio</b> / Stremio add-on addresses) and choose the add-ons to bring here.</p>' +
      '<ol><li>Scan the QR code with your phone camera.</li><li>Sign in to Stremio and tick your add-ons.</li><li>Press <b>Send to my TV</b>. This screen continues by itself.</li></ol>' +
      '<div id="gMsg" class="gmsg">Getting a code…</div><div class="setrow"><button id="gNew" class="btn primary focusable">New code</button><button id="gSkip" class="btn focusable">Skip for now</button></div><div class="gnote">You can connect your add-ons later in Settings → Extra sources → Add-ons.</div></div>' +
      '<div class="gright"><div id="gQr"></div><div id="gCode"></div></div></div>';
    g.className = ''; setFocus($('gNew'));
    api({ action: 'pair_start' }).then(function (p) {
      if (state.view !== 'gate') return;
      $('gMsg').textContent = 'Waiting for your phone…'; $('gCode').innerHTML = 'or open <b>' + esc(p.url.replace(/^https?:\/\//, '')) + '</b> and enter <b>' + esc(p.code) + '</b>';
      if (EA.qr) EA.qr($('gQr'), p.url + '?code=' + p.code + '&lite=1&kind=stremio');
      var until = Date.now() + p.expiresIn * 1000;
      state.gPoll = setInterval(function () {
        if (state.view !== 'gate') { clearInterval(state.gPoll); return; }
        if (Date.now() > until) { clearInterval(state.gPoll); $('gMsg').textContent = 'The code expired. Press OK for a new code.'; return; }
        api({ action: 'pair_poll', code: p.code }).then(function (x) {
          if (x.status === 'expired') { clearInterval(state.gPoll); $('gMsg').textContent = 'The code expired. Press OK for a new code.'; return; }
          if (x.status !== 'ok' || !x.playlist) return;
          var d = x.playlist;
          if (d.type === 'stremio') applyStremio(d); else if (d.type === 'addon') addAddon(d.url, hostOf(d.url)); else if (d.type === 'debrid') store.set('ea_debrid', { p: d.p, k: d.k }); else return;
          clearInterval(state.gPoll); store.set('ea_lite_linked', true);
          $('gMsg').textContent = 'Connected.'; setTimeout(function () { liteGateDone(); }, 600);
        }).catch(function () {});
      }, 3000);
    }).catch(function (e) { $('gMsg').textContent = 'Could not get a code: ' + e.message + '. Press OK to try again.'; });
  }
  function liteGateDone(skipped) {
    clearInterval(state.gPoll); var g = $('gate'); if (g) g.className = 'hidden';
    state.view = state.tab; var n = liteStreamList().length;
    toast(skipped ? 'Skipped. Nothing will play until you add an add-on: Settings → Extra sources → Add-ons' : n ? n + ' add-on' + (n > 1 ? 's' : '') + ' ready' : 'Connected. Add an add-on that gives streams (Torrentio, MediaFusion…) in Settings → Extra sources');
    if (isHomeTab(state.tab)) { var f = $('heroPlay'); if (f) setFocus(f); }
  }
  function showNotice() {
    state.noticePrev = state.view; state.view = 'notice';
    $('notice').className = ''; setFocus($('noticeOk'));
  }
  function hideNotice(never) {
    if (never) { store.set('ea_notice_off', true); toast('Tips hidden — turn them back on in Settings'); }
    $('notice').className = 'hidden';
    state.view = state.noticePrev && state.noticePrev !== 'notice' ? state.noticePrev : state.tab;
    var f = isHomeTab(state.tab) ? $('heroPlay') : null; if (f) setFocus(f);
  }
  function paintTipsBtn() { var off = store.get('ea_notice_off', false); $('setTips').innerHTML = (off ? '✕ Startup tips: Off' : '✔ Startup tips: On'); }
  function goBack() {
    if (EA.sports && EA.sports.back()) return;                                              // Live Sports: the match sheet and its embedded player have their own Back
    if ($('mgAsk') && $('mgAsk').className === '') { state.mgPending = null; $('mgAsk').className = 'hidden'; setFocus($('mgPhone')); return; }     // Magnet Player: Back closes "Save this as"
    if (state.view === 'game') { gameBack(); return; }                                      // Gamehub: Back pauses the game, Back again leaves it
    if (state.liveOn && EA.live) { EA.live.back(); return; }                           // Live TV player: its own Back
    if (state.trailerOn) { closeTrailer(); return; }
    if (state.view === 'gate') { askExit(); return; }
    if (state.view === 'tour') { tourClose(); return; }
    if (state.view === 'notice') { hideNotice(false); return; }
    if (state.view === 'modal' && EA.live) { EA.live.closeModal(); return; }
    if (state.view === 'player' && state.oldEng) { hideOldEng(); closePlayer(); return; }
    if (state.view === 'player' && state.sheetOpen) { closeSources(); return; }
    if (state.view === 'player' && state.menuOpen) { closeMenu(); return; }          // Back closes the settings menu first
    if (state.view === 'player' && state.embed && state.ebar && state.ebar.open) { hideEbar(); return; }
    if (state.view === 'detail' && anyDropOpen()) { closeDrops(true); return; }
    if (state.view === 'player') closePlayer();
    else if (state.view === 'detail') closeDetail();
    else if (state.tab !== firstCat()) showTab(firstCat(), true);                                   // first the first shown category (Anime, unless hidden)
    else askExit();
  }
  // Back on the first screen: "Exit Aniultimatium?" Yes / No. No is chosen by default and Back means No, so a stray Back never closes the app.
  var exitBox = null;
  function canExit() { return !!((IS_TV && window.tizen && tizen.application) || (window.AniNative && AniNative.exit)); }
  function doExit() {
    if (IS_TV && window.tizen && tizen.application) tizen.application.getCurrentApplication().exit();
    else if (window.AniNative && AniNative.exit) AniNative.exit();                                   // Android TV / Fire TV app
  }
  function askExit() {
    if (exitBox) { exitBox.__close(); return; }
    if (!canExit()) return;                                                                          // a web page cannot close itself
    var prev = state.focusEl, sel = 1;
    exitBox = el('div', 'exitask', '<div class="ex-box"><h3>Exit Aniultimatium?</h3><p>Are you sure you want to exit?</p><div class="ex-btns"><button class="btn ex-yes">Yes, exit</button><button class="btn ex-no">No</button></div></div>');
    var yes = exitBox.querySelector('.ex-yes'), no = exitBox.querySelector('.ex-no');
    function paint() { yes.className = 'btn ex-yes' + (sel === 0 ? ' focused' : ''); no.className = 'btn primary ex-no' + (sel === 1 ? ' focused' : ''); }
    function close() { document.removeEventListener('keydown', onKey, true); if (exitBox && exitBox.parentNode) exitBox.parentNode.removeChild(exitBox); exitBox = null; if (prev && document.body.contains(prev)) setFocus(prev, true); }
    function onKey(e) {
      e.preventDefault(); e.stopPropagation(); var k = e.keyCode; state.lastBack = Date.now();
      if (k === KEY.LEFT || k === KEY.UP) sel = 0;
      else if (k === KEY.RIGHT || k === KEY.DOWN) sel = 1;
      else if (k === KEY.ENTER) { if (sel === 0) doExit(); else close(); return; }
      else if (isBackKey(k) || k === KEY.STOP) { close(); return; }
      paint();
    }
    yes.onclick = function () { doExit(); }; no.onclick = function () { close(); };
    exitBox.__close = close; document.body.appendChild(exitBox); document.addEventListener('keydown', onKey, true); paint();
  }

  document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (state.view === 'game') {                                                          // keys reach the app only when the game frame is not focused
      if (isBackKey(k) || k === KEY.STOP) { e.preventDefault(); state.lastBack = Date.now(); gameBack(); return; }
      if (k === KEY.ENTER && state.focusEl === $('gameExit')) { e.preventDefault(); closeGame(); return; }
      try { $('gameFrame').focus(); if ($('gameFrame').contentWindow) $('gameFrame').contentWindow.focus(); } catch (er) { /* ignore */ }
      return;
    }
    if (EA.sports && EA.sports.key(e)) return;                                        // Live Sports: match sheet and embedded player keys
    if (EA.live && EA.live.key(e)) return;                                            // Live TV: its own lists, zapping and player keys
    if (state.view === 'player' && state.oldEng) { oldEngKey(e); return; }
    if (state.view === 'player') {
      e.preventDefault();
      if (state.embed && !state.menuOpen && state.ebar && state.ebar.open) {
        if (isBackKey(k)) { state.lastBack = Date.now(); hideEbar(); } else ebarKey(k);
        return;
      }
      if (state.embed && !state.menuOpen) {
        if (k === KEY.DOWN) { showEbar(); return; }
        if (isBackKey(k) || k === KEY.STOP) { state.lastBack = Date.now(); closePlayer(); }
        else if (k === KEY.LEFT || k === KEY.RW) cinSeek(k === KEY.RW ? -30 : -10);
        else if (k === KEY.RIGHT || k === KEY.FF) cinSeek(k === KEY.FF ? 30 : 10);
        else if (isCin() && (k === KEY.ENTER || k === KEY.SPACE || k === KEY.PLAYPAUSE || k === KEY.PLAY || k === KEY.PAUSE)) cinToggle();
        else if (isCin() && k === 404) { var so = subOptions(); so.opts[(so.cur + 1) % so.opts.length].apply(); }
        else if (k === KEY.ENTER) {
          if (OLD_ENGINE && !state.embedHeard) { toast('The player has not started — press Down for controls, Up for Source, Back to exit'); return; }   // focusing a dead frame would swallow the remote
          try { $('embedFrame').focus(); } catch (e) {} toast('Player selected — press Back to exit');
        }
        else if (k === KEY.UP || k === 81 || k === 83 || k === 403 || k === 457) openMenu();
        return;
      }
      if (state.sheetOpen) { if (isBackKey(k)) { state.lastBack = Date.now(); closeSources(); } else sourcesKey(k); return; }
      if (state.menuOpen) { if (isBackKey(k)) { state.lastBack = Date.now(); closeMenu(); } else menuKey(k); return; }
      if (state.hudIdx >= 0 && hudFocusKey(k)) return;
      if (isBackKey(k) || k === KEY.STOP) { state.lastBack = Date.now(); closePlayer(); }
      else if (k === KEY.ENTER && $('skipBtn').className === 'skipbtn show') doSkip();
      else if (state.playFail && (k === KEY.ENTER || k === KEY.PLAY)) retryPlay();
      else if (k === KEY.ENTER || k === KEY.SPACE || k === KEY.PLAYPAUSE || k === KEY.PLAY || k === KEY.PAUSE) togglePlay();
      else if (k === KEY.LEFT || k === KEY.RW) seek(-10);
      else if (k === KEY.RIGHT || k === KEY.FF) seek(10);
      else if (k === KEY.UP || k === 81 || k === 83 || k === 403 || k === 457) openMenu();      // Up / Q / S / red / info
      else if (k === KEY.DOWN) hudFocusEnter();
      else if (k === 70) toggleFS();
      else if (k === 77) playerAct('mute');
      else if (k === 74) seek(-10);                                                                       // J / L: 10 s back / forward (Mac and laptop keyboards)
      else if (k === 76) seek(10);
      else if (k === 188) cycleSpeed(-1); else if (k === 190) cycleSpeed(1);                                // , and . : slower / faster
      else if (k === 187 || k === 107 || k === 61) volume(0.05); else if (k === 189 || k === 109 || k === 173) volume(-0.05);   // + / -
      else if (k === 84) togglePip();                                                                      // T: picture in picture
      else if (k >= 48 && k <= 57 && video.duration) { video.currentTime = video.duration * (k - 48) / 10; hud(); }   // 0-9: jump to 0 %-90 %
      else if (k === 67 || k === 404) toggleCC();
      else if (k === 78) stepEp(1);
      else if (k === 80) stepEp(-1);
      else hud();
      return;
    }
    var ae = document.activeElement, typing = ae && ae.tagName === 'INPUT';
    if (typing) {
      if (k === KEY.ENTER || k === 65376) { e.preventDefault(); ae.blur(); if (ae.id === 'searchInput') { clearTimeout(state.searchTimer); sxKick(true); } if (ae.id === 'mgAskName') setFocus($('mgAskSave')); if (ae.id === 'mgUrl') setFocus($('mgUrlGo')); if (ae.id === 'mgSrvUrl') setFocus($('mgSrvSave')); return; }     // 65376: the Samsung keyboard's Done
      if (k === KEY.BACK || k === KEY.ESC || k === 65385) { e.preventDefault(); ae.blur(); if (ae.id === 'searchInput') sxKick(true); return; }                      // 65385: its Cancel
      if (k === KEY.DOWN) { e.preventDefault(); ae.blur(); move('down'); }
      else if (k === KEY.UP) { e.preventDefault(); ae.blur(); move('up'); }
      return; // everything else edits the text
    }
    if ((k === 46 || k === 88 || k === 403) && state.focusEl && removeCard(state.focusEl)) { e.preventDefault(); return; }
    if ((k === 405 || k === 107 || k === 187 || k === 61 || k === 171) && state.focusEl && hasCls(state.focusEl, 'card') && cardAdd(state.focusEl)) { e.preventDefault(); return; }     // Yellow / + : My List
    switch (k) {
      case KEY.UP: e.preventDefault(); move('up'); break;
      case KEY.DOWN: e.preventDefault(); move('down'); break;
      case KEY.LEFT: e.preventDefault(); move('left'); break;
      case KEY.RIGHT: e.preventDefault(); move('right'); break;
      case KEY.ENTER: e.preventDefault(); if (state.focusEl) activate(state.focusEl); break;
      case KEY.BACK: case KEY.ESC: case KEY.BKSP: case 166: case 461: case 10182: e.preventDefault(); state.lastBack = Date.now(); goBack(); break;
      default:
        // laptop convenience: "/" jumps to search
        if (k === 191 && state.view !== 'detail') { e.preventDefault(); showTab('search'); }
    }
  });

  // Mouse / Magic Remote pointer support
  var lastMouseMove = 0;                                                         // a still cursor under a screen that changed must not steal the remote's focus
  document.addEventListener('mousemove', function () { lastMouseMove = Date.now(); }, true);
  document.addEventListener('mouseover', function (e) {
    if (state.view === 'player') return;
    var hc = up(e.target, 'card'); if (hc) cardInfo(hc);                    // the poster's info panel is built on hover too (shown by CSS on :hover)
    if (Date.now() - lastMouseMove > 350) return;
    var f = up(e.target, 'focusable');
    if (f && f !== state.focusEl && f.tagName !== 'INPUT') setFocus(f, true);
  });
  document.addEventListener('click', function (e) {
    if (state.view === 'player') return;
    var ha = up(e.target, 'harr');
    if (ha) { stepHero(parseInt(ha.getAttribute('data-hd'), 10)); return; }
    var rb = up(e.target, 'rowbtn');
    if (rb) { var tr = rb.parentNode.parentNode.parentNode.querySelector('.track'); tr.scrollLeft += parseInt(rb.getAttribute('data-dir'), 10) * tr.clientWidth * 0.8; return; }
    if (state.view === 'detail' && anyDropOpen() && !up(e.target, 'dsopt') && e.target.id !== 'dSrcBtn' && e.target.id !== 'dQBtn' && !up(e.target, 'focusable')) closeDrops(false);
    var cx = up(e.target, 'cx');
    if (cx) { removeCard(up(cx, 'card')); return; }
    var ca = up(e.target, 'cadd');
    if (ca) { cardAdd(up(ca, 'card')); return; }
    var f = up(e.target, 'focusable');
    if (!f) return;
    if (f !== state.focusEl) setFocus(f, true);
    activate(f);
  });
  // Samsung's on-screen keyboard does not always send "input" events: some versions only hand over the text when Done is pressed, some change the value
  // without any event. So the search also runs on "change", on Done / Cancel, and from a light check of the box's text while it is open.
  state.sxLast = '';
  function sxKick(now) {
    var v = $('searchInput').value;
    if (v === state.sxLast) return;
    state.sxLast = v;
    if (SX) state.genre = null;                                                      // typing replaces a chosen category
    clearTimeout(state.searchTimer);
    if (now) runSearch(); else state.searchTimer = setTimeout(runSearch, 450);
  }
  $('searchInput').addEventListener('input', function () { sxKick(false); });
  $('searchInput').addEventListener('change', function () { sxKick(true); });
  $('searchInput').addEventListener('focus', function () { clearInterval(state.sxPoll); state.sxPoll = setInterval(function () { sxKick(false); }, 600); });
  $('searchInput').addEventListener('blur', function () { clearInterval(state.sxPoll); sxKick(true); });
  ['viewHome', 'viewSearch', 'viewList', 'viewHistory', 'viewAccount', 'viewSettings', 'viewSchedule', 'viewSports', 'viewDream'].forEach(function (id) {
    $(id).addEventListener('scroll', function () { $('nav').className = this.scrollTop > 40 ? 'solid' : ''; if (id === 'viewHome' && this.classList) this.classList[this.scrollTop > $('hero').offsetHeight - 260 ? 'add' : 'remove']('hero-off'); });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && state.view === 'player' && !(EA.live && EA.live.playing())) video.pause(); });

  // ======================= Bridge for public/live.js (Live TV) =======================
  var EA = window.EA = { state: state, $: $, el: el, esc: esc, ic: ic, fmt: fmt, store: store, toast: toast, setFocus: setFocus, KEY: KEY, isBackKey: isBackKey, apiBase: apiBase, video: video,
    card: card, keyOf: keyOf, progOf: progOf, getProg: getProg, getHist: getHist, inList: inList, listItem: listItem, openDetail: openDetail, aniQuery: aniQuery, aniMap: aniMap, tname: tname, airIn: airIn, fmtTime: fmtTime, paintAir: paintAir, paintAirBadges: paintAirBadges, makeRow: makeRow, showHero: showHero, refreshDetailTags: refreshDetailTags, ST_LABEL: ST_LABEL, feed: null,
    hasCls: hasCls, up: up, srcOpts: srcOpts, play: function (a, ep, t) { return play(a, ep, t); }, IS_TV: IS_TV, OLD_ENGINE: OLD_ENGINE, CHROME_V: CHROME_V, lite: function () { return LITE; }, stopVideo: stopVideo, addons: function () { return { n: addonList().length, list: addonsParam(), names: addonNamesParam() }; }, showTab: showTab, paintTabs: paintTabs, live: null };

  // ======================= Init =======================
  try {
    if (window.tizen && tizen.tvinputdevice) {
      ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaStop', 'MediaFastForward', 'MediaRewind', 'ColorF0Red', 'ColorF1Green', 'ColorF2Yellow', 'ColorF3Blue', 'Info', 'ChannelUp', 'ChannelDown', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].forEach(function (n) {
        try { tizen.tvinputdevice.registerKey(n); } catch (e) {}
      });
    }
  } catch (e) {}
  // Tizen's hardware back event (fires when the key is pressed while an embedded iframe has focus); ignore it if keydown already handled the same press
  document.addEventListener('tizenhwkey', function (e) { if (e.keyName === 'back' && Date.now() - (state.lastBack || 0) > 500) { e.preventDefault && e.preventDefault(); goBack(); } });
  initPlayerIcons();
  applySubStyle(); applyAccent();
  buildChips(); sxBuild();
  paintTabs();
  setFocus($('heroPlay'));
  (function () {                                                                               // Settings: Start on (a hidden category starts on the first shown one)
    var st = store.get('ea_start', 'home'); if (!catOn(st)) st = firstCat();
    if (st === 'home') loadHome(); else showTab(st, false);
    if (state.smode === 'anime' && !catOn('home')) state.smode = st === 'tv' ? 'tv' : 'movies';
  })();
  if (auth()) syncNow(false);
  if (alAuth() && !alAuth().id) alLoadViewer().then(function () { state.alRowAt = 0; renderContinue(); }).catch(function () {});
  paintProfBtn();
  try { localStorage.removeItem('ea_boot'); } catch (e) { /* ignore */ }                         // started properly: start.js counts starts that never got this far (safe mode)
  var goAl = false; try { goAl = sessionStorage.getItem('ea_al_go') === '1'; sessionStorage.removeItem('ea_al_go'); } catch (e) { /* ignore */ }
  if (goAl) { showTab('account', false); setTimeout(function () { alStartLink(); }, 300); }                    // chosen on the "Connect to your list!" step
  else if (window.EA_SAFE) toast('Safe mode: the app did not start properly three times, so it is using the Classic look and Fast mode. You can change this in Settings.');
  else if (ED_LITE && !store.get('ea_tour_done', false)) setTimeout(function () { tourShow(0); }, 400);
  else if (ED_LITE && !store.get('ea_lite_linked', false) && !store.get('ea_lite_skipped', false)) setTimeout(function () { liteGate(); }, 300);
  else if (!store.get('ea_notice_off', false)) showNotice();
  phoneBoot();
  window.EA_trim = function () { apiCache = {}; state.hero = state.hero.slice(0, 8); };                          // the Android shell calls this when the system is short of memory
})();
