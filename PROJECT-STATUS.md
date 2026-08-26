# Quirky — project status (resume here)

_Last synced: 2026-08-24 (APP session). Repo: `~/Developer/quirky` · **LIVE at https://quirky.gg** (playorbit.pages.dev 301s to it)._

Brand: **Quirky / 奇趣** · tagline "Something new every day." (繁 日日都有新奇趣 · 簡 每天都有新奇趣) · mark = 4-shape (amber/teal/coral/violet, one tilted).

> ⚠️ **Never find/replace or sweep `vendor/`** — it's third-party (three.js `OrbitControls`). It contains `orbit` tokens that are functional control-type keys, NOT the brand. Renaming them breaks the globe on Great Circle **silently**. "Eliminate all Orbit" means app code only; `vendor/` is off-limits.

---

## ✅ DONE (app is launch-ready)
- 8 apps + hub; full i18n **EN + HK Cantonese 口語 + mainland 簡**; all content transcreated
- Rebrand **Orbit → QuickRound → Quirky** complete, incl. **internal namespace rename** `window.Orbit → window.Quirky`, storage `orbit: → quirky:`, event `quirky:languagechange`, cookie `quirky_ads`, SW `quirky-v32`, folder `~/Developer/quirky`. Verified live, no console errors, i18n regression test green. **No "Orbit"/"QuickRound" anywhere** except the astronomy word (kept) and the string `playorbit.pages.dev` (Phase B).
- 4-shape mark on favicon, header, hero, share cards, PWA icons, 9 OG images
- Tracking LIVE: anonymous uid + event beacons → `/track` → **Mixpanel** (product analytics) AND **Grafana Cloud Loki** (raw logs, `{source="quirky"}`) — both verified receiving; `/track` + `/stats` deployed. `/stats` shows all-time + today, per-game tables, top-game chips, the Threads posting-plan feed, and a **7/30/90-day daily-traffic history chart** (SVG line+area, edge-cached at Cache API for closed days so auto-refresh does not blow the KV read budget).
- Regression test (`node test/i18n.test.js`) + logging (`Quirky.log`, global error catch)
- Campaign (threads-autoposter-39): 21 clips re-rendered Quirky/4-shape, 18 posts audited clean, **26 promo clips hosted** at `playorbit.pages.dev/promo/…`

---

## 🟢 DECISION (to keep Phase B hands-off): KEEP the `playorbit` Cloudflare project
Attach **quirky.gg to the existing playorbit project** (do NOT create a new one). A new project would need `STRIPE_SECRET_KEY` re-added by Ryan (blocks solo Phase B). The project name is dashboard-only — **users only ever see quirky.gg**. Reverses the earlier "rename the project" plan for this reason.

---

## ✅ SETTLE-NOW LIST — COMPLETE (all unblocked-by-domain items done)
1. ~~KV traffic counter~~ ✅ LIVE at `/stats` (KV `COUNTER` bound via API; verified counting). Optional: set a `STATS_KEY` to make it private; reset to 0 before launch.
2. **Mixpanel** — confirm events are landing: Mixpanel → Live view (test events already sent: `setup-test`, `kv-test`, `heal`).
3. **Cloudflare Web Analytics** — OPTIONAL, skippable (Mixpanel + `/stats` counter already cover traffic).
4. ~~Stripe product rename~~ ✅ DONE by APP session via API ("Quirky — Remove Ads (lifetime)").
5. ~~Meta `threads_manage_replies`~~ ✅ DONE (now "ready for testing"; added to App Review).

---

## 📅 DAILY CONTENT DEPTH (days before a daily repeats) — check before adding an app; a short pool churns users faster than a missing game
`pickDaily` shuffles once with a fixed seed and indexes by day number, so a pool of N repeats on day N+1. Deepened 2026-08-25: stargaze 18→30, telepathy 20→40, connections 25→40. Remaining shallowest: **takes 30**, then rewind 55, babel 63. Rankle's 15 is NOT a cycle (draws 10 of 15 per day over 1502 item pairs) — leave it.

⚠️ **APPENDING TO A POOL REMAPS EVERY DAY.** An earlier version of this line said appends were safe. They are not, and the mistake shipped. `seededShuffle` runs Fisher-Yates over the WHOLE array, so changing its length changes every swap: measured over the next 60 days, the 25→40 connections append left **1 day** on its original puzzle. Consequences, in order of severity:
1. ~~Outstanding challenge links silently resolved to a *different* board while still applying the sender's answers positionally — corrupt, not broken.~~ **Fixed**: telepathy/takes links are now v2 and carry the board's index, so resolution never touches the mapping function. `test/link.test.js` guards it. v1 links still decode and still drift; there are ≈none in the wild.
2. Players' day→puzzle assignments still shift on every append (invisible for the 12 non-link games — a player only ever sees today's puzzle and holds no stored reference — but it can re-show a puzzle sooner than the cycle implies).

Optional, NOT done, worth it only if (2) starts mattering: index pool-cycling games sequentially off a per-game `LAUNCH_DAY` (`idx = (dayNumber − LAUNCH_DAY) % N` over the raw array). That preserves assignments up to the first wrap and makes pool depth = repeat cycle literally true. It touches 14 apps for a cosmetic gain, so it was deliberately deferred rather than forgotten (both sessions agreed, 2026-08-25).

**Trigger to revisit — build it when we ship any feature that lets a PAST day be looked back up.** Archives, replay, a "puzzle #N" permalink, or anything comparing your result to a specific past number. NOT triggered by merely displaying a number: `#N` is the *day* number, already shown in ~6 apps and baked into Takes/Telepathy share-card PNGs, and it is identical for everyone playing that day, so a remap cannot desync two live players. It only becomes user-visible when the number can be used to fetch content back.

