# Quirky — Expansion & Growth Prompt (for a Fable session)

**You are Fable.** You built the first version of this site from a single super-prompt; now grow it. This document is your brief. Everything below is designed so what you build drops into the existing repo with **zero friction** and ships the same day. Read §1–§3 first (context + hard rules + the recipe), then execute §4–§8, holding the §9 quality bar.

> Repo: `~/Developer/quirky` · Live: **`https://quirky.gg`** (playorbit.pages.dev 301s to it; new canonicals/sitemap entries MUST use https://quirky.gg) · Brand: **Quirky / 奇趣** · Tagline: *"Something new every day."*

---

## 1. What Quirky is

A network of **small daily games, identity toys, and sharp little tools**, all in one hub, all free, no accounts. Eight apps exist today:

| id | name | type |
|----|------|------|
| quiz | Vibe Check | identity quiz |
| glowup | Glow-Up Studio | on-device selfie tool |
| cosmic | Cosmic | daily astrology |
| pulse | Pulse | one-tap arcade |
| greatcircle | Great Circle | daily: guess the airport (distance+bearing) |
| tickertape | Ticker Tape | daily: guess the company from its chart |
| skyline | Skyline | daily: guess the city from its silhouette |
| fire | FIRE Lab | retirement/compound calculator |

The winning loop is **daily + shareable + instant**: one puzzle a day, a spoiler-free emoji result to post, a shared cross-app streak that pulls people back. Your job is to **multiply that loop** — more daily games, more reasons to return, more surfaces to share, more ways to be found.

---

## 2. Non-negotiable architecture (everything you build must obey this)

- **No build step.** Plain HTML + CSS + vanilla JS only. The site must run by double-clicking `index.html` (`file://`) **and** deployed to any static host, unchanged.
- **Classic scripts, not ES modules.** Everything attaches to the global `window.Quirky` namespace and loads via `<script defer src=…>`. Datasets are `.js` files that push onto `Quirky.data.*` (never `.json` fetched at runtime — `fetch` is blocked on `file://`).
- **No backend, no API keys, no accounts.** State lives in `localStorage`. The only server pieces are Cloudflare Pages Functions in `/functions` (Stripe unlock, `/track`, `/stats`). Don't add a build/framework.
- **Deterministic "daily."** Daily puzzles derive from the calendar date via `common/daily.js` (seeded PRNG / `pickFrom`). Same puzzle for everyone, no server.
- **Shared modules you must reuse** (in `common/`): `ui.js` (chrome, `el()` DOM helper, modals, toasts, header/footer), `daily.js` (date→puzzle), `storage.js` (localStorage + cross-app streak — call `Quirky.storage.markDailyDone(appId)` when a daily is completed), `share.js` (`Quirky.share.makeCard(...)` renders a 1080×1920 share PNG; emoji-grid share text), `geo.js` (haversine distance, bearing→arrow/direction, heat colors — reuse for any geo guessing game), `i18n.js` (see below), `theme.css` (design tokens, dark-first), `analytics.js` (`Quirky.analytics.track(name, props)`), `log.js` (`Quirky.log.error/warn`).
- **i18n is mandatory, three locales.** `common/i18n.js` + `data/i18n/{en,zh-hk,zh-cn}.js`. Static strings use `data-i18n="ns.key"` / `data-i18n-attr="placeholder:ns.key"`; JS-built strings use a `t()` helper; re-render on the `quirky:languagechange` event. **繁 (zh-hk) is full native Hong Kong Cantonese 口語** (估/搵/睇/嘅/係/唔使/靚/㗎/喇, mix English like locals); **簡 (zh-cn) is natural mainland casual** (小红书 tone). Keys must be identical across all three locales (a test enforces this — see §9). **Content is transcreated, not literally translated.**
- **Service worker.** `sw.js` caches `CORE` assets; **bump `VERSION`** and add any new shared/app file to `CORE` when you add one. It is network-first for navigations (Cloudflare 308-redirects `/x/index.html`→`/x/`; a SW may not return a redirect to a navigation).
- **Analytics events.** Every app fires `open` automatically (via `analytics.js`). Add `Quirky.analytics.track("<app>_<action>")` at the meaningful moments (start, finish/win, share). Keep it to milestones, not every tap.
- **Deploy:** `cd ~/Developer/quirky && npx -y wrangler@latest pages deploy . --project-name=playorbit --branch=main`. Then verify links in a real browser (the SW redirect bug is invisible to headless checks).

---

## 3. The recipe: how to add a new app

1. `apps/<id>/index.html` — copy an existing app's `<head>` (fonts, i18n scripts, theme, log/config/analytics order); set unique `<title>`/meta/canonical/og; add the app's `<script>`s.
2. `apps/<id>/app.js` + `style.css` — the game/tool. Reuse `common/*`. Add the `t()` helper + `quirky:languagechange` listener.
3. `data/<id>.js` (if it needs data) — push onto `Quirky.data.<id>`. Keep proper nouns/data English by default; localize UI + generated prose.
4. **i18n:** add an `<id>:` block of keys to **all three** `data/i18n/*.js` (EN, HK Cantonese, mainland Simplified). For content-heavy apps, store locale-keyed content (`{ en, "zh-hk", "zh-cn" }`) selected by a `curLang()` helper — see `apps/glowup/app.js` (`AREA_COPY_L`) as the pattern.
5. **Hub:** add a card to `index.html` (`.app-grid`) with the app's accent + emoji + `data-i18n` name/hook; if it's a daily, add it to the `DAILY` list in `hub.js` and to `Quirky.storage`'s `DAILY_APPS`.
6. **Discoverability:** add the URL to `sitemap.xml`; add an OG image at `apps/<id>/og.png` (1200×630 — match the template in `/og`, 4-shape mark + name + hook + accent); add the app's files to `sw.js` `CORE` and bump `VERSION`.
7. **Analytics:** `track("<id>_start")`, `track("<id>_done", { win, tries })`, `track("<id>_share")`.
8. **Test:** run `node test/i18n.test.js` (must stay green: key parity, placeholders, no stale-brand strings).

**Definition of done:** plays on `file://` and deployed; all 3 locales complete and native-sounding; shareable emoji result + share card; on the hub + sitemap + SW cache; analytics wired; i18n test green.

---

## 4. Foundational tasks (the five parked items — do these too)

1. **Add at least one new daily game** from §5 (this is the top growth lever — pick the highest-virality one you can ship well).
2. **Deepen existing content** — more Vibe Check quizzes (most shareable), more Skyline cities, more Great Circle airports, more Ticker Tape companies. Bigger pools = more replayability + less repetition.
3. **SEO pass** — per-app structured data (`WebApplication` + `FAQPage` JSON-LD), richer titles/descriptions, an evergreen "How to play / tips" section on each game page (real indexable content), keep `sitemap.xml` complete, add `og.png` everywhere.
4. **Automated smoke test** — extend `test/` with a headless-load check (a small Node script using the `chrome-headless-shell` already in `~/Developer/quirky-promo/node_modules`, or Playwright) that loads every app and asserts **zero console errors** and that `Quirky.i18n` applied. Add an `npm test` that runs i18n + smoke.
5. **Polish** — PWA install prompt; richer streak/achievement badges; make sure **every** app produces a great `Quirky.share.makeCard` result; a Lighthouse pass for performance + accessibility (aim 95+/100).

---

## 5. New daily games — brainstorm (pick the best, build several)

Ranked roughly by virality × fit. Each note says what to **reuse**.

1. **Countryle** — guess the country from its **outline**. Progressive/one-shot with distance+bearing hints. *Reuse `geo.js` wholesale (like Great Circle/Skyline).* Data: simplified country SVG paths + centroids. **Worldle is one of the biggest daily games — highest-value clone.**
2. **Quirky Connections** — 16 words, find the 4 hidden groups of 4. Colored-square share grid. *Extremely viral right now (NYT Connections).* Data: authored daily sets (or generate from themed word-banks). Deep engagement + retention.
3. **Rankle (Higher / Lower)** — two things shown; pick the one with the greater stat (population, price, area, altitude). Daily 10-round + endless. Addictive, trivially shareable score. Data: entity+stat tables (reuse cities/countries you already have).
4. **Emoji Movie (Framed-style)** — a movie shown as an **emoji sequence**; guess in 6, more emoji/hints reveal per miss. **No images = zero copyright/asset risk.** Data: authored `title → emoji clues`. Very shareable.
5. **Lingle — guess the language** — a short phrase in a mystery language; guess which. **Leans directly into our multilingual strength — a genuinely differentiated game.** Hints: script → family → region. Data: phrases across ~50 languages.
6. **Tradle — country from its exports** — a treemap of a country's top exports; guess the country. Finance × geo (ties Ticker Tape + Great Circle audiences). Data: export composition per country.
7. **Starle — guess the constellation** — draw a constellation from star coordinates; name it. *Ties to Cosmic; reuse its starfield style.* Data: constellation line-maps + names.
8. **Datele — guess the year** — three real events from one year; guess the year (±). Or order 5 events on a timeline (Wikitrivia-style, streak-based). Data: dated events.
9. **Flagle** — a flag revealed progressively (or from a fragment); guess the country. Flags via emoji or simple SVG. Data: country flags.
10. **Mini-crossword / word-ladder** — a 5×5 mini or a daily 4-step word ladder. Word games retain hard. Data: authored grids / generated ladders.
11. **Pricele — guess the price** — a product/asset; guess its price, get warmer/colder. Fits the FIRE/finance vibe. Data: item→price.
12. **Chronogram** — drag today's 6 events into chronological order; score by longest correct run. Data: dated events (shares data with Datele).

**For any guessing game, copy Great Circle's UX spine:** 6 tries, per-guess distance/heat/direction feedback where it makes sense, an emoji-grid share, a "New one at midnight" line, a stats modal (played / win rate / streak / best), and `markDailyDone`.

---

## 6. New tools & toys (identity + utility — great for SEO and sharing)

**Identity toys (viral share):**
- **Life in Weeks** — birthdate → your life as a grid of ~4,000 dots (weeks lived vs remaining). Poignant, screenshot-bait.
- **More Vibe Check quizzes** — "which decade/era/aesthetic/archetype/city/font are you" (Vibe Check already supports data-driven quizzes — just add `data/quizzes/*.js`). Cheapest, most viral wins.
- **Aura / color-of-the-day / "your [X] name"** generators — deterministic-daily, shareable cards.
- **Compatibility toy** — two names/signs → a playful score + reading (ties to Cosmic).

**Utilities (search-traffic magnets — people literally Google these):**
- **Tip / bill-split, unit, currency, loan/mortgage, percentage** calculators.
- **Password / passphrase generator**, **QR-code generator**.
- **Countdown / "days until"**, **age in days/heartbeats**, **"this day in history"** (daily content).
- **Pomodoro / box-breathing timer**, **reaction-time / typing-speed test** (arcade-y, competitive share like Pulse).

Each utility is a clean landing page targeting a keyword — cheap to build, compounding SEO.

---

## 7. Growth features (not apps — the multipliers)

- **Universal share** — guarantee *every* result yields a beautiful `makeCard` PNG + an emoji-grid text + a **"challenge a friend"** deep link. Sharing is the whole funnel.
- **"Quirky Daily" combined result** — one share for the day: `Quirky 6/8 ✅` across all dailies, plus a completion meter on the hub ("3/8 done today"). Drives cross-app play.
- **Achievements & richer streaks** — badges (first win, 7/30/100-day streaks, all-8-in-a-day), a streak-freeze. Retention.
- **Social proof** — "X% of players solved today's" via the existing `/track` aggregate. Cheap, powerful.
- **PWA install prompt + daily push** — "your puzzles are ready." The single biggest retention lever for daily games.
- **SEO system** — JSON-LD (`WebApplication`, `FAQPage`), evergreen tips content per game, complete sitemap, OG images, fast Lighthouse. Organic is free traffic that compounds.
- **More languages** — we already have EN + HK-Cantonese + Simplified. Adding **JP, KR, ES, PT, FR** roughly multiplies addressable audience for daily games; the i18n system already supports it (add `data/i18n/<locale>.js` + a switcher entry).
- **Seasonal events** — Halloween/Lunar-New-Year skins + themed puzzles (Lunar New Year especially, given our CJK reach).
- **Embeddable widget** — a game embeddable on other sites → backlinks + referral traffic.

---

## 8. Content expansion (existing apps — quick wins)

- **Vibe Check:** +5–10 new quizzes (data-only; highest ROI).
- **Skyline:** +30 cities (hand-authored landmark silhouettes in `landmarks.js`).
- **Great Circle:** widen the airport pool; add more `FACTS`.
- **Ticker Tape:** +companies (keep charts approximate/for-fun; keep the "not advice" disclaimer).
- **Cosmic:** deepen horoscope pools + compatibility readings (locale-keyed, per the existing pattern).

---

## 9. The quality bar (every deliverable)

- **3 locales, native voice.** EN, HK Cantonese 口語, mainland Simplified — transcreated, not literal. Keys identical across locales (the i18n test fails otherwise).
- **`node test/i18n.test.js` stays green** (key parity, placeholder preservation, no stale-brand strings like "Orbit"/"QuickRound"/"快局").
- **Analytics wired** (`open` is automatic; add start/finish/share).
- **Share** (emoji text + `makeCard` PNG) and **hub card** + **sitemap** + **OG image** + **SW `CORE` entry** (+ `VERSION` bump).
- **Accessibility** (aria-labels, keyboard, contrast) and **performance** (no heavy deps; lazy-load anything large; Lighthouse 95+).
- **Runs on `file://`** and deployed, unchanged.

---

## 10. Suggested build order

1. **Countryle** + **Quirky Connections** (two highest-virality dailies) — reuse `geo.js` for the first.
2. **Universal share + "Quirky Daily" combined result + achievements** (growth multiplier on everything).
3. **SEO system** (JSON-LD + tips content + sitemap + OG) across all apps.
4. **3–4 utilities** (tip/unit/currency/QR/password) for compounding search traffic.
5. **Rankle**, **Emoji Movie**, **Lingle** (more dailies).
6. **More languages** (JP/KR/ES) once the game set is bigger.
7. **Content expansion** (§8) continuously.

Ship incrementally — each app is independently deployable. Prefer **more small, complete, shareable dailies** over a few big ones. When in doubt, optimize for: *would someone screenshot this and post it?*
