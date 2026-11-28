# DreamStream (FlyStream as its own page)

**What it is:** a section (sidebar: DreamStream) that opens https://flystream.net as a full page, so you use FlyStream's own website and player. AniUltimatium does not read, copy or change anything on it: no scraping, no stream addresses, no private API, no challenge handling (`public/dream.js` contains none of that, and a test checks it).

## What was checked (28 Nov 2026, desktop test server; NOT a TV)
| Question | Finding |
|---|---|
| Does the page load? | A plain request to `/movie/969681` answers HTTP 200. Headless Chromium from a data-centre address gets `403 Forbidden` for the same page, so its rendering and player could **not** be viewed from the test machine (and no attempt was made to get around that). |
| Is embedding permitted? | **No.** A normal request gets `X-Frame-Options: DENY`; when the page is framed by another site it answers with a **decoy document** ("You are an idiot ...", a dead video panel). An iframe therefore cannot work and is not offered. |
| Does the site's player appear / play? | Not verifiable here (403 above). Needs a real TV or a normal PC browser. |
| Remote navigation, Back, playback on Tizen | Not tested on a TV. |

## How it opens (chosen because an iframe is refused)
- **Android TV / Fire TV app:** the app's WebView goes to flystream.net. The shell allows exactly that site (https, `flystream.net` or a sub-domain); every other outside page is still refused. **Back** goes back through the site and then returns to the app (native `goBack`, then the app page). Arrow keys use the WebView's normal focus navigation on FlyStream's own page.
- **Samsung Tizen:** first the TV's own browser through a Tizen application control (the app holds no privilege for it, so this usually fails; it is tried quietly and the app says so). Then a warning, and on **Continue** this window goes to the site. A page of another site cannot be given a Back button: press **Return**; on some TVs Return closes the app, and AniUltimatium is simply started again (it reopens on DreamStream). No privilege was added to `config.xml`, so installs of existing builds are unaffected.
- **Website / laptop:** a new browser tab.
- If the device does not leave the app within 8 seconds, a clear message appears instead of a blank screen.

## Limits
- Not tested on a real Samsung TV or Android TV. Whether FlyStream accepts a given TV browser or the app's WebView is up to FlyStream.
- It is a way to open FlyStream, not an in-app player: the site's own interface, ads and rules apply.
- Not in Lite (it opens an outside website).
