// AniUltimatium torrent engine (v1.59): streams magnet links to the app's own player, on this device only.
// The same file runs three ways:
//   - as the Samsung TV app's background service (Tizen "web service": module.exports.onStart / onExit),
//   - with Node on a computer (node ani-engine.cjs), as a small streaming server for the Magnet Player,
//   - in the tests.
// It answers on 127.0.0.1 only, in the same style as the Stremio streaming service the Magnet Player already supports:
//   GET  /health                      -> { ok, engine, version }
//   POST /<infoHash>/create           -> waits for the torrent's details, then { infoHash, name, files: [{ path, length }] }
//        body (JSON, optional): { magnet, torrent: { infoHash }, trackers: [...], peers: ["ip:port", ...] }
//   GET  /<infoHash>/<fileIndex|auto> -> the file, with Range support (auto = the largest video)
//   GET  /<infoHash>/stats.json       -> peers, speed, downloaded
// Memory stays bounded: pieces are kept in RAM (no disk), at most MAX_MB, the ones not used for longest dropped first;
// a dropped piece is fetched again if it is needed (a seek back). A torrent nobody asked for in IDLE_MS is closed.
'use strict';
var http = require('http');
var torrentStream = require('torrent-stream');

var VERSION = '1.0';
var PORT = Number(process.env.ANI_ENGINE_PORT) || 11470;
var MAX_MB = Number(process.env.ANI_ENGINE_MB) || 192;
var IDLE_MS = 3 * 60 * 1000;
var TRACKERS = ['udp://tracker.opentrackr.org:1337/announce', 'udp://open.stealth.si:80/announce', 'udp://tracker.torrent.eu.org:451/announce',
  'udp://exodus.desync.com:6969/announce', 'udp://open.demonii.com:1337/announce', 'udp://explodie.org:6969/announce', 'https://tracker.gbitt.info:443/announce'];
var VIDEO = /\.(mp4|m4v|mkv|webm|mov|avi|ts|m2ts|mpg|mpeg|wmv|flv)$/i;
var TYPES = { mp4: 'video/mp4', m4v: 'video/mp4', mkv: 'video/x-matroska', webm: 'video/webm', mov: 'video/quicktime', avi: 'video/x-msvideo', ts: 'video/mp2t', m2ts: 'video/mp2t', mpg: 'video/mpeg', mpeg: 'video/mpeg', wmv: 'video/x-ms-wmv', flv: 'video/x-flv' };

// ---- a bounded in-memory piece store (abstract-chunk-store interface) ----
function memoryStore(limitBytes, onDrop) {
  var all = [];                                                                  // every store of every torrent shares the budget
  function Store(chunkLength) { this.chunkLength = chunkLength; this.map = new Map(); this.closed = false; all.push(this); }
  Store.prototype.put = function (index, buf, cb) {
    if (this.closed) return cb && cb(new Error('closed'));
    this.map.delete(index); this.map.set(index, buf); trim(this); if (cb) process.nextTick(cb, null);
  };
  Store.prototype.get = function (index, opts, cb) {
    if (typeof opts === 'function') { cb = opts; opts = null; }
    var buf = this.map.get(index);
    if (!buf) return process.nextTick(cb, new Error('piece ' + index + ' is not in memory'));
    this.map.delete(index); this.map.set(index, buf);                           // most recently used last
    var off = (opts && opts.offset) || 0, len = opts && opts.length != null ? opts.length : buf.length - off;
    process.nextTick(cb, null, off || len !== buf.length ? buf.slice(off, off + len) : buf);
  };
  Store.prototype.close = function (cb) { this.closed = true; this.map.clear(); all.splice(all.indexOf(this), 1); if (cb) process.nextTick(cb, null); };
  Store.prototype.destroy = Store.prototype.close;
  function size() { var n = 0; all.forEach(function (s) { s.map.forEach(function (b) { n += b.length; }); }); return n; }
  function trim(keep) {
    var total = size();
    while (total > limitBytes) {
      var victim = null;
      for (var i = 0; i < all.length && !victim; i++) if (all[i] !== keep && all[i].map.size) victim = all[i];   // other torrents first
      if (!victim) victim = keep;
      if (victim.map.size <= 2) break;
      var first = victim.map.keys().next().value, b = victim.map.get(first);
      victim.map.delete(first); total -= b.length; if (onDrop) onDrop(victim, first);
    }
  }
  return Store;
}

