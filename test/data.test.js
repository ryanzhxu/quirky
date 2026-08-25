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

// ---- movies (Plot Twist) ----
console.log("\n[movies] list integrity");
load("data/movies.js");
const beforeMv = failures;
const mv = Quirky.data.movies || {};
const glist = mv.genres || {};
const films = mv.list || [];
if (films.length < 80) fail(`movies: expected a rich pool (≥80), has ${films.length}`);
const seenT = new Set();
films.forEach((m) => {
  if (!m.t || !m.hk || !m.cn) fail(`movies: "${m.t || "?"}" missing a title variant (t/hk/cn)`);
  if (seenT.has(m.t)) fail(`movies: duplicate title ${m.t}`);
  seenT.add(m.t);
  if (!(m.y > 1900 && m.y < 2100)) fail(`movies: "${m.t}" has bad year ${m.y}`);
  if (!glist[m.g]) fail(`movies: "${m.t}" has unknown genre key "${m.g}"`);
  if (!Array.isArray(m.e) || m.e.length < 4 || m.e.length > 6) fail(`movies: "${m.t}" needs 4–6 emoji (has ${(m.e || []).length})`);
});
for (const gk in glist) for (const loc of LOCALES) {
  if (!glist[gk][loc]) fail(`movies: genre ${gk} missing locale ${loc}`);
}
if (failures === beforeMv) ok(`${films.length} films: unique titles, 3 title variants, valid genres, 4–6 emoji each`);

// ---- languages (Babel) ----
console.log("\n[languages] list integrity");
load("data/languages.js");
const beforeLg = failures;
const lg = Quirky.data.languages || {};
const langs = lg.list || [];
if (langs.length < 40) fail(`languages: expected ≥40, has ${langs.length}`);
const seenId = new Set();
langs.forEach((l) => {
  if (seenId.has(l.id)) fail(`languages: duplicate id ${l.id}`);
  seenId.add(l.id);
  for (const loc of LOCALES) if (!l.name || !l.name[loc]) fail(`languages ${l.id}: name missing locale ${loc}`);
  if (!lg.families[l.fam]) fail(`languages ${l.id}: unknown family "${l.fam}"`);
  if (!lg.scripts[l.script]) fail(`languages ${l.id}: unknown script "${l.script}"`);
  if (!lg.regions[l.region]) fail(`languages ${l.id}: unknown region "${l.region}"`);
  if (!Array.isArray(l.p) || l.p.length !== 2 || !l.p[0] || !l.p[1]) fail(`languages ${l.id}: needs exactly 2 phrases`);
});
for (const map of ["families", "scripts", "regions", "meanings"]) {
  for (const k in lg[map]) for (const loc of LOCALES) {
    if (!lg[map][k][loc]) fail(`languages: ${map}.${k} missing locale ${loc}`);
  }
}
if (failures === beforeLg) ok(`${langs.length} languages: 3-locale names, valid family/script/region keys, 2 phrases each`);

// ---- rewind ----
console.log("\n[rewind] year integrity");
load("data/rewind.js");
const beforeRw = failures;
const years = Quirky.data.rewind || [];
if (years.length < 30) fail(`rewind: expected ≥30 years, has ${years.length}`);
const seenY = new Set();
years.forEach((it) => {
  if (!(it.y >= 1900 && it.y <= 2025)) fail(`rewind: year ${it.y} out of the 1900–2025 guess range`);
  if (seenY.has(it.y)) fail(`rewind: duplicate year ${it.y}`);
  seenY.add(it.y);
  if (!Array.isArray(it.e) || it.e.length !== 3) fail(`rewind ${it.y}: needs exactly 3 events`);
  (it.e || []).forEach((ev, i) => {
    for (const loc of LOCALES) if (!ev[loc]) fail(`rewind ${it.y} event ${i + 1}: missing locale ${loc}`);
  });
});
if (failures === beforeRw) ok(`${years.length} years: unique, in range, 3 events × 3 locales each`);

// ---- countries (Atlas) ----
console.log("\n[countries] outline integrity");
load("data/countries.js");
const beforeAt = failures;
const countries = Quirky.data.countries || [];
if (countries.length < 150) fail(`countries: expected ≥150, has ${countries.length}`);
const seenC = new Set();
countries.forEach((c) => {
  for (const loc of LOCALES) if (!c.n || !c.n[loc]) fail(`countries: "${c.n && c.n.en}" missing name locale ${loc}`);
  if (seenC.has(c.n.en)) fail(`countries: duplicate ${c.n.en}`);
  seenC.add(c.n.en);
  if (!Array.isArray(c.c) || c.c.length !== 2 || Math.abs(c.c[0]) > 90 || Math.abs(c.c[1]) > 180) fail(`countries ${c.n.en}: bad centroid ${JSON.stringify(c.c)}`);
  if (!Array.isArray(c.r) || !c.r.length) { fail(`countries ${c.n.en}: no rings`); return; }
  c.r.forEach((ring) => {
    if (ring.length < 4) fail(`countries ${c.n.en}: degenerate ring (${ring.length} pts)`);
    ring.forEach(([x, y]) => {
      if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) fail(`countries ${c.n.en}: point out of 100-box (${x},${y})`);
    });
  });
});
if (failures === beforeAt) ok(`${countries.length} countries: 3-locale names, valid centroids, normalized rings`);

