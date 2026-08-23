# 🪐 Orbit

A network of viral, mobile-first, pure-client-side web apps and games, plus a
hub that ties them together. No build step. No backend. No API keys. Open
`index.html` and it runs.

## The apps

| App | Folder | What it is | Daily? |
| --- | --- | --- | --- |
| **Hub** | `index.html` | Landing page, app grid, cross-game streak tracker | — |
| **Vibe Check** | `apps/quiz` | Personality-quiz engine + 3 launch quizzes with shareable result cards | No |
| **Glow-Up Studio** | `apps/glowup` | Kind, on-device selfie analysis with softmaxxing tips and a Glow-Up Card | No |
| **Cosmic** | `apps/cosmic` | Daily horoscope, Sun/Moon/Rising big three, compatibility | Yes |
| **Pulse** | `apps/pulse` | One-tap timing arcade with synth sound and combos | No |
| **Great Circle** | `apps/greatcircle` | Guess the mystery airport (distance + bearing hints) | Yes |
| **Ticker Tape** | `apps/tickertape` | Guess the company from its chart, with clue drip | Yes |
| **Skyline** | `apps/skyline` | Guess the city from its landmark silhouette | Yes |
| **FIRE Lab** | `apps/fire` | FIRE / compound-interest / DCA calculator in ~130 currencies | No |

Daily games pick the same puzzle for every player from the calendar date
(seeded PRNG in `common/daily.js`). No server is involved.

## Run locally

- **Simplest:** double-click `index.html`. Everything works from `file://`.
- **Nicer:** serve the folder — `python3 -m http.server` (or `npx serve`) —
  then open `http://localhost:8000`. On `http(s)` you also get the service
  worker (offline cache) and PWA install.

The one online feature is Glow-Up Studio's face model, which loads once from
the MediaPipe CDN. Every other page works fully offline.

## Deploy (Mac-friendly, pick one)

The folder deploys unchanged to any static host.

**Netlify (fastest):**
1. Go to <https://app.netlify.com/drop>.
2. Drag the `Orbit` folder onto the page. Done — you get a live URL.

**Cloudflare Pages:**
1. Dashboard → Workers & Pages → Create → Pages → Upload assets.
2. Upload the `Orbit` folder. No build settings needed.

**GitHub Pages:**
1. Create a repo and push the folder contents to the root of `main`.
2. Repo Settings → Pages → deploy from branch `main`, folder `/ (root)`.

**After deploy — 3 small find/replace steps:**
1. In `common/config.js`, set `BASE_URL` to your live URL (no trailing slash).
   This powers the links in share texts.
2. Replace `https://YOUR-DOMAIN` with your live URL in: `sitemap.xml`,
   `robots.txt`, and the `<link rel="canonical">` tags in each `index.html`
   (one search-and-replace across the folder does it).
3. Optional: bump `VERSION` in `sw.js` whenever you redeploy, so returning
   visitors get the new files.

## Monetization

**Google AdSense (2 edits):**
1. Get a publisher ID from AdSense (looks like `ca-pub-1234567890123456`).
2. In `common/config.js`, paste it into `ADSENSE_PUBLISHER_ID` and set
   `ADSENSE_ENABLED: true`.

Every page already has a labeled `ad-slot`. With no ID configured, slots
render a clean placeholder so layouts never break.

**Buy Me a Coffee:** set `BUYMEACOFFEE_URL` in `common/config.js`; a footer
link appears on every page.

**"Remove ads" stub:** the footer has a Remove ads toggle. Today it only sets
a `localStorage` flag that hides ad slots on that device. To sell it, wire a
Stripe Payment Link or Gumroad license check that sets the same flag
(`orbit:adsRemoved`).

**HTML5 game portals:** `apps/pulse/game.js` is intentionally free of Orbit
dependencies. To submit Pulse to Poki / CrazyGames: copy `apps/pulse`, replace
the `../../common/*` scripts with a minimal wrapper (start button + best-score
storage), and zip it. The whole game loop, sound, and feel live in `game.js`.

## Add a new quiz (no code)

1. Copy `data/quizzes/aesthetic.js` to `data/quizzes/yourquiz.js`.
2. Edit the object: `id`, `title`, `questions[]` (each option maps emoji +
   label to result weights), and `results[]` (name, description, palette,
   vibe chips, stats).
3. Add one line in `apps/quiz/index.html` next to the other quiz scripts:
   `<script defer src="../../data/quizzes/yourquiz.js"></script>`
4. Add the file to the `CORE` list in `sw.js` (for offline) — optional.

The landing grid, flow, reveal, and share card all pick it up automatically.

## Architecture notes

- **Classic scripts, not ES modules.** Chrome blocks module scripts and
  `fetch()` on `file://` pages, and "double-click `index.html` and it works"
  wins. All shared code lives on a `window.Orbit` namespace; datasets are
  plain `.js` files that register data. On a web server this works
  identically.
- **Shared code** is in `common/`: design tokens (`theme.css`), UI chrome +
  modals + autocomplete (`ui.js`), storage + streaks (`storage.js`),
  deterministic dailies (`daily.js`), share grids + canvas PNG cards
  (`share.js`), great-circle math (`geo.js`), ad slots (`ads.js`), and a
  no-op analytics hook (`analytics.js`).
- **No third-party runtime code.** `vendor/` is empty by design; share cards
  are drawn natively on canvas, so `html2canvas` is unnecessary.
- **Privacy:** all state lives in `localStorage`. Glow-Up photos are
  processed on-device and never uploaded.

## Data disclaimers (already labeled in-app)

- `data/tickers.js` contains **approximate** split-adjusted quarterly closes
  reconstructed from public knowledge for the game — not live market data.
- Cosmic's Moon and Rising signs use compact astronomy (good to about a
  degree for the Moon); the copy says so.
- Airport and city coordinates are accurate to ~0.05° (verified: JFK→LHR
  computes 5,541 km).

## Ideas for later

- "Higher or Lower" market-cap endless mode on the Ticker Tape dataset.
- "Guess the aircraft" silhouette mode for Great Circle.
- Real payments behind the Remove-ads toggle.
- Localized quiz packs (the engine is fully data-driven).
