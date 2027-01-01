// Coming Soon for movies and TV shows (v1.53): Simkl's public calendar files (data.simkl.in, no key needed; refreshed by Simkl every 6 hours).
// Movies: upcoming releases. TV: season and series premieres (episode 1) still ahead. Only titles with an IMDb id (the app opens and plays by IMDb id),
// the most anticipated first (Simkl's "plan to watch" count). The files are 1-2 MB, so this runs on the server and the app gets 24 small items.
'use strict';
const { jget } = require('./http');

const FILES = { movie: 'movie_release', series: 'tv' };
const POSTER = p => p ? `https://simkl.in/posters/${p}_m.jpg` : null;
const FANART = p => p ? `https://simkl.in/fanart/${p}_medium.jpg` : null;

function pick(d, tv, now) {
  const meta = (d && d.metadata) || {}, seen = {}, out = [];
  ((d && d.calendar) || []).forEach(c => {
    const m = meta[String(c.simkl_id)], imdb = m && m.ids && m.ids.imdb;
    if (!m || !/^tt\d{5,10}$/.test(imdb || '') || !m.poster || seen[imdb]) return;
    if (!c.date || Date.parse(c.date) <= now) return;
    if (tv && !(c.episode && c.episode.episode === 1)) return;                   // TV: premieres only (a new show or a new season)
    seen[imdb] = 1;
    out.push({
      id: imdb, kind: tv ? 'tv' : 'movie', title: m.title, titleRomaji: m.title, synonyms: [], cover: POSTER(m.poster), banner: FANART(m.fanart),
      year: parseInt(String(c.date).slice(0, 4), 10) || null, genres: (m.genres || []).slice(0, 3), format: tv ? 'TV Show' : 'Movie',
      soonAt: String(c.date).slice(0, 10), season: tv && c.episode ? c.episode.season : undefined, want: m.plan_to_watch || 0,
    });
  });
  return out.sort((a, b) => b.want - a.want).slice(0, 24).sort((a, b) => (a.soonAt < b.soonAt ? -1 : a.soonAt > b.soonAt ? 1 : 0));
}

async function comingSoon(type, env = process.env) {
  const tv = type === 'series';
  const id = env.SIMKL_CLIENT_ID ? encodeURIComponent(env.SIMKL_CLIENT_ID) : '';
  const url = `https://data.simkl.in/calendar/v2/${FILES[tv ? 'series' : 'movie']}.json` + (id ? `?client_id=${id}&app-name=aniultimatium&app-version=1.53` : '');
  const d = await jget(url, 20000);
  return { results: pick(d, tv, Date.now()) };
}

module.exports = { comingSoon, pick };
