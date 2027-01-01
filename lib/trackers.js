'use strict';
// Simkl and Trakt linking for My List: the TV shows a short code, you confirm it on your phone (the OAuth "device" / "PIN" flow, made for TVs),
// then the app can import your watchlist (Trakt) or "Plan to watch" list (Simkl) into My List.
// The server only relays: tokens are handed to the TV once and stored there (the TV sends them back in a header for each list request);
// nothing is kept here. Needs the server owner's own API apps (both services require one):
//   Trakt  https://trakt.tv/oauth/applications  -> TRAKT_CLIENT_ID, and TRAKT_CLIENT_SECRET if Trakt issued one (new apps sign in with PKCE and get no secret)
//   Simkl  https://simkl.com/settings/developer -> SIMKL_CLIENT_ID (an AUTH V2 app; "TV, devices & command line" or "Mobile, desktop & browser" type, no secret)
// as Worker secrets / environment variables. Without them the app says the service is not set up on this server.
const UA = 'AniUltimatium (+https://github.com/AdvaithAvinash/AniUltimatium)';
const env = k => String((typeof process !== 'undefined' && process.env && process.env[k]) || (globalThis.__ENV && globalThis.__ENV[k]) || '').trim();
const TRAKT = 'https://api.trakt.tv', SIMKL = 'https://api.simkl.com';
const POSTER = id => `https://images.metahub.space/poster/medium/${id}/img`;        // Cinemeta's poster address, the same one the Movies tab uses

function httpErr(msg, status) { const e = new Error(msg); e.status = status || 502; return e; }
async function call(url, o) {
  o = o || {};
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), o.timeout || 10000);
  try {
    const r = await fetch(url, { method: o.method || 'GET', headers: Object.assign({ 'User-Agent': UA, Accept: 'application/json' }, o.body ? { 'Content-Type': 'application/json' } : {}, o.headers || {}),
      body: o.body ? JSON.stringify(o.body) : undefined, signal: ctl.signal });
    const text = await r.text(); let json = null; try { json = text ? JSON.parse(text) : null; } catch (e) { json = null; }
    return { status: r.status, ok: r.ok, json };
  } finally { clearTimeout(t); }
}
const configured = () => ({ trakt: !!env('TRAKT_CLIENT_ID'), simkl: !!env('SIMKL_CLIENT_ID') });      // a Trakt secret is optional
function need(svc) {
  if (!configured()[svc]) throw httpErr((svc === 'trakt' ? 'Trakt' : 'Simkl') + ' is not set up on this server yet (the owner adds ' + (svc === 'trakt' ? 'TRAKT_CLIENT_ID' : 'SIMKL_CLIENT_ID') + ').', 501);
}
const bearer = tok => { const t = String(tok || '').trim(); if (!/^[A-Za-z0-9._~+\/=-]{10,400}$/.test(t)) throw httpErr('Link the service again', 401); return t; };

