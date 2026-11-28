# Anubis for the AniUltimatium website

[Anubis](https://github.com/TecharoHQ/anubis) is a small server that shows visitors a short proof-of-work check ("Making sure you're not a bot") and only then passes them to the real site. It cannot run inside a Cloudflare Worker, so it has to run on a machine you control, **in front of** the Worker.

```
visitor -> Caddy (HTTPS, adds a secret header) -> Anubis (challenge) -> the Cloudflare Worker
```

## What is protected, and what is not (on purpose)
- **Protected:** the website's pages (`/`, `/index.html`, `/lite.html`, `/about`, `/about-lite`): a browser must pass the Anubis check once.
- **Not protected:** `/api`, the hosted player `/player`, the Gamehub games, the phone pairing pages (`add.html`, `link.html`) and all scripts, styles and images. **The TV apps and the pairing pages call these directly, and a challenge page would break them.** So the API itself is *not* behind Anubis: a scraper that calls `/api` directly is not stopped by this. Rate limiting for the API is a separate Cloudflare setting (Security -> WAF -> Rate limiting).

## 1. Run Anubis (any Linux server with Docker, a DNS name pointing at it)
```bash
cd deploy/anubis
cp .env.example .env          # fill in DOMAIN, COOKIE_DOMAIN, ANUBIS_SECRET, ED25519_PRIVATE_KEY_HEX
docker compose up -d
```
- `ANUBIS_SECRET`: `openssl rand -hex 24`. `ED25519_PRIVATE_KEY_HEX`: `openssl rand -hex 32`. Never commit `.env`.
- `botPolicies.yaml` is the policy (allow API / player / games / pairing, deny Cloudflare-Worker scrapers, challenge every browser for the website pages). Format: https://anubis.techaro.lol/docs/admin/policies

## 2. Make the Worker refuse the website pages unless they came through Anubis (optional, recommended)
Without this, anyone can still open the pages at the plain `workers.dev` address and skip Anubis.
```bash
npx wrangler secret put ANUBIS_SECRET     # the same value as in .env
npx wrangler deploy
```
Optionally set the variable `PUBLIC_URL` (for example `https://sports.example.com`) in `wrangler.jsonc` so a visitor who opens a protected page on the `workers.dev` address is redirected to the protected address instead of seeing a plain refusal. **Until `ANUBIS_SECRET` exists the Worker behaves exactly as before.**

## 3. Check it
1. Open `https://<your domain>/` in a browser: the Anubis check appears, then the app.
2. Open `https://aniultimatium.<...>.workers.dev/` : redirected (or "served through the protected address only").
3. Open the TV app / pairing page: they work as before (they use `/api` and the pages above).

## Limits
- Anubis stops ordinary scrapers and bots; a determined person with a real browser can pass it.
- It is not active until you run the server; nothing in the released apps depends on it.
- Anubis needs a server (a small VPS is enough). It is not part of Cloudflare.

## Built-in branded browser check (no server needed)
If you do not want to run Anubis, the Worker has its own check page (`worker/challenge.mjs`): AniUltimatium's logo, a spinning ring, a progress bar and a small SHA-256 puzzle solved in plain ES5 (works on old TV browsers). A solved check gives a signed cookie for 12 hours, tied to the browser.
```bash
openssl rand -hex 32 | npx wrangler secret put CHALLENGE_SECRET
npx wrangler deploy
```
Optional variable `CHALLENGE_DIFFICULTY` (2-6, default 4; each step is 16 times more work). Same gated pages and same open paths as above. Remove the secret (`npx wrangler secret delete CHALLENGE_SECRET`) to switch it off. Search-engine crawlers cannot pass it, so the pages stop being indexed.
