# AUTOPILOT.md — autobuild descriptor for THIS repo

Campaign started 2026-09-08 by Ryan's explicit instruction: implement the
remaining brainstormed game ideas overnight, push each one, but do NOT make
any of them visible on the live site yet. Supersedes the previous campaign's
goal (dataset-deepening / i18nGaps closure) recorded in `.autobuild/PROGRESS.md`
above the "NEW CAMPAIGN" marker — that goal is done; ignore those older entries
as history, not current instructions.

## ⚠️ Deploy reality check (this changed since the last campaign)

**A push to `main` now deploys live within ~40 seconds.**
`.github/workflows/deploy.yml` runs `npm test` then `wrangler pages deploy` on
every push to `main` — confirmed repeatedly tonight. The previous version of
this file said pushing was "backup only and publishes nothing" — that was true
before this Action existed and is **no longer true**. Do not believe that claim
if you see it anywhere else (old memory, old docs).

This means: **"don't show it yet" is enforced ENTIRELY by NOT registering the
app** (see below), not by anything about the push itself. A pushed-but-
unregistered app's files ARE live and fetchable at their direct URL — nobody
will find them (not linked from the hub, not in `sitemap.xml`, not indexed),
but do not treat that as a security boundary, only as "not shown."

## Goal — CAMPAIGN 3, opened 2026-09-10 by Ryan, SUPERSEDES the goal below

> "keep brainstorming, doing thorough research, and think on extremely
> addictive and interesting games that people would want to play. For example,
> wordle, flappy birds. **do not over complicate the game, be very simple and
> stupid.** if some **mmo traits** can be added, that'd be excellent."
> — Ryan, 2026-09-10, run until 18:00 local.

**Read `.autobuild/ADDICTIVE_IDEAS.md`, not `GAME_IDEAS.md`.** Campaign 2's
list is exhausted (only Escape #22 was ever left, and Streakline is parked
under "## Needs human"). ADDICTIVE_IDEAS.md carries the research pass behind
this brief and a ranked build order. Its §3 is load-bearing: **an MMO trait
ships only if it is TRUE.** "Same world day for everyone" is true and derives
from `common/daily.js`. A live player count, a global leaderboard or a crowd
percentage would be fabricated and is forbidden by the same standing rule that
governs dataset facts.

The two genres this campaign exists to fill, because the catalog has zero of
each: **idle/incremental** (numbers go up, offline accrual) and **persistent
character/world**. Everything shipped so far is a once-a-day-then-done ritual;
the target behaviour here is "again."

Everything else about the process is unchanged from Campaign 2: one app per
pass, build it completely (files, dataset only if genuinely needed, all 4
locales, tests), verify, commit, push — but do **NOT** register it anywhere
that makes it visible or reachable from the live site. Ryan reviews and
releases in a batch later, by hand. The 20 apps Campaign 2 built are still
sitting unregistered awaiting that review; this campaign adds to that queue
rather than changing the release policy.

## Goal — CAMPAIGN 2 (CLOSED, kept as history only)

Implement game ideas from `.autobuild/GAME_IDEAS.md` (31 brainstormed
concepts; 3 already shipped: Would You Rather `wyr`, Sequence `sequence`,
Numberline `numberline` — check `apps/` and this file's "Buildable ideas"
list below before picking one, never re-implement a shipped or
already-attempted-and-parked idea). One app per pass. Build it completely
(files, dataset if needed, all 4 locales, tests), verify, commit, push —
but do **NOT** register it anywhere that makes it visible or reachable from
the live site. Ryan reviews and releases in a batch later, by hand.

**Study the four already-shipped apps as your reference implementations
before building anything**: `apps/chroma/` (zero-content-cost design,
JS-timed-not-CSS-animation flash pattern), `apps/sequence/` (daily
determinism via `common/daily.js`, synthesized audio via Web Audio,
prefix-growing pattern), `apps/wyr/` (curated content dataset shape,
honesty-first "no fabricated statistics" pattern, `?p=` friend-share query
param instead of a link codec), `apps/numberline/` (exact-arithmetic /
no-eval engine, empirically-proven daily generation, standalone Node
verify script folded into `npm test`). Match their code style, IIFE
structure, and the way they call `Quirky.ui.initChrome`,
`Quirky.storage.markDailyDone`/`recordResult`, and `Quirky.share.shareResult`.

## "Don't show it yet" — the exact mechanism

An app is invisible on the live site if and only if it is **absent** from:
- `common/config.js`'s `Quirky.apps` registry
- `index.html`'s hub "Everything" grid (hardcoded cards)
- `common/storage.js`'s `DAILY_APPS` array
- `sitemap.xml`

**These four files/lists are PROTECTED — never add an entry to them in this
campaign.** (`sw.js` is also left alone: `scripts/og-gen.js` needs a registry
entry to generate `og.png` anyway, so that step naturally can't happen yet
either — don't try, don't stub it.) Everything else about building the app is
normal: write real files, write real content, write real tests, ship
something Ryan could register with a two-line diff later.

## Buildable ideas — 20 are yours; 7 are explicitly NOT (read before picking)

