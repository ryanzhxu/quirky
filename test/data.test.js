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

// ---- rankle ----
console.log("\n[rankle] category integrity");
load("data/rankle.js");
const beforeRk = failures;
const cats = Quirky.data.rankle || [];
if (cats.length < 10) fail(`rankle needs ≥10 categories for distinct daily rounds (has ${cats.length})`);
cats.forEach((c) => {
  if (!c.id) fail("rankle category missing id");
  for (const loc of LOCALES) {
    if (!c.label || !c.label[loc]) fail(`rankle ${c.id}: label missing locale ${loc}`);
    if (!c.unit || !(loc in c.unit)) fail(`rankle ${c.id}: unit missing locale ${loc}`);
  }
  if (!Array.isArray(c.items) || c.items.length < 8) fail(`rankle ${c.id}: needs ≥8 items`);
  const vals = new Set();
  (c.items || []).forEach((it) => {
    for (const loc of LOCALES) if (!it.n || !it.n[loc]) fail(`rankle ${c.id}: item missing name locale ${loc}`);
    if (typeof it.v !== "number" || !(it.v > 0)) fail(`rankle ${c.id}: item "${it.n && it.n.en}" needs a positive numeric v`);
    if (vals.has(it.v)) fail(`rankle ${c.id}: duplicate value ${it.v} — the game cannot compare a tie`);
    vals.add(it.v);
  });
});
if (failures === beforeRk) ok(`${cats.length} categories: labels/units/names in 3 locales, all values unique per category`);

// ---- summary ----
console.log("\n" + (failures ? `FAILED — ${failures} issue(s)` : "PASSED — all dataset checks green"));
process.exit(failures ? 1 : 0);
