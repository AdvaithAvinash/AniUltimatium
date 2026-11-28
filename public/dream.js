/* DreamStream — FlyStream (https://flystream.net) opened as its own full page: its website, its player, its interface. AniUltimatium reads and copies NOTHING from it:
 * no scraping, no stream addresses, no private API, no challenge handling; the browser engine shows the site exactly as it would to any visitor.
 *
 * Why not inside the app (an iframe)? Checked on 28 Nov 2026: a normal request gets "X-Frame-Options: DENY", and a page framed by another site is answered with a DECOY document
 * ("You are an idiot ...", a dead video panel). FlyStream refuses to be embedded, so no iframe is offered and nothing pretends otherwise.
 * What is permitted is opening the site as a page of its own. How that is done depends on the device:
 *   Android TV / Fire TV app   this app's WebView goes to flystream.net (the shell allows exactly that site); Back returns to the app (native goBack).
 *   Samsung Tizen              first the TV's own browser through a Tizen application control (needs a privilege the app does not hold, so this usually fails and says so);
 *                              otherwise this window goes to the site after a warning: the site cannot be given a Back button, and on some TVs Return closes the app.
 *   Website / laptop           a new browser tab.
 * Plain ES5 (Tizen 3 / 4). Loaded after main.js; talks to it through window.EA. The pure helpers are exported for the tests. */
