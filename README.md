
# Aniultimatium — free IPTV player (M3U & Xtream), Movie, TV show  and anime app for Samsung Tizen, Android TV and Fire TV

> **AniUltimatium apps are officially available on Unlinked, code: `9B671025`.**
![Downloads](https://img.shields.io/github/downloads/AdvaithAvinash/AniUltimatium/total?style=for-the-badge&logo=github&label=Downloads&color=blue)

> **A free, open-source TV app with a fast IPTV player.** Add your own M3U playlist or Xtream login (from your phone, with a QR code), browse 50,000+ channels without the screen freezing,
> use a TV guide, favorites and fast zapping, and also watch English sub & dub anime, movies and TV shows. Runs on **Samsung Tizen 3.0+ (2017 and newer)**, **Android TV**, **Fire TV** and in any browser.
> It provides no channels: you bring your own playlist, or start with free public channel lists.

> # Polite Request
> Hello everyone! ❤️ I’ve been working consistently to improve AniUltimatium and bring you regular updates. It’s been a challenging journey, and honestly, I’m starting to feel exhausted and running low on funds to keep things going.
I have just one small request: **if you’ve enjoyed using AniUltimatium, please consider giving the project a ⭐ on GitHub!** It may seem like a small gesture, but it means a lot to me. Your support motivates me to keep improving the app and helps more people discover it.
Thank you to everyone who has used the app, shared feedback, reported bugs, or supported the project in any way. I genuinely appreciate every bit of support. ❤️
**AniUltimatium will always remain FREE and OPENSOURCE.**These are the values I want this project to stand by, and I’m committed to preserving them.
Thank you for being part of this journey! 🙏


**Aniultimatium is an app for Samsung TVs, Android TV and Amazon Fire TV sticks (Fire Stick, Fire TV Cube and Fire TV TVs).** Samsung gets the `.wgt` (Tizen 4.0+, 2018 and newer) and Android TV / Fire TV gets the `.apk` (Android 5.0 / Fire OS 5 and newer).

This app combines all anime apis into one.

[![Latest release](https://img.shields.io/github/v/release/AdvaithAvinash/AniUltimatium?label=release&color=ff3d7f)](https://github.com/AdvaithAvinash/AniUltimatium/releases/latest)
[![Platform](https://img.shields.io/badge/platform-Samsung%20Tizen%204.0%2B-1428a0)](#install-on-a-samsung-tv)
[![Android TV and Fire TV](https://img.shields.io/badge/Android%20TV%20%7C%20Fire%20TV-APK-3ddc84)](#install-on-android-tv-and-fire-tv)
[![IPTV](https://img.shields.io/badge/IPTV-M3U%20%7C%20Xtream%20%7C%20EPG-ff3d7f)](#live-tv-iptv)
[![Subtitles](https://img.shields.io/badge/English-sub%20%26%20dub-00b8d4)](#faq)
[![AniList](https://img.shields.io/badge/AniList-sync-02a9ff)](#anilist)
[![Last commit](https://img.shields.io/github/last-commit/AdvaithAvinash/AniUltimatium?color=555)](https://github.com/AdvaithAvinash/AniUltimatium/commits/main)

Download the latest [`Aniultimatium.wgt`](https://github.com/AdvaithAvinash/AniUltimatium/releases/latest/download/Aniultimatium.wgt) (Samsung) or [`Aniultimatium.apk`](https://github.com/AdvaithAvinash/AniUltimatium/releases/latest/download/Aniultimatium.apk) (Android TV / Fire TV) · [all releases](https://github.com/AdvaithAvinash/AniUltimatium/releases/latest) · [Live TV (IPTV)](#live-tv-iptv) · [Install on Samsung](#install-on-a-samsung-tv) · [Install on Android TV / Fire TV](#install-on-android-tv-and-fire-tv) · [FAQ](#faq) · [Developer docs](#developer-documentation) · [Website](https://aniultimatium.advaithavinash404.workers.dev/)

## Quick facts
| | |
|---|---|
| **What it is** | An IPTV player for your own playlist (M3U / Xtream) plus an anime, movie and TV-show client. Samsung Tizen web app (`.wgt`), Android TV / Fire TV app (`.apk`) and web browsers |
| **TV support** | Samsung Tizen 3.0 (2017) and newer (layout and scrolling checked against a Chromium 56 engine, the browser inside Tizen 4 TVs; Tizen 3 has its own compatibility layer, see the FAQ); Android TV / Google TV and Amazon Fire TV (Android 5+ / Fire OS 5+) |
| **Languages** | English subtitles (OpenSubtitles auto-picked, 15+ other languages) and English dub where a source has one; Japanese audio by default |
| **Control** | Built for the 10-key remote: arrows, OK, Return, media keys. Mouse and keyboard work on a laptop |
| **Sources** | Polaris (default), Aurora, Andromeda, Eclipse, Solaris, Meteor, ranked automatically from real playback results on *your* TV (SourceIQ) |
| **Accounts** | Optional sync of Continue Watching / My List / History, and optional [AniList](https://anilist.co) linking |
| **Live TV (IPTV)** | Bring your own M3U playlist or Xtream login (or pick free public channels): fast channel browser for 50,000+ channels, TV guide, zapping, favorites. No channels are included |
| **Player engine** | Samsung AVPlay (the TV's native player) is used by default on Tizen 4 and can be chosen on any Samsung TV in Settings; it plays HLS / MPEG-TS / MP4 natively and falls back to the standard player automatically |
| **Schedule and personal feed** | A Schedule tab (yesterday + 6 days, your local time, bell reminders), next-episode countdowns, "New episodes for you", "Because you watched …", Seasons & related, library statuses, titles in English or Romaji, poster size and home-row control |
| **Profiles and looks** | Up to 6 profiles (original character avatars), each with its own list, history, progress and AniList link; an optional 4-digit lock per profile (a family lock, not security; off in Settings); **Classic** look for low-end devices (the default on Tizen 4 / 5) and **Modern** look with a side rail for newer devices; an opening animation (skipped on Tizen 4 and 5, can be turned off) |
| **Stability** | Playback guard (frozen / no-picture streams recovered step by step, then a clear panel), server-side stream verification, SourceIQ that learns smoothness and resolution, a start-up safe mode after three failed starts, time limits and one automatic retry on API calls, memory trimming on Android, and a clear recovery screen instead of a black page |
| **Extra sources** | Optional, in Settings: debrid service (Real-Debrid, AllDebrid, Premiumize, TorBox; the key stays on your device), Stremio / Nuvio add-ons, a CinePro Core server. They play in our own player, so they also work on Tizen 4. Nothing here is required |
| **Movies & TV** | Movies and TV Shows tabs (seasons, episodes, next episode) with **Servers** (codenames such as Nebula, Pulsar, Orion; the real player is the small text on the right): CineSrc, VidFast, VidCore, Videasy, BingeAPI, 2Embed, SuperEmbed, VidSrc.mov, VidSrc.su, optional VidLink and public-domain films. Hosted players run in a plain frame (no sandbox: they refuse one). Those hosted players need a 2020+ browser, so on Tizen 4–6 TVs only public-domain films play unless you add a **stream add-on** (Settings), whose plain video files play in our own player; the app tells you instead of hanging |
| **Cost** | Free. No ads in our own player except a banner ad when you pause the player. Hosted on a free Cloudflare Worker, or run it at home with `npm start` |
| **Install** | Samsung: sideload `Aniultimatium.wgt` with [Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung/releases) (no store account needed). Android TV / Fire TV: install `Aniultimatium.apk` ([steps](docs/ANDROID.md)) |

## How Aniultimatium compares
*Checked October 2026 from public store pages and READMEs; things change, so check each project's own page. "Not found" means I could not find it, not that it is impossible.*

| | **Aniultimatium** | **AniLiberty** | **AnikenTV** | **IPTV players** (AquaPlay IPTV, Smart IPTV, IPTV Smarters, TiviMate) | **Official apps** (Crunchyroll, Netflix, …) |
|---|---|---|---|---|---|
| Samsung Tizen TV (including 2018, Tizen 4) | **Yes** (`.wgt`, tested down to a Chromium 56 engine) | Not found | No (Android TV only) | Some (e.g. Smart IPTV, AquaPlay) | Yes, store apps |
| Android TV / Fire TV | **Yes** (`.apk`) | Android and Android TV apps | Android TV / Google TV | Mostly | Yes |
| Anime with English sub and dub | **Yes** | Mainly Russian-language releases | Yes | No | Licensed catalogue only |
| Movies and TV shows | **Yes** | No | No | Only what your provider offers | Yes |
| Live TV from your own M3U / Xtream playlist | **Yes**, 30,000+ channels without freezing (measured) | No | No | **Yes**, that is their job | No |
| AniList link | **Yes** | Not found | Yes (also MyAnimeList) | No | No |
| Profiles, optional PIN, Classic / Modern / Cinematic look | **Yes** | Not found | Not found | Varies | Yes |
| Free and open source | **Yes** | Free; source on its project pages | Free; source not published in its repo | Mostly paid or ad-supported | Subscription |
| Still being updated | **Yes** | **Appears to have stopped:** the newest version I found is 2.14.2 (26 Jan 2026, RuStore) | Yes at the time of checking | Varies | Yes |

### Aniultimatium and AnikenTV, side by side
AnikenTV (a fork of the Anilili app, Android TV / Google TV only, per its own README) is a good-looking native anime client, and its screenshots show a Schedule, a Library with statuses and a notifications screen. Aniultimatium covers the same ground and adds the things below. *Source: AnikenTV's README and screenshots; I have not run it, so this compares features, not speed or stability.*

| | **Aniultimatium** | **AnikenTV** |
|---|---|---|
| Where it runs | Samsung Tizen 3.0+ (`.wgt`), Android TV, Fire TV (`.apk`), browsers | Android TV / Google TV (Android 5.1+) |
| What it plays | Anime, movies, TV shows **and** your own IPTV playlist (M3U / Xtream, 30,000+ channels) | Anime |
| Schedule with local times, "AIRED / IN 3h" status and a bell | Yes, plus a "My list & follows" filter | Yes (per its screenshots) |
| Next-episode countdowns on cards, hero and detail page | Yes (can be turned off) | "New episode soon" tag on the hero |
| New-episode alerts for shows you follow | A home row "New episodes for you" (in-app, no push notifications) | Notifications screen |
| Library statuses (Watching, Planning, Completed, Paused, Dropped) | Yes, set by hand or automatically while you watch | Yes (per its screenshots, synced with AniList / MAL) |
| Recommendations / related seasons | "Because you watched …" row, "Seasons & related" and "You may also like" on each show | Related tab on the detail page |
| Personalization | Profiles with a lock, Classic / Modern / Cinematic look, accent colour, title language, poster size, show / hide / reorder home rows, airing badges, start tab | Not documented |
| Playback recovery | Frozen or picture-less streams are detected, then re-fetched, rerouted, switched to the next source, and finally a clear panel (OK retry · Up another source) | Server fallback switching (per its README) |
| Stream checking | The server reads the playlist, a variant, the key and the first segment before a stream is used; add-on and debrid streams are checked the same way | Not documented |
| Source ranking | SourceIQ learns from real playback on your device: start success, start time, stalls and resolution | Not documented |
| Optional extras | Debrid (Real-Debrid, AllDebrid, Premiumize, TorBox), Stremio / Nuvio add-ons, CinePro Core | Not documented |
| Open source | Yes (this repository) | App source is not published in its repo |
| Accounts | AniList | AniList and MyAnimeList |

**Where AnikenTV is ahead:** it is a native app (the system decodes video directly, which a WebView app like ours cannot match), it lists more scraper providers by name, it also syncs MyAnimeList, and it has a Discord community. Aniultimatium's Android app is a WebView, tested in a browser and against mock servers but not yet on a wide range of devices.

**What Aniultimatium offers on top**
- **One app for three jobs:** anime, movies and TV, and your own IPTV playlist, instead of three apps. The same code runs on Samsung (including 2018 TVs), Android TV and Fire TV.
- **Made for old TVs too:** Tizen 4 gets its own Classic look, Fast mode, Samsung AVPlay and a start-up safe mode; most anime apps skip these TVs.
- **Sources that heal themselves:** SourceIQ learns which anime source really plays on your TV and routes around failing ones.
- **Optional extras, never required:** debrid services, Stremio / Nuvio add-ons and a CinePro Core server, all kept on your device.
- **Your data stays yours:** lists, history, playlists and keys live on the device; nothing needs an account.
- **Three looks to choose from:** **Classic** (light, for low-end TVs), **Modern** (side rail) and **Cinematic**, a clean Apple TV style look: a floating top bar, a full-screen hero with the title and one line of details, wide *Continue Watching* pictures with "52m left", and *Left / Right* on the hero buttons to flip through titles. Change it any time in Settings → Look.
- **Gamehub:** games you can play right in the app with the TV remote or a game pad: **OmniRift** (3D anime fighting game; full app only) and **ClassiCube** (open-source block building). See [Gamehub](#gamehub).

**What it does not do**
- It is not an official or licensed service, and it hosts no media.
- On Tizen 4 to 6 the hosted movie players cannot run; movies there need an add-on / debrid or are limited to public-domain films.
- The Android app and AVPlay were tested in a browser and against mock servers, not on every device.

## IPTV player at a glance
Aniultimatium's **Live TV** is built for people who already have an IPTV provider (or want free public channels) and want it to feel quick on a TV remote.

- **Fast with huge lists.** A 30,000-channel Xtream list shows its first rows after about 0.1 s and is ready in about 0.6 s; reopening a saved list needs no download. Parsing runs in a background thread, the lists only draw what is on screen, and holding Down never exceeded 41 ms per frame in a test with the CPU slowed 4×. [Measured numbers](#live-tv-iptv).
- **Add a playlist from your phone** with a code or QR scan, or type an Xtream login / M3U link, or pick free public channels by country, category or language.
- **TV guide:** now / next with progress and descriptions (XMLTV including `.xml.gz`, or the Xtream short guide), a time-shift setting for guides in another time zone, 12/24-hour clock.
- **Fast zapping:** ▲▼, channel number entry, previous channel, channel list over the video, favorites, recently watched, search across every channel.
- **Control:** groups, sort, parental PIN and hidden adult groups, quality / audio / picture / sleep timer / buffering, a stream-stats overlay, a User-Agent choice for providers that need one.
- **Where it runs:** Samsung Tizen 3.0+, Android TV, Fire TV, and any browser. One codebase, tested down to a Chromium 56 engine.
- **Free and open source,** no account, no ads in the player. Details: [docs/IPTV.md](docs/IPTV.md).

### Choosing an IPTV player for a TV: what to check
Apps such as AquaPlay IPTV, Smart IPTV, IPTV Smarters Player, TiviMate and Kodi's PVR clients all play your provider's playlist; they differ in cost, platforms, speed and features. Aniultimatium has not been compared feature-by-feature with them here, so check what matters to you against these facts about Aniultimatium:

| You want | Aniultimatium |
|---|---|
| Free, no subscription or account | Yes, free and open source |
| Samsung Tizen TV support, including 2017 and 2018 models | Yes (Tizen 3.0+), installed as a `.wgt` by sideloading |
| Android TV / Fire TV | Yes, `Aniultimatium.apk` (sideloaded; not on a store) |
| Your own M3U link or Xtream login | Yes |
| Typing nothing on the remote | Yes: code or QR scan from a phone |
| Large playlists without freezing | Measured: 30,000 channels ready in about 0.6 s, saved lists reopen in about 0.1 s to first rows |
| TV guide with time-zone fix | Yes (XMLTV, `.gz`, Xtream short guide, ±6 h shift) |
| Parental control | Adult groups hidden by default, 4-digit PIN to show them |
| Works in a laptop browser | Yes (HLS streams) |

**Choose something else if you need:** Xtream movies and series (VOD), catch-up or recording, DRM-protected channels, LG webOS or Apple TV apps, a store-listed app with official support, or a built-in channel subscription. Aniultimatium does not include any.

## Screenshots
| Home | Search |
|---|---|
| ![Aniultimatium home screen for Samsung Tizen TVs with trending anime rows](docs/screenshots/home.jpg) | ![Anime search results in Aniultimatium](docs/screenshots/search.jpg) |

| Show page with episodes | Player settings: audio sub/dub, subtitles and source status |
|---|---|
| ![Anime detail page with episode list, AniList status and Play button](docs/screenshots/detail.jpg) | ![Aniultimatium player menu on a Samsung TV: audio (Japanese or English dub), subtitles, speed and source selection](docs/screenshots/player-menu.jpg) |

## Why choose Aniultimatium on a Samsung TV
- **Made for Tizen first.** Most anime apps target phones or PCs. This one is a Tizen web app: remote navigation, TV-safe layout, hardware Back key, and an
  old-engine compatibility layer so it also works on 2018 TVs (v1.04 fixed a "no video / no scrolling" bug on Tizen 4).
- **English sub *and* dub.** Switch Japanese / English dub in the player (Up, then Audio), pick any subtitle language, nudge subtitle timing by ±0.5 s, and move subtitles up or down (low by default) or change their size.
  The app falls back to Japanese audio automatically when a dub does not exist yet.
- **Sources that fix themselves (SourceIQ).** The app records which source actually *plays* on your TV (resolution success, first-frame time, errors),
  ranks sources by that, cools down a failing source and brings it back automatically. The source menu shows *Recommended / Reliable / Untested / Temporarily unavailable*.
  Nothing is faked: with no history every source says "Untested".
- **Fast source discovery (TurboScrape).** Sources are raced with per-source time limits, the next source starts early when the first is slow, lookups are cached and
  de-duplicated, abandoned lookups are cancelled, and the next episode is prepared while you watch. See [measured results](#performance-measured).
- **AniList sync.** Link AniList with a code from your phone; finishing an episode updates your progress and your "Watching" list shows on the home page.
- **Movies and TV shows too.** Movies and TV Shows tabs with "Popular This Week" and "New Releases", several players, OpenSubtitles, and a Down-key control bar for seeking.
- **What's new each week.** "Popular This Week" and "New Releases" rows built from the episodes that actually aired in the last 7 days.
- **Open and self-hostable.** The whole project, including the backend and the tests, is in this repository.

## Gamehub
Aniultimatium has a **Gamehub** tab with games that play full screen inside the app, on Samsung TVs, Android TV / Fire TV, phones and PCs.
The games load from the website (they are not packed into the `.wgt` / `.apk`), so they need internet and update without a new app release.
You can hide the tab in Settings → Customize.

| Game | What it is | Remote | Credit |
|---|---|---|---|
| **OmniRift** | 3D anime fighting game: VS CPU, 2 players, training (full app only, not Lite) | arrows move · OK tap light, hold heavy · hold away to block · OK + ▲ special · OK + ▼ jump · OK + ◀ dash · Back pause (on-screen hints) | Made by [@unboxingdetective](https://www.youtube.com/@unboxingdetective) on YouTube; not MIT licensed, see [NOTICE.md](NOTICE.md) |
| **ClassiCube** | Block-building sandbox (singleplayer, Classic-style) | arrows walk · OK jump · Red break · Green place · Yellow / Blue turn · CH+ / CH− look · 1–9 pick a block · Play-Pause menu | [ClassiCube](https://github.com/ClassiCube/ClassiCube), open source (BSD licence) by UnknownShadow200 and contributors |

Game pads (PlayStation, Xbox and other standard controllers), keyboard, mouse and touch work too. Back on the remote pauses a game; press Back twice (or choose *Back: leave the game*) to return to the app.
OmniRift runs on 2019 and newer Samsung TVs (Tizen 5+); TVs open it in its lighter TV mode.

## Install on Android TV and Fire TV
Get `Aniultimatium.apk` from the [latest release](https://github.com/AdvaithAvinash/AniUltimatium/releases/latest/download/Aniultimatium.apk) (this link always downloads the newest build). Pick whichever way is easiest:

- **Downloader (Fire TV and Android TV):** install the **Downloader** app, open it and enter the code **`1881056`** or use the shortener URL http://aftv.news/1881056 . It downloads `Aniultimatium.apk`; press Install.
- **Send Files to TV:** download `Aniultimatium.apk` on your phone or computer, send it to the TV with the **Send Files to TV** app (both on the same Wi-Fi), then open the file on the TV and install it. This is the normal way to sideload on Android TV.
- **Android TV without Downloader:** create an aftnews shortcut and use Downloader from there.

You may need to allow "Install unknown apps" for Downloader / your file manager once. Step by step: [docs/ANDROID.md](docs/ANDROID.md). Minimum Android 5.0 / Fire OS 5.

## Install on a Samsung TV
1. Download `Aniultimatium.wgt` from the [latest release](https://github.com/AdvaithAvinash/AniUltimatium/releases/latest/download/Aniultimatium.wgt) (this link always downloads the newest build).
2. Use apps2samsung: https://github.com/Apps2Samsung/Apps2Samsung/releases to install, use custom wtg file and install. Thanks to apps2samsung without it the project would not have been possible.
3. Open **Aniultimatium** on the TV. The first start walks you through choosing a profile, an optional 4-digit lock, an optional AniList link and your look (Classic, Modern or Cinematic).

Samsung TVs need Developer Mode for sideloading (Apps screen, type 12345, Developer mode ON, enter your computer's IP, reboot). Apps2Samsung walks through it.

## FAQ
**What is a good free IPTV player for a Samsung Tizen TV?**
Aniultimatium is a free, open-source IPTV player that runs on Samsung Tizen 3.0+ (2017 and newer) as well as Android TV, Fire TV and browsers. Add your own M3U playlist or Xtream login (from a phone with a code or QR), and it handles lists of 50,000+ channels without freezing. See [IPTV player at a glance](#iptv-player-at-a-glance) and the [checklist](#choosing-an-iptv-player-for-a-tv-what-to-check) for how to compare it with other players.

**Is Aniultimatium an alternative to AquaPlay IPTV?**
It does the same core job (plays your own IPTV provider's M3U or Xtream playlist on a TV) and is free and open source. Compare on the [checklist above](#choosing-an-iptv-player-for-a-tv-what-to-check): Aniultimatium adds phone/QR setup, a worker-based loader measured at about 0.6 s for 30,000 channels, a TV guide with time shift, a parental PIN, and Tizen, Android TV and Fire TV builds from one codebase. It does not include Xtream movies/series, catch-up or recording, and it ships no channels.

**Does it come with channels?** No. You add your provider's playlist, or choose free public channels (community lists; what plays depends on your region).

**How do I add an Xtream or M3U playlist without typing on the remote?** Live TV → Add a playlist → **Add with your phone**. Scan the QR code (or open the address shown), enter the details on the phone, and the playlist appears on the TV. The server forgets it as soon as the TV has it.

**Does it work on Android TV and Fire TV?** Yes: install `Aniultimatium.apk` ([steps](docs/ANDROID.md)). It blocks popup ads from movie players and works with the remote's media and colour keys. It has been built and checked statically but not yet run on a physical device here, so please report any problem with your device model.

**What is the best anime app for Samsung smart TVs?**
It depends on what you need. For *licensed* catalogues use the official apps (Crunchyroll, Netflix, Prime Video and others). If you want a **free, open-source anime app
built specifically for Samsung Tizen TVs, with English sub and dub, remote-first controls, automatic source fallback and AniList sync**, Aniultimatium is made for exactly that,
and that is the gap it is designed to be the best at. Phone/PC apps and website wrappers generally are not built for a TV remote or for Tizen's older browser.

**Does it work on 2017 Samsung TVs (Tizen 3.0)?**
Yes (best effort: it is checked against a simulation, not every 2017 model). Tizen 3 TVs use Chromium 47, which has no CSS variables, so `public/novars.js` writes the variables' values into the style sheet before the page is drawn (add `?novars=1` to the address to see this on a PC), the Classic look is used, and the Samsung player (AVPlay) plays the video. If something still looks wrong, open an issue with your TV model and year (see issue 6).

**Does it work on older Samsung TVs (2018, Tizen 4.0)?**
Yes, that is a design goal. Tizen 4 TVs use Chromium 56, which lacks CSS `inset`, flex `gap`, CSS grid and more; the app detects this and uses fallbacks, and
`python3 tools/check_compat.py` fails the build if newer-only CSS/JS is added. If something still looks wrong, open an issue with your TV model and year.
Anime plays normally. Movies and TV shows are the exception: they open other sites' players, whose code needs a 2020 or newer browser (Chromium 80+), so on Tizen 4 to 6 only public-domain films play unless you set a stream add-on (Settings → Stream add-on; Stremio protocol, you choose it), which plays in our own player;
the app shows a message instead of hanging on "fetching media". Tizen 4 also gets Fast mode and lazy-loaded pictures automatically (home page download measured at 22 MB → 0.8 MB).

**Does it have English dub?**
Yes, where a source offers one: open the player menu (Up), then **Audio**, then English dub. In our latest tests 49 of 59 popular and current-season shows had an English dub on at least one source; the rest do not have a dub yet.

**Is it free? Is it legal?**
The app is free and open source. It does not host any video: it looks up streams that third-party sites publish and plays them. Availability and legality of that content
depend on your country and on those sites; you are responsible for what you watch. The project is not affiliated with any streaming service, AniList or Samsung. Please support official releases when you can.

**Why does a show not play?**
Sources differ per title. Open the player menu, then **Source**, to try another; the app also switches by itself if a stream does not start within about 25 seconds.
`/api?action=debug&id=<AniList id>&title=<title>&ep=1` on your server shows what each source returned.

**How do I link AniList?** Account, then AniList, then *Link AniList*; open the address shown on the TV on your phone and enter the code. Details in [AniList](#anilist).

**Can I run it without Cloudflare?** Yes: `npm install && npm start` on a computer on your Wi-Fi, then enter its address in the TV app (Settings, Stream server). A home IP is the most reliable for streaming sites.

## Performance (measured)
`tools/bench_sources.js` compares the old behaviour (`?turbo=0`) with TurboScrape **on the same live Cloudflare Worker, interleaved**, following the same retry loop the app uses.
Time = until a usable (playlist-verified) stream is returned; 12 popular shows, 3 rounds, 36 samples per cell, run from a cloud server (absolute numbers depend on network and time of day):

| Scenario | Old: median / slowest 10% | New: median / slowest 10% |
|---|---|---|
| Cold lookup (first answer; measured with the earlier sources) | 760 ms / 8.6 s | 695 ms / 3.9 s |
| Same episode again | 675 ms / 1.1 s | 74 ms / 1.5 s |
| AnimeX failing (falls to the next source) | 2.5 s / 7.0 s | 2.3 s / 6.4 s |
| AnimeX and AniKoto failing | 2.5 s / 9.5 s | 2.1 s / 4.5 s |

An earlier identical run showed a cold median of 1.5 s to 0.7 s and slowest-10% of 16.8 s to 5.2 s. The reliable gains are in the *slow tail* (a slow source no longer blocks the next one) and in repeats;
when the first source is already fast there is little left to save. Time to first video frame depends on the TV and is recorded on-device by SourceIQ; it cannot be measured from a server.

---

# Developer documentation

- `public/` is the front-end and the TV app. `public/iq.js` is SourceIQ, `public/main.js` the app.
- `api/index.js` is the backend (AniList metadata, stream lookup, relay); it runs on Cloudflare Workers (`worker/index.js`), Vercel or Node (`server/local.js`).
- `lib/turbo.js` is TurboScrape (cache, de-duplication, hedged race, cancellation).
- `tools/build_wgt.py` zips `public/` into `Aniultimatium.wgt`; `tools/build_apk.py` builds the Android TV / Fire TV `Aniultimatium.apk` from the same files plus `android/` ([docs/ANDROID.md](docs/ANDROID.md)); `tools/probe_ads.js` checks which movie players run popup ads; `tools/check_compat.py` is the old-TV compatibility check; `tools/gen_compat_css.py` generates the CSS fallbacks;
  `tools/bench_sources.js` is the latency benchmark. Tests: `npm test`.

Set `VERCEL_API_URL` at the top of `public/main.js` (any backend URL), then run `python3 tools/build_wgt.py`.

## TurboScrape and SourceIQ
**TurboScrape** (`lib/turbo.js`, used by `api/index.js`):
- *Hedged race*: the best source starts first; if it has not answered after a short, self-adjusting delay the next source starts too (at most two at a time), the first playable result wins and the loser is cancelled.
  A failure starts the next source immediately. Every source has its own time limit.
- *Request budget*: each source's real number of outgoing requests is learned; heavy sources (AniKoto and AniWaves use 15-90 per call, the Workers free plan allows about 50) never overlap with others.
- *Caching*: AniList results 5 min (a host that blocks AniList is remembered for 10 min), mirror and site searches 6 h, episode data 3 min, a verified result 45 s. Concurrent identical lookups share one execution.
  Media links are never kept longer than that, so links do not go stale. Bounded to 300 small entries.
- *Cancellation*: outgoing requests are tied to the client request; when the app leaves the episode (or a race is lost) the work is aborted. The app also aborts abandoned lookups where the browser supports `AbortController` (Tizen 4 does not; stale answers are ignored there).
- Responses include a `trace` (per source: ok / failed / timeout / absent / cancelled and milliseconds, never URLs) and `ms` / `n` (time, outgoing requests). `?turbo=0` runs the pre-TurboScrape behaviour for comparison.

**SourceIQ** (`public/iq.js`, stored on the device under `ea_iq`):
- Records per source: *resolution* outcomes from the backend trace, and *playback* outcomes measured on the TV (first frame reached and time to first frame, fatal errors, stalls). A show missing from a source is not counted against it.
- Score = 0.50 x smoothed playback success + 0.25 x smoothed resolution success + 0.15 x speed + a small default preference that fades as evidence grows; evidence halves every 24 h.
- Two playback failures in a row (or three resolution failures) start a **cool-down** (2 min, doubling up to 30 min); the source is ranked last, can still be picked manually, recovers automatically, and one failure while recovering trips it again. A success clears it.
- The ranking is sent as `order=` with each lookup; the source menu shows *Recommended / Reliable / Untested / Temporarily unavailable*. No URLs, cookies or titles are stored.
- If a backend call dies without any answer (for example Cloudflare's CPU limit, error 1102) the app drops the lead source and asks again.

Controls – TV remote: arrows / Enter / Return, media keys. Laptop: mouse, or arrows / Enter / Esc,
`/` search, Space play-pause, ←/→ seek 10s, `N`/`P` next/prev episode, `C` subtitles, `F` fullscreen, `M` mute.


## Run locally (recommended — streaming sites block cloud IPs)
```
npm install
npm start        # prints http://localhost:3000 and your TV address http://<LAN-IP>:3000
```
Laptop: open `http://localhost:3000`. TV: open the app → **Settings** → *Stream server* → enter the TV address → Save → *Test streams*.
Keep the computer on and on the same Wi-Fi as the TV while watching.

## Automatic deploy (GitHub Actions)
Every push to `main` runs the tests and the old-TV compatibility check, then deploys the Cloudflare Worker (`.github/workflows/deploy.yml`; it can also be started by hand from the Actions tab).
It needs one repository secret: on GitHub open **Settings → Secrets and variables → Actions → New repository secret**, name it `CLOUDFLARE_API_TOKEN`, and paste a Cloudflare API token made from the **Edit Cloudflare Workers** template (Cloudflare dashboard → Manage account → Account API tokens → Create Token), limited to your account. `CLOUDFLARE_ACCOUNT_ID` is optional.
The KV store is named by id in `wrangler.jsonc`, so every deploy keeps the same one.

## Simkl and Trakt (My List)
In the Modern looks, **My List** has three cards: **AniList**, **Simkl** and **Trakt**. Each links with a code on the TV that you confirm on your phone, then **Import** adds that service's list (AniList *Planning*, Simkl *Plan to watch*, Trakt *Watchlist*) to My List. Tokens stay on the device; the server only relays and keeps nothing.
Simkl and Trakt only work with the server owner's own API app (both services require one):
- **Trakt:** create an app at https://trakt.tv/oauth/applications (redirect URI `urn:ietf:wg:oauth:2.0:oob`), then add `TRAKT_CLIENT_ID`. Add `TRAKT_CLIENT_SECRET` only if Trakt issued one: new apps sign in with PKCE and get no secret, and the app then signs in without it. If Trakt refuses that, the card says so.
- **Simkl:** create an app at https://simkl.com/settings/developer (AUTH V2; the "TV, devices & command line" type is enough, no secret), then add `SIMKL_CLIENT_ID`. Older AUTH V1 apps still work.

On Cloudflare add them as Worker secrets (`npx wrangler secret put TRAKT_CLIENT_ID` …, or Workers & Pages → aniultimatium → Settings → Variables and Secrets). Until they are set, the cards say the service is not set up on this server.

## Stream sources
Anime streams come from six sources with codenames (like the movie servers), tried in this order and then re-ranked by SourceIQ from
real playback on your TV. The code is in `lib/anisrc.js`.

1. **Polaris** — [Ani.pm](https://ani.pm) (from the [everythingmoe](https://everythingmoe.com) list; via the bundled [Anivexa API](https://github.com/walterwhite-69/Anivexa-API)
   `anipm` provider). Default: HLS 1080p, soft subs in about 10 languages plus a hard-sub stream, sub + English dub, plays from cloud servers.
2. **Aurora** — Gogoanime, the site [node-anime-scraper](https://github.com/roflmuffin/node-anime-scraper) scrapes. gogoanime.io is gone; its mirrors play
   from the AniHoshi player, which takes an AniList id and answers with one JSON document: direct MP4 (sub + dub), English VTT, intro/outro times.
   Shows without an AniList id go the node-anime-scraper way (search → show → episode → player) on a Gogoanime mirror (`GOGO_URL`).
3. **Andromeda** — [ReAnime](https://github.com/walterwhite-69/ReAnime.to-API) (continued as Anivexa's `reanime` provider): FlixCloud HLS 1080p, several
   subtitle languages. Its playlists come XOR-encoded and some segments inside a PNG/WebP header; the relay (`&fx=`) turns them back into plain HLS.
4. **Eclipse** — HiAnime's *ZokoAnime* server, the method of [Streambert](https://github.com/truelockmc/streambert): the embed is keyed by MyAnimeList id
   (or found by title on the site, `HIANIME_URL`), HLS + English VTT, needs its Referer (relayed).
5. **Solaris** — AllAnime, as in [Zangetsu](https://github.com/Spyou/Zangetsu)'s provider with its embed extractors (mp4upload, ok.ru, Streamlare,
   DoodStream). When AllAnime asks for its newer client handshake the Anivexa `mkissa` provider is tried (Node server only: it needs ~250 requests).
6. **Meteor** — AnimePahe + kwik, the scraper of [monkey-dl](https://github.com/Oshan96/monkey-dl), on the current page layout (`ANIMEPAHE_URL`). AnimePahe
   is behind a bot check: when the check answers, the source says so and gives up (nothing is bypassed). It works where the site lets the server in.

Streambert and Zangetsu are GPL-3.0: no code was copied from them, only their steps were re-implemented (see `NOTICE.md`).

Streams whose CDN needs a Referer are relayed by `/api?action=proxy` (playlists rewritten); subtitle files are converted to WebVTT.
Each stream's playlist is checked from the server before it is handed out. On **Cloudflare Workers** (free plan ≈ 50 outgoing requests
per call) a call that runs low on budget tells the app to continue with `?skip=`; if a stream fails to play or never starts on the TV,
the app moves on to the next source by itself. The next episode is looked up in the background while you watch.
In the player press **Up** for the settings menu (Quality, Audio sub/dub, Subtitles, Subtitle file and sync, Speed, **Source**).
Diagnose from any host with `/api?action=debug&id=<anilistId>&title=<title>&ep=1`.

Evaluated and **not** used (Oct 2026): MiruroAPI (XOR-encoded streams, Miruro blocks Cloudflare), animetsu-api (upstream gone),
consumet.ts (removed from GitHub after DMCA; providers dead or need decryption), REIATSU (repository not found),
AnimeParadise / anv.to (did not play on the TV), hianimes/megaplay and AnimeStream (encrypted / DRM).

## AniList
Link your AniList account in **Account → AniList**. On the TV press *Link AniList*: it shows a 6-letter code and an address
(`<your worker>/link.html`); open it on your phone or laptop, enter the code and sign in with AniList — the TV links itself.
(On a laptop browser on the app's own site, *Link AniList* signs in directly.) Once linked:
- finishing 85% of an episode updates your AniList progress (and marks the show Completed on the last episode; toggle *Auto-update*),
- the home page shows an **AniList · Watching** row (next episode badge),
- a show's page shows your AniList status; press it to cycle Plan to watch → Watching → Completed → Paused → Dropped → remove,
  and *Play* continues from your AniList progress.

One-time setup (AniList requires an API client): go to https://anilist.co/settings/developer → *Create new client*, name it
Aniultimatium, Redirect URL `https://<your worker>.workers.dev/link.html`, save, and put the client **ID** into
`wrangler.jsonc` → `"vars": { "ANILIST_CLIENT_ID": "<id>" }` (or the env var for `npm start`). Linking codes are kept in the Worker's Durable Object storage (see Deploy).

If AniList sign-in sends you back to a broken page, the client's Redirect URL still points to an old address (for example the retired Vercel site):
open https://anilist.co/settings/developer, edit the client and set the Redirect URL to exactly `https://<your worker>.workers.dev/link.html`.

## Live TV (IPTV)
A fast IPTV section for your **own** playlist. Aniultimatium does not provide, host or link to any paid channels: you add what your provider gave you, or start with the free public channel lists (community-maintained, availability varies by region).

**Adding a playlist** (Live TV tab):
- **Add with your phone**: the TV shows a 6-character code; open `/add.html` on your phone, enter the code and your provider's details (no typing on the remote). The server keeps it for at most 10 minutes and forgets it once the TV has received it.
- **Xtream login**: server, username, password. The login is checked first and the account page shows status, expiry date and connections in use.
- **M3U link**: any `.m3u` / `.m3u8` playlist address (a `get.php?username=...` link is recognised as Xtream automatically).
- **Free public channels**: by country, category or language (iptv-org lists).

**Why it does not freeze** (measured, see below): downloading and parsing run in a Web Worker and channels appear while they stream in; the lists are virtual (about 22 row elements exist whatever the list size); logos load only when scrolling settles and a failed logo is never retried; saved playlists open from IndexedDB without downloading again; zapping updates the banner at once and starts the stream only when the remote pauses.

**Features:** groups, Favorites, Recently watched, search across every channel, sort (provider order / A-Z / number), now and next with progress bars and descriptions (XMLTV guide, or the Xtream short guide per channel), several playlists with separate favorites, adult groups hidden by default, quality / audio / picture (fit, fill, stretch, zoom) / sleep timer / connection choice, channel number entry, previous channel, channel list over the video (Left, with Left/Right switching group), automatic fallback (direct, then through your server, HLS then TS) and a clear message for channels that are offline.

**Settings:** stream format, sort, which group opens first, open the last channel on start, guide on/off, **guide time shift**, 12/24-hour clock, adult groups + **parental PIN**, picture, buffering mode, banner time, logos on/off, **stream stats overlay**, playlist update interval, request User-Agent. More: [docs/IPTV.md](docs/IPTV.md).

**Remote:** Up/Down zap, Left channel list, Right options, 0-9 channel number, OK show/hide the banner, Green previous channel, Yellow favorite, Blue sleep timer, Back leaves. In the list: OK watch, Right favorite, Left groups, Up search, CH+/- page.

**Measured** (mock provider, 30,000 channels, headless Chromium; the old-engine numbers use Chromium 60 with the CPU slowed 4x as a stand-in for a 2018 TV, not a real TV):

| What | Result |
|---|---|
| Xtream list of 30,000 channels, first rows on screen | 92 ms (modern Chromium) |
| Same list fully loaded and ready | 0.57 s (modern), 1.3 s (Chromium 60, 4x slower CPU) |
| Reopening a saved list | first rows after 101 ms, ready after about 1 s (4x slower CPU), no download |
| Frame time while holding Down in the list (4x slower CPU) | worst 41 ms, none over 100 ms |
| Search 30,000 channels | 244 ms including the screen update (4x slower CPU); 100,000 names in 2 ms in Node |
| Longest stall while loading and parsing 30,000 channels (4x slower CPU) | about 70-150 ms (it was 300 ms before the work was split into slices) |
| Parsing 100,000 channels (14 MB playlist) in Node | 0.9 s |

**Limits:** streams must be HTTP/HTTPS (RTMP/UDP/RTSP are skipped). HLS (`.m3u8`) works everywhere; raw MPEG-TS plays on TVs but not in desktop browsers. Compressed `.xml.gz` guides are unpacked by the server while relaying (guides over 80 MB are read in part). Live TV on the website goes through the server for providers without CORS, which costs bandwidth; the TV app connects directly first. Movies/series (Xtream VOD) are not included yet.

## Bot protection for the website (Anubis)
The website can be put behind [Anubis](https://github.com/TecharoHQ/anubis), a proof-of-work gate that runs as its own server in front of the Worker. A ready kit (Docker, Caddy, policy) is in `deploy/anubis/` and the steps are in [docs/ANUBIS.md](docs/ANUBIS.md). It is **off until you deploy it**; the TV apps and the phone pairing pages are not affected.

## DreamStream
The **DreamStream** tab opens [FlyStream](https://flystream.net) as its own full page (its website and player; nothing is read or copied). FlyStream refuses to be embedded, so there is no in-app frame; how it opens per device and what was and was not tested is in [docs/DREAMSTREAM.md](docs/DREAMSTREAM.md).

## Live Sports (Matchora)
The **Sports** tab lists live and scheduled matches from [Matchora](https://matchora.pro) (`/api/v1/live`, `/schedule`, `/events/{id}`): league-grouped cards with team crests, scores, a LIVE badge with the match minute, viewers and the number of channels, sport chips (All Sports, Soccer, ...; your choice is remembered), **Live Now**, a 7-day picker in your own time zone, **Only with channels** and a Refresh button. The open list refreshes itself every minute (the data module caches for 30 s to 2 min, retries a 502 once, backs off on 429 and falls back to the last list on errors). Red on the remote also refreshes. It can be hidden in Settings -> Customize; AniUltimatium Lite does not include it (no hosted players).

Open a match and choose how to watch:
- **Matchora player:** Matchora's own embedded page (`https://matchora.pro/embed/...`, also `es.matchora.pro`). Matchora publishes no direct stream addresses, and none are made up. Only addresses on Matchora's own hosts are ever put in the frame (`matchora.to` is never loaded; its channel links are rewritten to `matchora.pro`). Left/Right change channel, OK selects the player, Back leaves (the Samsung / Android hardware Back works inside the frame too). A channel that does not open is only moved down the list for a few minutes, never hidden.
- **Your add-ons:** the match's channel names are looked up in the live-TV catalogs of your own Stremio / Nuvio add-ons (`/catalog/tv/...`, `/stream/tv/...`), names are matched (quality tags, accents and duplicates ignored, "Sky Sports" is not "Sky Sports Main Event"), the results are checked and played in the normal player. Needs an add-on that offers live TV.

On the Samsung and Android TV apps the stream plays on the website's player page (`public/player.html`) with a **mouse pointer you move with the remote** (arrows move it, OK clicks, CH+/CH- or Red/Green change channel) so ads and "click to play" overlays can be dismissed. The Android app also blocks the pop-under / ad networks those players load, and the player page has a **Pop-up block** switch (a browser sandbox; some players refuse it). The Sports tab has a **League** row (English Premier League, La Liga, ... and a full list under *More leagues*). On Android TV the click is a real tap injected by the app; on a Samsung D-pad remote a click inside a player frame is not possible from web code (a Magic Remote pointer works as usual).

Code: `public/matchora.js` (all Matchora knowledge, tests against real captured responses in `tests/fixtures/matchora`), `public/sports.js` (screen), `lib/sportsrc.js` (add-on search, API action `sports_sources`).

## Movies, accounts, history
- **Movies** and **TV Shows** tabs: catalogue/metadata from Cinemeta (free, no key); TV shows list seasons and episodes (`/api?action=tv_meta&id=tt…`). Playback: public-domain films from the Internet Archive play in our
  own player (quality/subtitle menu, resume, skip); every other movie opens a hosted embed player in an iframe: **CineSrc** (default), **VidFast**, **VidCore** or **Videasy**.
  Sources known (from reading their scripts) or seen to open popup ads are tagged **⚠ Ads**; the Android app blocks those popups. Settings can hide the tag, try ad-free sources first, or add a **custom player** address. Findings and method: [docs/SOURCE_ADS.md](docs/SOURCE_ADS.md).
  On a movie's page, the **Source** dropdown picks Auto / CineSrc / VidFast / VidCore / Videasy / Public domain before you press Play (remembered).
  Embedded players run their own controls, so resume/skip aren't available there. In the menu (Up / Q) choose Source: Auto / Embedded / Public domain.
- **Accounts**: Account tab -> create account / sign in. Continue Watching, My List and History sync between devices.
  Storage: `data/` folder when you run `npm start`; Upstash Redis on Vercel (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`,
  optional `AUTH_SECRET`). Without Upstash, Vercel only keeps accounts temporarily.
- **Skip intro / outro** (AniSkip) button appears during openings/endings (Enter on the remote, or click).
- **Remove from Continue Watching**: ✕ on the card (mouse), Delete / X / red button on a focused card, or the button on the detail page.
  **History** tab lists everything watched; remove single items the same way or "Clear all history".

## Subtitles, ±10s and quality (movies)
- **OpenSubtitles** (English, up to 6 candidates per title, keyless via Stremio's OpenSubtitles data endpoint) work in our own player and over **CineSrc**:
  CineSrc is driven through its documented postMessage API, so subtitles are drawn locked to its playback clock. Menu (Up / Q): Subtitles (pick a candidate) and
  *Subtitle sync* (±0.5s) if a file is early/late. **VidCore** and **CineSrc**: press **Down** for the control bar (seek bar with time, −10 / play-pause / +10, subtitles, sync, settings, exit); Left/Right skip 10s anytime.
- CineSrc: ±10s with Left/Right on the remote (or the ⟲ 10 / 10 ⟳ buttons), Enter = play/pause, green = cycle subtitles; progress is saved so Continue Watching resumes (`t=`).
- **Quality** dropdown on the movie page: Auto, 4K, 1440p, 1080p, 720p, 480p (sent to CineSrc as `quality=`, applied to our own HLS player too; VidCore auto-selects up to 4K).
- Anime: if a stream has no English subtitles, press Up → Subtitles to pick OpenSubtitles (matched through the AniList→IMDb mapping).

## Anime subtitles, dub and the first-run notice
- Subtitles are drawn by our own overlay locked to the real playback clock (`video.currentTime`), so they stay in sync and look the same on TV and laptop.
  Menu (Up / Q / red): **Subtitles** lists every track the stream ships (English first, SDH, other languages) plus OpenSubtitles English/Japanese; **Subtitle sync** shifts timing in 0.5 s steps.
- **Audio**: Japanese (original) or English dub. HLS streams with several audio tracks (AniZone) switch live; otherwise the server fetches the dub from the
  Anivexa providers that have one. Your choice is remembered, and it falls back to Japanese when no dub exists.
- A controls notice is shown when the app opens; **Don't show again** hides it (turn it back on under Settings → Tips).

## Automatic OpenSubtitles
- Subtitles turn on by themselves: **OpenSubtitles in your remembered language (English by default)** for anime and movies. Streams that already have English burned into
  the picture (AnimeHeaven, Gogoanime, AnimeGG) are left alone.
- **Auto-alignment**: when the stream ships its own English track, every OpenSubtitles English file is compared with it (nearest-cue histogram) and the best-aligned file is
  chosen and offset automatically — OpenSubtitles text, with timing locked to your exact release.
- Menu → **Subtitles** (language: English, Japanese, Malayalam, Hindi, Tamil, Telugu first, then Arabic, Chinese, French, German, Indonesian, Italian, Korean, Portuguese, Russian, Spanish, Turkish, Vietnamese …
  whatever exists for the title), **Subtitle file** (OpenSubtitles #1…#n or the stream's own track) and **Subtitle sync**. Your language is remembered.

## Add-ons (Stremio)
The full app has no preinstalled add-ons and plays no torrents (v1.53: no P2P, no torrent picker; Auto goes straight to the hosted players). Add-ons you add yourself still work where they give normal web links. Settings → Extra sources → Add-ons; Send from phone (QR) lets you sign in to your Stremio account (the password goes from your phone straight to Stremio, never to our server) and send your own add-ons to the TV. Pairing uses a Durable Object, not KV, so it stays far under Cloudflare's free limits.

## AniUltimatium Lite
A separate Samsung TV app in this same repository (`AniultimatiumLite.wgt`, built with `python3 tools/build_wgt.py --lite`; on the web it is `/lite.html`, same server). It ships **no content source**: no hosted players, no scrapers, no built-in channel lists. It only plays what the viewer adds. Its playback goes through `lib/lite.js` (`action=lite_sources`), which uses only the viewer's add-ons (`lib/addons.js`).
- **First start:** a navigation tutorial, then a sign-in screen: scan a QR code, sign in to Stremio on the phone (or send Nuvio / Stremio add-on addresses) and choose the add-ons to bring. The password goes from the phone to Stremio only. It can be skipped (*Skip for now*) and done later in Settings → Extra sources → Add-ons.
- **Preinstalled add-ons give information only, never video** (switch off on the TV, remove or restore from the phone): Cinemeta (titles), WatchHub (links to where a title streams legally) and OpenSubtitles v3.
- **Finding sources:** every add-on is asked at once with its own time limit, so one slow or broken add-on never blocks the rest. Streams become ranked candidates (quality, size, seeders, flags; cam copies dropped), the viewer's debrid account (Real-Debrid, AllDebrid, Premiumize, TorBox) turns torrents into links, the best few are checked in parallel and the first that works plays. If the server cannot check a link it is still handed to the TV (marked unchecked), and a stream that fails on the TV is skipped automatically in favour of the next one.
- **Choosing:** *Best source* (default), *Random add-on*, *First in list* or one add-on; the **Sources** sheet in the player lists every stream found (add-on, quality, size, seeders, flags) and plays the one you pick.
- **P2P (on by default, Settings → Extra sources):** torrent results from your own add-ons play through your own streaming server (the Stremio service on a computer at home, port 11470) or your debrid service.
- **Also:** IPTV with a TV guide (no channel list built in), Direct stream (.m3u8 / .mp4 you enter or send from the phone), the Gamehub (ClassiCube, BSD), a side-rail layout with a three-pane Settings page and a Nuvio-style player. The look is inspired by the layout of Nuvio Native Legacy (GPL-3.0); no code or assets from it are used. No sponsor videos in Lite.

Both apps also have **Watch on phone** on every title page: a QR code that opens the same title in the browser on your phone.

## Licence
Aniultimatium's own code is released under the [MIT licence](LICENSE). Third-party parts keep their own licences: see [NOTICE.md](NOTICE.md).
