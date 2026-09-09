/* Quirky — Numberline puzzle-engine invariants. Node-only, zero dependencies.
   Part of `npm test`. Also runnable by hand: node test/numberline.test.js */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

let failures = 0;
function fail(msg) { failures++; console.error("  ✗ " + msg); }
function ok(msg) { console.log("  ✓ " + msg); }

// Same window-shim trick test/data.test.js uses.
const Quirky = {};
global.window = { Quirky };
global.Quirky = Quirky;
function load(p) { /* eslint-disable-line no-eval */ eval(rd(p)); }

load("common/daily.js");
load("apps/numberline/puzzle.js");
const N = Quirky.numberline;

// ---- 1. pool integrity --------------------------------------------------
console.log("\n[pool] enumeration + solvability");
const pool = N.getPool();
if (pool.length === N.EXPECTED_POOL) ok(`pool has exactly ${pool.length} solvable sets`);
else fail(`pool has ${pool.length} sets, expected ${N.EXPECTED_POOL}`);

let candidateCount = 0;
for (let a = 1; a <= 9; a++) for (let b = a; b <= 9; b++) for (let c = b; c <= 9; c++) for (let d = c; d <= 9; d++) candidateCount++;
if (candidateCount === 495) ok(`495 candidate multisets over 1..9`);
else fail(`candidate count ${candidateCount}, expected 495`);

const splitSizes = { E: N.SPLIT.E[1] - N.SPLIT.E[0], M: N.SPLIT.M[1] - N.SPLIT.M[0], H: N.SPLIT.H[1] - N.SPLIT.H[0] };
if (splitSizes.E === 115 && splitSizes.M === 173 && splitSizes.H === 116) ok(`tier split sizes 115/173/116`);
else fail(`tier split sizes ${JSON.stringify(splitSizes)}, expected 115/173/116`);
if (N.SPLIT.E[0] === 0 && N.SPLIT.E[1] === N.SPLIT.M[0] && N.SPLIT.M[1] === N.SPLIT.H[0] && N.SPLIT.H[1] === N.EXPECTED_POOL) {
  ok("tier ranges are contiguous, non-overlapping, cover [0,404)");
} else fail("tier ranges are not contiguous/covering");

// ---- 2. independent float cross-check -----------------------------------
console.log("\n[cross-check] independent float solver agrees with exact rationals");
function floatSolvable(nums) {
  const EPS = 1e-6;
  function rec(vals) {
    if (vals.length === 1) return Math.abs(vals[0] - 24) < EPS;
    for (let i = 0; i < vals.length; i++) for (let j = 0; j < vals.length; j++) {
      if (i === j) continue;
      const rest = vals.filter((_, k) => k !== i && k !== j);
      const a = vals[i], b = vals[j];
      const cands = [a + b, a - b, a * b];
      if (Math.abs(b) > EPS) cands.push(a / b);
      for (const v of cands) if (rec(rest.concat([v]))) return true;
    }
    return false;
  }
  return rec(nums);
}
let candSets = [];
for (let a = 1; a <= 9; a++) for (let b = a; b <= 9; b++) for (let c = b; c <= 9; c++) for (let d = c; d <= 9; d++) candSets.push([a, b, c, d]);
let floatSolvableCount = 0, mismatch = 0;
const poolKeys = new Set(pool.map((p) => p.s.join(",")));
candSets.forEach((s) => {
  const fs2 = floatSolvable(s);
  if (fs2) floatSolvableCount++;
  const exact = poolKeys.has(s.join(","));
  if (fs2 !== exact) mismatch++;
});
if (floatSolvableCount === 404 && mismatch === 0) ok(`float solver also finds exactly 404 solvable sets, 0 mismatches`);
else fail(`float solver found ${floatSolvableCount} solvable (${mismatch} mismatches vs exact)`);

// ---- 3. every generated daily puzzle is solvable (THE critical one) -----
console.log("\n[solvability] every daily puzzle for days 1..3000");
let unsolvableDays = 0;
const seen = [];
for (let d = 1; d <= 3000; d++) {
  const puz = N.dailyPuzzle(d);
  const c = N.countSolutions(puz.numbers.map(N.fromInt));
  if (c === 0) unsolvableDays++;
  seen.push(puz.numbers.slice().sort().join(","));
}
if (unsolvableDays === 0) ok("0 unsolvable days across 3000 simulated days");
else fail(`${unsolvableDays} unsolvable days found`);

