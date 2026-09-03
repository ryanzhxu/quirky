# AUTOPILOT.md — autobuild descriptor for Quirky

Read this every pass, together with `CLAUDE.md` (the architecture rules, which
outrank everything here) and `.autobuild/PROGRESS.md` (what earlier passes did).

## Goal

Keep making Quirky a deeper, more correct, more genuinely multilingual daily-games
hub — without ever breaking the no-build-step, pure-client-side architecture.
Content depth and factual correctness beat new features: an existing game whose
puzzles repeat in a week, or whose Chinese reads like machine translation, costs
more players than a missing game does.

## Value ranking (what "highest-value" means here)

1. **Fix a reproducible correctness bug** in shipped behaviour. Add or extend a
   test that fails first, then make it pass.
   - Known open bug: `common/storage.js` `DAILY_APPS` lists 16 ids, but the
     registry has 18 apps with `daily: true`. `chroma` and `nonogram` are
     missing, so they never count toward the daily streak. Verify before fixing.
2. **Deepen a dataset that is thin enough to repeat.** Rounds-per-day divided
   into pool size is the measure.
   - `data/bluff.js` is the thinnest: 5 rounds are consumed per day, so a round
     recurs roughly every pool-size/5 days. **Target ~100 rounds, then STOP and
     move to item 3.** At 100 a round comes back about every 20 days, which is
     enough; grinding past that buys little while four apps stay invisible to
     an entire locale. Add ~10 rounds per pass, all four locales, following the
     content rules in that file's header comment.
   - **Before adding rounds, list the topics and lies already in the pool and
     avoid them.** A pass that skipped this re-added five myths that were
     already there, one of them byte-identical. The data test now fails on a
     repeated topic or a repeated lie, so a pass that skips the check will not
     land — but reading first is faster than being rejected.
3. **Close an `i18nGaps` entry.** `quiz`, `plottwist`, `takes` and `telepathy`
   are hidden in zh-tw for want of a dataset. Transcreating one makes a whole
   app appear for an entire locale. Do it in tranches; only delete the
   `i18nGaps` entry when that locale's dataset is complete.
4. **Read existing Chinese content as a native reader would** and fix register,
   fairness or factual currency. Automated checks cannot judge these — see the
   note in CLAUDE.md. Past misses: hints naming their own answer, a phased-out
   school subject, Cantonese leaking into Mandarin.
5. **A real, measured a11y / SEO / performance fix.** Not a speculative one.
6. **Delete code your own change orphaned.** Never pre-existing dead code.

## Protected paths — NEVER modify

- `vendor/**` — third party. Never sweep, never find/replace (see CLAUDE.md).
- `functions/**` — Cloudflare Pages Functions. Server behaviour and secrets.
- `promo/**` — gitignored campaign assets.
- `.autobuild/**` beyond appending to `PROGRESS.md` and writing `MILESTONE.md`.
- The `Quirky.config` object at the top of `common/config.js` — brand,
  `BASE_URL`, `ADSENSE_*`, `REMOVE_ADS_PAYMENT_LINK`, `CONTACT_EMAIL`. These are
  business decisions. **Adding an app to the `Quirky.apps` registry lower in the
  same file is allowed and expected.**

## Constraints

- **Never deploy.** No `wrangler`, no `pages deploy`. Committing and pushing to
  GitHub is backup only and publishes nothing. Deploying is a human action.
- **No build step, ever.** Plain HTML + CSS + vanilla JS, classic scripts only.
  Every page must still work when opened as a `file://` double-click.
- **No new dependencies.** `package.json` exists only to run `npm test`.
- **Four locales or nothing.** Any new user-facing string needs `en`, `zh-tw`,
  `zh-hk` and `zh-cn`, with identical keys and identical `{placeholders}`.
  Transcreate, never translate. zh-hk is Cantonese 口語; zh-tw is Taiwan
  Mandarin; they are different languages and must not be copied across.
- **Bump `VERSION` in `sw.js`** in any pass that touches `data/`, `common/`,
  `apps/`, or a root HTML file. Those are cache-first, so without a bump the
  change never reaches a returning visitor. Only `test/` and `scripts/` changes
  are exempt.
- **Never invent a fact.** If a statement cannot be confidently verified, do not
  ship it. Prefer durable facts over current ones — nothing that needs an annual
  re-check. A wrong "true" statement is the worst bug this repo can ship.
- **A new app must be registered everywhere it is referenced**: `Quirky.apps`,
  `DAILY_APPS` if daily, the hub's hardcoded "Everything" grid, `sitemap.xml`,
  `sw.js`, all four dictionaries, and its own `og.png` via
  `node scripts/og-gen.js <id>`.
- One logical change per pass. Keep the diff small and reviewable.
- If a change needs a judgment only Ryan should make (pricing, branding, ads,
  anything outward-facing), skip it and say why in PROGRESS.md.

## Machine config (read by autobuild.sh — keep exact key = value format)

```autobuild
verify = npm test
gate = direct
notify = gh issue create --title "{title}" --body "{body}"
branch_prefix = autobuild
email_to = ryanxu.dev@gmail.com
email_cmd = curl -s -X POST https://api.resend.com/emails -H "Authorization: Bearer $RESEND_API_KEY" -H "Content-Type: application/json" -d "$(jq -n --arg to "$AB_TO" --arg s "$AB_SUBJECT" --arg b "$(cat)" '{from:"onboarding@resend.dev",to:$to,subject:$s,text:$b}')"
```

`gate = direct` is deliberate: this repo has **no CI and no PR checks**, so a PR
gate would wait on nothing and then discard the change as if it had failed.
Pushing to `main` here reaches the private GitHub backup only — the live site is
deployed by hand, so nothing an autobuild pass writes can reach quirky.gg.
