# Aniultimatium — Stable v1.59

Files: **`Aniultimatium.wgt`** (Samsung Tizen, install with Apps2Samsung), **`AniultimatiumLite.wgt`** (Samsung, the Lite edition) and **`Aniultimatium.apk`** (Android TV / Fire TV / Android 5+, install with Downloader or Send Files to TV).
**Redeploy the Cloudflare Worker** (`npx wrangler deploy`) and add the secret **`SPORTSRC_KEY`** (`npx wrangler secret put SPORTSRC_KEY`) if you want the SportSRC source: the licence key stays on the server, never in the app. The hosted TV player page (`/player.html`) is part of the same deploy.

## What is new in v1.59
- **Magnets play peer-to-peer inside the app:** AniUltimatium now has its own torrent engine, like Nuvio and the Stremio app. It starts only when you play a magnet and stops when you are done; nothing else in the app uses it.
  - **Android TV / Fire TV:** built into the app (the APK is a bit larger again; ARM devices only).
  - **Samsung TVs (Tizen 5, 2019 and newer):** install the new **Aniultimatium-P2P.wgt** instead of Aniultimatium.wgt; it is the same app with the engine as a background service. The normal Aniultimatium.wgt stays as it was, for older TVs or if the P2P version does not install on yours.
  - **On a computer (website in a browser):** the Magnets page offers the engine as a download; run it with Node (`node ani-engine.cjs`) and set Streaming server to http://127.0.0.1:11470, and magnets play with real peer-to-peer in the browser. Without it, a browser can only reach the rare browser peers, which is why magnets usually did not play there.
- **MollyMax:** a new server for recent Indian films (Tamil, Telugu, Malayalam, Kannada, Hindi and multi-language), from the InMax add-on. Pick it in Server on a film's page; it chooses the best-seeded stream by itself and plays it with the torrent engine built into the Android TV app and the Samsung P2P app (or a computer running the engine; a debrid account also works). It is not used by Auto, and it has nothing for films outside its list.
- **Solarity (VIDEM) was not added:** VIDEM refuses to play on any site or app it has not approved (it answers "This player is not available here", also inside the TV apps), so it cannot work in AniUltimatium unless VIDEM allows it.
- **Not tested on a real TV:** the engine was tested with a real torrent transfer on a computer and played in the app in a desktop browser. The Samsung background service and the Android engine could not be run here.

