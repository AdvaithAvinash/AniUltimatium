'use strict';
// v1.59 torrent engine: a real BitTorrent transfer on this machine. A file is made into a torrent and seeded by a second engine on 127.0.0.1;
// the AniUltimatium engine gets the torrent's details from it, lists the files, and streams the video with Range requests, byte for byte.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const bncode = require('bncode');
const torrentStream = require('torrent-stream');

function makeTorrent(dir, name, data, pieceLength) {
  fs.writeFileSync(path.join(dir, name), data);
  const hashes = [];
  for (let i = 0; i < data.length; i += pieceLength) hashes.push(crypto.createHash('sha1').update(data.slice(i, i + pieceLength)).digest());
  const info = { name: Buffer.from(name), length: data.length, 'piece length': pieceLength, pieces: Buffer.concat(hashes) };
  const torrent = bncode.encode({ info });
  return { torrent, infoHash: crypto.createHash('sha1').update(bncode.encode(info)).digest('hex') };
}
function req(port, method, p, body, headers) {
  return new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, headers: Object.assign({ 'Content-Type': 'application/json' }, headers || {}) }, res => {
      const chunks = []; res.on('data', c => chunks.push(c)); res.on('end', () => ok({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    r.on('error', no); if (body) r.write(JSON.stringify(body)); r.end();
  });
}

for (const file of ['../engine/ani-engine.js', '../public/engine/ani-engine.cjs']) {
  test('engine (' + path.basename(file) + '): torrent details from a peer, file list, Range and full streaming match the original bytes', { timeout: 90000 }, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ani-seed-'));
    const data = crypto.randomBytes(3 * 1024 * 1024 + 12345);                  // about 3 MB, 13 pieces
    const { torrent, infoHash } = makeTorrent(dir, 'Test.Movie.2027.mp4', data, 256 * 1024);
    const seeder = torrentStream(torrent, { path: dir, dht: false, tracker: false, verify: true, uploads: 8 });
    const seedPort = 20000 + Math.floor(Math.random() * 20000);
    await new Promise(ok => seeder.on('ready', ok)); await new Promise(ok => seeder.listen(seedPort, ok));
    process.env.ANI_ENGINE_PORT = String(30000 + Math.floor(Math.random() * 20000));
    delete require.cache[require.resolve(file)];
    const engine = require(file), port = Number(process.env.ANI_ENGINE_PORT);
    await new Promise((ok, no) => engine.start(e => (e ? no(e) : ok())));
    try {
      assert.equal((await req(port, 'GET', '/health')).status, 200);
      const created = await req(port, 'POST', '/' + infoHash + '/create', { magnet: 'magnet:?xt=urn:btih:' + infoHash + '&dn=Test', peers: ['127.0.0.1:' + seedPort] });
      assert.equal(created.status, 200, created.body.toString());
      const info = JSON.parse(created.body);
      assert.deepEqual(info.files.map(f => [f.name, f.length]), [['Test.Movie.2027.mp4', data.length]]);
      const part = await req(port, 'GET', '/' + infoHash + '/auto', null, { Range: 'bytes=1000000-1000999' });
      assert.equal(part.status, 206); assert.equal(part.headers['content-type'], 'video/mp4');
      assert.equal(part.headers['content-range'], 'bytes 1000000-1000999/' + data.length);
      assert.ok(part.body.equals(data.slice(1000000, 1001000)), 'a range from the middle');
      const all = await req(port, 'GET', '/' + infoHash + '/0');
      assert.equal(all.status, 200); assert.ok(all.body.equals(data), 'the whole file, byte for byte');
      const stats = JSON.parse((await req(port, 'GET', '/' + infoHash + '/stats.json')).body);
      assert.ok(stats.peers >= 1 && stats.downloaded >= data.length);
      assert.equal((await req(port, 'GET', '/' + 'f'.repeat(40) + '/stats.json')).status, 404);
    } finally { engine.stop(); seeder.destroy(); fs.rmSync(dir, { recursive: true, force: true }); }
  });
}

test('memory store: stays within its budget and reports the pieces it drops (they are fetched again when needed)', () => {
  const { _memoryStore } = require('../engine/ani-engine.js');
  const dropped = [];
  const Store = _memoryStore(10 * 1024, (s, i) => dropped.push(i));
  const s = new Store(1024);
  for (let i = 0; i < 20; i++) s.put(i, Buffer.alloc(1024, i));
  let kept = 0; s.map.forEach(b => { kept += b.length; });
  assert.ok(kept <= 10 * 1024, 'never over the budget');
  assert.deepEqual(dropped.slice(0, 3), [0, 1, 2], 'least recently used first');
  s.get(19, (e, b) => { assert.equal(e, null); assert.equal(b[0], 19); });
  s.get(0, e => { assert.ok(e, 'a dropped piece is not returned'); });
});
