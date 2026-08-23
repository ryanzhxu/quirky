# Quirky — project status (resume here)

_Last synced: 2026-08-23 (APP session). Repo: `~/Developer/quirky` · Live (temp): https://playorbit.pages.dev → moving to **quirky.gg**._

Brand: **Quirky / 奇趣** · tagline "Something new every day." (繁 日日都有新奇趣 · 簡 每天都有新奇趣) · mark = 4-shape (amber/teal/coral/violet, one tilted).

---

## ✅ DONE (app is launch-ready)
- 8 apps + hub; full i18n **EN + HK Cantonese 口語 + mainland 簡**; all content transcreated
- Rebrand **Orbit → QuickRound → Quirky** complete, incl. **internal namespace rename** `window.Orbit → window.Quirky`, storage `orbit: → quirky:`, event `quirky:languagechange`, cookie `quirky_ads`, SW `quirky-v32`, folder `~/Developer/quirky`. Verified live, no console errors, i18n regression test green. **No "Orbit"/"QuickRound" anywhere** except the astronomy word (kept) and the string `playorbit.pages.dev` (Phase B).
- 4-shape mark on favicon, header, hero, share cards, PWA icons, 9 OG images
- Tracking wired: anonymous uid + event beacons → `/track` → **Mixpanel** (token set & live on the playorbit project); `/track` + `/stats` Functions deployed
- Regression test (`node test/i18n.test.js`) + logging (`Quirky.log`, global error catch)
- Campaign (threads-autoposter-39): 21 clips re-rendered Quirky/4-shape, 18 posts audited clean, **26 promo clips hosted** at `playorbit.pages.dev/promo/…`

---

## 🟢 DECISION (to keep Phase B hands-off): KEEP the `playorbit` Cloudflare project
Attach **quirky.gg to the existing playorbit project** (do NOT create a new one). A new project would need `STRIPE_SECRET_KEY` re-added by Ryan (blocks solo Phase B). The project name is dashboard-only — **users only ever see quirky.gg**. Reverses the earlier "rename the project" plan for this reason.

---

## 🟡 SETTLE NOW — unblocked by the domain (mostly one-time dashboard clicks)
1. **KV traffic counter — needs ONE dashboard binding.** Namespace already created:
   `COUNTER` = id **`a4bc3f2495e4442ebabe56bdfa80a32a`**.
   Bind it: CF dashboard → **Workers & Pages → playorbit → Settings → Functions → KV namespace bindings → add `COUNTER` → that namespace → Save**, then redeploy (or ping APP session to redeploy). → `playorbit.pages.dev/stats` goes live.
   ⚠️ Do NOT use a `wrangler.toml` for this — it breaks the Pages Functions bundle (`node:stream` error). Dashboard binding only.
2. **Mixpanel** — confirm events are landing: Mixpanel → Live view (test events already sent: `setup-test`, `kv-test`, `heal`).
3. **Cloudflare Web Analytics** — optional one-click toggle (Mixpanel + counter already cover traffic).
4. **Stripe** — rename the "remove ads" product to **Quirky** (dashboard-only; buyer-facing).
5. **Meta** — click **"Add"** on `threads_manage_replies` in the app dashboard (so the autoposter can OAuth/publish later).

---

## 🔴 THE ONE BLOCKER: buy `quirky.gg`

## ⏭️ PHASE B — after quirky.gg is bought + DNS live (APP session does this SOLO, no setup)
1. **developer-7e (domain session):** DNS + attach `quirky.gg` to the playorbit project + redirect from pages.dev.
2. **APP session (me):** swap the **20 `playorbit.pages.dev` → `quirky.gg`** strings (config BASE_URL, sitemap, robots, 8 canonicals), redeploy, verify. *(Script is trivial; ready to run the moment DNS resolves.)*
3. **Campaign:** swap post-body links → quirky.gg, then publish (after Ryan's per-post review — never auto).
4. **Ryan:** apply to **AdSense** with quirky.gg (needs the live domain).

---

## ⏸️ PARKED (Ryan will return to it)
- **Fable expansion:** `FABLE-EXPANSION-PROMPT.md` is written (self-contained: 5 tasks + ~12 new games + ~12 tools + growth ideas + the "how to add an app" recipe). **Not yet pushed to GitHub.** Decision pending: run Fable *here* (personal account, against local repo — no push needed) vs push to a **private GitHub repo** for another machine. Note: running Fable on a *corporate* Claude account exposes the work to that org (opsec).
- Local git repo initialized + rename committed; **no remote yet**.

## Owner cheat-sheet
| Lane | Session | Now |
|---|---|---|
| 🛠️ APP | this session | done; standing by for domain → runs Phase B solo; can redeploy after you bind KV |
| 🌐 DOMAIN | developer-7e | waiting on purchase → DNS + attach quirky.gg |
| 📣 CAMPAIGN | threads-autoposter-39 | Ryan refining drafts/clips; link swap + publish in Phase B |