## What was new in v1.58
- **Magnet Player (AniUltimatium Special):** a new **Magnets** page. Press **Send from phone**, scan the QR code, paste a **magnet** or a **video link** on your phone and send; the TV asks **"Save this as"** (keep the phone's name or change it), then Save or Save and play. Two lists, **Your magnets** and **Your direct links**, remember where you stopped; rename, delete (OK twice) and sort them (newest, oldest, A–Z, last watched). You can also type a magnet or link on the TV.
- **How they play:** direct links (.m3u8, .mp4 …) play in AniUltimatium's own player on every device. Magnets play with your debrid account (Real-Debrid, AllDebrid, Premiumize, TorBox; torrents the service already has ready), with your own streaming server (the free Stremio app on a computer at home, port 11470), or on the website peer-to-peer inside the page (only torrents with browser peers). On the TV apps magnets need debrid or the streaming server. The page says which way your device uses.
- Only play videos you have the right to watch.

## What was new in v1.56
- **Anime is always anime:** One Piece (and any anime) that also appears under Movies or TV Shows opens as its anime entry: one list of all episodes, played from the anime sources instead of the movie servers. The films too. In Search, anime already under Anime no longer repeats under Movies and TV Shows.
- **Long anime in one entry:** an anime with more than 4 seasons (My Hero Academia, Attack on Titan, Gintama …) opens as one entry with every episode numbered straight through; each episode still plays as the right season's episode. 4 seasons or fewer stay as they are.
- **New title page (Modern looks):** the trailer plays without sound behind the page (a round button turns the sound on; Settings → Trailer behind title pages), the title logo, genres and facts on the left with a white Play button and round buttons, an IMDb or AniList rating, and an info panel on the right (running time with the time the film would end, release, status, country, director, awards; for anime episodes, status, next episode, studio).
- **Posters zoom** a little when the remote lands on them or the mouse rests on them.

## What was new in v1.55
- **CineSrc (Nebula) down? Skipped in 10 seconds:** CineSrc's own servers fail now and then, leaving it on "Fetching Media". In Auto, a player that has not said a word after 10 seconds (12 on TVs) is skipped.
- **A failed server waits its turn:** a server that failed in Auto goes to the end of the list on that device for 30 minutes, so the next films start on one that works; once it plays again it gets its place back. A server you pick yourself is never moved.

- **Not tested on a real TV;** v1.55 to v1.58 were checked in a desktop browser, with the tests and the old-TV compatibility check.

## What was new in v1.54
- **Movies no longer hang on a server:** with Server on Auto, a player that answers but does not find the film within 20 seconds (25 on TVs) is crossed out and the next server starts. Before, the app could wait 2.5 minutes on CineSrc (Nebula) while it showed "Fetching Media". The Auto card now counts the seconds on the server it is checking, so it never looks frozen.
- **No more "Add-on: Unexpected token" errors:** Auto no longer asks your own add-ons (with torrents gone they only added waiting and errors). They are used only when you pick "Your add-ons" as the server, and their errors are explained in plain words there.
- **Modern Alternate looks like AtlanticTV, not all dark:** the banner is bright and fades into the page, with only a soft shade behind the text, a transparent side bar and a light glow at the top. The Top 10 rows show the picture on the right with outlined numbers.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), including a simulated CineSrc that never finds the film, with the tests and the old-TV compatibility check.