// ---------------------------------------------------------------- Trakt (device code)
async function traktStart() {
  need('trakt');
  const r = await call(`${TRAKT}/oauth/device/code`, { method: 'POST', body: { client_id: env('TRAKT_CLIENT_ID') } });
  if (!r.ok || !r.json || !r.json.user_code) throw httpErr('Trakt did not give a code (' + r.status + ')');
  const j = r.json;
  return { code: j.user_code, url: j.verification_url || 'https://trakt.tv/activate', device: j.device_code, interval: j.interval || 5, expiresIn: j.expires_in || 600 };
}
async function traktPoll(device) {
  need('trakt');
  if (!/^[A-Za-z0-9]{8,128}$/.test(String(device || ''))) throw httpErr('bad code', 400);
  const body = { code: device, client_id: env('TRAKT_CLIENT_ID') };
  if (env('TRAKT_CLIENT_SECRET')) body.client_secret = env('TRAKT_CLIENT_SECRET');         // sent only when there is one
  const r = await call(`${TRAKT}/oauth/device/token`, { method: 'POST', body });
  if (r.status === 200 && r.json && r.json.access_token) return { status: 'ok', token: r.json.access_token, refresh: r.json.refresh_token || null, expiresIn: r.json.expires_in || null };
  if (r.status === 400 || r.status === 429) return { status: 'waiting' };               // not confirmed yet / asked too fast
  if (r.status === 418) return { status: 'denied' };
  if (r.status === 401) throw httpErr('Trakt refused the sign-in for this app' + (env('TRAKT_CLIENT_SECRET') ? '' : ' (it may need a client secret, which PKCE apps do not get)'), 502);
  return { status: 'expired' };                                                           // 404 unknown, 409 already used, 410 expired
}
const traktHdr = tok => ({ Authorization: 'Bearer ' + bearer(tok), 'trakt-api-version': '2', 'trakt-api-key': env('TRAKT_CLIENT_ID') });
async function traktList(tok) {
  need('trakt');
  const [me, wl] = await Promise.all([call(`${TRAKT}/users/settings`, { headers: traktHdr(tok) }), call(`${TRAKT}/sync/watchlist`, { headers: traktHdr(tok) })]);
  if (me.status === 401 || wl.status === 401) throw httpErr('Trakt sign-in expired: link it again', 401);
  if (!wl.ok) throw httpErr('Trakt did not give the watchlist (' + wl.status + ')');
  const items = (wl.json || []).map(x => {
    const kind = x.type === 'movie' ? 'movie' : x.type === 'show' ? 'tv' : null, m = x.movie || x.show;
    if (!kind || !m || !m.ids || !/^tt\d+$/.test(m.ids.imdb || '')) return null;       // the app keys movies and shows by IMDb id
    return { id: m.ids.imdb, kind, title: m.title, titleRomaji: m.title, year: m.year || null, cover: POSTER(m.ids.imdb), tmdb: m.ids.tmdb || null };
  }).filter(Boolean);
  return { who: (me.json && me.json.user && (me.json.user.name || me.json.user.username)) || '', items };
}

