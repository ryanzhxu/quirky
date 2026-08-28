/* Generates data/nonogram.js — daily 5x5 nonogram puzzles.

   Run: node scripts/gen-nonogram.js

   Why a pre-generated dataset instead of generating in the browser: a nonogram
   is only fair if its clues admit EXACTLY ONE solution. Verifying that needs a
   solver, and a puzzle that turns out ambiguous has to be thrown away and
   retried. Doing that at page load would be wasted work on every device and
   would risk shipping an unsolvable daily. Generating offline lets us reject
   ambiguous grids once, here, and ship only puzzles proven unique.

   The dataset carries NO localised content — grids and numbers only — so this
   app costs nothing to translate and is available in every locale the day it
   ships. That is the whole reason it was chosen.

   Uniqueness is checked exhaustively, not heuristically: for a 5x5 the row
   candidates matching each row clue are few, so we enumerate every combination
   of row candidates and count how many satisfy the column clues. Exactly one
   is required. */
"use strict";
const fs = require("fs");
const path = require("path");

const N = 5;
const WANT = 120;

// Deterministic PRNG so regenerating the file reproduces the same puzzles.
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Run-lengths of filled cells, e.g. [1,0,1,1,0] -> [1,2]. An empty line is [0],
// which is how nonograms conventionally write "nothing in this line".
function clueOf(line) {
  const out = [];
  let run = 0;
  for (const v of line) {
    if (v) run++;
    else if (run) { out.push(run); run = 0; }
  }
  if (run) out.push(run);
  return out.length ? out : [0];
}

// Every length-N line whose runs match `clue`.
function candidates(clue) {
  const out = [];
  const total = 1 << N;
  for (let bits = 0; bits < total; bits++) {
    const line = [];
    for (let i = 0; i < N; i++) line.push((bits >> (N - 1 - i)) & 1);
    const c = clueOf(line);
    if (c.length === clue.length && c.every((v, i) => v === clue[i])) out.push(line);
  }
  return out;
}

// Counts solutions, stopping at 2 — we only care whether it is exactly one.
function countSolutions(rowClues, colClues) {
  const perRow = rowClues.map(candidates);
  if (perRow.some((c) => c.length === 0)) return 0;
  let found = 0;
  const grid = [];

  // Prune as soon as a partial grid cannot satisfy a column clue: the filled
  // count so far must not exceed the column total, and completed columns must
  // match exactly.
  function colFeasible(depth) {
    for (let c = 0; c < N; c++) {
      const col = [];
      for (let r = 0; r < depth; r++) col.push(grid[r][c]);
      const need = colClues[c].reduce((a, b) => a + b, 0);
      const have = col.reduce((a, b) => a + b, 0);
      if (have > need) return false;
      if (have + (N - depth) < need) return false;
      if (depth === N) {
        const cc = clueOf(col);
        if (cc.length !== colClues[c].length || !cc.every((v, i) => v === colClues[c][i])) return false;
      }
    }
    return true;
  }

  (function place(r) {
    if (found > 1) return;
    if (r === N) { if (colFeasible(N)) found++; return; }
    for (const cand of perRow[r]) {
      grid[r] = cand;
      if (colFeasible(r + 1)) place(r + 1);
      if (found > 1) return;
    }
    grid.length = r;
  })(0);

  return found;
}

function generate() {
  const rng = mulberry32(0x5EED9);
  const puzzles = [];
  const seen = new Set();
  let tries = 0;

  while (puzzles.length < WANT && tries < 400000) {
    tries++;
    const density = 0.42 + rng() * 0.22; // 42–64% filled reads as a picture, not noise
    const grid = [];
    for (let r = 0; r < N; r++) {
      const row = [];
      for (let c = 0; c < N; c++) row.push(rng() < density ? 1 : 0);
      grid.push(row);
    }
    const filled = grid.flat().reduce((a, b) => a + b, 0);
    if (filled < 8 || filled > 18) continue;                 // too sparse or too solid to be interesting
    if (grid.some((r) => r.every((v) => !v))) continue;       // a blank row gives a free line
    const cols = [];
    for (let c = 0; c < N; c++) cols.push(grid.map((r) => r[c]));
    if (cols.some((c) => c.every((v) => !v))) continue;

    const rowClues = grid.map(clueOf);
    const colClues = cols.map(clueOf);
    const key = JSON.stringify([rowClues, colClues]);
    if (seen.has(key)) continue;

    if (countSolutions(rowClues, colClues) !== 1) continue;

    seen.add(key);
    puzzles.push({ g: grid.map((r) => r.join("")).join(""), r: rowClues, c: colClues });
  }
  return { puzzles, tries };
}

const { puzzles, tries } = generate();
if (puzzles.length < WANT) {
  console.error(`only produced ${puzzles.length}/${WANT} after ${tries} tries`);
  process.exit(1);
}

const body = puzzles
  .map((p) => `  { g: "${p.g}", r: ${JSON.stringify(p.r)}, c: ${JSON.stringify(p.c)} }`)
  .join(",\n");

const out = `/* Quirky dataset — Nonogram (數織) daily puzzles. GENERATED, do not hand-edit.
   Regenerate with: node scripts/gen-nonogram.js

   Every puzzle here has been proven to have EXACTLY ONE solution by exhaustive
   search over the row candidates — an ambiguous nonogram is an unfair one.

   Shape: g = the 5x5 solution as 25 chars of "0"/"1", row-major.
          r = clue runs per row, top to bottom.
          c = clue runs per column, left to right.
   A line with nothing in it is written [0], the nonogram convention.

   No localised content by design: this dataset is grids and numbers, so the
   app is playable in every locale without a translation pass. */
window.Quirky = window.Quirky || {};
Quirky.data = Quirky.data || {};
Quirky.data.nonogram = [
${body}
];
`;

fs.writeFileSync(path.resolve(__dirname, "..", "data", "nonogram.js"), out, "utf8");
console.log(`wrote ${puzzles.length} unique-solution puzzles (from ${tries} candidate grids)`);
