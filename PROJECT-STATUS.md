# Quirky — project status (resume here)

_Last synced: 2026-08-24 (APP session). Repo: `~/Developer/quirky` · **LIVE at https://quirky.gg** (playorbit.pages.dev 301s to it)._

Brand: **Quirky / 奇趣** · tagline "Something new every day." (繁 日日都有新奇趣 · 簡 每天都有新奇趣) · mark = 4-shape (amber/teal/coral/violet, one tilted).

> ⚠️ **Never find/replace or sweep `vendor/`** — it's third-party (three.js `OrbitControls`). It contains `orbit` tokens that are functional control-type keys, NOT the brand. Renaming them breaks the globe on Great Circle **silently**. "Eliminate all Orbit" means app code only; `vendor/` is off-limits.

---

## ✅ DONE (app is launch-ready)
- 8 apps + hub; full i18n **EN + HK Cantonese 口語 + mainland 簡**; all content transcreated
- Rebrand **Orbit → QuickRound → Quirky** complete, incl. **internal namespace rename** `window.Orbit → window.Quirky`, storage `orbit: → quirky:`, event `quirky:languagechange`, cookie `quirky_ads`, SW `quirky-v32`, folder `~/Developer/quirky`. Verified live, no console errors, i18n regression test green. **No "Orbit"/"QuickRound" anywhere** except the astronomy word (kept) and the string `playorbit.pages.dev` (Phase B).
- 4-shape mark on favicon, header, hero, share cards, PWA icons, 9 OG images
- Tracking LIVE: anonymous uid + event beacons → `/track` → **Mixpanel** (product analytics) AND **Grafana Cloud Loki** (raw logs, `{source="quirky"}`) — both verified receiving; `/track` + `/stats` (KV counter) deployed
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
`pickDaily` shuffles once with a fixed seed and indexes by day number, so a pool of N repeats on day N+1. Deepened 2026-08-25: stargaze 18→30, telepathy 20→40, connections 25→40. Remaining shallowest: **takes 30**, then rewind 55, babel 63. Rankle's 15 is NOT a cycle (draws 10 of 15 per day over 1502 item pairs) — leave it. Pools are append-only: challenge links encode a day number that resolves into these arrays, so never reorder.

## ✅ GO-LIVE COMPLETE (2026-08-24): quirky.gg bought, DNS live, atomic deploy verified (5/5) — canonical swap + 301 middleware + counter reset. 23 apps / 15 dailies live — count derived from common/config.js registry, reconcile there not here (SW version: ground truth is sw.js, not this doc):  + Telepathy (link-native), Wrapped (monthly recap, ships Sept 1), hub RESTRUCTURE (Today-at-Quirky fold, first-run state), sitewide accent-color fix; earlier:  + Push (push-your-luck), Takes (daily tier list + challenge links), Freehand (draw-the-country); earlier:  + Stargaze; Skyline 60 cities; GC 386 airports; Babel 63 langs; 6 quizzes; universal share cards; Atlas pipeline in-repo. Earlier:  originals + Connections, Rankle, Plot Twist, Life in Weeks, Fair Split, Babel, Rewind, Atlas, Reflex; +2 quizzes, +10 Connections boards/locale, +4 Rankle categories, hub share-my-day + PWA install prompt + badge case.

## ⏭️ PHASE B — after quirky.gg is bought + DNS live (APP session does this SOLO, no setup)
1. **developer-7e (domain session):** DNS + attach `quirky.gg` to the playorbit project + redirect from pages.dev.
2. **APP session (me):** run `scripts/domain-swap.sh` (swaps all 20 `playorbit.pages.dev → quirky.gg` strings — READY), bump SW, redeploy, verify.
3. **Campaign:** swap post-body links → quirky.gg, then publish (after Ryan's per-post review — never auto).
4. **Ryan:** AdSense = WAIT for more traffic (his call, 2026-08-25). BC/PIPEDA line on legal pages: still awaiting his accuracy confirmation.

---

## 📧 hello@quirky.gg LIVE (CF Email Routing → Gmail; verified + rule active 2026-08-25)

## ⏸️ PARKED (Ryan will return to it)
- **Fable expansion:** `FABLE-EXPANSION-PROMPT.md` is written (self-contained: 5 tasks + ~12 new games + ~12 tools + growth ideas + the "how to add an app" recipe). **Not yet pushed to GitHub.** Decision pending: run Fable *here* (personal account, against local repo — no push needed) vs push to a **private GitHub repo** for another machine. Note: running Fable on a *corporate* Claude account exposes the work to that org (opsec).
- GitHub backup LIVE: private github.com/ryanzhxu/quirky (all history; backup only — deploys stay wrangler direct-upload). RULE: `git push` after every deploy.

## Owner cheat-sheet
| Lane | Session | Now |
|---|---|---|
| 🛠️ APP | this session | done; standing by for domain → runs Phase B solo; can redeploy after you bind KV |
| 🌐 DOMAIN | developer-7e | waiting on purchase → DNS + attach quirky.gg |
| 📣 CAMPAIGN | threads-autoposter-39 | Ryan refining drafts/clips; link swap + publish in Phase B |