// ---- airports (Great Circle guess pool) ----
console.log("\n[airports] row integrity");
load("data/airports.js");
const beforeAp = failures;
const airports = Quirky.data.airports || [];
if (airports.length < 300) fail(`airports: expected ≥300, has ${airports.length}`);
const seenIata = new Set();
airports.forEach((a) => {
  if (!Array.isArray(a) || a.length !== 6) { fail(`airports: bad row shape ${JSON.stringify(a).slice(0, 60)}`); return; }
  const [iata, name, city, country, lat, lon] = a;
  if (!/^[A-Z]{3}$/.test(iata)) fail(`airports: bad IATA "${iata}"`);
  if (seenIata.has(iata)) fail(`airports: duplicate IATA ${iata}`);
  seenIata.add(iata);
  if (!name || !city || !country) fail(`airports ${iata}: missing name/city/country`);
  if (!(typeof lat === "number" && Math.abs(lat) <= 90)) fail(`airports ${iata}: bad lat ${lat}`);
  if (!(typeof lon === "number" && Math.abs(lon) <= 180)) fail(`airports ${iata}: bad lon ${lon}`);
});
if (failures === beforeAp) ok(`${airports.length} airports: unique IATA, valid coordinates, complete rows`);

// ---- constellations (Stargaze) ----
console.log("\n[constellations] map integrity");
load("data/constellations.js");
const beforeSg = failures;
const sg = Quirky.data.constellations || {};
const cons = sg.list || [];
if (cons.length < 15) fail(`constellations: expected ≥15, has ${cons.length}`);
const seenSg = new Set();
cons.forEach((c) => {
  if (seenSg.has(c.id)) fail(`constellations: duplicate id ${c.id}`);
  seenSg.add(c.id);
  for (const loc of LOCALES) {
    if (!c.name || !c.name[loc]) fail(`constellations ${c.id}: name missing ${loc}`);
    if (!c.hint || !c.hint[loc]) fail(`constellations ${c.id}: hint missing ${loc}`);
  }
  if (!sg.hemis[c.hemi]) fail(`constellations ${c.id}: unknown hemi "${c.hemi}"`);
  if (!sg.seasons[c.season]) fail(`constellations ${c.id}: unknown season "${c.season}"`);
  if (!Array.isArray(c.stars) || c.stars.length < 4) fail(`constellations ${c.id}: needs ≥4 stars`);
  (c.stars || []).forEach(([x, y, m], i) => {
    if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) fail(`constellations ${c.id} star ${i}: out of box (${x},${y})`);
    if (!(m >= 1 && m <= 4)) fail(`constellations ${c.id} star ${i}: bad magnitude ${m}`);
  });
  (c.lines || []).forEach(([a, b]) => {
    if (!(a >= 0 && a < c.stars.length && b >= 0 && b < c.stars.length)) fail(`constellations ${c.id}: line refs bad star index [${a},${b}]`);
  });
});
for (const map of ["seasons", "hemis"]) for (const k in sg[map]) for (const loc of LOCALES) {
  if (!sg[map][k][loc]) fail(`constellations: ${map}.${k} missing locale ${loc}`);
}
if (failures === beforeSg) ok(`${cons.length} constellations: names/hints ×3, valid hemi/season, stars in box, line indices valid`);

// ---- takes (tier-list boards) ----
console.log("\n[takes] board integrity");
load("data/takes.js");
const beforeTk = failures;
const boards = Quirky.data.takes || [];
if (boards.length < 25) fail(`takes: expected >=25 boards, has ${boards.length}`);
boards.forEach((b, i) => {
  for (const loc of LOCALES) {
    const board = b[loc];
    if (!board) { fail(`takes board ${i + 1}: missing locale ${loc}`); continue; }
    if (!board.prompt) fail(`takes board ${i + 1} ${loc}: missing prompt`);
    if (!Array.isArray(board.items) || board.items.length !== 8) {
      fail(`takes board ${i + 1} ${loc}: needs exactly 8 items (has ${(board.items || []).length})`);
      continue;
    }
    const labels = [];
    board.items.forEach((it, j) => {
      if (!it.e) fail(`takes board ${i + 1} ${loc} item ${j + 1}: missing emoji`);
      if (!it.l) fail(`takes board ${i + 1} ${loc} item ${j + 1}: missing label`);
      labels.push(it.l);
    });
    const dupes = labels.filter((l, li) => labels.indexOf(l) !== li);
    if (dupes.length) fail(`takes board ${i + 1} ${loc}: duplicate labels: ${[...new Set(dupes)].join(", ")}`);
  }
});
if (failures === beforeTk) ok(`${boards.length} boards x ${LOCALES.length} locales: 8 items each, emoji+label present, no duplicate labels`);