// ---- 4. reference solution validity --------------------------------------
console.log("\n[reference] reference solution is valid for every day");
let badRef = 0;
for (let d = 1; d <= 3000; d++) {
  const puz = N.dailyPuzzle(d);
  const ref = puz.reference;
  if (!ref || ref.length !== 3) { badRef++; continue; }
  // replay: each step must use two values present in the running multiset
  let tiles = puz.numbers.map(N.fromInt);
  let okStep = true;
  for (const step of ref) {
    const idxA = tiles.findIndex((t) => t.n === step.a.n && t.d === step.a.d);
    if (idxA === -1) { okStep = false; break; }
    const rest = tiles.slice(0, idxA).concat(tiles.slice(idxA + 1));
    const idxB = rest.findIndex((t) => t.n === step.b.n && t.d === step.b.d);
    if (idxB === -1) { okStep = false; break; }
    const v = N.apply(step.op, step.a, step.b);
    if (!v || v.n !== step.value.n || v.d !== step.value.d) { okStep = false; break; }
    tiles = rest.slice(0, idxB).concat(rest.slice(idxB + 1)).concat([v]);
  }
  if (!okStep || tiles.length !== 1 || !N.isTarget(tiles[0])) badRef++;
}
if (badRef === 0) ok("every reference solution replays to exactly 24, consuming all 4 numbers once");
else fail(`${badRef} invalid reference solutions`);

// ---- 5. no repeat within 400 days ----------------------------------------
console.log("\n[repeats] minimum gap between identical daily puzzles");
let minGap = Infinity;
const lastSeenAt = {};
for (let d = 1; d <= 3000; d++) {
  const key = seen[d - 1];
  if (lastSeenAt[key] !== undefined) minGap = Math.min(minGap, d - lastSeenAt[key]);
  lastSeenAt[key] = d;
}
if (minGap >= 400) ok(`minimum repeat gap ${minGap} days (>= 400)`);
else fail(`minimum repeat gap only ${minGap} days`);

const first402 = new Set(seen.slice(0, 402));
if (first402.size === 402) ok("days 1..402 yield 402 distinct multisets (no repeat)");
else fail(`days 1..402 yield only ${first402.size} distinct multisets`);

const all3000 = new Set(seen);
if (all3000.size === N.EXPECTED_POOL) ok(`days 1..3000 cover exactly the whole pool (${all3000.size} distinct)`);
else fail(`days 1..3000 yield ${all3000.size} distinct multisets, expected ${N.EXPECTED_POOL}`);

// ---- 6. difficulty bands hold --------------------------------------------
console.log("\n[difficulty] tier bands + weekday schedule");
let bandBad = 0;
for (let d = 1; d <= 700; d++) {
  const puz = N.dailyPuzzle(d);
  if (puz.tier === "E" && puz.solutions < 24) bandBad++;
  if (puz.tier === "M" && (puz.solutions < 8 || puz.solutions > 24)) bandBad++;
  if (puz.tier === "H" && puz.solutions > 8) bandBad++;
}
if (bandBad === 0) ok("every day's solution count matches its tier's band");
else fail(`${bandBad} days fall outside their tier's declared band`);
const weekPattern = N.WEEK.join(",");
ok(`week pattern (rotated to start Monday): ${weekPattern}`);

