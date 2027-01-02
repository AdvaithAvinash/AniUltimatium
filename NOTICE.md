# Third-party notices

Aniultimatium's own code is MIT licensed (see `LICENSE`). It includes or depends on the following work by others, which keeps its own licence:

| Component | Where | Licence |
|---|---|---|
| [hls.js](https://github.com/video-dev/hls.js) 1.5.15 | `public/hls.min.js` | Apache License 2.0 |
| [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4, by Kazuhiko Arase | `public/qr.js` | MIT |
| [ClassiCube](https://github.com/ClassiCube/ClassiCube), by UnknownShadow200 and contributors (Gamehub; hosted on the website, not packed in the apps) | `public/classicube/` (licence text in `public/classicube/LICENSE.txt`) | BSD (3-clause style) |
| OmniRift, 3D anime fighting game by @unboxingdetective ([YouTube](https://www.youtube.com/@unboxingdetective)); full app only (Gamehub; hosted on the website, not packed in the apps, not in Lite); included at the project owner's request, **not MIT licensed**: its own terms apply. Its SSJ head model (CC BY-NC-ND, by Robukan) is not distributed | `public/omnirift/` | The creator's own terms |
| Anime source methods in `lib/anisrc.js`, re-implemented (no code copied) after: [ReAnime.to-API](https://github.com/walterwhite-69/ReAnime.to-API) (walterwhite-69; FlixCloud playlist/segment decoding steps), [node-anime-scraper](https://github.com/roflmuffin/node-anime-scraper) (roflmuffin, ISC; Gogoanime search → episode → player steps), [Streambert](https://github.com/truelockmc/streambert) (truelockmc, GPL-3.0; HiAnime ZokoAnime steps), [monkey-dl](https://github.com/Oshan96/monkey-dl) (Oshan Mendis, MIT; AnimePahe + kwik steps), [Zangetsu](https://github.com/Spyou/Zangetsu) (Krishna Vishwakarma, GPL-3.0; AllAnime provider and embed extractor steps). Addresses, parameter names and keys are facts about those sites; the code is this project's own | `lib/anisrc.js` | MIT (this project); the projects named keep their own licences |
| [Anime4K](https://github.com/bloc97/Anime4K) v3.2 "Upscale CNN x2 (S)" shaders, by bloc97: the convolution weights, adapted to WebGL (the "2160p (Anime4K)" quality) | `public/a4k.js` (licence text kept at the top of the file) | MIT |
| Player list of [cinextma](https://github.com/wisnuwirayuda15/cinextma), by Wisnu Wirayuda (the Perseus server; addresses only) | `lib/movies.js` | MIT |
| [Anivexa API](https://github.com/walterwhite-69/Anivexa-API) (`all-api` npm dependency, used by the full app's anime sources only, not by AniUltimatium Lite) | `package.json` | Its own terms; not part of this repository |

The Modern look's v1.45 layout (split top bar, banner buttons, "Airing this week" with day chips) takes design ideas from the ShuttleTV website; no code, styles or images of it are included. The v1.53 Modern Alternate look follows the layout of the AtlanticTV website (icon side bar, centred banner with up-next cards, Top 10 panel) and the v1.53 Modern settings sheet follows cno's settings sheet, in the same way: our own code and styles, none of theirs. The v1.47 Search and My List pages follow the layout of cno's search and list pages in the same way (our own code; nothing of theirs is included). Eclipse for movies and TV uses the public player addresses listed by [Streambert](https://github.com/truelockmc/streambert) (GPL-3.0); no Streambert code is included.

The names and artwork of third-party streaming services, anime and films shown inside the app belong to their owners. Aniultimatium hosts no media and is not affiliated with any of them.

## AniUltimatium torrent engine (v1.59)
`public/engine/ani-engine.cjs` is bundled by `tools/build_engine.js` from our own `engine/ani-engine.js` and [torrent-stream](https://github.com/mafintosh/torrent-stream) 1.2.1 (MIT, Mathias Buus) with its MIT/ISC dependencies. It runs as the Samsung P2P package's background service, or with Node on a computer. How a Tizen app carries a background torrent service was learned from Nuvio TV (GPL-3); none of its code is included.

## libtorrent4j (Android app)
The Android TV / Fire TV app's engine uses [libtorrent4j](https://github.com/aldenml/libtorrent4j) 2.1.0 (MIT) with libtorrent (BSD), ARM builds only.

## WebTorrent
`public/webtorrent.min.js` and `public/sw.min.js` are WebTorrent 2.5.19 (MIT, https://github.com/webtorrent/webtorrent), used for in-page P2P when no streaming server is set.
