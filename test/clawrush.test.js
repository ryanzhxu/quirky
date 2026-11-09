/* Quirky — Claw Rush mine-generation invariant test. Zero dependencies.
   Run: node test/clawrush.test.js  (also part of `npm test`)
   Validates apps/clawrush/mine.js's buildMine(): correct item count, known
   types, no overlapping items, determinism for a given seed, and a
   never-throws fallback when rejection sampling can't place an item. */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

let failures = 0;
function fail(msg) { failures++; console.error("  ✗ " + msg); }
function ok(msg) { console.log("  ✓ " + msg); }
function overlap(a, b) { const d = Math.hypot(a.x - b.x, a.y - b.y); return d < a.radius + b.radius + 0.0199; }
function countOverlaps(items) {
  let bad = 0;
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (overlap(items[i], items[j])) bad++;
  return bad;
}

// Load common/daily.js and apps/clawrush/mine.js through the same
// window-shim the app itself runs under (classic <script> globals, not modules).
const Quirky = {};
global.window = { Quirky }; global.Quirky = Quirky;
function load(p) { /* eslint-disable-line no-eval */ eval(rd(p)); }
load("common/daily.js");
load("apps/clawrush/mine.js");

console.log("\n[clawrush] mine generation");
const CR = global.window.ClawRush;

if (!CR) {
  fail("window.ClawRush was not attached by apps/clawrush/mine.js");
} else {
  // ---- 1. item count + known types ----
  const rng = Quirky.daily.mulberry32(12345);
  const mine = CR.buildMine(rng);
  if (mine.length !== CR.ITEM_COUNT) fail(`buildMine: expected ${CR.ITEM_COUNT} items, got ${mine.length}`);
  mine.forEach((it) => { if (!CR.ITEM_TYPES[it.type]) fail(`buildMine: unknown type "${it.type}"`); });
  if (!failures) ok(`buildMine() returns ${CR.ITEM_COUNT} items, all of known types`);

  // ---- 2. no overlap + determinism ----
  const beforeOverlap = failures;
  const bad = countOverlaps(mine);
  if (bad) fail(`buildMine: ${bad} overlapping item pair(s)`);

  const mineAgain = CR.buildMine(Quirky.daily.mulberry32(12345));
  if (JSON.stringify(mine) !== JSON.stringify(mineAgain)) fail("buildMine: same seed produced a different mine");
  if (failures === beforeOverlap) ok("no overlapping items; same seed reproduces the same mine");

  // ---- 3. degenerate rng never throws, still returns a full mine ----
  const beforeDegenerate = failures;
  const degenerate = () => 0.5;
  let threw = false, forced;
  try { forced = CR.buildMine(degenerate); } catch (e) { threw = true; }
  if (threw) fail("buildMine: threw on a degenerate rng instead of using the deterministic fallback");
  else if (!forced || forced.length !== CR.ITEM_COUNT) fail("buildMine: fallback path did not return a full mine");
  else {
    const fallbackBad = countOverlaps(forced);
    if (fallbackBad) fail(`buildMine: fallback path produced ${fallbackBad} overlapping item pair(s)`);
  }
  if (failures === beforeDegenerate) ok("degenerate rng still returns a full, non-overlapping mine via the deterministic fallback");

  // ---- 4. every legal item position is within claw reach from the pivot ----
  // The claw can only ever grab something along a straight line from PIVOT
  // out to MAX_R. If any point inside the mine's own placement rectangle
  // (FIELD) is farther from PIVOT than MAX_R, an item generated there is
  // permanently unreachable no matter the swing angle.
  const beforeReach = failures;
  const F = CR.FIELD;
  if (!F || !CR.PIVOT || typeof CR.MAX_R !== "number") {
    fail("FIELD/PIVOT/MAX_R not exposed on window.ClawRush — cannot verify reachability");
  } else {
    let worst = 0, worstPt = null;
    const STEP = 0.01;
    for (let x = F.xMin; x <= F.xMax + 1e-9; x += STEP) {
      for (let y = F.yMin; y <= F.yMax + 1e-9; y += STEP) {
        const d = Math.hypot(x - CR.PIVOT.x, y - CR.PIVOT.y);
        if (d > worst) { worst = d; worstPt = { x, y }; }
      }
    }
    if (worst > CR.MAX_R) {
      fail(`a legal item position at (${worstPt.x.toFixed(2)}, ${worstPt.y.toFixed(2)}) is ${worst.toFixed(4)} from the pivot, beyond MAX_R=${CR.MAX_R} — unreachable`);
    }
  }
  if (failures === beforeReach) ok("every legal item position is within MAX_R of the pivot");
}

console.log("");
if (failures) {
  console.error(`FAILED — Claw Rush mine generation (${failures} failure(s))`);
  process.exitCode = 1;
} else {
  console.log("PASSED — Claw Rush mine generation (0 failures)");
}
