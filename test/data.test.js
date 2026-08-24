/* Quirky — dataset integrity test. Zero dependencies.
   Run: node test/data.test.js  (also part of `npm test`)
   Validates the shape of game datasets so a bad edit cannot ship a broken daily. */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

let failures = 0;
function fail(msg) { failures++; console.error("  ✗ " + msg); }
function ok(msg) { console.log("  ✓ " + msg); }

// Load data files through the same window-shim the app uses.
const Quirky = { data: {} };
global.window = { Quirky }; global.Quirky = Quirky;
function load(p) { /* eslint-disable-line */ eval(rd(p)); }

// ---- connections ----
console.log("\n[connections] board integrity");
load("data/connections.js");
const LOCALES = ["en", "zh-hk", "zh-cn"];
const puzzles = Quirky.data.connections || [];
if (!puzzles.length) fail("no connections puzzles loaded");
puzzles.forEach((p, i) => {
  for (const loc of LOCALES) {
    const b = p[loc];
    if (!b) { fail(`puzzle ${i + 1} missing locale ${loc}`); continue; }
    if (!Array.isArray(b.groups) || b.groups.length !== 4) { fail(`puzzle ${i + 1} ${loc}: needs exactly 4 groups`); continue; }
    const words = [];
    b.groups.forEach((g, gi) => {
      if (!g.name || typeof g.name !== "string") fail(`puzzle ${i + 1} ${loc} group ${gi + 1}: missing name`);
      if (!Array.isArray(g.words) || g.words.length !== 4) fail(`puzzle ${i + 1} ${loc} group ${gi + 1}: needs exactly 4 words`);
      (g.words || []).forEach((w) => words.push(w));
    });
    const dupes = words.filter((w, wi) => words.indexOf(w) !== wi);
    if (dupes.length) fail(`puzzle ${i + 1} ${loc}: duplicate words on board: ${[...new Set(dupes)].join(", ")}`);
  }
});
if (!failures) ok(`${puzzles.length} puzzles × ${LOCALES.length} locales: 4×4 groups, all 16 words unique per board`);

// ---- summary ----
console.log("\n" + (failures ? `FAILED — ${failures} issue(s)` : "PASSED — all dataset checks green"));
process.exit(failures ? 1 : 0);