Pull the concept and mechanic description straight from
`.autobuild/GAME_IDEAS.md` by its number below. Assign it a fixed lowercase
`id` (kebab-case, matching the existing `wyr`/`numberline` style), an unused
emoji and accent hex (check ALL of `common/config.js` — 25 apps now, not 22 —
plus the three prior-pass warnings: Sequence/WYR/Numberline all independently
picked `#3b82f6` before I caught it by hand; you have no orchestrator
catching that for you this time, so check the full existing list yourself).

**Build these, roughly in this priority order** (matches the ranking already
worked out in GAME_IDEAS.md's "Running top-picks", adjusted for what's
shipped):
1. Price Check (#27)
2. Codebreak (#10)
3. Latin Square (#18)
4. Compatibility (#9) — reuses ~half of Telepathy's data model, read
   `apps/telepathy/app.js` and `data/telepathy.js` first
5. Sorter (#26)
6. Trivia Sprint (#28)
7. Earworm (#1) — use synthesized Web Audio tones (public-domain melody or
   generated intervals), NOT a licensed audio clip; see `apps/sequence/app.js`
   for the existing synth pattern to copy
8. Riddler (#3)
9. Firstline (#4)
10. Roast Card (#8) — kind/comedic tone per GAME_IDEAS.md's notes, on-device
    only, no upload, same privacy posture as `apps/glowup`
11. Pathfinder (#11)
12. Grid Detective (#13) — extends Chroma's odd-one-out mechanic; stay
    abstract/procedural, no real image assets
13. Snap Caption (#15) — user-supplied photo via canvas, on-device only
14. Almanac (#17)
15. Tactics (#12) — chess puzzle; heaviest build here (board renderer +
    legal-move validation), do this one later in the run once the pattern is
    warmed up, not first
16. Tier List (#20), Streakline (#5), Runway (#23) — **all three originally
    wanted live crowd/vote data.** Do NOT build a new backend for this: `wyr`'s
    own header explains why (`functions/track.js`'s KV write budget is already
    at its documented ceiling). Ship the same fix `wyr` shipped instead — an
    honestly-labeled editorial hunch/estimate, never a fabricated live number,
    with `est`+`source` allowed together only when citing a real published
    poll. Read `apps/wyr/app.js` and `data/wyr.js`'s file header before
    building any of these three.
17. Capsule (#29) — the delayed-gratification one (write today, sealed until
    a future date). Note it has NO daily puzzle/determinism — that's fine,
    it's deliberately a different retention mechanic; don't force
    `common/daily.js` seeding onto something that isn't a daily puzzle.
18. Bracket (#30) — multi-day tournament; also has no daily-seed shape, same
    note as Capsule.
19. Escape (#22) — lowest priority of the buildable set (GAME_IDEAS.md flags
    it as the most labor-intensive to author per-puzzle). Fine to leave for
    last, or to explicitly park under "Needs human" if the run is winding
    down and this would be the only thing left — a single bespoke scenario
    beats none, but don't burn the whole budget authoring content for one app.

**Do NOT build these 7 — park them under "## Needs human" in PROGRESS.md the
first time you'd otherwise pick one, and move on:**
- **Wager (#6)** — explicitly flagged architectural, not bounded; touches
  `storage.js` broadly, cross-cutting.
- **Duet (#7)** — a wrapper mechanic bolted onto *existing* apps
  (Connections/Rankle/Bluff), not a self-contained new app; would require
  touching those apps' own files, which breaks the confinement rule below.
- **Signal (#14)** — the only true co-op idea, explicitly flagged
  highest-novelty/highest-risk, needs a real design conversation with Ryan.
- **Tally (#16)** — a retention *layer* across all existing apps, not a new
  app; touches `storage.js`/hub rendering broadly.
- **Mini-crossword (#19)** — explicitly flagged: needs a real *different* grid
  mechanic for CJK (intersecting characters, not letters), not a translation.
  A genuine unsolved design problem, not an implementation task.
- **Tilt (#24)** — explicitly flagged against: gyroscope-only input has no
  accessible fallback and no clean desktop story.
- **Pull (#31)** — a cosmetic layer bolted onto every existing app's
  completion flow, not a self-contained new app.

## Confinement — same discipline as the last three apps, no exceptions

A pass may create/edit **only**:
- `apps/<new-id>/*` (new files only — never edit an existing app's directory)
- `data/<new-id>.js` (only if the idea genuinely needs a curated content
  dataset — several of these, like Codebreak/Latin Square/Sorter, need none,
  matching Chroma/Sequence/Numberline's "zero content cost" pattern; don't
  invent a dataset file an idea doesn't need)
- `data/i18n/{en,zh-tw,zh-hk,zh-cn}.js` — add your app's new top-level key
  block (e.g. `pc: {...}` for Price Check) and its `apps.<id>` entry directly,
  the same shape already in those files for `sq`/`wy`/`nl`. **No staging file
  needed this time** — the pilot wave's `i18n.pending.js` dance existed only
  because three builds ran in *parallel* and would have write-raced on a
  shared file; this campaign runs passes one at a time, sequentially, so
  direct edits are safe. Write all 4 locales for real (transcreate, don't
  machine-translate) — flag in PROGRESS.md that zh content (zh-tw especially)
  still needs Ryan's human read before release, same standing note as the
  first three apps.
- `test/data.test.js` — append one new `[<id>] ...` integrity block for your
  app's dataset, following the existing `[wyr]`/`[bluff]` block shape
  (search for those to see the pattern). Only if the app has curated content
  worth checking; a zero-content app like Sequence/Numberline needs no block
  here (Numberline instead got its own `test/numberline.test.js` — only do
  that for an app whose core correctness needs its own heavy standalone
  verification; default to a `test/data.test.js` block, it's simpler and
  avoids a `package.json` edit).
- `test/i18n.test.js` — append your app's 2-letter prefix to the `PREFIXES`
  list (optional but encouraged; strengthens verification, does not gate
  anything if skipped).
- `.autobuild/PROGRESS.md` — your pass's own ledger line, and the
  "## Needs human" section if you parked one of the 7 excluded ideas.

**Never touch**: `common/config.js`, `index.html`, `common/storage.js`,
`sitemap.xml`, `sw.js`, `scripts/*`, `functions/*` (no new backend endpoints —
see the Tier List/Streakline/Runway note above), `.github/workflows/**`,
`package.json` (unless an app genuinely needs the `test/numberline.test.js`
treatment — prefer the `test/data.test.js`-block route to avoid this), any
OTHER app's directory under `apps/`.

## Constraints

- No build step, ever. Plain HTML + CSS + vanilla JS, classic `<script defer>`
  tags only. Every page must still work opened as `file://`.
- No new npm dependencies. `package.json`'s `scripts.test` chain is the only
  reason it exists.
- Four locales, always, identical keys, identical `{placeholders}` — transcreate,
  never translate, never machine-convert Simplified↔Traditional. zh-hk is
  Cantonese 口語, zh-tw is Taiwan Mandarin (zero Cantonese particles/HK
  vocabulary — `test/data.test.js`'s zh-tw purity block enforces this
  automatically for anything you add to a `CJK_FILES`/purity-walked file; if
  your dataset needs the same coverage as `data/wyr.js`, add it to those
  lists too, following the pattern right next to the `"data/wyr.js"` entries).
- Never invent a fact as content. A wrong "true" statement is the worst bug
  this repo can ship — same standing rule as the dataset-deepening campaign.
- Never fabricate a statistic presented as real/live data (see the crowd-%
  note above) — an editorial estimate must say so in its own copy.
- One app per pass. Keep the diff reviewable — this is a single new app's
  worth of files, not several.
- If an idea turns out to need a design decision only Ryan should make
  (pricing, a new backend endpoint, anything visible before he's approved
  it), stop, park it under "## Needs human" in PROGRESS.md with why, and
  pick a different idea from the list instead.

## Machine config (read by autobuild.sh — keep exact key = value format)

```autobuild
verify = npm test
gate = pr
notify = gh issue create --title "{title}" --body "{body}"
branch_prefix = autobuild
email_to = ryan.xu282@gmail.com
email_cmd = curl -s -X POST https://api.resend.com/emails -H "Authorization: Bearer $RESEND_API_KEY" -H "Content-Type: application/json" -d "$(jq -n --arg to "$AB_TO" --arg s "$AB_SUBJECT" --arg b "$(cat)" '{from:"onboarding@resend.dev",to:$to,subject:$s,text:$b}')"
```

`gate = pr` (changed from `direct` 2026-09-12): this repo still has no branch
protection (GitHub Free, private), so nothing stops a rogue direct push — but
`autobuild.sh`'s own `wait_for_checks`/`gh pr checks --watch` mechanism does
not depend on branch protection at all. It waits for whatever checks actually
ran on the PR, and `ci.yml` runs a real `test` check on every pull request
here. So `gate = pr` waits for that check, merges on green, and discards
(fail-closed) on red — the earlier note above about "no required checks"
described a real gap in an older `autobuild.sh` that has since been fixed;
do not revert this based on that stale reasoning. `allow_auto_merge` is
separately unavailable (also paywalled for a private repo on GitHub Free),
but the merge path here never uses GitHub's native auto-merge — it merges
directly once its own check-poll goes green, so that gap does not matter.

`email_cmd` uses the Resend API key already present in
`~/.config/autobuild/env` from a prior setup — no new credential needed.
`onboarding@resend.dev` only delivers to the Resend account's own verified
address; if milestone emails don't arrive, check that `ryan.xu282@gmail.com`
is that account's address, and fall back to the `notify` GitHub issue (which
also emails, via GitHub's own notification settings).

## Milestone emails

Write `.autobuild/MILESTONE.md` after a pass that FINISHES AND VERIFIES a
whole app (not a partial/in-progress one) — three sections: **Implemented**,
**Tested** (name the exact verify command and what it checked), **Next
steps**. The driver sends it and clears it automatically. Don't write one for
an ordinary pass; every finished app this campaign is arguably a milestone
given Ryan asked to be emailed "as you make progress" — err toward sending
one per completed app rather than batching several, since the whole point is
he's asleep and wants to see forward motion.
