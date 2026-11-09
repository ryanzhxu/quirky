/* Quirky — Block Exit engine invariant test. Zero dependencies.
   Run: node test/blockexit.test.js  (also part of `npm test`)
   Validates apps/blockexit/engine.js: tilt physics (the six golden cases),
   isWin, the BFS solver, and that buildLevel() only ever ships a level an
   independent solve() call can itself verify as solvable. */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

let failures = 0;
function fail(msg) { failures++; console.error("  ✗ " + msg); }
function ok(msg) { console.log("  ✓ " + msg); }
function sameCells(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  const sa = a.slice().sort((x, y) => x - y);
  const sb = b.slice().sort((x, y) => x - y);
  return sa.every((v, i) => v === sb[i]);
}

const Quirky = {};
global.window = { Quirky }; global.Quirky = Quirky;
function load(p) { /* eslint-disable-line no-eval */ eval(rd(p)); }
load("common/daily.js");
load("apps/blockexit/engine.js");

console.log("\n[blockexit] engine");
const BE = global.window.BlockExit;

if (!BE) {
  fail("window.BlockExit was not attached by apps/blockexit/engine.js");
} else {
  const COLS = BE.COLS, ROWS = BE.ROWS;
  function idx(r, c) { return r * COLS + c; }
  const FULL_FLOOR = new Set(Array.from({ length: COLS * ROWS }, (_, i) => i));

  // ---- 1. golden tilt cases ----
  const beforeTilt = failures;
  const r = 3, c = 3; // interior cell, clear of every edge these cases touch

  // 1. standing, tilt right -> lying [(r,c+1),(r,c+2)]
  let res = BE.tilt([idx(r, c)], "right", FULL_FLOOR);
  if (!sameCells(res, [idx(r, c + 1), idx(r, c + 2)])) fail(`case 1: expected lying right of (${r},${c}), got ${JSON.stringify(res)}`);

  // 2. standing, tilt down -> lying [(r+1,c),(r+2,c)]
  res = BE.tilt([idx(r, c)], "down", FULL_FLOOR);
  if (!sameCells(res, [idx(r + 1, c), idx(r + 2, c)])) fail(`case 2: expected lying below (${r},${c}), got ${JSON.stringify(res)}`);

  // 3. lying horizontal [(r,c),(r,c+1)], tilt down (perpendicular) -> lying [(r+1,c),(r+1,c+1)]
  res = BE.tilt([idx(r, c), idx(r, c + 1)], "down", FULL_FLOOR);
  if (!sameCells(res, [idx(r + 1, c), idx(r + 1, c + 1)])) fail(`case 3: expected lying shifted down, got ${JSON.stringify(res)}`);

  // 4. lying horizontal [(r,c),(r,c+1)], tilt right (along-axis, toward far cell) -> standing (r,c+2)
  res = BE.tilt([idx(r, c), idx(r, c + 1)], "right", FULL_FLOOR);
  if (!sameCells(res, [idx(r, c + 2)])) fail(`case 4: expected standing at (${r},${c + 2}), got ${JSON.stringify(res)}`);

  // 5. lying horizontal [(r,c),(r,c+1)], tilt left (along-axis, away from far cell) -> standing (r,c-1)
  res = BE.tilt([idx(r, c), idx(r, c + 1)], "left", FULL_FLOOR);
  if (!sameCells(res, [idx(r, c - 1)])) fail(`case 5: expected standing at (${r},${c - 1}), got ${JSON.stringify(res)}`);

  // 6. tilt toward a cell outside floorSet -> null
  const tinyFloor = new Set([idx(r, c)]);
  res = BE.tilt([idx(r, c)], "right", tinyFloor);
  if (res !== null) fail(`case 6 (not in floorSet): expected null, got ${JSON.stringify(res)}`);
  res = BE.tilt([idx(0, 0)], "up", FULL_FLOOR); // off-grid
  if (res !== null) fail(`case 6 (off-grid): expected null, got ${JSON.stringify(res)}`);

  // 7-11. the vertical-lying mirror of cases 1-5 — the axisVertical===true
  // arm of tilt()'s along-axis/perpendicular branch, previously untested.
  // 7. lying vertical [(r,c),(r+1,c)], tilt right (perpendicular) -> lying [(r,c+1),(r+1,c+1)]
  res = BE.tilt([idx(r, c), idx(r + 1, c)], "right", FULL_FLOOR);
  if (!sameCells(res, [idx(r, c + 1), idx(r + 1, c + 1)])) fail(`case 7: expected lying shifted right, got ${JSON.stringify(res)}`);

  // 8. lying vertical [(r,c),(r+1,c)], tilt left (perpendicular) -> lying [(r,c-1),(r+1,c-1)]
  res = BE.tilt([idx(r, c), idx(r + 1, c)], "left", FULL_FLOOR);
  if (!sameCells(res, [idx(r, c - 1), idx(r + 1, c - 1)])) fail(`case 8: expected lying shifted left, got ${JSON.stringify(res)}`);

  // 9. lying vertical [(r,c),(r+1,c)], tilt down (along-axis, toward far cell) -> standing (r+2,c)
  res = BE.tilt([idx(r, c), idx(r + 1, c)], "down", FULL_FLOOR);
  if (!sameCells(res, [idx(r + 2, c)])) fail(`case 9: expected standing at (${r + 2},${c}), got ${JSON.stringify(res)}`);

  // 10. lying vertical [(r,c),(r+1,c)], tilt up (along-axis, away from far cell) -> standing (r-1,c)
  res = BE.tilt([idx(r, c), idx(r + 1, c)], "up", FULL_FLOOR);
  if (!sameCells(res, [idx(r - 1, c)])) fail(`case 10: expected standing at (${r - 1},${c}), got ${JSON.stringify(res)}`);

  // 11. a lying block tilted off the grid edge -> null (not just a standing one, case 6's coverage)
  res = BE.tilt([idx(0, c), idx(0, c + 1)], "up", FULL_FLOOR); // perpendicular, off the top edge
  if (res !== null) fail(`case 11 (lying off top edge): expected null, got ${JSON.stringify(res)}`);

  if (failures === beforeTilt) ok("all eleven golden tilt cases match (horizontal- and vertical-lying, both axis arms, edge nulls)");

  // ---- 2. isWin ----
  const beforeWin = failures;
  const holeIdx = idx(5, 5);
  if (BE.isWin([holeIdx], holeIdx) !== true) fail("isWin: standing exactly on the hole must be true");
  if (BE.isWin([holeIdx, holeIdx + 1], holeIdx) !== false) fail("isWin: lying over the hole must NOT be a win");
  if (BE.isWin([idx(0, 0)], holeIdx) !== false) fail("isWin: standing elsewhere must be false");
  if (failures === beforeWin) ok("isWin requires standing exactly on the hole");

  // ---- 3. solve() on a small hand-built floor ----
  const beforeSolve = failures;
  // A 4-cell straight corridor: (2,2)-(2,3)-(2,4)-(2,5). Standing at (2,2),
  // tilt right -> lying (2,3)/(2,4), tilt right again (along axis, far
  // cell (2,4)) -> standing (2,5). Hand-verified par = 2.
  const corridor = new Set([idx(2, 2), idx(2, 3), idx(2, 4), idx(2, 5)]);
  const corridorResult = BE.solve(corridor, idx(2, 2), idx(2, 5));
  if (!corridorResult || corridorResult.solvable !== true || corridorResult.par !== 2) {
    fail(`solve: corridor expected {solvable:true, par:2}, got ${JSON.stringify(corridorResult)}`);
  }
  // Two floor cells far enough apart that no tilt sequence can ever bridge
  // them (every intermediate cell is NOT in the floor set) -> unreachable.
  const disconnected = new Set([idx(2, 2), idx(5, 5)]);
  const disconnectedResult = BE.solve(disconnected, idx(2, 2), idx(5, 5));
  if (!disconnectedResult || disconnectedResult.solvable !== false) {
    fail(`solve: disconnected floor expected {solvable:false}, got ${JSON.stringify(disconnectedResult)}`);
  }
  if (failures === beforeSolve) ok("solve() finds the known corridor par and correctly reports an unreachable hole");

  // ---- 4. buildLevel() with a real seeded rng ----
  const FLOOR_COUNT = 24, MIN_PAR = 6;
  const beforeLevel = failures;
  const level = BE.buildLevel(Quirky.daily.mulberry32(12345));
  if (!level || level.floor.length !== FLOOR_COUNT) fail(`buildLevel: expected floor.length ${FLOOR_COUNT}, got ${level && level.floor.length}`);
  if (!level || level.par < MIN_PAR) fail(`buildLevel: expected par >= ${MIN_PAR}, got ${level && level.par}`);
  if (level) {
    const verify = BE.solve(new Set(level.floor), level.start, level.hole);
    if (!verify.solvable || verify.par !== level.par) {
      fail(`buildLevel: level's own claimed par (${level.par}) does not match an independent solve() (${JSON.stringify(verify)})`);
    }
  }
  if (failures === beforeLevel) ok(`buildLevel() returns a ${FLOOR_COUNT}-cell level with an independently-verified par >= ${MIN_PAR}`);

  // ---- 5. buildLevel() fallback path with a degenerate rng ----
  // rng()===0.5 was tried first and does NOT reach the hardcoded fallback —
  // the constant-0.5 carve still yields a valid hole on its very first
  // attempt, so buildLevel returns a normally-generated level. 0.9 was
  // checked (by brute-forcing a handful of constants against this exact
  // engine) to genuinely exhaust all MAX_ATTEMPTS carve/hole-search tries
  // and fall through to the hand-authored fallbackLevel() — confirmed below
  // by asserting the exact fallback shape (par 9, start 0, hole 23), not
  // just "some solvable level came back."
  const beforeFallback = failures;
  const degenerate = () => 0.9;
  let threw = false, forcedLevel;
  try { forcedLevel = BE.buildLevel(degenerate); } catch (e) { threw = true; }
  if (threw) fail("buildLevel: threw on a degenerate rng instead of using the deterministic fallback");
  else if (!forcedLevel || forcedLevel.par !== 9 || forcedLevel.start !== 0 || forcedLevel.hole !== 23) {
    fail(`buildLevel fallback: expected the exact hardcoded fallback shape {par:9,start:0,hole:23}, got ${JSON.stringify(forcedLevel)}`);
  } else {
    const fbVerify = BE.solve(new Set(forcedLevel.floor), forcedLevel.start, forcedLevel.hole);
    if (!fbVerify.solvable || fbVerify.par !== forcedLevel.par) {
      fail(`buildLevel fallback: claimed par (${forcedLevel.par}) does not match an independent solve() (${JSON.stringify(fbVerify)})`);
    }
  }
  if (failures === beforeFallback) ok("a genuinely exhausting rng reaches the exact hardcoded fallback, independently re-verified as solvable");
}

console.log("");
if (failures) {
  console.error(`FAILED — Block Exit engine (${failures} failure(s))`);
  process.exitCode = 1;
} else {
  console.log("PASSED — Block Exit engine (0 failures)");
}