// ---- freehand (wildcard shapes) ----
console.log("\n[freehand] shape integrity");
load("data/freehand.js");
const beforeFh = failures;
const shapes = Quirky.data.freehand || [];
if (shapes.length < 20) fail(`freehand: expected >=20 wildcard shapes, has ${shapes.length}`);
const seenFh = new Set();
shapes.forEach((sh) => {
  if (seenFh.has(sh.id)) fail(`freehand: duplicate id ${sh.id}`);
  seenFh.add(sh.id);
  if (!sh.emoji) fail(`freehand ${sh.id}: missing emoji`);
  for (const loc of LOCALES) if (!sh.n || !sh.n[loc]) fail(`freehand ${sh.id}: name missing locale ${loc}`);
  if (!Array.isArray(sh.pts) || sh.pts.length < 10 || sh.pts.length > 41) {
    fail(`freehand ${sh.id}: needs 10-41 points (has ${(sh.pts || []).length})`);
    return;
  }
  sh.pts.forEach(([x, y]) => {
    if (!(x >= 0 && x <= 100 && y >= 0 && y <= 100)) fail(`freehand ${sh.id}: point out of 100-box (${x},${y})`);
  });
  const first = sh.pts[0], last = sh.pts[sh.pts.length - 1];
  const gap = Math.hypot(first[0] - last[0], first[1] - last[1]);
  if (gap > 12) fail(`freehand ${sh.id}: outline not closed (start-end gap ${gap.toFixed(1)})`);
});
if (failures === beforeFh) ok(`${shapes.length} wildcard shapes: unique ids, 3-locale names, closed outlines in the 100-box`);

// ---- telepathy (question sets) ----
console.log("\n[telepathy] question-set integrity");
load("data/telepathy.js");
const beforeTp = failures;
const sets = Quirky.data.telepathy || [];
if (sets.length < 14) fail(`telepathy: expected >=14 sets, has ${sets.length}`);
sets.forEach((set, i) => {
  for (const loc of LOCALES) {
    const block = set[loc];
    if (!block || !Array.isArray(block.qs)) { fail(`telepathy set ${i + 1}: missing locale ${loc}`); continue; }
    if (block.qs.length !== 8) { fail(`telepathy set ${i + 1} ${loc}: needs exactly 8 questions (has ${block.qs.length})`); continue; }
    block.qs.forEach((q, j) => {
      if (!q.q) fail(`telepathy set ${i + 1} ${loc} q${j + 1}: missing question text`);
      if (!Array.isArray(q.opts) || q.opts.length !== 4) {
        fail(`telepathy set ${i + 1} ${loc} q${j + 1}: needs exactly 4 options`);
        return;
      }
      if (q.opts.some(function (o) { return !o; })) fail(`telepathy set ${i + 1} ${loc} q${j + 1}: empty option`);
      const uniq = new Set(q.opts);
      if (uniq.size !== 4) fail(`telepathy set ${i + 1} ${loc} q${j + 1}: duplicate options`);
    });
  }
});
if (failures === beforeTp) ok(`${sets.length} sets x ${LOCALES.length} locales: 8 questions x 4 distinct options each`);

// ---- CJK typography (all datasets + dictionaries) ----
// Chinese text uses full-width punctuation. A half-width comma sitting directly
// after a CJK character reads as machine-generated to a native reader, and it
// shipped once already (148 of them in telepathy). Cheap to check, so check it.
console.log("\n[typography] full-width punctuation in CJK text");
const beforeCjk = failures;
const CJK_FILES = [
  "data/telepathy.js", "data/takes.js", "data/connections.js", "data/rankle.js",
  "data/movies.js", "data/rewind.js", "data/languages.js", "data/countries.js",
  "data/constellations.js", "data/freehand.js",
  "data/i18n/zh-hk.js", "data/i18n/zh-cn.js"
];
const HALF = { ",": "，", "?": "？", "!": "！", ";": "；" };
CJK_FILES.forEach((rel) => {
  if (!fs.existsSync(path.join(ROOT, rel))) return;
  const txt = rd(rel);
  Object.keys(HALF).forEach((h) => {
    // Check BOTH sides. Mark-then-CJK catches a Chinese sentence punctuating
    // after a Latin word ("Pong,開啟"), which the after-CJK rule alone misses.
    // A JS separator is always ", " so it can never match mark-immediately-CJK.
    const after = txt.match(new RegExp("[\u4e00-\u9fff]\\" + h, "g")) || [];
    const before = txt.match(new RegExp("\\" + h + "[\u4e00-\u9fff]", "g")) || [];
    const hits = after.concat(before);
    if (hits.length) {
      fail(`${rel}: ${hits.length} half-width "${h}" adjoining CJK — use "${HALF[h]}" (e.g. ${JSON.stringify(hits[0])})`);
    }
  });
});
if (failures === beforeCjk) ok(`${CJK_FILES.length} data/dictionary files: full-width punctuation throughout CJK text`);

// ---- summary ----
console.log("\n" + (failures ? `FAILED — ${failures} issue(s)` : "PASSED — all dataset checks green"));
process.exit(failures ? 1 : 0);