## ✅ GO-LIVE COMPLETE (2026-08-24): quirky.gg bought, DNS live, atomic deploy verified (5/5) — canonical swap + 301 middleware + counter reset. 23 apps / 15 dailies live — count derived from common/config.js registry, reconcile there not here (SW version: ground truth is sw.js, not this doc):  + Telepathy (link-native), Wrapped (monthly recap, ships Sept 1), hub RESTRUCTURE (Today-at-Quirky fold, first-run state), sitewide accent-color fix; earlier:  + Push (push-your-luck), Takes (daily tier list + challenge links), Freehand (draw-the-country); earlier:  + Stargaze; Skyline 60 cities; GC 386 airports; Babel 63 langs; 6 quizzes; universal share cards; Atlas pipeline in-repo. Earlier:  originals + Connections, Rankle, Plot Twist, Life in Weeks, Fair Split, Babel, Rewind, Atlas, Reflex; +2 quizzes, +10 Connections boards/locale, +4 Rankle categories, hub share-my-day + PWA install prompt + badge case.

## ⏭️ PHASE B — after quirky.gg is bought + DNS live (APP session does this SOLO, no setup)
1. **developer-7e (domain session):** DNS + attach `quirky.gg` to the playorbit project + redirect from pages.dev.
2. **APP session (me):** run `scripts/domain-swap.sh` (swaps all 20 `playorbit.pages.dev → quirky.gg` strings — READY), bump SW, redeploy, verify.
3. **Campaign:** swap post-body links → quirky.gg, then publish (after Ryan's per-post review — never auto).
4. **Ryan:** AdSense = WAIT for more traffic (his call, 2026-08-25). BC/PIPEDA line on legal pages: still awaiting his accuracy confirmation.

---

## 📧 hello@quirky.gg LIVE (CF Email Routing → Gmail; verified + rule active 2026-08-25)

## 🆕 2026-08-26 — catalogue trim + popularity ranking
- **Retired the three utility tools** (FIRE Lab, Life in Weeks, Fair Split): single-purpose calculators with no daily hook. Removed everywhere incl. `data/currencies.js`; their URLs **301 to the hub**. **20 apps / 15 dailies.** Reflex, Wrapped, Glow-Up, Vibe Check, Pulse deliberately kept.
- **Hub lineup is popularity-weighted**: 2 of 3 slots from a PROVEN pool, 1 discovery slot. Proven is seeded editorially (`tier: 1` in the registry — connections, rankle, plottwist, takes, atlas, rewind) and **auto-upgrades to live traffic** once `/api/popular` reports `sampled:true` (needs 5+ apps at ≥25 opens). The catalogue grid reorders by traffic under the same gate.
- `/api/popular` returns **order only, never counts** — traffic figures stay behind key-gated `/stats`.
- ⚠️ **Cache rule corrected — the old one was wrong.** Assets are served `max-age=14400`, and `cache.add()` fetches *through* the HTTP cache, so a `VERSION` bump could repopulate the new SW cache with 4-hour-old files. SW install now uses `Request(url, {cache:"reload"})`. **A VERSION bump alone was never sufficient.**
- Docs fixed: `CLAUDE.md` (pointed `cd` at the long-renamed `~/Developer/orbit`, claimed playorbit.pages.dev), `vendor/README.md` (claimed the folder was empty while holding globe.gl).
- **Known stale:** `README.md` is still Orbit-era (title, 8-app table, `window.Orbit`, describes shipped features as unbuilt). Untouched pending a decision on whether it's worth maintaining.

## 📜 Handoff addenda (quirky-ac closed 2026-08-25; APP session inherits)
- **STATS_KEY: CLOSED by Ryan** — he's the only accessor; do not reopen unless he does.
- **Threads queue: one invented detail** — a queued Great Circle post says "i fly a lot"; Ryan must confirm or strike before it fires.
- **Rankle's pool of 15 is NOT a cycle** (10-of-15 categories/day over 1502 pairs) — do not "deepen" it. Shallowest real cycles: takes 30, rewind 55, babel 63.
- **Chinese content needs a human-equivalent READ on every wave** — the suites verify script/punctuation/parity, never fairness, factual currency, or register. Tonight's read caught: zh hints naming their own constellation (free answers), 馭者座/御夫座 self-disagreement, a phased-out DSE subject (通識→公民科), Cantonese leaking into a Mandarin line. None was machine-catchable.
- **Supply is not the constraint.** The strategy pass measured zero game cards above the fold pre-Front-Door (first card 4.3 screens deep). Before adding a 16th daily, check hub routing metrics instead.
- e2e rule: truthiness-guard every comparison — undefined===undefined passes vacuously.

## ⏸️ PARKED (Ryan will return to it)
- **Fable expansion:** `FABLE-EXPANSION-PROMPT.md` is written (self-contained: 5 tasks + ~12 new games + ~12 tools + growth ideas + the "how to add an app" recipe). **Not yet pushed to GitHub.** Decision pending: run Fable *here* (personal account, against local repo — no push needed) vs push to a **private GitHub repo** for another machine. Note: running Fable on a *corporate* Claude account exposes the work to that org (opsec).
- GitHub backup LIVE: private github.com/ryanzhxu/quirky (all history; backup only — deploys stay wrangler direct-upload). RULE: `git push` after every deploy.

## Owner cheat-sheet
| Lane | Session | Now |
|---|---|---|
| 🛠️ APP | this session | done; standing by for domain → runs Phase B solo; can redeploy after you bind KV |
| 🌐 DOMAIN | developer-7e | waiting on purchase → DNS + attach quirky.gg |
| 📣 CAMPAIGN | threads-autoposter-39 | Ryan refining drafts/clips; link swap + publish in Phase B |
