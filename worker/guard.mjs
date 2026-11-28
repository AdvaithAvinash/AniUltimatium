// Optional Anubis guard (see docs/ANUBIS.md). Anubis (https://github.com/TecharoHQ/anubis) is a proof-of-work gate that runs as its own server in front of the site; a Worker cannot run it.
// When the Worker has a secret named ANUBIS_SECRET, the website's HTML pages are served only to requests that came through that Anubis proxy (which adds the secret as the header
// X-Anubis-Secret); anyone going straight to the workers.dev address for those pages is sent to PUBLIC_URL (or refused). Without ANUBIS_SECRET nothing changes.
// What stays open on purpose, because the TV apps and the phone pairing pages call the site directly: /api, /player, the games, add.html / link.html and every script, style and image.
const GATED = /^\/(?:index\.html|lite\.html|about(?:-lite)?(?:\.html)?)?$/i;                 // the website's pages: "/", /index.html, /lite.html, /about, /about.html, /about-lite(.html)

export function needsAnubis(pathname) { return GATED.test(String(pathname || '')); }

// -> null (let the request through) or a Response to send instead
export function guard(request, env) {
  const secret = env && typeof env.ANUBIS_SECRET === 'string' ? env.ANUBIS_SECRET : '';
  if (!secret) return null;                                                                        // not configured: the site works as before
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const url = new URL(request.url);
  if (!needsAnubis(url.pathname)) return null;
  if (request.headers.get('x-anubis-secret') === secret) return null;                              // came through the Anubis proxy
  const home = env.PUBLIC_URL && /^https:\/\/[A-Za-z0-9.-]+\/?$/.test(env.PUBLIC_URL) ? env.PUBLIC_URL.replace(/\/+$/, '') : '';
  if (home) return new Response(null, { status: 302, headers: { Location: home + url.pathname + url.search, 'Cache-Control': 'no-store' } });
  return new Response('This page is served through the protected address only.', { status: 403, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}
