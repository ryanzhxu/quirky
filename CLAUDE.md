# CLAUDE.md — Quirky

A network of viral, mobile-first, **pure-client-side** daily games and toys under one hub.
**Live: https://quirky.gg** (the Cloudflare Pages project is still named `playorbit` on
purpose — secrets live there; `playorbit.pages.dev` 301s to the apex).

## Non-negotiable architecture

- **No build step.** Plain HTML + CSS + vanilla JS only. The site must run by double-clicking `index.html` (`file://`) AND when deployed to any static host, unchanged.
- **Classic scripts, NOT ES modules.** Chrome blocks `<script type=module>` and `fetch()` on `file://`. All shared code attaches to the global `window.Quirky` namespace and loads via `<script defer src=…>`. Datasets are `.js` files that push onto `Quirky.data.*` (never `.json` fetched at runtime). Anything that fetches must degrade gracefully when the fetch fails.
- **No backend, no accounts.** State lives in `localStorage`. The only server pieces are Cloudflare Pages Functions in `/functions`: `_middleware.js` (canonical-host 301 + internal-file guard), `track.js` (analytics ingest), `stats.js` (dashboard), `unlock.js` (Stripe).
- **Deterministic "daily."** Daily puzzles derive from the calendar date via `common/daily.js` (seeded PRNG). Same puzzle for everyone, no server.
- **i18n is mandatory, FOUR locales.** EN + **zh-tw (Taiwan Mandarin)** + **zh-hk (native HK Cantonese 口語)** + **zh-cn (mainland casual)**. Content is *transcreated*, never translated. Keys must be identical across locales, and **every localised page must carry a `<script>` tag for every dictionary** (both enforced by test).
  - **zh-tw and zh-hk are different languages, not variants.** Ours is Cantonese 口語, which a Taiwanese reader cannot read. **There is no fallback chain, by decision.** An app with no dataset for a locale is **hidden** in it via `i18nGaps` in the registry — a short native catalogue beats a long half-wrong one. Delete the entry when the dataset lands. Currently 20 of 23 apps are visible in zh-tw; quiz, plottwist and telepathy are not.