// ---- torrents ----
var torrents = {};                                                               // infoHash -> { engine, ready: Promise, at }
var Store = memoryStore(MAX_MB * 1024 * 1024, function (store, index) { if (store.engine && store.engine.bitfield) store.engine.bitfield.set(index, false); });
function hexHash(h) { return /^[0-9a-f]{40}$/i.test(h || '') ? h.toLowerCase() : null; }
function open(hash, opts) {
  var t = torrents[hash];
  if (t) { t.at = Date.now(); addPeers(t.engine, opts.peers); return t; }
  var source = opts.magnet && /xt=urn:btih:/i.test(opts.magnet) ? opts.magnet : 'magnet:?xt=urn:btih:' + hash;
  var trackers = TRACKERS.concat((opts.trackers || []).filter(function (x) { return /^(udp|https?|wss?):\/\//.test(x); })).slice(0, 30);
  var engine = torrentStream(source, {
    connections: 60, uploads: 4, verify: false, dht: true, tracker: true, trackers: trackers, path: '/ani-engine-unused',
    storage: function (chunkLength) { var s = new Store(chunkLength); s.engine = engine; return s; }
  });
  t = torrents[hash] = { engine: engine, at: Date.now() };
  t.ready = new Promise(function (ok, no) {
    var timer = setTimeout(function () { no(new Error('No peers sent the torrent details within 60 seconds')); }, 60000);
    engine.on('ready', function () { clearTimeout(timer); engine.files.forEach(function (f) { f.deselect(); }); ok(engine); });
  });
  t.ready.catch(function () { close(hash); });
  addPeers(engine, opts.peers);
  return t;
}
function addPeers(engine, peers) { (peers || []).forEach(function (p) { if (/^[\d.]+:\d{2,5}$/.test(p)) engine.connect(p); }); }
function close(hash) { var t = torrents[hash]; if (!t) return; delete torrents[hash]; try { t.engine.destroy(); } catch (e) { /* closed */ } }
setInterval(function () { Object.keys(torrents).forEach(function (h) { if (Date.now() - torrents[h].at > IDLE_MS && !torrents[h].streams) close(h); }); }, 30000).unref();
function bestFile(engine, want) {
  var files = engine.files, i = parseInt(want, 10);
  if (want !== 'auto' && i >= 0 && files[i]) return files[i];
  var vids = files.filter(function (f) { return VIDEO.test(f.name); }).sort(function (a, b) { return b.length - a.length; });
  return vids[0] || null;
}

// ---- http ----
function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise(function (ok) { var d = ''; req.on('data', function (c) { if (d.length < 20000) d += c; }); req.on('end', function () { try { ok(d ? JSON.parse(d) : {}); } catch (e) { ok({}); } }); });
}
function loopback(req) { var a = String((req.socket && req.socket.remoteAddress) || '').replace(/^::ffff:/, ''); return a === '127.0.0.1' || a === '::1' || a === 'localhost'; }
function handle(req, res) {
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Private-Network': 'true' }); return res.end(); }   // Chrome asks before a website may talk to a program on this computer
  if (!loopback(req)) return send(res, 403, { error: 'this device only' });
  var path = String(req.url || '').split('?')[0], seg = path.split('/').filter(Boolean);
  if (!seg.length || seg[0] === 'health') return send(res, 200, { ok: true, engine: 'aniultimatium', version: VERSION, torrents: Object.keys(torrents).length });
  var hash = hexHash(seg[0]); if (!hash || seg.length < 2) return send(res, 404, { error: 'use /<infoHash>/create or /<infoHash>/<fileIndex|auto>' });
  if (seg[1] === 'create') {
    return readBody(req).then(function (b) {
      var q = require('url').parse(req.url, true).query || {};
      var mg = String(b.magnet || q.magnet || ''), pe = [], mm, re = /[?&]x\.pe=([^&]+)/g;
      while ((mm = re.exec(mg))) { try { pe.push(decodeURIComponent(mm[1])); } catch (e) { /* skip */ } }     // peer addresses written into the magnet (BEP 9)
      var t = open(hash, { magnet: mg, trackers: [].concat(b.trackers || [], q.tr || []), peers: [].concat(b.peers || [], q.peer || [], pe) });
      return t.ready.then(function (engine) {
        send(res, 200, { infoHash: hash, name: engine.torrent.name, files: engine.files.map(function (f) { return { path: f.path, name: f.name, length: f.length }; }) });
      });
    }).catch(function (e) { send(res, 504, { error: e.message }); });
  }
  if (seg[1] === 'stats.json') {
    var st = torrents[hash]; if (!st) return send(res, 404, { error: 'not open' });
    var sw = st.engine.swarm; return send(res, 200, { peers: sw.wires.length, downloadSpeed: sw.downloadSpeed(), downloaded: sw.downloaded, ready: !!st.engine.torrent });
  }
  var t = open(hash, {});
  t.ready.then(function (engine) {
    var f = bestFile(engine, seg[1]); if (!f) return send(res, 404, { error: 'no video file in this torrent' });
    t.at = Date.now(); engine.files.forEach(function (x) { if (x !== f) x.deselect(); }); f.select();
    var total = f.length, m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || ''), start = 0, end = total - 1;
    if (m) { if (m[1]) start = +m[1]; if (m[2]) end = Math.min(+m[2], total - 1); if (!m[1] && m[2]) { start = total - +m[2]; end = total - 1; } }
    if (start > end || start >= total) { res.writeHead(416, { 'Content-Range': 'bytes */' + total, 'Access-Control-Allow-Origin': '*' }); return res.end(); }
    var ext = (f.name.split('.').pop() || '').toLowerCase();
    res.writeHead(m ? 206 : 200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store', ...(m ? { 'Content-Range': 'bytes ' + start + '-' + end + '/' + total } : {}) });
    if (req.method === 'HEAD') return res.end();
    t.streams = (t.streams || 0) + 1;
    var stream = f.createReadStream({ start: start, end: end });
    var done = function () { t.streams = Math.max(0, (t.streams || 1) - 1); t.at = Date.now(); try { stream.destroy(); } catch (e) { /* ended */ } };
    res.on('close', done); stream.on('error', function () { done(); try { res.destroy(); } catch (e) { /* gone */ } });
    stream.pipe(res);
  }, function (e) { send(res, 504, { error: e.message }); });
}

// ---- start / stop ----
var server = null;
function start(cb) {
  if (server) { if (cb) cb(); return server; }
  server = http.createServer(handle);
  server.on('error', function (e) { server = null; if (cb) cb(e); });
  server.listen(PORT, '127.0.0.1', function () { if (cb) cb(); });
  return server;
}
function stop() { Object.keys(torrents).forEach(close); if (server) { try { server.close(); } catch (e) { /* closed */ } server = null; } }

module.exports = { start: start, stop: stop, VERSION: VERSION, _memoryStore: memoryStore };
// Tizen web service entry points: the TV app starts this service only when a magnet plays
module.exports.onStart = function () { start(); };
module.exports.onRequest = function () { start(); };
module.exports.onExit = function () { stop(); };
if (require.main === module) start(function (e) { if (e) { console.error('AniUltimatium engine could not start: ' + e.message); process.exit(1); } console.log('AniUltimatium engine on http://127.0.0.1:' + PORT); });
