// Extra details for one movie or show page: the full cast, trailers (Cinemeta, YouTube ids) and artwork (fanart.tv: title logo, backgrounds).
// The fanart.tv project key stays on the server (secret FANART_KEY); without it only the Cinemeta part is returned.
const { jget } = require('./http');
const CINEMETA = 'https://v3-cinemeta.strem.io';
const pick = (list, langs) => {                       // best-liked image, English or language-less first
  const l = (list || []).filter(x => x && /^https:\/\/assets\.fanart\.tv\//.test(x.url || ''));
  for (const lang of langs) { const m = l.filter(x => (x.lang || '') === lang).sort((a, b) => (+b.likes || 0) - (+a.likes || 0))[0]; if (m) return m.url; }
  return '';
};
async function titleExtra(id, type, key) {
  if (!/^tt\d{5,10}$/.test(id || '')) throw new Error('bad id');
  type = type === 'series' ? 'series' : 'movie';
  const out = { id, cast: [], trailers: [], logo: '', bg: '', thumb: '', certification: '' };
  const jobs = [jget(`${CINEMETA}/meta/${type}/${id}.json`).then(d => {
    const m = d.meta || {};
    out.cast = (m.cast || []).map(String).slice(0, 14);
    out.director = (m.director || []).map(String).slice(0, 3);
    out.trailers = (m.trailerStreams || []).map(t => t && t.ytId).filter(y => /^[A-Za-z0-9_-]{11}$/.test(y || '')).slice(0, 3);
    out.rating = m.imdbRating || null; out.tmdb = m.moviedb_id || null;
    out.released = m.released || null; out.runtime = m.runtime || null; out.country = m.country || null; out.awards = m.awards || null;   // v1.56: the title page's info panel
    out.writer = (m.writer || []).map(String).slice(0, 3); out.mlogo = /^https:\/\//.test(m.logo || '') ? m.logo : ''; out.mbg = /^https:\/\//.test(m.background || '') ? m.background : '';
  }).catch(() => {})];
  if (key && type === 'movie' && /^[0-9a-f]{32}$/i.test(key)) jobs.push(jget(`https://webservice.fanart.tv/v3/movies/${id}?api_key=${key}`, 8000).then(d => {
    out.logo = pick(d.hdmovielogo, ['en', '']) || pick(d.movielogo, ['en', '']);
    out.bg = pick(d.moviebackground, ['', 'en']);
    out.thumb = pick(d.moviethumb, ['en', '']);
  }).catch(() => {}));
  await Promise.all(jobs);
  return out;
}
module.exports = { titleExtra };