- **`vendor/` is third-party — never sweep or find/replace it.** It holds `globe.gl.min.js` (Great Circle's 3D globe), whose minified three.js `OrbitControls` tokens contain the string "orbit" *functionally*, not as branding.

## Layout

```
index.html            Hub; logic in hub.js (Today lineup + first-run states derive from
                      Quirky.apps, but the "Everything" grid is still hardcoded cards)
hubplay.js            Today's Connections board, playable ON the hub; shares "cx:state"
                      with the full app so progress carries both ways
common/               config.js (brand, BASE_URL, flags, Quirky.apps REGISTRY), ui.js,
                      storage.js (streaks, DAILY_APPS), daily.js, share.js, geo.js,
                      i18n.js, analytics.js, log.js, ads.js, link.js, theme.css
apps/<id>/            index.html + style.css + app.js (+ extra modules)
data/                 Datasets on window.Quirky.data.*; data/i18n/{en,zh-tw,zh-hk,zh-cn}.js
functions/            Cloudflare Pages Functions (see above)
privacy|terms|refunds|contact/   Legal pages (linked from every footer)
scripts/              Generators + tooling: og-gen.js (per-app OG cards),
                      gen-nonogram.js (pre-solved puzzles)
test/                 Six suites, run by `npm test`
```

**`common/config.js` → `Quirky.apps` is the app registry and the ground truth for what
exists.** Reconcile counts there, never in prose.

## CSS gotcha

**Responsive overrides live at the END of `common/theme.css` and must stay there.** A media
query adds no specificity, so a base rule declared *later* in the file beats an override
inside one. A `.lang-btn` override sat mid-file and silently did nothing until it was moved.

## Service worker gotcha (IMPORTANT)

Cloudflare Pages 308-redirects `/x/index.html` → `/x/`. A service worker may **not** return a redirected response to a navigation. `sw.js` therefore handles navigations **network-first + redirect-stripping** (`navSafe`), cache-first only for assets.

**Deploy rule that follows from this:** `CORE` assets are cache-first, so **anything under
`data/`, `common/`, `apps/`, or a root HTML file needs a `VERSION` bump** to reach returning
visitors. Only `test/` and `scripts/` changes are deploy-free.

## Tests — `npm test` (six suites, keep green)

i18n (key parity + placeholders + no stale-brand strings + **every page loads every
dictionary** + **every app ships and references its own `og.png`**) · data (integrity, CJK
full-width punctuation, zh-hk purity, **zh-tw purity**, **no hint contains its own answer**) ·
numberline (puzzle-engine invariants — every daily 24-puzzle is proven solvable, exact
rational arithmetic, no repeat inside 400 days) · link (challenge links survive pool growth,
both codecs) · smoke (every page loads clean on `file://`) · a11y (accessible names, labels,
alt, h1, 24×24 targets).

The **zh-tw purity guard** rejects Cantonese particles, HK vocabulary (軟件/網絡/視頻/新西蘭/
老撾/意大利) and Simplified characters. `係` is deliberately NOT blacklisted — it is ordinary
Mandarin in 關係.
`smoke` and `a11y` borrow Playwright from `../quirky-promo` and skip cleanly if absent.

**Automated checks cannot judge fairness, factual currency, or register — Chinese content
needs a human-equivalent read every wave.** (Past misses: zh hints naming their own answer,
a phased-out school subject, Cantonese leaking into Mandarin.)

## Deploy

**Deploy is automatic on merge.** `.github/workflows/deploy.yml` runs on every push to `main`
(a PR merge is just the normal way that happens): `npm test`, then `wrangler pages deploy`.
It needs two repo secrets (Settings → Secrets and variables → Actions):
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

**No server-side merge gate.** The repo is private on GitHub Free, so branch protection and
rulesets are both paywalled (`gh api repos/.../branches/main/protection` returns "Upgrade to
GitHub Pro or make this repository public"). `.github/workflows/ci.yml` runs tests on every PR
and shows a check mark, but nothing actually blocks a merge, or a direct push to `main`, with
failing tests. "PR + CI required to merge" is discipline, not enforcement, unless GitHub Pro
is added to this account.

For a manual/emergency deploy from this machine (bypassing Actions, e.g. Actions itself is
down):
```
cd /Users/ryan.xu/Developer/quirky
npx -y wrangler@latest pages deploy . --project-name=playorbit --branch=main
```
Push afterward — this also re-triggers the Actions deploy, which is redundant but harmless.

**Verifying a deploy — the trap that costs an hour:** `cache: "reload"` bypasses the HTTP
cache but **NOT the service worker**. A page controlled by an old SW hands back its own stale
copy, which looks exactly like a failed deploy. Verify on the **deploy-preview origin** (no SW
registered there) or with `curl`. Never trust a fetch made from a page the old SW controls.

**Campaign clips no longer live on this site.** They moved to the R2 bucket `quirky-promo`
on 2026-09-05, served at `https://promo.quirky.gg`, which is what Flywheel's `MEDIA_BASE_URL`
points at. Add or replace one with:
```
npx -y wrangler@latest r2 object put quirky-promo/<key> --file=<path> \
  --content-type=video/mp4 --remote
```
Keys mirror the old paths at the bucket root: `<app>.mp4`, `yue/<app>.mp4`,
`vertical/<app>_916.mp4`. Deploying this site does nothing for them either way.

**Why they moved:** `promo/` is gitignored, so it reached Pages only through a manual
`wrangler pages deploy` from this machine. Once `5ab967e` made Actions the only deploy path,
CI could not see the gitignored files and the next deploy published a site with no `/promo`.
Every clip URL then served the hub's HTML and the scheduled Threads posts failed. A missing
clip returns **200 with HTML**, not a 404 — check `content-type`, not the status code.

**Renaming a DOM id here can break the clip recorders.** The capture scripts live in
`~/Developer/quirky-promo` (its own git repo as of 2026-09-05) and drive this site through
Playwright, selecting 21 ids across the apps — `#btn-start`, `#opt-a`, `#opt-b`,
`#view-result`, `#result-card`, `#globe`, `#guess-input`, `#stage`, `#chart`, `#skyline`,
`#sign-picker`, `#quiz-grid`, `#btn-higher`, `#btn-lower`, `#btn-next`, `#btn-submit`,
`#in-monthly`, `#year-input`, `#q-options`, `#btn-guess`, `#eab308`. Nothing in this repo
tests them, so a rename fails silently and is only noticed the next time a clip is shot.
Grep `record-*.js` over there before renaming an id an app's flow depends on.

## Analytics

Anonymous per-device uid → `/track` → KV counters (`/stats?key=…`, incl. a daily-traffic
chart and **region tables**), Mixpanel (journeys), Grafana Loki (raw logs).

**Region:** Cloudflare resolves it at the edge and hands it to the Function on `request.cf`,
so **the IP is never read or stored** — only a label like `TW·Taipei City`. It is folded into
the existing `agg:*` blobs, costing **zero extra KV writes** (the free-tier budget already
caps throughput near 250–450 visits/day). Aggregate only: never joined to the uid, never sent
to Mixpanel or Loki. **Testing traffic is excluded
client-side by a `quirky:qa` flag — visit `/?qa=1` once per device before manual QA.**

## Monetization

Ad slots are wired through `common/ads.js` + `common/config.js`; blank `ADSENSE_PUBLISHER_ID`
hides them entirely. **AdSense: Ryan's decision is WAIT for more traffic.** The Stripe
remove-ads link is currently blanked (it was selling a test-mode product against no ads);
`/unlock` and its server-side verification remain intact.
