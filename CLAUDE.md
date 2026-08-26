# CLAUDE.md — Quirky

A network of viral, mobile-first, **pure-client-side** daily games and toys under one hub.
**Live: https://quirky.gg** (the Cloudflare Pages project is still named `playorbit` on
purpose — secrets live there; `playorbit.pages.dev` 301s to the apex).

## Non-negotiable architecture

- **No build step.** Plain HTML + CSS + vanilla JS only. The site must run by double-clicking `index.html` (`file://`) AND when deployed to any static host, unchanged.
- **Classic scripts, NOT ES modules.** Chrome blocks `<script type=module>` and `fetch()` on `file://`. All shared code attaches to the global `window.Quirky` namespace and loads via `<script defer src=…>`. Datasets are `.js` files that push onto `Quirky.data.*` (never `.json` fetched at runtime). Anything that fetches must degrade gracefully when the fetch fails.
- **No backend, no accounts.** State lives in `localStorage`. The only server pieces are Cloudflare Pages Functions in `/functions`: `_middleware.js` (canonical-host 301 + internal-file guard), `track.js` (analytics ingest), `stats.js` (dashboard), `unlock.js` (Stripe).
- **Deterministic "daily."** Daily puzzles derive from the calendar date via `common/daily.js` (seeded PRNG). Same puzzle for everyone, no server.
- **i18n is mandatory, three locales.** EN + **zh-hk (native HK Cantonese 口語)** + **zh-cn (mainland casual)**. Content is *transcreated*, never translated. Keys must be identical across locales (enforced by test).
- **`vendor/` is third-party — never sweep or find/replace it.** It holds `globe.gl.min.js` (Great Circle's 3D globe), whose minified three.js `OrbitControls` tokens contain the string "orbit" *functionally*, not as branding.

## Layout

```
index.html            Hub; logic in hub.js (Today lineup + first-run states derive from
                      Quirky.apps, but the "Everything" grid is still hardcoded cards)
common/               config.js (brand, BASE_URL, flags, Quirky.apps REGISTRY), ui.js,
                      storage.js (streaks, DAILY_APPS), daily.js, share.js, geo.js,
                      i18n.js, analytics.js, log.js, ads.js, theme.css
apps/<id>/            index.html + style.css + app.js (+ extra modules)
data/                 Datasets on window.Quirky.data.*; data/i18n/{en,zh-hk,zh-cn}.js
functions/            Cloudflare Pages Functions (see above)
privacy|terms|refunds|contact/   Legal pages (linked from every footer)
test/                 Six suites, run by `npm test`
```

**`common/config.js` → `Quirky.apps` is the app registry and the ground truth for what
exists.** Reconcile counts there, never in prose.

## Service worker gotcha (IMPORTANT)

Cloudflare Pages 308-redirects `/x/index.html` → `/x/`. A service worker may **not** return a redirected response to a navigation. `sw.js` therefore handles navigations **network-first + redirect-stripping** (`navSafe`), cache-first only for assets.

**Deploy rule that follows from this:** `CORE` assets are cache-first, so **anything under
`data/`, `common/`, `apps/`, or a root HTML file needs a `VERSION` bump** to reach returning
visitors. Only `test/` and `scripts/` changes are deploy-free.

## Tests — `npm test` (six suites, keep green)

i18n (key parity + placeholders + no stale-brand strings) · data (integrity, CJK full-width
punctuation, zh-hk locale purity) · link (challenge links survive pool growth) · smoke (every
page loads clean on `file://`) · a11y (accessible names, labels, alt, h1, 24×24 targets).
`smoke` and `a11y` borrow Playwright from `../quirky-promo` and skip cleanly if absent.

**Automated checks cannot judge fairness, factual currency, or register — Chinese content
needs a human-equivalent read every wave.** (Past misses: zh hints naming their own answer,
a phased-out school subject, Cantonese leaking into Mandarin.)

## Deploy

```
cd /Users/ryan.xu/Developer/quirky
npx -y wrangler@latest pages deploy . --project-name=playorbit --branch=main
```
Direct upload from this machine — **GitHub (`ryanzhxu/quirky`, private) is backup only, not a
deploy path.** Push after deploying. Verify in a real browser; the SW redirect bug is
invisible to headless checks.

## Analytics

Anonymous per-device uid → `/track` → KV counters (`/stats?key=…`, incl. a daily-traffic
chart), Mixpanel (journeys), Grafana Loki (raw logs). **Testing traffic is excluded
client-side by a `quirky:qa` flag — visit `/?qa=1` once per device before manual QA.**

## Monetization

Ad slots are wired through `common/ads.js` + `common/config.js`; blank `ADSENSE_PUBLISHER_ID`
hides them entirely. **AdSense: Ryan's decision is WAIT for more traffic.** The Stripe
remove-ads link is currently blanked (it was selling a test-mode product against no ads);
`/unlock` and its server-side verification remain intact.
