# Quirky 奇趣

A network of small daily games and identity toys under one hub, live at
**[quirky.gg](https://quirky.gg)**. Pure client-side: no build step, no backend, no
accounts. Open `index.html` and it runs.

**20 apps — 15 of them daily.** Every daily puzzle derives from the calendar date, so
everyone in the world plays the same one, with no server involved.

---

## The apps

### Dailies (15)
★ marks the *proven* pool the hub's front page leads with (see **Front page** below).

| App | Folder | What it is |
| --- | --- | --- |
| 🧩 **Connections** ★ | `apps/connections` | 16 words hide 4 secret groups |
| ⚖️ **Rankle** ★ | `apps/rankle` | Higher or lower, 10 rounds of real stats |
| 🎬 **Plot Twist** ★ | `apps/plottwist` | A famous film told in emoji, guess in 6 |
| 🕰️ **Rewind** ★ | `apps/rewind` | Three real events, one mystery year |
| 🗺️ **Atlas** ★ | `apps/atlas` | Guess the country from its outline |
| 💅 **Takes** ★ | `apps/takes` | A daily tier list with no right answer |
| ✈️ **Great Circle** | `apps/greatcircle` | Guess the airport from distance + bearing, on a 3D globe |
| 🌆 **Skyline** | `apps/skyline` | Guess the city from its landmark silhouette |
| 📈 **Ticker Tape** | `apps/tickertape` | Guess the company from its price chart |
| 🗣️ **Babel** | `apps/babel` | One phrase, one mystery language |
| 🔭 **Stargaze** | `apps/stargaze` | One star map, one constellation |
| 🃏 **Push** | `apps/push` | Push your luck, or bank it — same deck for everyone |
| ✏️ **Freehand** | `apps/freehand` | Draw countries from memory and get graded |
| 🧠 **Telepathy** | `apps/telepathy` | 8 questions about you; a friend guesses your answers |
| 🌙 **Cosmic** | `apps/cosmic` | Daily horoscope, natal big three, compatibility |

### Everything else (5)
| App | Folder | What it is |
| --- | --- | --- |
| ✨ **Vibe Check** | `apps/quiz` | Six data-driven personality quizzes with share cards |
| 🪞 **Glow-Up Studio** | `apps/glowup` | Kind on-device selfie read (photo never leaves the device) |
| ⚡ **Pulse** | `apps/pulse` | One-tap timing arcade with synth sound |
| 🚦 **Reflex** | `apps/reflex` | Reaction-time test with tiers |
| 🎁 **Wrapped** | `apps/wrapped` | Your month at Quirky, mined from your own local history |

---

## Three languages, written not translated

English, **Hong Kong Cantonese (繁, real 口語)**, and **mainland Simplified (簡)**.
Content is *transcreated* — the zh boards are their own puzzles with their own cultural
references, not translations of the English ones. Key sets must match across all three
locales; a test enforces it.

Automated checks can verify script, punctuation and key parity. They cannot judge
fairness, factual currency or register, so **Chinese content needs a human-equivalent
read every wave**. Past misses that only reading caught: a hint that named its own
answer, a school subject phased out in 2021, Cantonese leaking into a Mandarin line.

---

## Run it

- **Simplest:** double-click `index.html`. Everything works from `file://`.
- **Nicer:** `python3 -m http.server`, then <http://localhost:8000> — on http(s) you also
  get the service worker (offline cache) and PWA install.

The one online-only feature is Glow-Up Studio's face model, which loads once from the
MediaPipe CDN. Everything else works fully offline.

## Test

```
npm test
```

Five suites, all expected green: **i18n** (key parity, placeholders, no stale-brand
strings) · **data** (dataset integrity, CJK full-width punctuation, zh-hk locale purity)
· **link** (challenge links survive pool growth) · **smoke** (every page loads clean on
`file://`) · **a11y** (accessible names, labels, alt text, h1, 24×24 tap targets).

`smoke` and `a11y` borrow Playwright from `../quirky-promo` and skip cleanly if it's
absent, so no dependency is added here.

## Deploy

```
npx -y wrangler@latest pages deploy . --project-name=playorbit --branch=main
```

Direct upload from this machine. The Cloudflare Pages project is still named `playorbit`
on purpose — the secrets live there, and `playorbit.pages.dev` 301s to the apex.
**GitHub is backup only, never a deploy path.** Push after deploying.

**Bump `VERSION` in `sw.js`** for any change under `data/`, `common/`, `apps/` or a root
HTML file — those are cache-first. Only `test/` and `scripts/` changes are deploy-free.
The bump alone is not enough on its own: assets ship `max-age=14400`, so the SW installs
its cache with `Request(url, {cache: "reload"})` to avoid faithfully caching stale files.

---

## How it fits together

```
index.html          Hub. Front-page logic in hub.js
common/             config.js (brand, flags, and Quirky.apps — the app REGISTRY),
                    ui.js, storage.js, daily.js, share.js, geo.js, i18n.js,
                    analytics.js, log.js, ads.js, theme.css
apps/<id>/          index.html + style.css + app.js (+ extra modules)
data/               Datasets on window.Quirky.data.*, plus data/i18n/{en,zh-hk,zh-cn}.js
functions/          Cloudflare Pages Functions (see below)
privacy|terms|refunds|contact/    Legal pages, linked from every footer
test/               The five suites
scripts/            og-gen.js (OG images), geodata/ (Atlas country shapes), domain-swap.sh
vendor/             Third-party only — globe.gl for Great Circle. NEVER find/replace here:
                    three.js OrbitControls uses "orbit" as functional keys, and sweeping
                    them breaks the globe silently.
```

**`Quirky.apps` in `common/config.js` is the registry and the single source of truth for
what exists.** Reconcile counts there, never in prose — this file has drifted before.

### Architecture rules
- **Classic scripts, not ES modules.** Chrome blocks module scripts and `fetch()` on
  `file://`, and "double-click and it works" wins. Shared code hangs off `window.Quirky`;
  datasets are plain `.js` files that register onto `Quirky.data.*`.
- **Anything that fetches must degrade.** Network features are progressive enhancement;
  every failure path has to leave a working page behind.
- **Deterministic dailies.** Seeded from the date in `common/daily.js`.
  ⚠️ `pickDaily` shuffles the *whole* pool, so **adding entries reshuffles which day gets
  which puzzle**. Batch pool changes. Challenge links are immune — they carry the board
  index, not just the day (see `test/link.test.js`).

### Server pieces (`functions/`)
| File | Job |
| --- | --- |
| `_middleware.js` | Canonical-host 301, internal-file guard, retired-app redirects |
| `track.js` | Anonymous event ingest → KV counters, Mixpanel, Grafana Loki |
| `stats.js` | Key-gated dashboard: traffic, per-game tables, history chart, posting plan |
| `api/popular.js` | Popularity *ordering* for the hub — never the raw counts |
| `unlock.js` | Stripe remove-ads verification |

---

## Front page

The hub's job is to express **today**, not to dump the registry. A stranger sees three
games to play; a returning player sees their own games first; streaks and badges stay
hidden until there's history to show (otherwise the first screen is a wall of zeros).

Today's lineup fills **2 of 3 slots from the proven pool** and keeps **1 as a discovery
slot**, so the strongest games get the first screen while the whole catalogue still
rotates through.

"Proven" is seeded editorially via `tier: 1` in the registry and **hands over to real
traffic automatically** once `/api/popular` reports `sampled: true` — which it withholds
until enough apps clear a minimum sample, because ranking a set whose top scorer has five
opens is ranking noise.

## Analytics

An anonymous per-device id → `/track` → KV counters, Mixpanel (journeys), Grafana Loki
(raw logs). The dashboard lives at `/stats` behind `STATS_KEY`.

**Exclude your own testing:** visit `/?qa=1` once per device. It sets a local flag that
drops every event client-side; `/?qa=0` clears it.

## Monetization

Ad slots are wired through `common/ads.js` + `common/config.js`; with no publisher ID
they're hidden entirely rather than rendering empty boxes. The Stripe remove-ads link is
currently blanked — `/unlock` and its server-side verification remain intact for when it
returns.

## Adding a quiz (no code)

1. Copy `data/quizzes/aesthetic.js`, edit `id`, `title`, `questions[]`, `results[]`.
2. Add one `<script defer>` line in `apps/quiz/index.html`.
3. Add the file to `CORE` in `sw.js` and bump `VERSION`.

The landing grid, flow, reveal and share card all pick it up automatically.

## Data honesty

- `data/tickers.js` holds **approximate** split-adjusted quarterly closes rebuilt for the
  game — not live market data, and labelled as such in-app.
- Cosmic's Moon and Rising use compact astronomy and say so.
- Airport and city coordinates are good to ~0.05° (JFK→LHR computes 5,541 km).
