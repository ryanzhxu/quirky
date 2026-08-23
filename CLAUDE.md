# CLAUDE.md — Quirky

A network of viral, mobile-first, **pure-client-side** web apps and games under one hub, deployed to Cloudflare Pages at **https://playorbit.pages.dev**.

## Non-negotiable architecture

- **No build step.** Plain HTML + CSS + vanilla JS only. The site must run by double-clicking `index.html` (`file://`) AND when deployed to any static host, unchanged.
- **Classic scripts, NOT ES modules.** Chrome blocks `<script type=module>` and `fetch()` on `file://`. All shared code attaches to the global `window.Quirky` namespace and loads via `<script defer src=…>`. Datasets are `.js` files that push onto `Quirky.data.*` (never `.json` fetched at runtime).
- **No backend, no API keys, no accounts.** Everything runs in the browser. State lives in `localStorage`. The ONLY external network dependency is Glow-Up's MediaPipe model (loaded from a CDN, on-device inference, photo never uploaded).
- **Deterministic "daily."** Daily puzzles derive from the calendar date via `common/daily.js` (seeded PRNG / `pickFrom`). Same puzzle for everyone, no server.

## Layout

```
index.html            Hub (app grid + cross-app streak strip); logic in hub.js
common/               Shared: config.js (brand, ad ID, BASE_URL, flags), ui.js,
                      storage.js (streaks), daily.js (date→puzzle), share.js
                      (emoji grids + PNG share cards), ads.js, analytics.js, geo.js, theme.css
apps/<id>/            One folder per app: index.html + style.css + app.js (+ extra modules)
data/                 Bundled datasets as window.Quirky.data.* (airports, cities, tickers,
                      horoscope, currencies, quizzes/*)
sw.js                 Service worker (see gotcha below); manifest.webmanifest = PWA
```

## The apps

| id | Name | Type | Notes |
|----|------|------|-------|
| quiz | Vibe Check | identity | 3 data-driven quizzes (`data/quizzes/*`), PNG share cards |
| glowup | Glow-Up Studio | tool | MediaPipe FaceLandmarker → geometric heuristic score (kind 70–95), on-device |
| cosmic | Cosmic | daily | Client-side astronomy (Sun/Moon/Rising) in `apps/cosmic/astro.js` |
| pulse | Pulse | arcade | `apps/pulse/game.js` is dependency-free (portal-liftable). Binary hit/miss |
| greatcircle | Great Circle | daily | Guess airport by distance+bearing. ~361 airports. 2D list UI (no globe) |
| tickertape | Ticker Tape | daily | Guess company from chart. ~97 tickers, APPROXIMATE historical data (not live) |
| skyline | Skyline | daily | Guess city from silhouette. 47 hand-authored landmark cities, drawn from vector primitives in `landmarks.js` + `silhouette.js` |
| fire | FIRE Lab | tool | Compound/FIRE/DCA calculator, ~150 currencies |

## Service worker gotcha (IMPORTANT)

Cloudflare Pages 308-redirects `/x/index.html` → `/x/`. A service worker may **not** return a redirected response to a navigation (browser shows an error page). `sw.js` therefore handles navigations **network-first + redirect-stripping** (`navSafe`), cache-first only for assets. Bump `VERSION` when changing cached files. Keep relative nav links as `…/index.html` (needed for `file://`); only absolute URLs (canonical, sitemap, BASE_URL) use clean `/x/` paths.

## Deploy

```
cd /Users/ryan.xu/Developer/orbit
npx -y wrangler@latest pages deploy . --project-name=playorbit --branch=main
```
Cloudflare account `ryanxu.dev@gmail.com` (already `wrangler`-authed, `pages (write)`). After deploy, verify links in a real browser — the SW redirect bug is invisible to headless checks.

## Monetization

Ad slots (`.ad-slot`) are wired through `common/ads.js` + `common/config.js`. Blank `ADSENSE_PUBLISHER_ID` renders a clean placeholder. Set the ID + `ADSENSE_ENABLED:true` after AdSense approval, then redeploy.