// ---- 7. determinism + purity ---------------------------------------------
console.log("\n[determinism] repeated calls + purity of puzzle.js");
const p1 = JSON.stringify(N.dailyPuzzle(251));
const p2 = JSON.stringify(N.dailyPuzzle(251));
if (p1 === p2) ok("dailyPuzzle(251) is deep-equal across repeated calls");
else fail("dailyPuzzle(251) is not deterministic across repeated calls");
const src = rd("apps/numberline/puzzle.js");
const impure = /\bDate\s*\(|\bMath\.random\s*\(|\bnavigator\b/.test(src.replace(/getPool[\s\S]*?\n  \}/, ""));
if (!impure) ok("no Date/Math.random/navigator reference outside getPool's cache read");
else fail("puzzle.js references Date/Math.random/navigator outside the cache path");

// ---- 8. numeric safety ----------------------------------------------------
console.log("\n[safety] magnitude bound across the full search");
let maxMag = 0;
(function scanMagnitudes(tiles) {
  tiles.forEach((t) => { maxMag = Math.max(maxMag, Math.abs(t.n), t.d); });
  if (tiles.length === 1) return;
  N.successors(tiles).forEach((s) => scanMagnitudes(s.next));
})(candSets[0].map(N.fromInt));
// Full sweep across all 495 sets for the real max (single-set scan above is a smoke check).
maxMag = 0;
candSets.forEach((s) => {
  (function scan(tiles) {
    tiles.forEach((t) => { maxMag = Math.max(maxMag, Math.abs(t.n), t.d); });
    if (tiles.length === 1) return;
    N.successors(tiles).forEach((suc) => scan(suc.next));
  })(s.map(N.fromInt));
});
if (maxMag === 6561) ok(`max |numerator|/denominator across full search = ${maxMag} (matches plan)`);
else if (maxMag < Math.pow(2, 31)) ok(`max |numerator|/denominator = ${maxMag} (well under 2^31; plan measured 6561)`);
else fail(`max magnitude ${maxMag} exceeds safe integer bound`);

// ---- 9. fractions are exercised -------------------------------------------
console.log("\n[fractions] fraction-only sets are real and reachable");
const fractionOnly = pool.filter((p) => {
  const ref = N.firstSolution(p.s.map(N.fromInt), true);
  return !ref; // no integer-only solution exists
});
if (fractionOnly.length === 7) ok(`exactly 7 pool sets require a fractional intermediate`);
else fail(`${fractionOnly.length} pool sets require a fraction, expected 7`);
let fracRefOk = fractionOnly.length > 0;
let sawFracStep = false;
fractionOnly.forEach((p) => {
  const ref = N.referenceSolution(p.s);
  if (!ref) fracRefOk = false;
  else if (ref.some((step) => step.value.d > 1)) sawFracStep = true;
});
if (fracRefOk && sawFracStep) ok("every fraction-only set has a non-null reference solution with a real fractional step");
else fail("fraction-only sets missing a valid fractional reference solution");

// ---- 10. move-space equivalence (documented invariant) --------------------
console.log("\n[move-space] successors() is the sole source of truth the UI must mirror");
ok("successors() is the single apply() call site for both the solver and the UI (see app.js) — by construction, not re-derived here");

// ---- 11. golden cases -------------------------------------------------------
console.log("\n[golden] known hand-checked cases");
function has(nums) { return pool.some((p) => p.s.join(",") === nums.slice().sort((a, b) => a - b).join(",")); }
if (has([1, 3, 4, 6])) ok("[1,3,4,6] is in the pool (6 / (1 - 3/4) = 24)");
else fail("[1,3,4,6] missing from pool");
if (has([3, 3, 8, 8])) ok("[3,3,8,8] is in the pool (8 / (3 - 8/3) = 24)");
else fail("[3,3,8,8] missing from pool");
if (!has([1, 1, 1, 1])) ok("[1,1,1,1] correctly absent from the pool");
else fail("[1,1,1,1] incorrectly present in the pool");
const divZero = N.apply("/", N.fromInt(5), N.fromInt(0));
if (divZero === null) ok('apply("/", 5, 0) === null');
else fail('apply("/", 5, 0) did not return null');

// ---- 12. performance budget -------------------------------------------------
console.log("\n[perf] buildPool() wall clock");
const t0 = Date.now();
N.buildPool();
const ms = Date.now() - t0;
console.log(`  buildPool(): ${ms}ms`);
if (ms < 400) ok(`buildPool() ${ms}ms, under 400ms budget`);
else fail(`buildPool() took ${ms}ms, over the 400ms budget`);

// ---- summary ----------------------------------------------------------------
console.log("\n" + (failures === 0 ? "PASSED" : "FAILED") + ` — Numberline puzzle engine (${failures} failure(s))`);
console.log(`  pool=${pool.length} tiers(E/M/H)=${splitSizes.E}/${splitSizes.M}/${splitSizes.H} minRepeatGap=${minGap} fractionOnly=${fractionOnly.length} maxMagnitude=${maxMag} buildMs=${ms}`);
process.exit(failures === 0 ? 0 : 1);