(function (root) {
  'use strict';
  var HOME = 'https://flystream.net/', TEST = 'https://flystream.net/movie/969681';
  // Only the site itself: https, host flystream.net or a sub-domain, no credentials, no port.
  var URL_RE = /^https:\/\/((?:[a-z0-9-]+\.)*flystream\.net)(\/[A-Za-z0-9_\-.~%\/?=&#+:,;@!*]{0,300})?$/i;
  function validUrl(u) { return typeof u === 'string' && u.length <= 340 && URL_RE.test(u) ? u : ''; }
  // env: { protocol, native (the Android app's bridge), tizen (a Tizen runtime with application control) } -> how this device opens the site
  function pickMode(env) {
    if (env.native) return 'android';
    if (env.tizen) return 'tizen';
    return /^https?:$/.test(env.protocol) ? 'tab' : 'page';
  }
  var MODE_TEXT = { android: 'Full page in this app (Back returns here)', tizen: 'The TV’s own browser, or this window as a fallback', tab: 'A new browser tab', page: 'Full page in this window' };
  var pure = { validUrl: validUrl, pickMode: pickMode, HOME: HOME, TEST: TEST, MODE_TEXT: MODE_TEXT };
  if (typeof module === 'object' && module.exports) module.exports = pure;
  var EA = root.EA;
  if (!EA || !root.document) return;

  var $ = EA.$, el = EA.el, esc = EA.esc, state = EA.state, store = EA.store, toast = EA.toast, setFocus = EA.setFocus;
  var built = false, timer = null, warn = false;
  function env() { return { protocol: root.location.protocol, native: !!(root.AniNative && root.AniNative.exit), tizen: !!(root.tizen && root.tizen.application && root.tizen.ApplicationControl) }; }
  function mk(tag, cls, html, d) { var e = el(tag, cls, html); if (d) { e.__dream = d; } return e; }
  function line(text) { return mk('p', 'dr-note', esc(text)); }

  function paint() {
    var v = $('viewDream'), e = env(), mode = pickMode(e); v.innerHTML = '';
    var box = mk('div', 'dr-box', '');
    box.appendChild(mk('div', 'dr-logo', '<span>Dream</span>Stream'));
    box.appendChild(mk('p', 'dr-lead', 'FlyStream, opened as its own page: its website, its player and its own controls. AniUltimatium only opens it; it does not read, copy or change anything on it.'));
    var row = mk('div', 'dr-btns', '');
    row.appendChild(mk('button', 'btn primary focusable', 'Open FlyStream', { a: 'open', v: HOME }));
    row.appendChild(mk('button', 'btn focusable', 'Open the test movie page', { a: 'open', v: TEST }));
    row.appendChild(mk('button', 'btn focusable', 'Check this device', { a: 'check' }));
    box.appendChild(row);
    box.appendChild(mk('p', 'dr-state', '<b>On this device:</b> ' + esc(MODE_TEXT[mode])));
    if (warn) {
      var w = mk('div', 'dr-warn', '<b>This window will go to flystream.net.</b> The site cannot be given a Back button. Press Return on the remote to come back; on some Samsung TVs Return closes the app, then simply start AniUltimatium again.');
      var wb = mk('div', 'dr-btns', ''); wb.appendChild(mk('button', 'btn primary focusable', 'Continue', { a: 'go', v: warn }));
      wb.appendChild(mk('button', 'btn focusable', 'Cancel', { a: 'cancel' })); w.appendChild(wb);
      box.appendChild(w);
    }
    box.appendChild(mk('div', 'dr-out', '')); box.lastChild.id = 'drOut';
    box.appendChild(line('Why not inside AniUltimatium? FlyStream does not allow being embedded in another app or site (it answers framed pages with a decoy), so there is no in-app frame. It is shown as a page of its own instead.'));
    v.appendChild(box);
  }
  function out(lines) { var o = $('drOut'); if (!o) return; o.innerHTML = ''; lines.forEach(function (t) { o.appendChild(line(t)); }); }

  function check() {
    var e = env(), cm = /Chrom(?:e|ium)\/(\d+)/.exec(root.navigator.userAgent), L = [];
    L.push('Device: ' + (e.native ? 'Android TV / Fire TV app' : /Tizen/.test(root.navigator.userAgent) ? 'Samsung Tizen' : 'browser') + ', engine Chrome ' + (cm ? cm[1] : '?') + ', page ' + root.location.protocol);
    L.push('Opens as: ' + MODE_TEXT[pickMode(e)]);
    L.push('Embedding in an iframe: not offered. FlyStream forbids it (X-Frame-Options DENY and a decoy page for framed loads).');
    L.push('Reaching flystream.net: checking…'); out(L);
    var t0 = Date.now(), done = false;
    function end(msg) { if (done) return; done = true; L[L.length - 1] = 'Reaching flystream.net: ' + msg; out(L); }
    setTimeout(function () { end('no answer within 8 s'); }, 8000);
    try { root.fetch(HOME, { mode: 'no-cors' }).then(function () { end('reachable (' + (Date.now() - t0) + ' ms). This does not show whether the site accepts this device; opening it will.'); }, function () { end('FAILED (offline or blocked on this network)'); }); } catch (er) { end('FAILED'); }
  }

  function leaveApp(url) {                                                                              // the page of its own: remember where to come back to, then go
    store.set('ea_dream_ret', { at: Date.now() });
    out(['Opening FlyStream…']);
    clearTimeout(timer);
    timer = setTimeout(function () {                                                                      // still here after 8 s: this device did not leave the app
      if (state.tab === 'dream') { store.set('ea_dream_ret', null); out(['FlyStream could not be opened on this device (the TV blocked leaving the app, or the network is offline).', 'Use “Check this device” to see what is available.']); }
    }, 8000);
    root.location.href = url;
  }
  function open(url) {
    url = validUrl(url); if (!url) { toast('That address is not FlyStream'); return; }
    var e = env(), mode = pickMode(e);
    if (mode === 'android' || mode === 'page') { leaveApp(url); return; }
    if (mode === 'tab') { var w = root.open(url, '_blank'); if (w) { try { w.opener = null; } catch (ex) { /* ignore */ } } out(w ? ['Opened FlyStream in a new tab.'] : ['The browser blocked the new tab. Allow pop-ups for this site, or open ' + url + ' yourself.']); return; }
    // Samsung Tizen: ask the TV's own browser first (the app has no permission for this unless the TV allows it); otherwise warn and go in this window
    try {
      var ctl = new root.tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view', url, null, null, null);
      root.tizen.application.launchAppControl(ctl, null, function () { out(['Opened in the TV’s own browser. Return there closes it and brings you back to AniUltimatium.']); },
        function () { warn = url; paint(); out(['This TV did not open its own browser for the app.']); focusFirst(); });
    } catch (er) { warn = url; paint(); out(['This app is not allowed to start the TV’s browser, so it can only use this window.']); focusFirst(); }
  }
  function focusFirst() { var v = $('viewDream'), f = v.querySelector('.dr-warn .focusable') || v.querySelector('.focusable'); if (f) setFocus(f, true); }

  function activate(e) {
    var d = e.__dream; if (!d) return;
    if (d.a === 'open') open(d.v);
    else if (d.a === 'check') check();
    else if (d.a === 'go') { var u = warn; warn = false; leaveApp(u); }
    else if (d.a === 'cancel') { warn = false; paint(); focusFirst(); }
  }
  function show(focusContent) {
    if (!built) { built = true; }
    warn = false; paint();
    if (focusContent !== false) focusFirst();
  }
  EA.dream = { show: show, activate: activate };
  EA.paintTabs && EA.paintTabs();
  (function () {                                                                                        // back from flystream.net (the app was reloaded): open this section again
    var ret = store.get('ea_dream_ret', null);
    if (ret && typeof ret === 'object') { store.set('ea_dream_ret', null); if (Date.now() - (ret.at || 0) < 6 * 3600000) EA.showTab('dream', false); }
  })();
})(typeof window !== 'undefined' ? window : this);