// ---------------------------------------------------------------- Simkl (AUTH V2 device flow; AUTH V1 PIN for older apps)
// Simkl's rules (api.simkl.org/conventions/headers): every request carries client_id, app-name and app-version in the URL and a "name/version" User-Agent.
// New apps are AUTH V2: POST /oauth2/device, then poll POST /oauth2/token; access tokens last 7 days and are renewed with the refresh token (180 days, sliding).
// An AUTH V1 app is refused by /oauth2/device ("not enabled for OAuth 2.0"): then the V1 PIN (/oauth/pin) is used, whose token has no refresh.
const SIMKL_APP = 'aniultimatium', SIMKL_VER = '1.49', SIMKL_UA = SIMKL_APP + '/' + SIMKL_VER + ' (+https://github.com/AdvaithAvinash/AniUltimatium)';
const sq = () => 'client_id=' + encodeURIComponent(env('SIMKL_CLIENT_ID')) + '&app-name=' + SIMKL_APP + '&app-version=' + SIMKL_VER;
const su = (path, extra) => `${SIMKL}${path}${path.indexOf('?') >= 0 ? '&' : '?'}${sq()}${extra ? '&' + extra : ''}`;
const sHdr = extra => Object.assign({ 'User-Agent': SIMKL_UA }, extra || {});
const sMsg = r => (r.json && (r.json.message || r.json.error_description || r.json.error)) || ('HTTP ' + r.status);
async function simklStart() {
  need('simkl');
  const v2 = await call(su('/oauth2/device'), { method: 'POST', headers: sHdr(), body: { client_id: env('SIMKL_CLIENT_ID'), scope: 'media:read' } });
  if (v2.ok && v2.json && v2.json.device_code) {
    const j = v2.json;
    return { code: j.user_code, url: j.verification_uri || 'https://simkl.com/pin', qr: j.verification_uri_complete || j.verification_uri || 'https://simkl.com/pin',
      device: 'v2:' + j.device_code, interval: j.interval || 5, expiresIn: j.expires_in || 900 };
  }
  if (!(v2.status === 401 || v2.status === 400 && /invalid_client|not enabled/i.test(sMsg(v2)))) throw httpErr('Simkl did not give a code: ' + String(sMsg(v2)).slice(0, 120));
  const v1 = await call(su('/oauth/pin'), { headers: sHdr() });                        // an AUTH V1 app
  if (!v1.ok || !v1.json || !v1.json.user_code) throw httpErr('Simkl did not give a code: ' + String(sMsg(v1)).slice(0, 120));
  const url = v1.json.verification_url || 'https://simkl.com/pin';
  return { code: v1.json.user_code, url, qr: url.replace(/\/+$/, '') + '/' + v1.json.user_code, device: 'v1:' + v1.json.user_code, interval: v1.json.interval || 5, expiresIn: v1.json.expires_in || 900 };
}
async function simklPoll(device) {
  need('simkl');
  const d = String(device || ''), m = /^(v1|v2):([A-Za-z0-9._~+\/=-]{4,512})$/.exec(d);
  if (!m) throw httpErr('bad code', 400);
  if (m[1] === 'v2') {
    const r = await call(su('/oauth2/token'), { method: 'POST', headers: sHdr(), body: { grant_type: 'urn:ietf:params:oauth:grant-type:device_code', device_code: m[2], client_id: env('SIMKL_CLIENT_ID') } });
    if (r.ok && r.json && r.json.access_token) return { status: 'ok', token: r.json.access_token, refresh: r.json.refresh_token || null, expiresIn: r.json.expires_in || null };
    const e = (r.json && r.json.error) || '';
    if (e === 'authorization_pending' || e === 'slow_down' || r.status === 429) return { status: 'waiting' };
    if (e === 'access_denied') return { status: 'denied' };
    if (e === 'expired_token' || e === 'invalid_grant') return { status: 'expired' };
    throw httpErr('Simkl: ' + String(sMsg(r)).slice(0, 120));
  }
  const r = await call(su(`/oauth/pin/${encodeURIComponent(m[2])}`), { headers: sHdr() });
  if (r.json && r.json.result === 'OK' && r.json.access_token) return { status: 'ok', token: r.json.access_token };
  if (r.ok && r.json && r.json.result === 'KO') return { status: 'waiting' };
  return r.status === 404 ? { status: 'expired' } : { status: 'waiting' };
}
async function simklRefresh(refresh) {                                                   // V2: a new access token from the refresh token (the same refresh token comes back)
  need('simkl');
  const rt = bearer(refresh);
  const r = await call(su('/oauth2/token'), { method: 'POST', headers: sHdr(), body: { grant_type: 'refresh_token', refresh_token: rt, client_id: env('SIMKL_CLIENT_ID') } });
  if (r.ok && r.json && r.json.access_token) return { token: r.json.access_token, refresh: r.json.refresh_token || rt, expiresIn: r.json.expires_in || null };
  throw httpErr('Simkl sign-in expired: link it again', 401);
}
async function simklList(tok) {
  need('simkl');
  const h = sHdr({ Authorization: 'Bearer ' + bearer(tok) });
  const [me, mv, sh, an] = await Promise.all([call(su('/users/settings'), { headers: h }),
    call(su('/sync/all-items/movies/plantowatch'), { headers: h }), call(su('/sync/all-items/shows/plantowatch'), { headers: h }), call(su('/sync/all-items/anime/plantowatch'), { headers: h })]);
  if ([me, mv, sh, an].some(r => r.status === 401)) throw httpErr('Simkl sign-in expired: link it again', 401);
  const bad = [mv, sh, an].find(r => !r.ok);
  if (bad) throw httpErr('Simkl did not give the list: ' + String(sMsg(bad)).slice(0, 120));
  const d = { movies: (mv.json && mv.json.movies) || [], shows: (sh.json && sh.json.shows) || [], anime: (an.json && an.json.anime) || [] }, items = [], anime = [];
  d.movies.forEach(x => { const m = x.movie || {}, id = m.ids && m.ids.imdb; if (/^tt\d+$/.test(id || '')) items.push({ id, kind: 'movie', title: m.title, titleRomaji: m.title, year: m.year || null, cover: POSTER(id) }); });
  d.shows.forEach(x => { const m = x.show || {}, id = m.ids && m.ids.imdb; if (/^tt\d+$/.test(id || '')) items.push({ id, kind: 'tv', title: m.title, titleRomaji: m.title, year: m.year || null, cover: POSTER(id) }); });
  d.anime.forEach(x => { const m = x.show || x.anime || {}, ids = m.ids || {}; const al = parseInt(ids.anilist, 10) || null, mal = parseInt(ids.mal, 10) || null; if (al || mal) anime.push({ anilist: al, mal, title: m.title || '' }); });
  return { who: (me.json && me.json.user && me.json.user.name) || '', items, anime };     // anime: the app turns these into AniList titles itself (AniList refuses this server)
}

module.exports = { configured, traktStart, traktPoll, traktList, simklStart, simklPoll, simklRefresh, simklList };
