// Bundle engine/ani-engine.js (and torrent-stream, MIT) into one file for the Samsung P2P app's background service
// and for running on a computer: node public/engine/ani-engine.cjs
'use strict';
const path = require('path');
const root = path.join(__dirname, '..');
require('esbuild').buildSync({
  entryPoints: [path.join(root, 'engine', 'ani-engine.js')],
  outfile: path.join(root, 'public', 'engine', 'ani-engine.cjs'),
  bundle: true, platform: 'node', format: 'cjs', target: 'node8', minify: true, legalComments: 'eof',
  banner: { js: '// AniUltimatium torrent engine (v1.59) - bundled from engine/ani-engine.js with torrent-stream (MIT, Mathias Buus) and its MIT/ISC dependencies.' },
});
console.log('built public/engine/ani-engine.cjs');