## What was new in v1.53
- **Subtitles come up earlier:** AniUltimatium's subtitles now appear a moment before each line is spoken (0.75 s by default; Settings: Off, 0.5 s, 0.75 s or 1 s) and still go on time.
- **Late player subtitles replaced:** on Capella the player's own subtitles are switched off whenever AniUltimatium has synced ones for the title, and Auto tries anime sources with subtitles burned into the picture last (those cannot be synced or removed). There is no AI that can erase burned-in text from a TV picture, so this is done by choosing a better source. On/off in Settings.
- **No more P2P or torrents:** the torrent add-ons (Torrentio, Peerflix), P2P playback, the ThunderStream torrent picker and the Android app's BitTorrent engine are gone (the Android app is smaller). Auto now goes straight to the hosted players. AniUltimatium Lite keeps its add-on and P2P features.
- **Auto (SourceIQ) card:** redesigned, bigger on TVs, with a progress bar and "x of y checked". For anime a source gets its tick only once the picture really plays on this TV; a source that was found but does not play here is crossed and the same card carries on.
- **Coming Soon:** a new row on the Anime, Movies and TV Shows pages. Anime from AniList; films and season or series premieres from Simkl's release calendar (the most anticipated first). Each poster shows its date.
- **Search:** every category tile now has two posters of its own category.
- **Modern (top bar):** Settings is now one sheet of grouped cards with switches and a short explanation under each option (like cno's). The top banner slides between titles, and the active dash fills up until the next one.
- **Modern Alternate:** a new look modelled on AtlanticTV: transparent icon side bar, a search pill and a bell at the top right, a centred banner (logo, stars, % score, Play and My List), the next titles as picture cards beside it, poster-only rows and the Top 10 as a panel on the right.
- **Not tested on a real TV;** checked in a desktop browser (Chromium, also with a Samsung TV identity and a slowed CPU), with the tests and the old-TV compatibility check. The Android app was built by the release workflow, not tested on a device.

## What was new in v1.52
- **Search works on Samsung TVs:** in the Modern looks, typing a search with the Samsung remote's on-screen keyboard did nothing, because that keyboard often hands over the text only when you press **Done** (or changes it silently). Search now runs on Done, on Cancel and whenever the text in the box changes.
- **Modern is faster on TVs:** on TVs the app drops the effects TV graphics chips are slow at (frosted-glass bars, blurred and slowly zooming backgrounds, soft glows around the focused poster, shimmering placeholders) and keeps the layouts and animations. Scrolling with the remote is also a little shorter. Measured in a browser slowed down to TV speed, moving around the home screen went from about 19–26 to 30–39 frames per second.
- **Not tested on a real TV;** checked in a desktop browser (Chromium) with a Samsung TV identity and a slowed CPU, with the tests and the old-TV compatibility check.

## What was new in v1.51
- **ElfHosted add-ons removed:** the preinstalled **Comet** (full app) and **SubMaker** (Lite) ran on ElfHosted's free servers, which limit how often they may be used ("rate limited"). Comet also only answered "obsolete configuration" now, so it gave no videos. Both are gone; Torrentio and Peerflix stay preinstalled. An ElfHosted add-on you add yourself still works.
- **Message "streams" ignored:** some add-ons answer with a fake entry that is only a message ("rate limited", "please re-configure"). The app no longer takes those for a video.
- **Not tested on a real TV;** checked with the tests and the old-TV compatibility check.

## What was new in v1.50
- **Auto shows what it is checking:** with the Server (movies, TV) or Source (anime) on **Auto**, a small card lists the sources by codename while the app looks for one: a spinner on the one being checked, a cross when it does not have the title, and a tick on the one that plays. Then it fades away.
  - Anime: the card shows what each source really answered.
  - Movies and TV: a server gets its tick only once its player reports the film's length (so the film really loaded). A few players never report back; those are marked "opened" instead, since the app cannot check them.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.49
- **Simkl linking fixed:** Simkl now registers new apps with its newer sign-in (AUTH V2), which the app did not speak, so linking stopped at "Simkl did not give a code (400)". The app now uses Simkl's V2 TV sign-in (the QR code opens Simkl with the code already filled in), keeps the sign-in fresh by itself (Simkl's access keys last 7 days), and still works with older Simkl apps. It also sends the app name and version Simkl now asks for on every request, and reads the plan-to-watch list the way Simkl's current API expects.
- **Not tested with a real Simkl account;** checked against Simkl's documentation and simulated answers, with the tests and the old-TV compatibility check.

