# Block Exit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Block Exit, a new app in the quirky.gg hub — a single-player, date-seeded, Bloxorz-style block-rolling puzzle (tilt a block that's sometimes 1 cell tall and sometimes lying across 2, get it standing exactly over the hole), scored by moves-to-solve against a proven par, async via the hub's existing leaderboard.

**Architecture:** `apps/blockexit/` follows the same split Claw Rush and apps/merge/apps/sweep/apps/dropfour use: a pure, DOM-free `engine.js` (level generation + the solver that proves every shipped level is solvable + the tilt-physics state transition) that `test/blockexit.test.js` loads headlessly, and `app.js` for DOM wiring (Pathfinder's DOM-grid-of-buttons pattern, not canvas — this is a discrete grid game, not continuous motion like Claw Rush). No build step, no backend beyond the existing `/leaderboard` Function.

**Tech Stack:** Vanilla JS (ES5-style, matching the rest of the repo), a DOM grid of `<button>` cells (Pathfinder's pattern), `common/daily.rngFor("blockexit")` for the date seed, `Quirky.storage`/`Quirky.share`/`Quirky.ui` exactly as every other app uses them, `functions/leaderboard.js` for the score table.

**Spec:** This plan's Global Constraints and the exact tilt-physics/generation rules below are the spec — agreed via the same chat-brainstorming process Claw Rush used (brief approved 2026-11-08; Mine Logic and Melon Merge, the other two briefed ideas, were dropped as redundant with the existing `apps/sweep/` and `apps/merge/`). No separate design doc.

## Global Constraints

- No build step; classic `<script defer>` tags only; runs from `file://` unchanged (`quirky/CLAUDE.md`).
- No backend, no accounts; state in `localStorage`; the only server touchpoint is `/leaderboard` (existing Function, new `GAMES.blockexit` entry).
- One deterministic level per calendar date, identical for every player, via `Quirky.daily.rngFor("blockexit")`.
- **Every shipped level must be provably solvable — not probably, proven by the same solver the app itself would need anyway.** This is the single most important invariant: Bloxorz-style tilt physics is far more restrictive than Pathfinder's plain adjacency maze (a block can roll itself into a dead orientation that a simple grid walk would never reveal), so "the floor tiles are all connected" does NOT imply "the hole is reachable." A generator that skips verification can ship an unsolvable daily puzzle to the entire userbase at once.
- i18n mandatory across `en`, `zh-tw`, `zh-hk`, `zh-cn`; identical keys; every page loads every dictionary (`test/i18n.test.js`).
- `common/config.js` → `Quirky.apps` is the registry; `common/storage.js`'s `DAILY_APPS` must include `blockexit` too (the same hidden-registry gap Claw Rush's Task 4 hit — `test/data.test.js`'s `[registry]` check catches it if missed).
- `sw.js` CORE precache list, the hub's hardcoded "Everything" grid card, and `sitemap.xml` all need a `blockexit` entry too (the three more hidden registries Claw Rush's final review found — see that PR's history for the exact pattern to follow).
- `npm test` must stay green.
- Build what was asked: one daily level, a score (moves vs. par), a share card, a leaderboard entry. No level select, no undo-beyond-plain-moves, no hint system — YAGNI.

## Review Focus

- **A generated level that looks fine by eye but has no solution must never ship.** The generator must call its own solver before accepting a level, with a bounded retry-then-deterministic-fallback path (same shape as Claw Rush's mine-generation fallback) — tested by forcing a degenerate rng and confirming the fallback level is still solvable, not just "didn't throw."
- **Tilting into a cell that's off-grid or not floor must be a no-op, not a crash or a silent corruption of the block's cell list.** A `tilt()` call with an illegal result has to return a sentinel (not a partially-updated state) so `app.js` can tell "move happened" from "move blocked" cleanly.
- **A lying block's two cells must never desync mid-transition** — e.g. a perpendicular tilt that moves one of the two cells but not the other, or an along-axis tilt that computes the wrong "far cell," would let the block occupy cells that are not actually adjacent/legal. The golden test cases below pin the four tilt cases (standing→lying both directions, lying→lying perpendicular, lying→standing both directions) against hand-verified expected results.
- **The win check must require standing, not merely occupying the hole.** A lying block with one of its two cells over the hole is NOT a win in Bloxorz-style physics (it's still lying on empty space past the hole, which should be illegal/off-board — practically this means the hole tile must never be adjacent in a way that lets a lying block rest half-on-half-off it; the generator's own solvability check implicitly guards this, but `isWin()` itself must also never return true for a 2-cell state, independent of generation correctness).
- **The server-side leaderboard bound can't be an exact per-day value** (par varies daily, and the Function has no game logic to replay it with) — `functions/leaderboard.js`'s `valid()` for `blockexit` must use a generous-but-real range (same style as `push`'s or `reflex`'s derivation comment), not a theoretical exact bound like Claw Rush's 1800. Document why in the code comment so a future reader doesn't assume it's exact.

---

## File Structure

```
apps/blockexit/
  index.html       markup, DOM grid container, help/tips section (copy apps/pathfinder/index.html's head block)
  style.css        grid cell styling, standing vs. lying cell visuals (adapt apps/pathfinder/style.css)
  engine.js         PURE logic: buildLevel(rng), tilt(), isWin(), solve() — no DOM, loadable headlessly
  app.js            DOM wiring: render grid, keyboard/swipe input, share, leaderboard submit — mirrors apps/pathfinder/app.js's structure
  og.png            generated (not hand-written)

common/config.js         + "blockexit" registry entry
common/storage.js        + "blockexit" in DAILY_APPS
functions/leaderboard.js + "blockexit" entry in GAMES
sw.js                    + apps/blockexit/* in CORE
index.html (root)        + Everything-grid card
sitemap.xml              + entry
data/i18n/{en,zh-tw,zh-hk,zh-cn}.js  + a "be" key block in each

test/blockexit.test.js   new — engine invariants, same style as test/clawrush.test.js
```

---

### Task 1: Pure engine — tilt physics, solver, level generation (`engine.js`)

**Files:**
- Create: `apps/blockexit/engine.js`
- Test: `test/blockexit.test.js`

**Interfaces:**
- Produces: `window.BlockExit.COLS` (= 8), `window.BlockExit.ROWS` (= 8).
- Produces: `window.BlockExit.tilt(cells, dir, floorSet)` → `Array<number> | null`. `cells` is `[idx]` (standing) or `[idxA, idxB]` (lying, in either order). `dir` is one of `"up"`, `"down"`, `"left"`, `"right"`. `floorSet` is a `Set<number>` (or anything with `.has(idx)`) of legal floor cell indices. Returns the new cells array, or `null` if the tilt is illegal (any resulting cell off-grid or not in `floorSet`).
- Produces: `window.BlockExit.isWin(cells, holeIdx)` → `boolean`. True only when `cells.length === 1 && cells[0] === holeIdx`.
- Produces: `window.BlockExit.solve(floorSet, startIdx, holeIdx)` → `{ solvable: boolean, par: number | null }`. BFS over reachable `cells`-states from `[startIdx]`, using `tilt()` itself for transitions (the solver and the game must share one notion of "legal move" — never reimplement tilt logic a second time for solving).
- Produces: `window.BlockExit.buildLevel(rng)` → `{ cols, rows, floor: Array<number>, start: number, hole: number, par: number }`. `floor` is the sorted list of legal cell indices (a `Set` is awkward to compare in tests / serialize for a share grid later, so the public shape is a plain array; internally convert to a `Set` for `tilt()`/`solve()` lookups).

**Exact grid + generation values (spec, not left to the implementer):**

- `COLS = 8`, `ROWS = 8`. Cell index `idx = row * COLS + col`.
- Direction vectors: `up: {dr:-1,dc:0}`, `down: {dr:1,dc:0}`, `left: {dr:0,dc:-1}`, `right: {dr:0,dc:1}`.
- `FLOOR_COUNT = 24`. Carve via a random-walk flood from a fixed `START_SEED_CELL = row 4, col 1` (`idx = 4*8+1 = 33`): maintain a `floor` set starting with that cell and a `frontier` list of its floor-adjacent non-floor cells; repeatedly pick one frontier cell via `rng()` (uniform index into the current frontier array), add it to `floor`, recompute frontier, until `floor.size === FLOOR_COUNT`. This is the same shape as `apps/pathfinder/app.js`'s recursive-backtracker carve, but a flood rather than a maze (Block Exit doesn't need a spanning tree — a connected blob is enough, since reachability for a *rolling block* is a separate, stricter property the solver checks).
- `MIN_PAR = 6` (a level solvable in fewer moves than this is rejected as too trivial).
- Hole selection: run `solve(floor, START_SEED_CELL, candidateHole)` for every `candidateHole` in `floor`, and pick the one with the **largest** `par` that is `>= MIN_PAR`. If none qualifies, the whole level (floor carve + hole search) is one failed **attempt**.
- `MAX_ATTEMPTS = 30`: re-carve a fresh floor (continuing to draw from the same `rng`, so the whole process is still deterministic from one seed) and retry hole selection, up to `MAX_ATTEMPTS` times.
- **Deterministic fallback** (exhausted attempts, cannot happen with these constants on a correctly implemented carve/solve but must exist so `buildLevel` never throws, same discipline as Claw Rush's `mine.js` fallback): a hand-authored fixed level, hardcoded in `engine.js`, pre-verified solvable with `par >= MIN_PAR` by running `solve()` on it once during development (assert this in the test, not just assume it).

**Golden tilt cases (spec, pin these exactly as test cases):**

Using a floor set that is simply "every cell is floor" for these cases (isolates tilt physics from floor-boundary checks, which get their own test):

1. Standing at cell `(r,c)`, tilt `right` → lying at `[(r,c+1), (r,c+2)]`.
2. Standing at cell `(r,c)`, tilt `down` → lying at `[(r+1,c), (r+2,c)]`.
3. Lying at `[(r,c), (r,c+1)]` (horizontal), tilt `down` (perpendicular) → lying at `[(r+1,c), (r+1,c+1)]`.
4. Lying at `[(r,c), (r,c+1)]` (horizontal), tilt `right` (along-axis, toward the far cell) → standing at `(r,c+2)`.
5. Lying at `[(r,c), (r,c+1)]` (horizontal), tilt `left` (along-axis, away from the far cell) → standing at `(r,c-1)`.
6. Any state, tilt toward a cell outside `floorSet` or off-grid → `null` (no state change).

- [ ] **Step 1: Write failing tests for the six golden tilt cases above**, each asserting the exact returned `cells` array (order-independent comparison for the 2-cell cases — sort before comparing).

- [ ] **Step 2: Run `node test/blockexit.test.js`, confirm it fails** (`engine.js` doesn't exist yet).

- [ ] **Step 3: Implement `tilt(cells, dir, floorSet)` in `apps/blockexit/engine.js`.** For a 1-cell input: compute the two cells one and two steps in `dir` (bounds-check via row/col deltas, not raw index arithmetic, to avoid wraparound at grid edges); if both are on-grid and in `floorSet`, return them as the new lying state, else `null`. For a 2-cell input: determine the axis (compare the two cells' rows/cols to find whether they're horizontally or vertically adjacent); if `dir` is perpendicular to the axis, shift both cells by `dir`, validate both, return or `null`; if `dir` is along the axis, compute the "far" cell (the one closer to `dir`'s direction) and return `[farCell + dir]` if that single cell is valid, else `null`.

- [ ] **Step 4: Run the tests, confirm the six golden cases pass.**

- [ ] **Step 5: Write a failing test for `isWin`** — `isWin([holeIdx], holeIdx) === true`; `isWin([holeIdx, holeIdx+1], holeIdx) === false` (lying over the hole is not a win); `isWin([otherIdx], holeIdx) === false`.

- [ ] **Step 6: Implement `isWin`. Run the test, confirm it passes.**

- [ ] **Step 7: Write a failing test for `solve()` on a small hand-built floor** — construct a tiny floor set by hand (e.g. a straight 4-cell corridor) where you can compute the expected `par` yourself, and assert `solve()` returns exactly that number and `solvable: true`; also assert `solve()` returns `solvable: false` for a hole that is provably unreachable (e.g. isolate one floor cell from the rest).

- [ ] **Step 8: Implement `solve()` as a BFS** over `cells`-states (serialize each state as a sorted, comma-joined string for the visited-set key), expanding via `tilt()` for all four directions, stopping at the first state where `isWin(cells, holeIdx)` is true. Run the test, confirm it passes.

- [ ] **Step 9: Write a failing test for `buildLevel(rng)`** — using a real seeded rng (`Quirky.daily.mulberry32(12345)`, loaded the same way `test/clawrush.test.js` loads `common/daily.js`): assert the returned level has `floor.length === FLOOR_COUNT`, `par >= MIN_PAR`, and that `solve(new Set(level.floor), level.start, level.hole).par === level.par` (the level's claimed par must match what an independent solve of its own floor/start/hole actually proves — never trust the generator's bookkeeping over a fresh check).

- [ ] **Step 10: Run, confirm it fails** (not implemented).

- [ ] **Step 11: Implement `buildLevel(rng)`** per the carve/hole-selection/retry/fallback algorithm specified above. Run the test, confirm it passes.

- [ ] **Step 12: Write a failing test for the fallback path** — call `buildLevel` with a degenerate rng (`() => 0.5`, same technique Claw Rush's mine-generation fallback test uses) and assert it still returns a level with `par >= MIN_PAR` and a `solve()` result that confirms `solvable: true` with the claimed `par` — not just "didn't throw."

- [ ] **Step 13: Run, confirm it passes** (implement/fix the hardcoded fallback level if it doesn't — this is where you actually have to hand-design one small solvable level and verify it with `solve()` once, by hand, before hardcoding its floor/start/hole).

- [ ] **Step 14: Commit**

```bash
git add apps/blockexit/engine.js test/blockexit.test.js
git commit -m "feat(blockexit): tilt physics, BFS solver, provably-solvable level generation"
```

---

### Task 2: Grid rendering and input (`app.js`, DOM markup)

**Files:**
- Create: `apps/blockexit/index.html`
- Create: `apps/blockexit/style.css`
- Create: `apps/blockexit/app.js`

**Interfaces:**
- Consumes: `window.BlockExit.{COLS, ROWS, tilt, isWin, buildLevel}` (Task 1).
- Consumes: `Quirky.daily.rngFor("blockexit")`, `.todayKey()`, `.dayNumber()`.
- Consumes: `Quirky.storage.get/set`, `.recordResult(appId, won, guessCount)`, `.markDailyDone(appId)` — pass `guessCount` as the move count, same as Pathfinder's `storage.recordResult(APP_ID, true, state.moves)` at `apps/pathfinder/app.js:144`.
- Consumes: `Quirky.ui.initChrome`, `.el`, `.modal`, `.mountNextUp`.
- Consumes: `Quirky.share.shareResult`, `.resultCard` — same two-button pattern (`btn-share` text share, `btn-card` image card) as `apps/pathfinder/app.js`'s Share section.
- Produces (Task 4/manual QA): a completed run posts `{ app: "blockexit", nick, score: movesUsed }` to `/leaderboard`.

**Game rules (spec values):**

- State in `localStorage` key `be:state`, reset when `state.date !== todayKey`: `{ date, cells, moves, done }`. `cells` starts as `[level.start]` (standing).
- Input: arrow keys (`ArrowUp/Down/Left/Right`, mirroring Pathfinder's `e.key` → direction map) call `tilt(state.cells, dir, floorSet)`. A `null` result is a no-op (no move counted, optionally a small CSS shake — implementer's call, not load-bearing). A non-null result updates `state.cells`, increments `state.moves`, saves, re-renders. If the new `cells` satisfies `isWin`, call `finishRun()`.
- Also render four on-screen direction buttons (same reasoning as Drop Four / Pathfinder having both keyboard and tap controls — this is a grid puzzle played on mobile too).
- `finishRun()`: `state.done = true`; `storage.recordResult(APP_ID, true, state.moves)`; `storage.markDailyDone(APP_ID)`; submit `state.moves` to the leaderboard (copy Claw Rush's/Push's `lbSubmit`/`lbSend`/`lbPromptNickname`/`lbRenderList`/`lbOpen` block verbatim, `APP_ID = "blockexit"`, `lbFormatScore(score) { return score + ""; }`, and because `lowerIsBetter: true` for this game — see Task 4 — the leaderboard list rendering doesn't need to change, `functions/leaderboard.js`'s `sortAndTrim` already branches on `lowerIsBetter`).
- Rendering: a `COLS x ROWS` grid of `<button>` cells (Pathfinder's `renderBoard()` pattern at `apps/pathfinder/app.js:171-203`, adapted): a cell not in `floor` renders as an empty/void tile (no button, or a disabled one — implementer's call on exact styling); a floor cell renders normally; the hole cell gets a distinct visual (`🕳️` or a CSS class); cells currently occupied by the block get a `.be-block` class, with a `.standing` or `.lying` modifier so CSS can distinguish a tall single cell from two flattened ones.
- Share card: `kicker: "Block Exit #" + dayNumber()`, `title: t("be.solved")`, `subtitle:` a "{moves} moves (par {par})" string built with `fmt()` (Pathfinder's own tiny `fmt(s, vals)` template helper, copy it verbatim — `app.js:47-51`).

- [ ] **Step 1: Write `index.html`** — copy `apps/pathfinder/index.html`'s head block (manifest, theme.css, JSON-LD) with Block-Exit-specific copy; body gets a `#board` grid container, a HUD row (puzzle number, moves, par — par shown only after solving, to avoid spoiling the target before the player has a feel for the level, matching how Pathfinder shows "optimal" only on the end screen), four direction buttons, and a help/tips section. Script load order: standard `common/*` chain, then `engine.js`, then `app.js`.

- [ ] **Step 2: Write `style.css`** — grid layout for `#board` (CSS grid, `COLS` columns), `.be-cell` base style, `.void` (non-floor) style, `.hole` style, `.be-block.standing` vs `.be-block.lying` visual distinction (e.g. a taller box-shadow or a 3D-ish icon for standing, a flattened wide bar for lying — implementer's call on exact look, adapt Pathfinder's `.pf-cell`/`.current` styling as a base).

- [ ] **Step 3: Implement state load/reset and the move pipeline in `app.js`** following the interfaces above: `buildLevel(daily.rngFor("blockexit"))` once per page load (not per move), a `floorSet` built once from `level.floor`, `move(dir)` calling `tilt` and handling the null/non-null branches, `finishRun()`.

- [ ] **Step 4: Implement rendering** — `renderBoard()` (grid of cells, Pathfinder's per-cell IIFE-in-loop pattern), `renderHud()` (moves count; par shown only once `state.done`), `renderEnd()` (Pathfinder's pattern, `Quirky.ui.mountNextUp`).

- [ ] **Step 5: Wire input** — keyboard arrow keys (guard the same way Pathfinder does: ignore if `state.done`, `e.preventDefault()` only once a direction is recognized) and the four on-screen buttons, both calling the same `move(dir)`.

- [ ] **Step 6: Implement share** (text + card, Pathfinder's two-button pattern) and leaderboard submit (Claw Rush's/Push's `lb*` block, adapted `APP_ID`/`lbFormatScore`).

- [ ] **Step 7: Manual verification** — open `apps/blockexit/index.html` via `file://`; confirm: grid renders with the generated floor/hole, arrow keys and on-screen buttons both tilt correctly (visually matches the golden cases from Task 1), an illegal tilt does nothing, reaching the hole while standing ends the run and shows moves vs. the (now-revealed) par, share card renders, no console errors.

- [ ] **Step 8: Commit**

```bash
git add apps/blockexit/index.html apps/blockexit/style.css apps/blockexit/app.js
git commit -m "feat(blockexit): grid rendering, input, share, leaderboard submit"
```

---

### Task 3: i18n — `be.` key block in all four locales

**Files:**
- Modify: `data/i18n/{en,zh-tw,zh-hk,zh-cn}.js` (a `be` block each, plus `apps.blockexit` in each file's `apps:` block).

**Interfaces:**
- Consumes: nothing.
- Produces: every key `app.js` (Task 2) calls through `t("be.xxx")`. **If Task 2 lands first, treat its actual `t("be.*")` call sites as the authoritative key list** and reconcile this task's keys against them exactly (this is what happened between Claw Rush's Task 2 and Task 3 — don't assume the list below is perfectly final if the implementer made a reasonable naming call while wiring the DOM).

**Required keys** (English given verbatim; zh-tw/zh-hk/zh-cn transcreated per `CLAUDE.md`, matching the register of `pf.*`'s existing copy):

```
be.name: "Block Exit"
be.instr: "Tilt the block with the arrows. Land standing, exactly on the hole."
be.moves: "Moves"
be.solved: "You made it!"
be.movesStat: "{moves} moves (par {par})"
be.perfectStat: "{moves} moves — exactly par!"
be.nextIn: "Come back tomorrow for a new level."
be.helpTitle: "How to play Block Exit"
be.help1: "The block starts standing on one tile. Tilt it with the arrows — it rolls, sometimes lying flat across two tiles, sometimes standing on one."
be.help2: "You can only roll onto a floor tile. Tilting toward empty space or the edge does nothing."
be.help3: "You win by landing STANDING exactly on the hole — lying across it doesn't count."
be.helpFoot: "One level a day. Arrow keys or the on-screen buttons."
be.puzzleNo: "Block Exit #{n}"
be.shareText: "{brand} Block Exit #{n} — {stats}"
```

- [ ] **Step 1: Add the `be` block to `data/i18n/en.js`.**
- [ ] **Step 2: Add the transcreated `be` block to `zh-tw.js`, `zh-hk.js`, `zh-cn.js`.**
- [ ] **Step 3: Add `blockexit: { name, hook }` to the `apps:` block in all four files.**
- [ ] **Step 4: Run `node test/i18n.test.js`**, confirm key parity across all four locales.
Expected: PASS.
- [ ] **Step 5: Add `be` to `test/i18n.test.js`'s `PREFIXES` list** (Claw Rush's Task 3 fix pass missed this the first time — do it up front this time, line ~118, currently ends `...|mg|mw|df|cw`; add `|be`).
- [ ] **Step 6: Re-run `node test/i18n.test.js`, confirm section [3]'s referenced-key count rises and still shows 0 unresolved.**
- [ ] **Step 7: Commit**

```bash
git add data/i18n/en.js data/i18n/zh-tw.js data/i18n/zh-hk.js data/i18n/zh-cn.js test/i18n.test.js
git commit -m "feat(blockexit): i18n copy for en/zh-tw/zh-hk/zh-cn"
```

---

### Task 4: Registries, leaderboard validation, service-worker version bump

**Files:**
- Modify: `common/config.js`, `common/storage.js`, `functions/leaderboard.js`, `sw.js`, root `index.html`, `sitemap.xml`.

**Interfaces:**
- Consumes: nothing new from earlier tasks beyond the app id `"blockexit"` and emoji/accent choices.

- [ ] **Step 1: Add the registry entry to `common/config.js`'s `Quirky.apps` array**:

```js
{ id: "blockexit", name: "Block Exit", dir: "apps/blockexit/", emoji: "🧊", accent: "#0ea5e9", daily: true, added: "<today's date>", hook: "A fresh daily block-rolling puzzle. Fewest moves wins — beat the par." }
```

(Emoji/accent are the implementer's call — confirm no exact accent collision on the hub's Everything grid, swap if so; this has zero logic dependency. `🧊` avoids `apps/stack`'s already-used `🧱`.)

- [ ] **Step 2: Add `"blockexit"` to `DAILY_APPS` in `common/storage.js`.** (This is the gap Claw Rush's own Task 4 hit via a RED `test/data.test.js` run — do it proactively here instead of waiting for the same failure.)

- [ ] **Step 3: Add `blockexit` to `GAMES` in `functions/leaderboard.js`**:

```js
// blockexit - apps/blockexit/engine.js: par varies per daily level, so there is
//             no single exact bound the way clawrush has one. A real solve on
//             this COLS x ROWS=64 grid cannot plausibly need more than ~120
//             moves (every other app's bound is a generous real range, not a
//             theoretical exact one — see push/reflex above for the same style).
blockexit: { lowerIsBetter: true, valid: (s) => Number.isInteger(s) && s >= 1 && s <= 120 },
```

- [ ] **Step 4: Add `apps/blockexit/{index.html,style.css,engine.js,app.js}` to `sw.js`'s `CORE` list**, following the exact entry pattern the `clawrush` line already there uses.

- [ ] **Step 5: Add a Block Exit card to the root `index.html`'s "Everything" grid**, copying the `clawrush` card's exact markup shape with `data-genre="new"` (so it benefits from the newest-first sort `hub.js`'s `buildGenreSections` now applies) and the new emoji/accent/id.

- [ ] **Step 6: Add a `blockexit` entry to `sitemap.xml`.**

- [ ] **Step 7: Bump `VERSION` in `sw.js`.**

- [ ] **Step 8: Run `node test/data.test.js`**, confirm the `[registry]` DAILY_APPS check and everything else passes.
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add common/config.js common/storage.js functions/leaderboard.js sw.js index.html sitemap.xml
git commit -m "feat(blockexit): register app, add leaderboard validation, bump SW version"
```

---

### Task 5: OG image, full test suite, manual pass

Same shape as Claw Rush's Task 5 — identical steps, substituting `blockexit`:

- [ ] **Step 1:** `node scripts/og-gen.js blockexit` (needs the `../quirky-promo` Playwright install at the real sibling path, not inside a harness worktree's `.claude/worktrees/` — if working in a worktree, symlink `quirky-promo` into the worktree's parent first, exactly as Claw Rush's execution needed).
- [ ] **Step 2:** `npm test` — all suites green.
- [ ] **Step 3:** Manual cross-check against Review Focus: force the degenerate-rng fallback path once more by hand and play through it in a browser, confirming it's actually solvable (not just passing the headless test) and that reaching the hole while standing truly ends the run.
- [ ] **Step 4: Commit** `apps/blockexit/og.png`.

---

## Self-Review Notes

- **Spec coverage:** tilt physics + solver + solvability-guaranteed generation (Task 1), grid rendering/input/scoring (Task 2), i18n (Task 3), registries/leaderboard/SW (Task 4), OG/tests (Task 5) — matches the chat-approved brief (Bloxorz-style, moves vs. par, Quirky conventions).
- **Review Focus coverage:** unsolvable-level risk → Task 1 Steps 9-13 (buildLevel test + fallback test); illegal-tilt-as-no-op → Task 1 golden case 6 + Step 1 tests; lying-block-desync → golden cases 1-5, each pinned exactly; win-requires-standing → Task 1 Step 5's `isWin` tests; leaderboard bound honesty → Task 4 Step 3's comment explicitly says it's a generous range, not an exact one.
- **Scope held:** no level select, no hints, no undo — matches the "build what was asked" constraint.
- **Known gaps from Claw Rush's own history, addressed proactively this time:** `DAILY_APPS` (Task 4 Step 2), the `i18n.test.js` `PREFIXES` list (Task 3 Step 5), and the sw.js/hub-grid/sitemap registries (Task 4 Steps 4-6) are all included from the start, instead of being caught by a RED test or a final review the way they were for Claw Rush.