## What was new in v1.48
- **Capella** (BeamCube's player) for movies, TV shows and anime. Movies and shows: pick **Capella** as the Server. Anime: pick **Capella** in the player's Source menu; it is also tried by itself when none of the other anime sources has the episode (only if BeamCube lists it). The app controls it like its own player (seek, pause, the time bar and resume work); on the TV apps it opens on the TV player page.
- **Source names hidden:** the Server and Source pickers now show only the codenames (Nebula, Eclipse, Polaris, …), not the player or site behind them. The TV player page names its channels "Eclipse 1", "Perseus 3", and so on.
- **Fixed:** a saved Eclipse or Perseus choice went back to Auto when the app was restarted.
- **Trakt:** the client secret is now optional (new Trakt apps sign in with PKCE and get none).
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check. Capella's video did not start from the test machine (its host refused that connection); loading, naming and its "ready" message were checked.

## What was new in v1.47
- **New Search** (Modern looks): one big search bar for films, shows and anime (with a microphone where the browser supports voice input), a "Try …" suggestion, **Top Searches** in two columns and **Browse Categories** as coloured tiles with posters. Typing searches anime, movies and TV shows at once, with a section for each.
- **New My List** (Modern looks): a big heading, your saved titles under **Saved**, and when the list is empty a short note with **Open the Library**.
- **Link AniList, Simkl and Trakt** from My List: each card shows a code to confirm on your phone, then **Import** adds your AniList planning list, Simkl plan-to-watch list or Trakt watchlist to My List (titles already there are skipped). Simkl and Trakt need the server owner's API app (see the README); until then the card says so.
- **Fixed:** in the Modern top bar a focused tab that is also the active one showed as a blank white pill.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check. The Simkl and Trakt sign-in was checked against simulated answers, not real accounts.

## What was new in v1.46
- **Anime4K:** in the player press **Up → Quality → 2160p (Anime4K)**. The picture is upscaled x2 on the TV's graphics chip with Anime4K (bloc97, MIT): sharper lines on anime. It is remembered for the next episodes. A 1080p stream becomes 2160p, a 720p one 1440p. Not available with Samsung's AVPlay engine (its picture is drawn behind the page). If your device cannot keep up (fewer than about 15 pictures a second) it turns itself off and says so.
- **Perseus for movies and TV shows:** a new Server with cinextma's players (VidLink, VidKing, VidSrc and 10 more). Like Eclipse, the TV apps open it on the TV player page, where **CH +/−** switches between the players.
- **Smoother:** moving with the remote now glides rows and pages into place (also on older TVs), a new screen's headings and first posters rise in one after another, the banner picture slowly zooms and its title slides in on every change, and in the Modern top bar a highlight slides to the tab you pick. Fast mode and the system's "reduce motion" turn all of this off.
- **Automatic website updates:** the website deploys itself from GitHub every time main changes (after the tests pass). It needs one repository secret, `CLOUDFLARE_API_TOKEN` (see the README).
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.45
- **Eclipse for movies and TV shows:** a new Server that uses Streambert's players (VidSrc first, then Vidnest, Vidfast, Vidrift and Vidlove). On the Samsung and Android TV apps it opens the TV player page, the same one Live Sports uses: players that refuse to load inside the app work there, the remote drives a pointer, and **CH +/−** (or Red/Green) switches between Streambert's players. In a web browser it plays in the normal frame.
- **Modern look, streaming-site layout** (ideas from ShuttleTV; our own code): the top bar is now the name on the left, the main tabs in a centred pill and the tools with your profile in a second pill on the right; the banner has a white **Play** pill, a **More info** pill and the round (+), with thin dashes for the titles.
- **Airing this week** (anime, Modern and Modern Alternate): the coming 7 days of episodes with day chips (All, Today, Tomorrow, weekdays) and wide episode cards showing the day and time, **Premiere** on a first episode and **Finale** on the last.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.44
- **New anime sources, with codenames like the movie servers** (fixes issue #39: all four old sources had stopped working). In the player menu each shows its codename with the site in brackets:
  - **Polaris** (Ani.pm), tried first: 1080p, subtitles in about 10 languages, sub and English dub. Works on the Node server (laptop / home server); Ani.pm refuses Cloudflare Workers, so on the hosted server it is tried second.
  - **Aurora** (Gogoanime mirrors → AniHoshi player): plain MP4 files, sub and dub, English subtitles, intro/outro skip times. Fastest (one request), works on the hosted server too.
  - **Andromeda** (ReAnime), **Eclipse** (HiAnime ZokoAnime, Streambert's method), **Solaris** (AllAnime, Zangetsu's method) and **Meteor** (AnimePahe, monkey-dl's method): fallbacks. Each is checked before it is handed out, and SourceIQ re-ranks all six from what really plays on your TV.
- **Poster info and (+) buttons:** hover a poster (or rest on it with the remote for half a second) to see the title, ★ rating, year, type, episode count, genres and a short synopsis. The round **(+)** in the corner adds the show to My List (✓ when it is there); on a remote, press **Yellow** or **+** on a poster.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check. Sources were tested from a cloud machine (details in the README).

## What was new in v1.43
- **Modern banner, cno style:** the picture now fills the whole banner (it used to start a third of the way across, leaving the left side black, most visible on anime), the title logo is shown big when one exists, the chips read ★ rating, year, length (for example "1180 Episodes") and genres, and next to the Play pill are round (i) Details and (+) My List buttons. The logo settles in and the chips rise in one after another. Left / Right on the buttons still flips titles at the ends.
- **Anime sources (issue #39):** every built-in anime source currently fails: AnimeX ("stream address is not public"), AniKoto and AniWaves (their shared backend answers "no data") and AnimeYubi (HTTP 403). These sources scrape third-party streaming sites that have changed or block requests; this release does not change them.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.42
- **Refined Modern and Modern Alternate looks:** true-black background, softer grey text, a frosted-glass top bar with a thin light rim, a crisp white highlight ring with a springy lift, smoother fades on the banner and poster titles (no colour banding), tidier chips and buttons, and thinner outlined Top 10 numbers. Classic is unchanged.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.41
- **Wide cards** (Modern and Modern Alternate): the second row of Movies, TV Shows and Anime shows wide cards, with the poster on the left and the title, genres, year, rating and a short synopsis on a dark card.
- **Everything** at the bottom of Movies, TV Shows and Anime: every title on the page in one grid, with **Find a title**, **All Genres**, **Any Year**, **Watched or Not**, a sort (Popular, Newest, Top Rated, A–Z) and **Shuffle**, plus a count of matching titles. On a remote, OK on a filter steps to its next choice; the search box works like the Search page.
- **Smoother:** rows and pages scroll smoothly, pictures fade in, the highlighted poster's picture zooms gently, and the grid's cards rise in.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.40
- **Fixed: dark blurred panels with a red edge on posters** that show an airing countdown ("EP 1226 · in 1d 2h"). The countdown badge was stretched over the whole poster; it is a small badge again (bottom left in Classic, top right in the Modern looks, no longer covering the rating).
- **Fixed: the banner's title and buttons vanished** in Modern as soon as the page moved a little, leaving the left half of the banner empty. They now fade only once the banner has scrolled out of view.
- **New look: Modern Alternate** (Settings → Look, or when a profile is first opened): a slim black icon side bar, a big banner with one meta line ("Anime · Action · 1999 · ★ 8.6"), a round white Play button and a "See More" pill, and titles with "★ rating · year · type" under the posters. Looks are now Classic, Modern (top bar) and Modern Alternate (side bar).
- **Top 10 row** in both Modern looks, with a big number beside each poster (outlined in Modern, solid white in Modern Alternate).
- **Modern, calmer:** thinner highlight ring, softer lift, smaller row titles, frosted info chips.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.39
- **Two looks now: Classic and Modern.** Classic is unchanged and stays the light look for older or low-end TVs. Modern is a new full look for normal devices; the old Modern, Cinematic and Zangetsu looks move to it automatically (Lite keeps its own side-rail look).
- **Modern look:** a frosted-glass top bar with icons and labels, a big banner with info chips (genre, runtime, year, ★ rating), a glowing accent Play button, a centred page indicator, posters with the title and genre · year laid over the bottom, and a › after each row title. Motion: the top bar slides in, the banner slowly zooms, its text rises in one line after another, rows fade up, and the highlighted poster lifts. Turned off when the device asks for reduced motion.
- **Fixed:** in the Zangetsu look, dark and red pieces of the banner showed above the posters; that look is gone, and in Modern the banner's text and buttons now fade out once you scroll down to the rows.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.38
- **New look: Zangetsu** (Settings → Look, or when a profile is first opened). Like Zangetsu's TV home: the backdrop of the title you highlight fills the screen, its title, details and synopsis sit at the top left, and the rows scroll in the lower half with the highlighted row kept at the top. Side icon rail, near-black surfaces, coral accent.
- **Each profile has its own look, colour and poster size.** The first time a profile is opened it asks **Choose your look** and **Pick a colour**; "Who's watching?" shows each profile's look under its name (for example "Zangetsu · Coral"). Existing profiles that never chose a look are asked once; the others keep theirs.
- **Not tested on a real TV;** checked in a desktop browser (Chromium), with the tests and the old-TV compatibility check.

## What was new in v1.37
- **New look, inspired by Zangetsu:** cooler near-black backgrounds and surfaces, and a new default accent colour, **Coral** (if you picked an accent colour before, it is kept; Pink is still in Settings → Accent colour). In the Modern and Cinematic looks: rounded posters with a soft shadow, a coral ring and glow on the highlighted title, pill-shaped buttons and tags, bolder row titles and a subtle outline on the floating top bar. The Classic look (default on older TVs) only gets the new colours, so it stays as light as before.
- **Not tested on a real TV;** checked in a desktop browser (Chromium) and with the old-TV compatibility check.

## What was new in v1.36
- **Fixed: movie and TV search, home rows and TV seasons failing with "HTTP 403".** Cinemeta (Stremio's free catalogue) now refuses requests from our Cloudflare Worker, so the app asks Cinemeta directly and only falls back to the Worker. The app also passes the title's TMDB id to the Worker, so the hosted servers that need it (Nebula and others) are offered again.
- **Not fixed:** the cast row on movie pages still comes from the Worker and may stay empty until Cinemeta stops refusing it.
- **Redeploy the Cloudflare Worker** (`npx wrangler deploy`) to get the website changes.

## What was new in v1.35
- **ThunderStream** (new movie / TV Server): lists every torrent that its sources have for the title (MAYFEILDD and InMax), best first. Pick one in the list; the player menu's **Sources** row switches torrent. It says plainly when none of its sources answers (they are third-party add-ons and can go offline; MAYFEILDD was down when this was written).
- **Android TV / Fire TV / phone app: torrents play on their own, no debrid and no streaming server** (like the Stremio app). A BitTorrent engine (libtorrent) is built into the `.apk` and serves the video on this device only (127.0.0.1:11470). The `.apk` is about 23 MB bigger. **Not tested on a real device or with real peers.**
- **Debrid falls back to P2P:** if your debrid service does not have a torrent cached, it now uses P2P instead of failing.
- **In the browser (website): in-page P2P** (WebTorrent). It only reaches WebRTC peers, which most of these torrents do not have, so it often finds nobody and says so after about 40 seconds per torrent (it tries up to 3). For reliable torrents in a browser use a debrid service or a streaming server.
- **Samsung (.wgt):** no change. A web app cannot run BitTorrent; a native Samsung app (.tpk) is not part of this release.
- **Official notice bar, burn-in friendly** (suggested by a user): the bar at the top is now hidden whenever a video player is open, and **Settings → Official notice bar at the top** can hide it everywhere or make it **scroll slowly** with no fixed underline (default: Show). The notice itself is unchanged.
- **Redeploy the Cloudflare Worker** (`npx wrangler deploy`) to get the website changes.

## What was new in v1.34
- **Subtitles on every movie server.** Servers that report their playback clock (CineSrc, VidFast, VidCore, Videasy and the others in that family) already got AniUltimatium's subtitles. The plain players (the ones that never report a clock) used to say "use the player's CC". They now get the same subtitle rows plus a **Subtitle timer**: press OK on it when the film starts (OK pauses and resumes it, Left goes back 10 s) and the subtitles follow the timer; **Subtitle sync** then fine-tunes by half seconds. It is a timer, not the player's real clock: if you pause or seek inside the player, pause or move the timer too. The movie's own built-in subtitle button still works as before.
- **Subtitles button:** dim when subtitles are off, lit with the language tag (EN, JA...) when on; larger icon; clearer subtitle text with a soft shadow.
- **No clash with XPlayBox:** nothing in this release is named after XPlayBox, the Look setting is unchanged, and the new code adds no new stored settings.
- **Not done:** the "UltimatiumTube player" is not part of this project (no such player exists in this source), so nothing was changed for it; nothing was tried on a real TV.

## What was new in v1.33
- **Skip recap** (anime): the Skip button now also appears for recaps, and "Skip intro, recap and outro automatically" covers it.
- **Cleaner top bar** (Cinematic look): Anime, Movies, TV Shows, Live TV and Sports are written out; the smaller tools sit on the right as icons.
- **Movie and show pages:** a **Cast** row (names with initials; no photos, no source gives them for free), the director, a **Trailer** button (YouTube trailer in an overlay, Back closes it), and HD artwork from **fanart.tv**: the title's own logo in the hero and on the page, and an HD background. The fanart.tv key lives in the Worker (`FANART_KEY`), never in the app. Not every film has a logo; those keep the plain title. fanart.tv has no videos, so previews are the trailers.
- **New colours:** the purple and blue tints are gone: neutral near-black backgrounds and cards, one pink accent, a pink focus glow instead of cyan, and a plain top notice bar.
- **Smoother motion** (Modern and Cinematic looks): pages fade in, rows rise in, the movie page slides up, buttons and cards ease, and the laptop site scrolls smoothly. Switched off for "reduce motion" and not applied to the Classic look (low-end TVs).
- **New servers:** **Embed.su** (Zenith) and **MoviesAPI** (Nova), last in Auto. **Not added:** smashystream-offcial.cyou: it is a catalogue that says it has no API and no embeddable player.
- **Not verified:** the two new servers could not be reached from the build machine, so whether they play (and whether they show ads) is untested; the trailer overlay and the motion have not been tried on a real TV (the Tizen 3 look stays Classic).
- **Redeploy the Worker** and add the secret `FANART_KEY` (`npx wrangler secret put FANART_KEY`) for logos and backgrounds; without it cast and trailers still work.

## What was new in v1.32
- **Official notice:** a bar at the top of the app (and the top of the README) says *AniUltimatium apps are officially available on Unlinked, code 9B671025*.
- **OmniRift is back in the Gamehub** (full app only, not Lite). It is hosted on the website like ClassiCube, so it needs internet; credit to @unboxingdetective. **Licence note:** OmniRift is not MIT and was taken out earlier "until it has a licence"; keep it only if you have the creator's permission. The CC BY-NC-ND head model is not shipped.
- **Subtitle layers (beta):** when a movie shows two subtitle layers, open the player menu and set **Subtitle layers (beta)** to *Player only*: this removes AniUltimatium's own front layer. The other layer is drawn by the movie site inside its own frame and **cannot be touched** from the app, so if the remaining one is the unwanted one, switch Server instead.
- **Anubis bot protection (kit, optional):** Anubis cannot run on Cloudflare Workers, so `deploy/anubis` (Docker + Caddy + policy) puts it in front of the website, and the Worker can refuse the website pages unless they came through it (`npx wrangler secret put ANUBIS_SECRET`). **Nothing changes until you run the Anubis server and set that secret.** The API, player, games and pairing pages stay open on purpose (the TV apps need them), so `/api` itself is not protected by it. Guide: docs/ANUBIS.md.
- **Not tested on a real TV.**

## What was new in v1.31
- **DreamStream** (new sidebar section, not in Lite): opens FlyStream (flystream.net) as its own full page, with its own site, player and controls. AniUltimatium does not scrape, extract streams, use private APIs or touch any protection. **FlyStream refuses to be embedded** (it sends `X-Frame-Options: DENY` and answers framed pages with a decoy), so there is no in-app frame. **Android TV / Fire TV:** the app opens the site as a page, Back returns to the app. **Samsung:** tries the TV's own browser, otherwise a warning and then this window; press Return to come back (on some TVs Return closes the app, start it again and it reopens on DreamStream). "Check this device" shows what is possible. Details and test status: docs/DREAMSTREAM.md.
- **Not verified:** the FlyStream page itself could not be rendered from the test machine (403 for a headless browser), and nothing was tested on a real TV.

## What was new in v1.30
- **Servers:** movie and TV players are now **Servers** with codenames (Nebula, Pulsar, Orion, Quasar, Helios, ...); the real player (cinesrc, vidfast, ...) is the small text on the right, in the movie page's Server list and in the player menu.
- **New servers:** **BingeAPI** (Helios, 12 servers behind one player) and **VidSrc.mov** (Titan). **Removed:** VidSrc.to, VidSrc.me and VidSrc.cc (VidSrc.su stays).
- **CineSrc (Nebula) gets 2.5 minutes** before Auto moves on to the next server (other servers still 1 minute); it is not counted as a failure.
- **No more "sandbox not allowed" in movies:** hosted movie players run without a sandbox; the setting for it is gone.
- **Player upgrade (Mac, laptop, TV):** works in Safari on Mac (native HLS, AirPlay, picture-in-picture, fullscreen with the webkit names), new buttons for mute, speed, picture-in-picture and AirPlay, scroll or trackpad for volume, a time tooltip on the seek bar, double-click fullscreen, and keys J / L (10 s), , and . (speed), + and - (volume), M, T and 0-9 (jump). **TV remote:** press Down to move onto the buttons, Left / Right to choose, OK to press, Up or Back to return to seeking; the bar stays while a button is chosen.
- **Not added:** FlyStream (its embed page forbids framing and its API is behind a bot challenge), CloudWave (paid key and registered domains) and StreamyKe (key that must not be shipped in an app). See docs/SOURCE_ADS.md.

## What was new in v1.29
- **Sports → "Having trouble? Check this TV"** runs every step Sports needs on your own TV (device and engine, whether a click inside players is possible, each source's list, the hosted player page, Matchora's player host) and shows OK / FAILED with timings, so a problem can be read off the screen.
- **Safety net on the TV apps:** if the TV refuses to open the hosted player page, the app now plays the stream inside the app after 4 seconds instead of doing nothing.
- Team crests that came from `es.matchora.pro` (which does not answer for many viewers) load from `matchora.pro`.
- Release workflow builds the APK with Java 17 (the runner's Java 25 broke it).

## Live Sports (the Sports tab; not in Lite)
- **Matches** with league-grouped cards, team crests, scores, a LIVE badge with the minute, viewers and channel counts; sport chips, **Live Now**, a 7-day picker in your time zone, **Only with channels**, a **League** row (English Premier League, La Liga, ... plus a full list), manual refresh and a quiet automatic refresh every minute. Your choices are remembered.
- **Choose the source:** Matchora, SportSRC (football), StreamCenter and EmbedSportex. TheSportsDB supplies missing team crests. If a source fails, the error screen offers the others. New installs start on StreamCenter on a TV (no click needed) and on SportSRC elsewhere.
- **Two ways to play:** the source's own embedded player, or (Matchora matches) a search of your own Stremio / Nuvio add-ons for the same TV channels, played in the normal player.
- **On the TV apps** the player runs on a hosted https page (the apps are a local file, which many players refuse to load under) with channel switching and Back, and a **mouse pointer you move with the remote** (arrows move, OK clicks, CH+/CH- or Red/Green change channel, Blue reloads). On **Android TV** a click inside the player is a real tap injected by the app; the page says "Tap sent" or "Tap not sent". The Android app also refuses pop-up windows, and an **Ad block** switch blocks the ad networks the players load (off by default: some players wait for their ads).
- Fixes found on the way: `es.matchora.pro` (does not answer for many viewers) is rewritten to `matchora.pro`; SportSRC leagues carry their country (Serie A of Brazil and Italy were mixed); no Sports frame is sandboxed (every player refuses it).

## Honest limits
- **Ads:** these free players earn through pop-ups and overlays. Every one of them refuses to run in a sandbox, so pop-ups cannot be blocked that way. SportSRC and StreamCenter showed the fewest pop-ups in testing; Matchora and EmbedSportex more.
- **SportSRC's player starts only after a click on its play button.** On Android TV use the pointer (OK). **On a Samsung with a normal D-pad remote nothing can click inside a player** (no web API allows it); use another source, or a Magic Remote (point and click).
- Whether a stream plays depends on the provider; "Channel unavailable" comes from their side.
- Tested in a desktop browser against the real APIs, with the Android shell compiled; **not tested on a real TV or phone**. Samsung's behaviour when going Back from the hosted player page to the app is unverified (a second Back opens the web version if it cannot return).
- VIPStreams is not included: its live catalogue is disabled and it has no match list.
