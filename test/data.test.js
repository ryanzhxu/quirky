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
// zh-tw is deliberately NOT in LOCALES: several datasets have no zh-tw yet and
// are hidden in that locale via i18nGaps, so demanding it everywhere would fail
// by design. But zh-tw content that DOES exist must still be well formed — it
// was landing entirely unchecked for shape. Validate it where present.
const locsIn = (obj) => (obj && obj["zh-tw"]) ? LOCALES.concat("zh-tw") : LOCALES;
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
  // A hint must not contain its own answer. This bites in Chinese and not in
  // English: "Cygnus" and "a swan" share nothing, but 天鵝座's hint saying 天鵝
  // hands the answer over. Four constellations shipped that way (Cygnus, Leo,
  // Pegasus, Libra) in both Chinese locales. Compare against the name with any
  // trailing 座 removed, which is the form that actually leaks.
  for (const loc of Object.keys(c.name || {})) {
    const stem = String(c.name[loc]).replace(/座$/, "").trim();
    const hint = String((c.hint || {})[loc] || "");
    if (stem.length >= 2 && hint.includes(stem)) {
      fail(`constellations ${c.id} [${loc}]: hint names its own answer ("${stem}")`);
    }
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
  for (const loc of locsIn(b)) {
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
if (failures === beforeTk) ok(`${boards.length} boards (${boards.filter((b) => b["zh-tw"]).length} with zh-tw): 8 items each, emoji+label present, no duplicate labels`);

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
  for (const loc of locsIn(set)) {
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
  "data/constellations.js", "data/freehand.js", "data/bluff.js", "data/wyr.js",
  "data/pricecheck.js", "data/compatibility.js", "data/trivia.js", "data/earworm.js", "data/riddler.js", "data/firstline.js", "data/snapcaption.js", "data/almanac.js", "data/tierlist.js", "data/bracket.js", "data/i18n/zh-hk.js", "data/i18n/zh-cn.js"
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

// ---- Simplified characters leaking into Traditional (zh-hk) text ----
// A deliberately NARROW pair list: only characters whose Traditional form is
// unambiguously different. Excludes 面里角表晒谷干只后台, which are all valid in
// Traditional and/or essential Cantonese — a noisy check gets ignored.
console.log("\n[locale purity] no Simplified characters in zh-hk strings");
const beforePurity = failures;
const SIMP_PAIRS = {
  "\u672f": "\u8853", "\u8bed": "\u8a9e", "\u9759": "\u975c", "\u5b66": "\u5b78",
  "\u56fd": "\u570b", "\u4f1a": "\u6703", "\u65f6": "\u6642", "\u4e1c": "\u6771",
  "\u8f66": "\u8eca", "\u95e8": "\u9580", "\u89c1": "\u898b", "\u957f": "\u9577",
  "\u9a6c": "\u99ac", "\u9f99": "\u9f8d", "\u4e0e": "\u8207", "\u4e3a": "\u70ba",
  "\u53d1": "\u767c", "\u5b9e": "\u5be6", "\u8bf4": "\u8aaa", "\u4e66": "\u66f8",
  "\u95ee": "\u554f", "\u9898": "\u984c", "\u8fd9": "\u9019", "\u6837": "\u6a23",
  "\u70b9": "\u9ede", "\u7535": "\u96fb", "\u8111": "\u8166", "\u673a": "\u6a5f",
  "\u5bf9": "\u5c0d", "\u65e0": "\u7121", "\u4e48": "\u9ebc", "\u5f53": "\u7576",
  "\u4ece": "\u5f9e", "\u6765": "\u4f86", "\u4eec": "\u5011", "\u4e2a": "\u500b",
  "\u4e60": "\u7fd2", "\u8282": "\u7bc0", "\u4ef7": "\u50f9", "\u4f18": "\u512a",
  "\u4f20": "\u50b3", "\u52a8": "\u52d5", "\u533a": "\u5340", "\u53d8": "\u8b8a",
  "\u53f7": "\u865f", "\u5417": "\u55ce", "\u542c": "\u807d", "\u5458": "\u54e1",
  "\u5355": "\u55ae", "\u4e70": "\u8cb7", "\u4e71": "\u4e82", "\u8fc7": "\u904e",
  "\u8fd8": "\u9084", "\u8fdb": "\u9032", "\u8fde": "\u9023", "\u9009": "\u9078",
  "\u8fbe": "\u9054", "\u94f6": "\u9280", "\u94c1": "\u9435", "\u95f4": "\u9593",
  "\u9634": "\u9670", "\u9633": "\u967d", "\u96be": "\u96e3", "\u9875": "\u9801",
  "\u98ce": "\u98a8", "\u98de": "\u98db", "\u9c7c": "\u9b5a", "\u9f50": "\u9f4a"
};
function purityWalk(node, where, hits) {
  if (typeof node === "string") {
    const bad = [...new Set([...node].filter((c) => SIMP_PAIRS[c]))];
    if (bad.length) hits.push(`${where}: "${node.slice(0, 40)}" uses ${bad.map((c) => c + "->" + SIMP_PAIRS[c]).join(" ")}`);
    return;
  }
  if (Array.isArray(node)) return node.forEach((v, i) => purityWalk(v, where, hits));
  if (node && typeof node === "object") Object.keys(node).forEach((k) => purityWalk(node[k], where, hits));
}
function purityDescend(node, where, hits) {
  if (Array.isArray(node)) return node.forEach((v) => purityDescend(v, where, hits));
  if (node && typeof node === "object") {
    Object.keys(node).forEach((k) => {
      if (k === "zh-hk") purityWalk(node[k], where, hits);
      else purityDescend(node[k], where, hits);
    });
  }
}
["data/takes.js", "data/telepathy.js", "data/connections.js", "data/rankle.js",
 "data/movies.js", "data/rewind.js", "data/languages.js", "data/constellations.js",
 "data/freehand.js", "data/countries.js", "data/bluff.js", "data/wyr.js",
 "data/pricecheck.js", "data/compatibility.js", "data/trivia.js", "data/earworm.js", "data/riddler.js", "data/firstline.js", "data/snapcaption.js", "data/almanac.js", "data/tierlist.js", "data/bracket.js"].forEach((rel) => {
  if (!fs.existsSync(path.join(ROOT, rel))) return;
  Quirky.data = {};
  load(rel);
  const key = Object.keys(Quirky.data)[0];
  if (!key) return;
  const hits = [];
  purityDescend(Quirky.data[key], rel, hits);
  hits.forEach((h) => fail(h));
});
if (failures === beforePurity) ok("zh-hk content is Traditional throughout (narrow unambiguous pair list)");

// ---- zh-tw purity ----
// zh-tw and zh-hk are both Traditional, so the Simplified check above applies
// to zh-tw unchanged. The risk that is specific to zh-tw is DIFFERENT: text
// copied or adapted from the zh-hk board, which is Cantonese 口語 and reads as
// a foreign language to a Taiwanese reader. This guard catches that leak, plus
// the handful of vocabulary splits that are unambiguous enough to assert.
console.log("\n[locale purity] zh-tw is Taiwan Mandarin, not Cantonese or HK vocabulary");
const beforeTw = failures;

// Particles that only occur in written Cantonese. Any of these in a zh-tw
// string means zh-hk content leaked across.
// NOTE: 係 is deliberately NOT in this list. It is the Cantonese copula, but
// it is also a perfectly ordinary Mandarin character in 關係 / 係數, so
// blacklisting it produces false positives on correct Taiwan Mandarin.
// Genuine Cantonese text effectively always carries one of the others too.
const CANTO = [..."嘅咗唔喺嘢啲咁乜嚟嗰睇諗撳冇"];
// HK -> TW vocabulary. Deliberately narrow: only pairs where the HK form would
// never be the natural Taiwan choice.
const HK_TW = {
  "軟件": "軟體", "網絡": "網路", "視頻": "影片", "屏幕": "螢幕",
  "新西蘭": "紐西蘭", "老撾": "寮國", "沙地阿拉伯": "沙烏地阿拉伯",
  "意大利": "義大利"
};

function twWalk(node, where, hits) {
  if (typeof node === "string") {
    const canto = [...new Set([...node].filter((c) => CANTO.includes(c)))];
    if (canto.length) {
      hits.push(`${where}: "${node.slice(0, 40)}" has Cantonese ${canto.join(" ")} — zh-hk leaked into zh-tw`);
    }
    Object.keys(HK_TW).forEach((hk) => {
      if (node.includes(hk)) hits.push(`${where}: "${node.slice(0, 40)}" uses HK ${hk} -> should be ${HK_TW[hk]}`);
    });
    const simp = [...new Set([...node].filter((c) => SIMP_PAIRS[c]))];
    if (simp.length) {
      hits.push(`${where}: "${node.slice(0, 40)}" uses Simplified ${simp.map((c) => c + "->" + SIMP_PAIRS[c]).join(" ")}`);
    }
    return;
  }
  if (Array.isArray(node)) return node.forEach((v) => twWalk(v, where, hits));
  if (node && typeof node === "object") Object.keys(node).forEach((k) => twWalk(node[k], where, hits));
}
function twDescend(node, where, hits) {
  if (Array.isArray(node)) return node.forEach((v) => twDescend(v, where, hits));
  if (node && typeof node === "object") {
    Object.keys(node).forEach((k) => {
      if (k === "zh-tw") twWalk(node[k], where, hits);
      else twDescend(node[k], where, hits);
    });
  }
}
["data/takes.js", "data/telepathy.js", "data/connections.js", "data/rankle.js",
 "data/movies.js", "data/rewind.js", "data/languages.js", "data/constellations.js",
 "data/freehand.js", "data/countries.js", "data/horoscope.js", "data/bluff.js", "data/wyr.js",
 "data/pricecheck.js", "data/compatibility.js", "data/trivia.js", "data/earworm.js", "data/riddler.js", "data/firstline.js", "data/snapcaption.js", "data/almanac.js", "data/tierlist.js", "data/bracket.js"].forEach((rel) => {
  if (!fs.existsSync(path.join(ROOT, rel))) return;
  Quirky.data = {};
  load(rel);
  const key = Object.keys(Quirky.data)[0];
  if (!key) return;
  const hits = [];
  twDescend(Quirky.data[key], rel, hits);
  hits.forEach((h) => fail(h));
});
// The UI dictionary is the largest single surface and the easiest place for a
// translator to drift into the wrong variety, so it is checked too.
if (fs.existsSync(path.join(ROOT, "data/i18n/zh-tw.js"))) {
  const dictHits = [];
  let twDict = null;
  Quirky.i18n = { register(loc, d) { if (loc === "zh-tw") twDict = d; } };
  load("data/i18n/zh-tw.js");
  delete Quirky.i18n;
  if (twDict) twWalk(twDict, "data/i18n/zh-tw.js", dictHits);
  dictHits.forEach((h) => fail(h));
}
if (failures === beforeTw) ok("zh-tw carries no Cantonese particles, HK vocabulary or Simplified characters");

// ---- DAILY_APPS matches the registry ----
// The cross-app streak only counts an app when its id is in storage.js's
// DAILY_APPS. If the registry marks an app daily: true but the id is absent
// from that list, the app can never advance a player's streak. That drifted
// once — chroma and nonogram were daily but missing from the list.
console.log("\n[registry] DAILY_APPS matches apps marked daily:true");
{
  const beforeReg = failures;
  const cfgSrc = fs.readFileSync(path.join(ROOT, "common/config.js"), "utf8");
  const registryDaily = [...cfgSrc.matchAll(/\{ id: "([a-z0-9]+)"[^}]*daily: *true/g)].map((m) => m[1]);
  const stoSrc = fs.readFileSync(path.join(ROOT, "common/storage.js"), "utf8");
  const listMatch = stoSrc.match(/DAILY_APPS *= *\[([^\]]*)\]/);
  const dailyApps = listMatch ? [...listMatch[1].matchAll(/"([a-z0-9]+)"/g)].map((m) => m[1]) : [];
  const missing = registryDaily.filter((id) => !dailyApps.includes(id));
  const extra = dailyApps.filter((id) => !registryDaily.includes(id));
  if (missing.length) fail(`DAILY_APPS missing daily apps: ${missing.join(", ")} (streak never counts them)`);
  if (extra.length) fail(`DAILY_APPS has ids not marked daily:true in registry: ${extra.join(", ")}`);
  if (failures === beforeReg) ok(`DAILY_APPS lists exactly the ${registryDaily.length} apps marked daily:true`);
}

// ---- bluff: no round contradicts another ----
// Five rounds are drawn per day from one pool, so if round A states as TRUE
// something round B marks as its LIE, drawing both on the same day hands the
// player one of the answers. That shipped once: a Sahara round whose lie was
// "the Sahara is the largest desert" sat alongside an Antarctica round stating
// the same fact as true.
console.log("\n[bluff] no round states as true what another calls a lie");
{
  const beforeBluff = failures;
  Quirky.data = {};
  load("data/bluff.js");
  const rounds = Quirky.data.bluff || [];
  const norm = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  const lieOf = new Map();
  rounds.forEach((r, i) => lieOf.set(norm(r.s[r.lie].en), i));
  rounds.forEach((r, i) => r.s.forEach((st, j) => {
    if (j === r.lie) return;
    const owner = lieOf.get(norm(st.en));
    if (owner !== undefined && owner !== i) {
      fail(`bluff round ${i + 1} states as true what round ${owner + 1} calls its lie: "${st.en.slice(0, 50)}"`);
    }
  }));
  // One round per topic, and one myth per pool. A content pass that does not
  // read the existing pool first will happily re-add a myth that is already in
  // it: ten rounds were appended once and five of them repeated topics already
  // present, one of them with a byte-identical lie.
  const seenTopic = new Map(), seenLie = new Map();
  rounds.forEach((r, i) => {
    const tk = norm(r.topic.en), lk = norm(r.s[r.lie].en);
    if (seenTopic.has(tk)) fail(`bluff round ${i + 1} repeats the topic of round ${seenTopic.get(tk) + 1}: "${r.topic.en}"`);
    else seenTopic.set(tk, i);
    if (seenLie.has(lk)) fail(`bluff round ${i + 1} repeats the lie of round ${seenLie.get(lk) + 1}: "${r.s[r.lie].en.slice(0, 50)}"`);
    else seenLie.set(lk, i);
  });
  // Near-duplicates too. Two lies can be worded differently and still turn on
  // the same fact: "Venus is hottest because it is closest" and "Mercury is
  // hottest because it is closest" both teach Mercury-closest/Venus-hottest,
  // so seeing one gives away the other. Measured over the pool, the only pair
  // above 0.30 Jaccard was that one, at 0.75 — so 0.45 separates cleanly.
  const STOP = new Set("a an the is are was were be been it its of to in on at for and or but that this these those you your they them their with from as so not no than then there here what which who when how much many very only just all can could would will do does did have has had".split(" "));
  const bag = (t) => new Set(t.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));
  const jac = (a, b) => { const inter = [...a].filter((x) => b.has(x)).length; return inter / (a.size + b.size - inter); };
  const lieBags = rounds.map((r) => bag(r.s[r.lie].en));
  for (let i = 0; i < rounds.length; i++) {
    for (let j = i + 1; j < rounds.length; j++) {
      const sim = jac(lieBags[i], lieBags[j]);
      if (sim >= 0.45) fail(`bluff rounds ${i + 1} and ${j + 1} turn on the same fact (${sim.toFixed(2)} overlap): "${rounds[i].s[rounds[i].lie].en}" / "${rounds[j].s[rounds[j].lie].en}"`);
    }
  }
  if (failures === beforeBluff) ok(`${rounds.length} bluff rounds: distinct topics and lies, none near-duplicate, no round contradicts another`);
}

// ---- wyr: dilemma integrity ----
// wyr ships all four locales from day one (no i18nGaps), unlike the shared
// LOCALES = ["en","zh-hk","zh-cn"] const used above for i18nGaps-aware apps.
console.log("\n[wyr] dilemma integrity");
{
  const beforeWyr = failures;
  Quirky.data = {};
  load("data/wyr.js");
  const entries = Quirky.data.wyr || [];
  const WYR_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];
  const norm = (t) => (t || "").toLowerCase().replace(/[^a-z0-9一-鿿 ]/g, "").trim();
  const bag = (t) => new Set(norm(t).split(/\s+/).filter((w) => w.length > 1));
  const jac = (a, b) => { const inter = [...a].filter((x) => b.has(x)).length; return a.size + b.size ? inter / (a.size + b.size - inter) : 0; };

  if (entries.length < 12) fail(`wyr has only ${entries.length} entries — pilot floor is 12 (release floor is 40, matching connections/telepathy's pickDaily class)`);

  const seenId = new Set(), seenStem = new Map(), seenPair = new Map();
  entries.forEach((e, i) => {
    const tag = `wyr[${i}] (${e.id || "no id"})`;
    if (!e.id || !/^[a-z0-9-]+$/.test(e.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
    else if (seenId.has(e.id)) fail(`${tag}: duplicate id`);
    else seenId.add(e.id);

    if (!["a", "b", "split"].includes(e.lean)) fail(`${tag}: lean must be "a"/"b"/"split", got ${JSON.stringify(e.lean)}`);

    const hasEst = e.est !== null && e.est !== undefined;
    const hasSource = !!e.source;
    if (hasEst !== hasSource) fail(`${tag}: est and source must appear together (attribution rule) — est=${JSON.stringify(e.est)} source=${JSON.stringify(e.source)}`);
    if (hasEst && (!Number.isInteger(e.est) || e.est < 50 || e.est > 95)) fail(`${tag}: est must be an integer in [50,95], got ${e.est}`);

    if (!e.a || !e.a.e || !e.b || !e.b.e) { fail(`${tag}: missing a.e/b.e emoji`); return; }
    if (e.a.e === e.b.e) fail(`${tag}: a and b use the same emoji ${e.a.e}`);

    WYR_LOCALES.forEach((loc) => {
      const stem = e.stem && e.stem[loc];
      const aT = e.a[loc] && e.a[loc].text, aC = e.a[loc] && e.a[loc].case;
      const bT = e.b[loc] && e.b[loc].text, bC = e.b[loc] && e.b[loc].case;
      if (!stem || !aT || !aC || !bT || !bC) { fail(`${tag}: missing stem/a.text/a.case/b.text/b.case for locale "${loc}"`); return; }
      if (loc === "en" && (!/\?\s*$/.test(stem) || !/\brather\b/i.test(stem))) fail(`${tag}: en stem should be a "would you rather...?" question — got "${stem}"`);
      if (/\?/.test(aT) || /\?/.test(bT)) fail(`${tag}: option text should be a noun phrase, not a question, in locale "${loc}"`);
      const capText = loc === "en" ? 60 : 24, capCase = loc === "en" ? 110 : 40;
      if (aT.length > capText || bT.length > capText) fail(`${tag}: option text over ${capText} chars in locale "${loc}"`);
      if (aC.length > capCase || bC.length > capCase) fail(`${tag}: case text over ${capCase} chars in locale "${loc}"`);
      // Only the editorial "case for" commentary is checked, not the stem/option
      // text — a dilemma is allowed to mention a real quantity as its own premise
      // (e.g. "phone always at 100%"), that's not a crowd-opinion statistic.
      if (!hasSource && (/%|％|\/10/.test(aC + bC))) fail(`${tag}: locale "${loc}" case text contains an unattributed number-like statistic (no source on this entry)`);
      if (norm(aT) === norm(bT) || jac(bag(aT), bag(bT)) >= 0.8) fail(`${tag}: locale "${loc}" — a.text and b.text are near-duplicate ("${aT}" / "${bT}")`);
      if (norm(aC) === norm(bC) || jac(bag(aC), bag(bC)) >= 0.8) fail(`${tag}: locale "${loc}" — a.case and b.case are near-duplicate ("${aC}" / "${bC}")`);
    });

    const stemKey = norm(e.stem && e.stem.en);
    if (stemKey) {
      if (seenStem.has(stemKey)) fail(`${tag}: stem duplicates entry "${seenStem.get(stemKey)}"`);
      else seenStem.set(stemKey, e.id);
    }
    const pairKey = e.a.en && e.b.en ? [norm(e.a.en.text), norm(e.b.en.text)].sort().join("|") : null;
    if (pairKey) {
      if (seenPair.has(pairKey)) fail(`${tag}: same option pair as entry "${seenPair.get(pairKey)}" (sides may just be flipped)`);
      else seenPair.set(pairKey, e.id);
    }
  });
  if (failures === beforeWyr) ok(`${entries.length} wyr dilemmas x ${WYR_LOCALES.length} locales: ids unique, lean valid, est/source paired and bounded, sides distinct, no duplicate stems or pairs, no unattributed statistics`);
}

// ---- pricecheck: item integrity ----
// pricecheck ships all four locales from day one (no i18nGaps), like wyr.
console.log("\n[pricecheck] price item integrity");
{
  const beforePc = failures;
  Quirky.data = {};
  load("data/pricecheck.js");
  const items = Quirky.data.pricecheck || [];
  const PC_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  if (items.length < 12) fail(`pricecheck has only ${items.length} items — pilot floor is 12 (matches wyr's pool-size class)`);

  const seenId = new Set(), seenPrice = new Map();
  items.forEach((it, i) => {
    const tag = `pricecheck[${i}] (${it.id || "no id"})`;
    if (!it.id || !/^[a-z0-9-]+$/.test(it.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
    else if (seenId.has(it.id)) fail(`${tag}: duplicate id`);
    else seenId.add(it.id);

    if (!it.emoji) fail(`${tag}: missing emoji`);

    // Every price is a real, sourced, dated number — never a bare guess. This
    // is the same attribution discipline as wyr's est+source pair: a number
    // with no source is a fabricated statistic (see CLAUDE.md and this
    // file's header).
    if (typeof it.price !== "number" || !(it.price > 0) || !isFinite(it.price)) {
      fail(`${tag}: price must be a finite positive number, got ${JSON.stringify(it.price)}`);
    }
    if (!it.source || typeof it.source !== "string") fail(`${tag}: missing source (attribution is mandatory, not optional here)`);
    if (!it.asOf || typeof it.asOf !== "string") fail(`${tag}: missing asOf (a price with no date reads as a live quote, which this app must never claim)`);

    if (typeof it.price === "number" && it.price > 0) {
      const pk = it.price.toFixed(2);
      if (seenPrice.has(pk)) fail(`${tag}: same price ($${pk}) as entry "${seenPrice.get(pk)}" — every round should be guessable independently`);
      else seenPrice.set(pk, it.id);
    }

    PC_LOCALES.forEach((loc) => {
      const name = it.name && it.name[loc];
      const detail = it.detail && it.detail[loc];
      if (!name || !detail) { fail(`${tag}: missing name/detail for locale "${loc}"`); return; }
      if (name.length > 60) fail(`${tag}: locale "${loc}" name over 60 chars`);
      if (detail.length > 90) fail(`${tag}: locale "${loc}" detail over 90 chars`);
    });
  });
  if (failures === beforePc) ok(`${items.length} pricecheck items x ${PC_LOCALES.length} locales: ids unique, prices unique/positive/sourced/dated, name+detail present`);
}

// ---- compatibility (question sets) ----
// Unlike telepathy, this app ships zh-tw for real from day one — no
// i18nGaps entry — so all four locales are required on every set, not just
// checked-where-present like telepathy's locsIn() helper allows.
console.log("\n[compatibility] question-set integrity");
{
  const beforeCp = failures;
  Quirky.data = {};
  load("data/compatibility.js");
  const cpSets = Quirky.data.compatibility || [];
  const CP_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  // Pilot floor is lower than wyr/pricecheck's 12: each entry here is a full
  // 10-question x 2-option x 4-locale set (heavier than a single dilemma or
  // price item), so 8 sets is a comparable amount of curated content.
  if (cpSets.length < 8) fail(`compatibility has only ${cpSets.length} sets — pilot floor is 8 (heavier per-entry than wyr/pricecheck, so a lower count matches similar total content)`);

  cpSets.forEach((set, i) => {
    CP_LOCALES.forEach((loc) => {
      const block = set[loc];
      if (!block || !Array.isArray(block.qs)) { fail(`compatibility set ${i + 1}: missing locale ${loc}`); return; }
      if (block.qs.length !== 10) { fail(`compatibility set ${i + 1} ${loc}: needs exactly 10 questions (has ${block.qs.length})`); return; }
      block.qs.forEach((q, j) => {
        if (!q.q) fail(`compatibility set ${i + 1} ${loc} q${j + 1}: missing question text`);
        if (!Array.isArray(q.opts) || q.opts.length !== 2) {
          fail(`compatibility set ${i + 1} ${loc} q${j + 1}: needs exactly 2 options`);
          return;
        }
        if (q.opts.some((o) => !o)) fail(`compatibility set ${i + 1} ${loc} q${j + 1}: empty option`);
        if (q.opts[0] === q.opts[1]) fail(`compatibility set ${i + 1} ${loc} q${j + 1}: duplicate options`);
      });
    });
  });
  if (failures === beforeCp) ok(`${cpSets.length} sets x ${CP_LOCALES.length} locales: 10 questions x 2 distinct options each`);
}

// ---- trivia: category pool integrity ----
// Ships all four locales from day one, like wyr/pricecheck/compatibility — no
// i18nGaps entry. `order` is the fixed daily.pickDaily rotation list; `bank`
// holds one full question pool per category, every question of which is
// shown each time that category comes up (Sorter's "show them all, just
// reorder" shape) — so there is no partial-selection count to validate, only
// that `order` and `bank`'s keys agree, and that every question is well formed.
console.log("\n[trivia] category pool integrity");
{
  const beforeTr = failures;
  Quirky.data = {};
  load("data/trivia.js");
  const trivia = Quirky.data.trivia || { order: [], bank: {} };
  const TR_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  const orderKeys = [...trivia.order].sort();
  const bankKeys = Object.keys(trivia.bank).sort();
  if (JSON.stringify(orderKeys) !== JSON.stringify(bankKeys)) {
    fail(`trivia: order [${orderKeys.join(",")}] does not match bank keys [${bankKeys.join(",")}]`);
  }

  const seenId = new Set();
  Object.keys(trivia.bank).forEach((cat) => {
    const pool = trivia.bank[cat];
    if (pool.length < 8) fail(`trivia[${cat}] has only ${pool.length} questions — pilot floor is 8 (matches compatibility's per-category pool size)`);

    const seenQ = new Map();
    pool.forEach((q, i) => {
      const tag = `trivia[${cat}][${i}] (${q.id || "no id"})`;
      if (!q.id || !/^[a-z0-9-]+$/.test(q.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
      else if (seenId.has(q.id)) fail(`${tag}: duplicate id across the whole dataset`);
      else seenId.add(q.id);

      if (!Array.isArray(q.opts) || q.opts.length !== 4) { fail(`${tag}: needs exactly 4 options`); return; }
      if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) fail(`${tag}: correct must be an integer in [0,3], got ${JSON.stringify(q.correct)}`);

      TR_LOCALES.forEach((loc) => {
        const qText = q.q && q.q[loc];
        if (!qText) { fail(`${tag}: missing question text for locale "${loc}"`); return; }
        const optTexts = q.opts.map((o) => o && o[loc]);
        if (optTexts.some((o) => !o)) { fail(`${tag}: missing an option for locale "${loc}"`); return; }
        const distinct = new Set(optTexts);
        if (distinct.size !== 4) fail(`${tag}: locale "${loc}" has duplicate options among ${JSON.stringify(optTexts)}`);
      });

      const qKey = (q.q && q.q.en || "").toLowerCase().trim();
      if (qKey) {
        if (seenQ.has(qKey)) fail(`${tag}: question text duplicates "${seenQ.get(qKey)}" in the same category`);
        else seenQ.set(qKey, q.id);
      }
    });
  });
  if (failures === beforeTr) {
    const total = Object.values(trivia.bank).reduce((n, pool) => n + pool.length, 0);
    ok(`${Object.keys(trivia.bank).length} categories x ${total} questions x ${TR_LOCALES.length} locales: ids unique, 4 distinct options each, correct index in range, order matches bank`);
  }
}

// ---- earworm (melody pool) ----
// Ships all four locales from day one, like compatibility/trivia — no
// i18nGaps entry. `notes` is the one field with no locale (note names are
// universal), so this only validates it against a note-name regex plus a
// sane length range; the real per-piece fact risk is the melody
// transcription itself, which is a code-review concern documented in the
// file's own header, not something this shape check can verify.
console.log("\n[earworm] melody pool integrity");
{
  const beforeEw = failures;
  Quirky.data = {};
  load("data/earworm.js");
  const pieces = Quirky.data.earworm || [];
  const EW_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];
  const EW_GENRES = ["classical", "folk", "holiday"];
  const NOTE_RE = /^[A-G]#?[0-8]$/;

  if (pieces.length < 8) fail(`earworm has only ${pieces.length} pieces — pilot floor is 8 (matches compatibility/trivia's per-pool floor)`);

  const seenId = new Set(), seenTitleEn = new Set();
  pieces.forEach((p, i) => {
    const tag = `earworm[${i}] (${p.id || "no id"})`;
    if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
    else if (seenId.has(p.id)) fail(`${tag}: duplicate id`);
    else seenId.add(p.id);

    if (!EW_GENRES.includes(p.genre)) fail(`${tag}: genre must be one of ${EW_GENRES.join("/")}, got ${JSON.stringify(p.genre)}`);

    EW_LOCALES.forEach((loc) => {
      const title = p.title && p.title[loc];
      const composer = p.composer && p.composer[loc];
      if (!title) fail(`${tag}: missing title for locale "${loc}"`);
      if (!composer) fail(`${tag}: missing composer for locale "${loc}"`);
    });
    if (p.title && p.title.en) {
      const key = p.title.en.toLowerCase().trim();
      if (seenTitleEn.has(key)) fail(`${tag}: duplicate title "${p.title.en}" — every piece must be independently guessable`);
      else seenTitleEn.add(key);
    }

    if (!Array.isArray(p.notes) || p.notes.length < 4 || p.notes.length > 40) {
      fail(`${tag}: notes must be an array of 4–40 entries, got ${p.notes ? p.notes.length : "none"}`);
    } else {
      p.notes.forEach((note, ni) => {
        if (!note || !NOTE_RE.test(note.n)) fail(`${tag} note[${ni}]: "${note && note.n}" is not a valid note name (e.g. "F#4")`);
        if (typeof note.d !== "number" || !(note.d > 0) || !isFinite(note.d)) fail(`${tag} note[${ni}]: duration must be a finite positive number, got ${JSON.stringify(note && note.d)}`);
      });
    }
  });
  if (failures === beforeEw) ok(`${pieces.length} earworm pieces x ${EW_LOCALES.length} locales: ids/titles unique, genre valid, title+composer present, notes well formed`);
}

// ---- riddler (mystery-object pool) ----
// Ships all four locales from day one, like compatibility/trivia/earworm —
// no i18nGaps entry. The one risk specific to this dataset is a clue that
// spoils its own answer (same bug class stargaze's constellation hints hit:
// Cygnus/Leo/Pegasus/Libra all named themselves in Chinese) — checked below
// against every locale's own name, not just English, since a clue can leak
// the answer in Chinese while reading fine in English.
console.log("\n[riddler] mystery-object pool integrity");
{
  const beforeRd = failures;
  Quirky.data = {};
  load("data/riddler.js");
  const objs = Quirky.data.riddler || [];
  const RD_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  if (objs.length < 8) fail(`riddler has only ${objs.length} objects — pilot floor is 8 (matches compatibility/trivia/earworm's per-pool floor)`);

  const seenId = new Set();
  objs.forEach((o, i) => {
    const tag = `riddler[${i}] (${o.id || "no id"})`;
    if (!o.id || !/^[a-z0-9-]+$/.test(o.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
    else if (seenId.has(o.id)) fail(`${tag}: duplicate id`);
    else seenId.add(o.id);

    RD_LOCALES.forEach((loc) => {
      const name = o.name && o.name[loc];
      if (!name) { fail(`${tag}: missing name for locale "${loc}"`); return; }
      const clues = o.clues && o.clues[loc];
      if (!Array.isArray(clues) || clues.length !== 6) {
        fail(`${tag} [${loc}]: needs exactly 6 clues, got ${clues ? clues.length : "none"}`);
        return;
      }
      clues.forEach((clue, ci) => {
        if (!clue || typeof clue !== "string" || !clue.trim()) fail(`${tag} [${loc}] clue ${ci + 1}: empty`);
        // A clue must never contain its own answer, in any locale — the same
        // "no hint contains its own answer" rule the constellation dataset
        // enforces, since a clue can name the object even when the game
        // design intends it to stay cryptic until the reveal ladder finishes.
        if (clue && name.length >= 2 && clue.includes(name)) {
          fail(`${tag} [${loc}] clue ${ci + 1}: names its own answer ("${name}")`);
        }
      });
    });
  });
  if (failures === beforeRd) {
    ok(`${objs.length} riddler objects x ${RD_LOCALES.length} locales: ids unique, 6 clues each, no clue names its own answer`);
  }
}

// ---- firstline: opening-line pool integrity ----
// Ships all four locales from day one, like riddler/trivia/compatibility —
// no i18nGaps entry. Unlike those, `line` is deliberately NOT locale-keyed
// (see data/firstline.js's header): it is one real, fixed source quote shown
// to every viewer regardless of UI language, only title/author/category/
// genre are transcreated. So the checks here validate `line`+`blanks`
// against the dataset's own shared fields, and title/author per locale.
console.log("\n[firstline] opening-line pool integrity");
{
  const beforeFl = failures;
  Quirky.data = {};
  load("data/firstline.js");
  const fl = Quirky.data.firstline || { categories: {}, genres: {}, list: [] };
  const FL_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  if (fl.list.length < 8) fail(`firstline has only ${fl.list.length} works — pilot floor is 8 (matches riddler/earworm/trivia's per-pool floor)`);

  const seenId = new Set(), seenTitleEn = new Set();
  fl.list.forEach((w, i) => {
    const tag = `firstline[${i}] (${w.id || "no id"})`;
    if (!w.id || !/^[a-z0-9-]+$/.test(w.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
    else if (seenId.has(w.id)) fail(`${tag}: duplicate id`);
    else seenId.add(w.id);

    if (!fl.categories[w.category]) fail(`${tag}: unknown category "${w.category}"`);
    if (!fl.genres[w.genre]) fail(`${tag}: unknown genre "${w.genre}"`);
    if (!Number.isInteger(w.year) || w.year < 1000 || w.year > 2026) fail(`${tag}: year must be a plausible integer, got ${JSON.stringify(w.year)}`);

    if (!w.line || typeof w.line !== "string" || !w.line.trim()) { fail(`${tag}: missing line`); return; }
    if (!Array.isArray(w.blanks)) { fail(`${tag}: blanks must be an array`); return; }
    w.blanks.forEach((b) => {
      if (!w.line.includes(b)) fail(`${tag}: blank "${b}" is not a literal substring of line — redaction would silently no-op`);
    });

    FL_LOCALES.forEach((loc) => {
      const title = w.title && w.title[loc];
      const author = w.author && w.author[loc];
      if (!title) fail(`${tag}: missing title for locale "${loc}"`);
      if (!author) fail(`${tag}: missing author for locale "${loc}"`);
    });

    // The line is the puzzle's own clue — same "no hint contains its own
    // answer" rule the riddler/constellation datasets enforce. Checked
    // against the English title only, since `line` never localizes.
    const titleEn = w.title && w.title.en;
    if (titleEn && titleEn.length >= 4 && w.line.toLowerCase().includes(titleEn.toLowerCase())) {
      fail(`${tag}: line names its own title ("${titleEn}")`);
    }

    if (titleEn) {
      const tk = titleEn.toLowerCase().trim();
      if (seenTitleEn.has(tk)) fail(`${tag}: duplicate English title "${titleEn}"`);
      else seenTitleEn.add(tk);
    }
  });
  if (failures === beforeFl) {
    ok(`${fl.list.length} firstline works x ${FL_LOCALES.length} locales: ids unique, category/genre valid, blanks are literal substrings, no line names its own title`);
  }
}

console.log("\n[snapcaption] meme-caption pool integrity");
{
  const beforeSc = failures;
  Quirky.data = {};
  load("data/snapcaption.js");
  const caps = Quirky.data.snapcaption || [];
  const SC_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  if (caps.length < 8) fail(`snapcaption has only ${caps.length} captions — pilot floor is 8 (matches riddler/firstline/earworm's per-pool floor)`);

  const seenId = new Set();
  caps.forEach((c, i) => {
    const tag = `snapcaption[${i}] (${c.id || "no id"})`;
    if (!c.id || !/^[a-z0-9-]+$/.test(c.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
    else if (seenId.has(c.id)) fail(`${tag}: duplicate id`);
    else seenId.add(c.id);

    ["top", "bottom"].forEach((field) => {
      SC_LOCALES.forEach((loc) => {
        const val = c[field] && c[field][loc];
        if (!val || typeof val !== "string" || !val.trim()) fail(`${tag}: missing ${field} for locale "${loc}"`);
      });
    });
  });
  if (failures === beforeSc) {
    ok(`${caps.length} snapcaption entries x ${SC_LOCALES.length} locales: ids unique, top+bottom present for every locale`);
  }
}

console.log("\n[almanac] history-card pool integrity");
{
  const beforeAl = failures;
  Quirky.data = {};
  load("data/almanac.js");
  const al = Quirky.data.almanac || { categories: {}, list: [] };
  const AL_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];
  const CUR_YEAR = new Date().getFullYear();

  if (al.list.length < 8) fail(`almanac has only ${al.list.length} cards — pilot floor is 8 (matches riddler/firstline/snapcaption's per-pool floor)`);

  const seenId = new Set();
  al.list.forEach((c, i) => {
    const tag = `almanac[${i}] (${c.id || "no id"})`;
    if (!c.id || !/^[a-z0-9-]+$/.test(c.id)) fail(`${tag}: id missing or not /^[a-z0-9-]+$/`);
    else if (seenId.has(c.id)) fail(`${tag}: duplicate id`);
    else seenId.add(c.id);

    if (!al.categories[c.category]) fail(`${tag}: unknown category "${c.category}"`);

    const dt = c.date;
    if (!dt || !Number.isInteger(dt.y) || !Number.isInteger(dt.m) || !Number.isInteger(dt.d)) {
      fail(`${tag}: date must be {y,m,d} integers, got ${JSON.stringify(dt)}`);
    } else {
      if (dt.y < 1000 || dt.y > CUR_YEAR) fail(`${tag}: date.y implausible, got ${dt.y}`);
      const rt = new Date(dt.y, dt.m - 1, dt.d);
      if (rt.getFullYear() !== dt.y || rt.getMonth() !== dt.m - 1 || rt.getDate() !== dt.d) {
        fail(`${tag}: date {y:${dt.y},m:${dt.m},d:${dt.d}} is not a real calendar date`);
      }
    }

    AL_LOCALES.forEach((loc) => {
      const headline = c.headline && c.headline[loc];
      const detail = c.detail && c.detail[loc];
      if (!headline || typeof headline !== "string" || !headline.trim()) fail(`${tag}: missing headline for locale "${loc}"`);
      if (!detail || typeof detail !== "string" || !detail.trim()) fail(`${tag}: missing detail for locale "${loc}"`);
    });
  });
  if (failures === beforeAl) {
    ok(`${al.list.length} almanac cards x ${AL_LOCALES.length} locales: ids unique, category valid, date is a real calendar date, headline+detail present for every locale`);
  }
}

// ---- tactics ----
// Tactics ships zero natural-language content (SAN/board squares are
// universal, same shape as data-free codebreak/latinsquare), so there is
// nothing here for the CJK/purity checks above to walk. What DOES need
// checking is correctness of a from-scratch chess engine — a wrong verdict
// here ("that move forces mate") is the same class of bug as inventing a
// fact, just for a puzzle instead of a claim. Trust the checker before
// trusting what it says about the dataset: first prove chess.js against
// textbook-fixed facts (mirrors numberline.test.js's own independent-solver
// cross-check), then run it against every shipped puzzle.
console.log("\n[tactics] chess engine self-check against known facts");
{
  const beforeTcEngine = failures;
  load("apps/tactics/chess.js");
  const TC = Quirky.tacticsChess;

  function perft(board, color, depth) {
    if (depth === 0) return 1;
    const moves = TC.generateLegalMoves(board, color);
    if (depth === 1) return moves.length;
    let count = 0;
    for (const m of moves) count += perft(TC.applyMove(board, m), color === "w" ? "b" : "w", depth - 1);
    return count;
  }
  const start = TC.parseFEN("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1");
  // The standard perft(1..3) counts from the start position — well-known,
  // independently verifiable facts, unrelated to anything this repo authored.
  if (perft(start.board, "w", 1) !== 20) fail("perft(1) from the start position must be 20");
  if (perft(start.board, "w", 2) !== 400) fail("perft(2) from the start position must be 400");
  if (perft(start.board, "w", 3) !== 8902) fail("perft(3) from the start position must be 8902");

  // Fool's mate: 1.f3 e5 2.g4 Qh4# — the fastest possible checkmate in chess.
  const fools = TC.parseFEN("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
  if (!TC.isCheckmate(fools.board, "w")) fail("fool's mate position must be detected as checkmate");
  if (TC.isStalemate(fools.board, "w")) fail("fool's mate is checkmate, not stalemate");

  // A textbook stalemate (not a mate): black king a8, boxed in by white king
  // a5 and queen b6, no legal move and not in check.
  const stale = TC.parseFEN("k7/8/1Q6/K7/8/8/8/8 b - - 0 1");
  if (!TC.isStalemate(stale.board, "b")) fail("known stalemate position must be detected as stalemate");
  if (TC.isCheckmate(stale.board, "b")) fail("stalemate must not also register as checkmate");

  if (failures === beforeTcEngine) ok("chess engine matches perft(1-3), fool's mate and a known stalemate");
}

console.log("\n[tactics] mate-in-2 puzzle pool integrity");
{
  const beforeTc = failures;
  Quirky.data = {};
  load("data/tactics.js");
  const TC = Quirky.tacticsChess;
  const puzzles = Quirky.data.tactics || [];

  if (puzzles.length < 8) fail(`tactics has only ${puzzles.length} puzzles — pilot floor is 8 (matches compatibility/riddler/firstline/trivia/earworm/almanac/snapcaption's per-pool floor)`);

  const seenId = new Set();
  puzzles.forEach((p, i) => {
    const tag = `tactics[${i}] (${p.id || "no id"})`;
    if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) { fail(`${tag}: id missing or not /^[a-z0-9-]+$/`); return; }
    if (seenId.has(p.id)) { fail(`${tag}: duplicate id`); return; }
    seenId.add(p.id);

    if (typeof p.fen !== "string" || p.fen.split(/\s+/).length !== 6) {
      fail(`${tag}: fen must be a well-formed 6-field FEN string, got ${JSON.stringify(p.fen)}`);
      return;
    }
    const pos = TC.parseFEN(p.fen);
    if (pos.turn !== "w") { fail(`${tag}: puzzle must have White to move`); return; }

    const whiteKings = pos.board.filter((s) => s && s.color === "w" && s.type === "K").length;
    const blackPieces = pos.board.filter((s) => s && s.color === "b");
    if (whiteKings !== 1) fail(`${tag}: must have exactly one white king (has ${whiteKings})`);
    if (blackPieces.length !== 1 || blackPieces[0].type !== "K") {
      fail(`${tag}: Black must be a bare king and nothing else (castling/en passant become reachable otherwise, and chess.js does not model either)`);
    }

    if (TC.isInCheck(pos.board, "b")) { fail(`${tag}: Black must not already be in check at the puzzle's start`); return; }
    if (TC.isCheckmate(pos.board, "b") || TC.isStalemate(pos.board, "b")) { fail(`${tag}: position is already checkmate/stalemate before White's first move`); return; }
    if (TC.hasMateInOne(pos.board, "w")) { fail(`${tag}: has an immediate mate in 1 — mislabels itself as "mate in 2"`); return; }

    if (TC.findForcedMateIn2(pos.board, "w").length === 0) {
      fail(`${tag}: no move forces checkmate in 2 against every Black reply — not actually solvable as labelled`);
    }
  });

  if (failures === beforeTc) {
    ok(`${puzzles.length} tactics puzzles: unique ids, well-formed FEN, White to move, Black a bare king, no mate-in-1 shortcut, at least one proven forced mate-in-2`);
  }
}

// ---- tierlist: real-ranking category integrity ----
// Every category's `items` array IS the real, sourced rank order (index 0 =
// rank 1) — the whole point of this app is that the "correct answer" is a
// citation, never a Quirky guess (see data/tierlist.js's own header on why,
// and why that avoids duplicating rankle's pairwise-stat mechanic). A
// category with no source, or with duplicate/missing items, would silently
// turn into either a fabricated statistic or an unplayable round.
console.log("\n[tierlist] real-ranking category integrity");
{
  const beforeTl = failures;
  Quirky.data = {};
  load("data/tierlist.js");
  const cats = Quirky.data.tierlist || [];
  const TL_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  if (cats.length < 4) fail(`tierlist has only ${cats.length} categories — pilot floor is 4 (each entry is a full 7-item sourced ranking, heavier per-entry than a single dilemma/price item)`);

  const seenId = new Set();
  cats.forEach((cat, i) => {
    const tag = `tierlist[${i}] (${cat.id || "no id"})`;
    if (!cat.id || !/^[a-z0-9-]+$/.test(cat.id)) { fail(`${tag}: id missing or not /^[a-z0-9-]+$/`); return; }
    if (seenId.has(cat.id)) { fail(`${tag}: duplicate id`); return; }
    seenId.add(cat.id);

    // A ranking with no citation is a fabricated statistic — same discipline
    // as wyr's est+source pair and pricecheck's source+asOf pair.
    if (!cat.source || typeof cat.source !== "string") fail(`${tag}: missing source (attribution is mandatory, not optional here)`);
    if (!cat.asOf || typeof cat.asOf !== "string") fail(`${tag}: missing asOf (a ranking with no date reads as a live, ongoing measurement, which this app must never claim)`);

    TL_LOCALES.forEach((loc) => {
      const label = cat.label && cat.label[loc];
      const detail = cat.detail && cat.detail[loc];
      if (!label || !detail) fail(`${tag}: missing label/detail for locale "${loc}"`);
    });

    if (!Array.isArray(cat.items) || cat.items.length !== 7) {
      fail(`${tag}: items must be an array of exactly 7 (has ${cat.items ? cat.items.length : 0})`);
      return;
    }
    const seenName = new Set();
    cat.items.forEach((item, j) => {
      const itag = `${tag} item[${j}]`;
      if (!item.name || typeof item.name !== "string" || !item.name.trim()) fail(`${itag}: missing name`);
      else if (seenName.has(item.name)) fail(`${itag}: duplicate name "${item.name}" — every rank must be a distinct item`);
      else seenName.add(item.name);
      if (typeof item.meta !== "string") fail(`${itag}: meta must be a string (may be empty, never missing)`);
    });
  });
  if (failures === beforeTl) {
    ok(`${cats.length} tierlist categories x ${TL_LOCALES.length} locales: unique ids, source+asOf present, label+detail present, exactly 7 distinct-name items each`);
  }
}

// ---- bracket: themed item-set integrity ----
// Every theme needs exactly 8 items — app.js's bracket engine is fixed at 3
// rounds (Quarterfinals/Semifinals/Final = log2(8)), not generalized to an
// arbitrary power of two, so a wrong item count would silently break the
// pairing logic rather than just looking sparse.
console.log("\n[bracket] themed item-set integrity");
{
  const beforeBr = failures;
  Quirky.data = {};
  load("data/bracket.js");
  const themes = (Quirky.data.bracket && Quirky.data.bracket.themes) || [];
  const BR_LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];

  if (themes.length < 2) fail(`bracket has only ${themes.length} themes — pilot floor is 2 (so there is somewhere to go after finishing one)`);

  const seenThemeId = new Set();
  themes.forEach((theme) => {
    const tag = `bracket theme (${theme.id || "no id"})`;
    if (!theme.id || !/^[a-z0-9-]+$/.test(theme.id)) { fail(`${tag}: id missing or not /^[a-z0-9-]+$/`); return; }
    if (seenThemeId.has(theme.id)) { fail(`${tag}: duplicate theme id`); return; }
    seenThemeId.add(theme.id);
    if (!theme.emoji) fail(`${tag}: missing emoji`);

    BR_LOCALES.forEach((loc) => {
      if (!theme.label || !theme.label[loc]) fail(`${tag}: missing theme label for locale "${loc}"`);
    });

    if (!Array.isArray(theme.items) || theme.items.length !== 8) {
      fail(`${tag}: items must be an array of exactly 8 (has ${theme.items ? theme.items.length : 0})`);
      return;
    }
    const seenItemId = new Set();
    theme.items.forEach((item, j) => {
      const itag = `${tag} item[${j}]`;
      if (!item.id || !/^[a-z0-9-]+$/.test(item.id)) { fail(`${itag}: id missing or not /^[a-z0-9-]+$/`); return; }
      if (seenItemId.has(item.id)) fail(`${itag}: duplicate item id "${item.id}" within theme`);
      else seenItemId.add(item.id);
      if (!item.emoji) fail(`${itag}: missing emoji`);
      BR_LOCALES.forEach((loc) => {
        if (!item.label || !item.label[loc]) fail(`${itag}: missing label for locale "${loc}"`);
      });
    });
  });
  if (failures === beforeBr) {
    ok(`${themes.length} bracket themes x ${BR_LOCALES.length} locales: unique ids, emoji + label present, exactly 8 distinct-id items each`);
  }
}

// ---- drift: every daily course must be physically flyable ----
// Drift has no dataset, but it has the same hazard a dataset has: its content is
// generated from the calendar date, so a bad course is not one unlucky player's
// problem — it is everybody's, on the same day, with no way to reroll.
//
// This is not hypothetical. The first version of apps/drift/course.js drew each
// gap centre independently at random, and an autopilot could not get past gate
// ~14 on ANY of 400 days: at SPEED_MAX there is only ~0.65s between walls, worth
// about 190px of climb, while independent draws routinely put consecutive
// centres ~290px apart. MAX_DELTA now clamps that. This block re-derives 400
// consecutive days from the real generator and flies each one, so the day that
// re-breaks it fails here rather than in front of players.
console.log("\n[drift] every daily course is flyable");
{
  const beforeDr = failures;
  load("common/daily.js");
  load("apps/drift/course.js");
  const daily = global.window.Quirky.daily;
  const C = global.window.DriftCourse;

  // A PD autopilot standing in for a competent player: hold to climb when the
  // predicted position is still below the next gap's centre. It is a SUFFICIENT
  // proof — if this simple controller clears the course, a human can. The
  // lookahead sits mid-band (0.17-0.20s both clear all 400 days), so the test
  // measures the course rather than a knife-edge controller tuning.
  const LOOKAHEAD = 0.185;
  const GOAL = 60;              // ~2 minutes of flight, well past the gap floor
  function fly(course) {
    let y = C.H / 2, vy = 0, scrolled = 0, passed = 0, guard = 0;
    const dt = 1 / 120;
    while (passed < GOAL && guard++ < 400000) {
      const target = course[passed].center;
      vy += (((y + vy * LOOKAHEAD) > target) ? C.GRAVITY - C.LIFT : C.GRAVITY) * dt;
      vy = Math.max(C.VY_MIN, Math.min(C.VY_MAX, vy));
      y += vy * dt;
      scrolled += C.speedAt(passed) * dt;
      if (y - C.R < 0 || y + C.R > C.H) return { ok: false, at: passed, why: "floor/ceiling" };
      for (let i = passed; i < course.length; i++) {
        const gx = course[i].x - scrolled;
        if (gx + C.WALL_W < C.PX - C.R) continue;
        if (gx > C.PX + C.R) break;
        const top = course[i].center - course[i].gap / 2;
        const bot = course[i].center + course[i].gap / 2;
        if (y - C.R < top || y + C.R > bot) return { ok: false, at: passed, why: "wall" };
      }
      while (passed < course.length && course[passed].x - scrolled + C.WALL_W < C.PX - C.R) passed++;
    }
    return { ok: passed >= GOAL, at: passed, why: "ran out of simulation" };
  }

  const DAYS = 400;
  let unflyable = 0, shapeBad = 0, maxDelta = 0;
  const seen = new Set();
  for (let d = 0; d < DAYS; d++) {
    const date = new Date(2026, 0, 1 + d);
    const course = C.build(daily, date);
    if (course.length !== C.GATES) { shapeBad++; fail(`day ${d}: built ${course.length} gates, expected ${C.GATES}`); }
    for (let i = 0; i < course.length; i++) {
      const g = course[i];
      const lo = g.gap / 2 + C.EDGE_MARGIN, hi = C.H - lo;
      if (g.gap < C.GAP_MIN - 1e-9 || g.gap > C.GAP_START + 1e-9) { shapeBad++; fail(`day ${d} gate ${i}: gap ${g.gap} outside [${C.GAP_MIN}, ${C.GAP_START}]`); break; }
      if (g.center < lo - 1e-9 || g.center > hi + 1e-9) { shapeBad++; fail(`day ${d} gate ${i}: centre ${g.center.toFixed(1)} outside the field`); break; }
      if (i > 0) {
        const delta = Math.abs(g.center - course[i - 1].center);
        if (delta > maxDelta) maxDelta = delta;
        if (delta > C.MAX_DELTA + 1e-9) { shapeBad++; fail(`day ${d} gate ${i}: centre jumps ${delta.toFixed(1)}px, over MAX_DELTA ${C.MAX_DELTA}`); break; }
      }
    }
    const r = fly(course);
    if (!r.ok) { unflyable++; if (unflyable <= 3) fail(`day ${d}: autopilot only reached gate ${r.at} of ${GOAL} (${r.why})`); }
    seen.add(course.slice(0, 8).map((g) => Math.round(g.center)).join(","));
  }
  // Determinism, both directions: a date must reproduce, and dates must differ.
  const a = C.build(daily, new Date(2026, 5, 1));
  const b = C.build(daily, new Date(2026, 5, 1));
  if (JSON.stringify(a) !== JSON.stringify(b)) fail("drift: the same date built two different courses");
  if (seen.size < DAYS * 0.9) fail(`drift: only ${seen.size} distinct openings across ${DAYS} days — courses are repeating`);

  if (failures === beforeDr) {
    ok(`${DAYS} daily courses: shape valid, max centre jump ${maxDelta.toFixed(0)}px (cap ${C.MAX_DELTA}), ${seen.size} distinct, all flyable to gate ${GOAL}`);
  }
}

// ---- merge: the board rules and the seeded tile stream ----
// Same reasoning as the drift block above: no dataset, but generated content
// that every player shares on a given day, plus a relay link that has to resume
// somebody else's board on exactly the right tile stream. The slide rule is the
// classic source of off-by-one bugs in this genre (a tile merging twice in one
// move), so it is pinned by example as well as by invariant.
console.log("\n[merge] board rules, seeded stream and relay packing");
{
  const beforeMg = failures;
  load("apps/merge/engine.js");
  const E = global.window.MergeEngine;
  const daily = global.window.Quirky.daily;
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---- slideRow, by example -------------------------------------------------
  const cases = [
    { in: [1, 1, 0, 0], out: [2, 0, 0, 0], gained: 4, moved: true, why: "a simple pair merges" },
    { in: [1, 0, 0, 1], out: [2, 0, 0, 0], gained: 4, moved: true, why: "a pair merges across gaps" },
    { in: [1, 1, 1, 0], out: [2, 1, 0, 0], gained: 4, moved: true, why: "three of a kind merges the leading pair only" },
    { in: [1, 1, 1, 1], out: [2, 2, 0, 0], gained: 8, moved: true, why: "four of a kind makes two pairs, not one" },
    { in: [1, 1, 2, 0], out: [2, 2, 0, 0], gained: 4, moved: true, why: "a tile just formed by a merge cannot merge again this move" },
    { in: [2, 1, 1, 0], out: [2, 2, 0, 0], gained: 4, moved: true, why: "the trailing pair merges behind a bigger tile" },
    { in: [1, 2, 1, 2], out: [1, 2, 1, 2], gained: 0, moved: false, why: "an alternating row cannot move" },
    { in: [0, 0, 0, 1], out: [1, 0, 0, 0], gained: 0, moved: true, why: "sliding with no merge still counts as a move" },
    { in: [1, 0, 0, 0], out: [1, 0, 0, 0], gained: 0, moved: false, why: "an already-packed row is inert" },
    { in: [0, 0, 0, 0], out: [0, 0, 0, 0], gained: 0, moved: false, why: "an empty row is inert" }
  ];
  let slideBad = 0;
  for (const c of cases) {
    const r = E.slideRow(c.in);
    if (!eq(r.row, c.out) || r.gained !== c.gained || r.moved !== c.moved) {
      slideBad++;
      fail(`slideRow ${JSON.stringify(c.in)} -> ${JSON.stringify(r.row)} g=${r.gained} m=${r.moved}, expected ${JSON.stringify(c.out)} g=${c.gained} m=${c.moved} (${c.why})`);
    }
  }
  if (!slideBad) ok(`slideRow: ${cases.length} rules hold, including "a merged tile cannot merge twice"`);

  // ---- move() orientation ----------------------------------------------------
  // Row-major grid with one tile at the top-left corner: each direction must
  // carry it to the matching corner, which catches a transposed index map.
  {
    const corner = E.emptyGrid(); corner[5] = 3;      // r1,c1
    const want = { left: 4, right: 7, up: 1, down: 13 };
    let dirBad = 0;
    for (const dir of Object.keys(want)) {
      const g = E.move(corner, dir).grid;
      const at = g.indexOf(3);
      if (at !== want[dir]) { dirBad++; fail(`move "${dir}" put the tile at index ${at}, expected ${want[dir]}`); }
    }
    if (!dirBad) ok("move(): all four directions carry a tile to the correct edge");
  }

  // ---- Invariant: a move never creates or destroys value ----------------------
  // Face-value sum is conserved by sliding and merging (two 2s become one 4), so
  // any drift here means a tile was duplicated or dropped.
  {
    const faceSum = (g) => g.reduce((a, e) => a + (e ? Math.pow(2, e) : 0), 0);
    let consBad = 0, plays = 0, moves = 0;
    const dirs = ["left", "right", "up", "down"];
    for (let seed = 0; seed < 60; seed++) {
      const rng = daily.mulberry32(seed * 7919 + 13);
      const stream = E.makeStream(daily, new Date(2026, 0, 1 + seed), 0);
      let g = E.emptyGrid(), score = 0;
      g = stream.spawn(g).grid; g = stream.spawn(g).grid;
      let guard = 0;
      while (E.canMove(g) && guard++ < 4000) {
        const dir = dirs[Math.floor(rng() * 4)];
        const before = faceSum(g);
        const r = E.move(g, dir);
        if (!r.moved) continue;
        if (faceSum(r.grid) !== before) { consBad++; fail(`move "${dir}" changed the face-value sum ${before} -> ${faceSum(r.grid)}`); break; }
        score += r.gained;
        const sp = stream.spawn(r.grid);
        g = sp.grid;
        moves++;
      }
      if (g.length !== E.N) { consBad++; fail(`grid lost its shape: length ${g.length}`); }
      if (g.some((e) => e < 0 || !Number.isInteger(e))) { consBad++; fail("grid holds a non-integer or negative exponent"); }
      if (E.canMove(g)) { consBad++; fail("a finished game still reports a legal move"); }
      if (score < 0) { consBad++; fail("negative score"); }
      plays++;
    }
    if (!consBad) ok(`${plays} random games to completion (${moves} moves): value conserved, board well-formed, terminal state genuinely terminal`);
  }

  // ---- The seeded stream ------------------------------------------------------
  {
    const day = new Date(2026, 3, 9);
    const seqFor = (draws) => {
      const s = E.makeStream(daily, day, draws);
      let g = E.emptyGrid(), out = [];
      for (let i = 0; i < 8; i++) { const r = s.spawn(g); g = r.grid; out.push(r.placed + ":" + g[r.placed]); }
      return out;
    };
    const a = seqFor(0), b = seqFor(0);
    if (!eq(a, b)) fail("merge: the same date produced two different tile streams");
    const other = (() => {
      const s = E.makeStream(daily, new Date(2026, 3, 10), 0);
      let g = E.emptyGrid(), out = [];
      for (let i = 0; i < 8; i++) { const r = s.spawn(g); g = r.grid; out.push(r.placed + ":" + g[r.placed]); }
      return out;
    })();
    if (eq(a, other)) fail("merge: two different dates produced the same tile stream");

    // Fast-forward equivalence — the property every relay link depends on.
    // Spawning k times from scratch and then continuing must equal starting a
    // stream already told that k spawns happened. If RANDS_PER_SPAWN ever stops
    // matching the real number of draws per spawn, this is what catches it.
    let ffBad = 0;
    for (const k of [1, 2, 5, 9]) {
      const s1 = E.makeStream(daily, day, 0);
      let g1 = E.emptyGrid();
      for (let i = 0; i < k; i++) g1 = s1.spawn(g1).grid;
      const s2 = E.makeStream(daily, day, k);
      let g2 = g1.slice();
      const tail1 = [], tail2 = [];
      for (let i = 0; i < 5; i++) {
        const r1 = s1.spawn(g1); g1 = r1.grid; tail1.push(r1.placed + ":" + g1[r1.placed]);
        const r2 = s2.spawn(g2); g2 = r2.grid; tail2.push(r2.placed + ":" + g2[r2.placed]);
      }
      if (!eq(tail1, tail2)) { ffBad++; fail(`merge: resuming after ${k} spawns diverged from playing straight through (${tail1.join(",")} vs ${tail2.join(",")})`); }
      if (s1.count() !== s2.count()) { ffBad++; fail(`merge: spawn counters disagree after resume (${s1.count()} vs ${s2.count()})`); }
    }
    if (!ffBad) ok("seeded stream: stable per date, differs across dates, and a resumed board continues the identical sequence");
  }

  // ---- Relay packing ----------------------------------------------------------
  {
    let packBad = 0;
    for (let seed = 0; seed < 40; seed++) {
      const rng = daily.mulberry32(seed + 991);
      const g = E.emptyGrid().map(() => (rng() < 0.35 ? 0 : 1 + Math.floor(rng() * 14)));
      const s = E.packGrid(g);
      if (s.length !== E.N) { packBad++; fail(`packGrid produced ${s.length} characters, expected ${E.N}`); break; }
      if (!eq(E.unpackGrid(s), g)) { packBad++; fail(`packGrid/unpackGrid did not round-trip: ${s}`); break; }
    }
    for (const bad of ["", "abc", "0".repeat(15), "0".repeat(17), "!".repeat(16)]) {
      if (E.unpackGrid(bad) !== null) { packBad++; fail(`unpackGrid accepted malformed input ${JSON.stringify(bad)}`); }
    }
    if (!packBad) ok("relay packing: 40 boards round-trip in 16 characters, malformed input rejected");
  }

  if (failures === beforeMg) ok("merge engine green");
}

// ---- sweep: every daily board must be finishable without guessing ----
// The app makes an explicit promise in its help text — "you will never have to
// guess" — so that promise needs enforcing rather than hoping. A guessy board
// is far worse for a DAILY than for a private game: everyone gets the same
// board, so one 50/50 is a 50/50 for every player at once.
console.log("\n[sweep] every daily board is solvable by deduction alone");
{
  const beforeSw = failures;
  load("apps/sweep/engine.js");
  const S = global.window.SweepEngine;
  const daily = global.window.Quirky.daily;

  const DAYS = 400;
  let bad = 0, maxAttempts = 0, totalAttempts = 0, minOpening = Infinity;
  const shapes = new Set();
  for (let d = 0; d < DAYS; d++) {
    const date = new Date(2026, 0, 1 + d);
    const b = S.build(daily, "sweep", date);
    if (!b) { bad++; fail(`day ${d}: no solvable layout found in ${S.MAX_ATTEMPTS} attempts`); continue; }

    const mines = b.mine.filter(Boolean).length;
    if (mines !== S.MINES) { bad++; fail(`day ${d}: ${mines} mines, expected ${S.MINES}`); }

    // Counts must actually describe the board, or the whole puzzle is a lie.
    const fresh = S.countsFor(b.mine);
    for (let i = 0; i < S.N; i++) {
      if (fresh[i] !== b.count[i]) { bad++; fail(`day ${d} cell ${i}: count ${b.count[i]} disagrees with the mine layout`); break; }
    }

    if (b.count[b.start] !== 0) { bad++; fail(`day ${d}: opening cell is a ${b.count[b.start]}, not a cascade`); }
    if (b.mine[b.start]) { bad++; fail(`day ${d}: opening cell is a mine`); }

    const opened = b.revealed.filter(Boolean).length;
    if (opened < 2) { bad++; fail(`day ${d}: opening revealed only ${opened} cell(s) — nothing to reason from`); }
    minOpening = Math.min(minOpening, opened);
    for (let i = 0; i < S.N; i++) if (b.revealed[i] && b.mine[i]) { bad++; fail(`day ${d}: the opening revealed a mine`); break; }

    // Re-run the solver independently of build()'s own acceptance check.
    if (!S.solve(b.mine, b.count, b.revealed)) { bad++; fail(`day ${d}: board is NOT solvable by deduction — a guess would be forced`); }

    maxAttempts = Math.max(maxAttempts, b.attempts);
    totalAttempts += b.attempts;
    shapes.add(b.mine.map((m) => (m ? 1 : 0)).join(""));
  }

  // Determinism, both ways.
  const a1 = S.build(daily, "sweep", new Date(2026, 6, 4));
  const a2 = S.build(daily, "sweep", new Date(2026, 6, 4));
  if (JSON.stringify(a1.mine) !== JSON.stringify(a2.mine)) fail("sweep: the same date built two different boards");
  if (shapes.size < DAYS) fail(`sweep: only ${shapes.size} distinct layouts across ${DAYS} days`);

  // The guarantee is only worth anything if the solver actually rejects things.
  // Without this, a solver that returned true unconditionally would sail through
  // every check above and the "no guessing" promise would be vacuous.
  {
    let tried = 0, rejected = 0;
    const rng = daily.mulberry32(20260910);
    while (tried < 200) {
      const mine = new Array(S.N).fill(false);
      let placed = 0;
      while (placed < S.MINES) {
        const p = Math.min(S.N - 1, Math.floor(rng() * S.N));
        if (!mine[p]) { mine[p] = true; placed++; }
      }
      const count = S.countsFor(mine);
      const zeros = [];
      for (let z = 0; z < S.N; z++) if (count[z] === 0) zeros.push(z);
      if (!zeros.length) continue;
      const revealed = new Array(S.N).fill(false);
      S.floodReveal(count, revealed, zeros[Math.min(zeros.length - 1, Math.floor(rng() * zeros.length))]);
      tried++;
      if (!S.solve(mine, count, revealed)) rejected++;
    }
    const pct = Math.round((rejected / tried) * 100);
    if (rejected === 0) fail("sweep: the solver accepted every unfiltered layout — it is not actually filtering, so the no-guess promise is vacuous");
    else ok(`solver genuinely rejects: ${pct}% of ${tried} unfiltered layouts need a guess and would never be shipped`);
  }

  if (failures === beforeSw) {
    ok(`${DAYS} daily boards: ${S.MINES} mines each, counts consistent, safe cascade opening (>= ${minOpening} cells), all solvable without guessing (mean ${(totalAttempts / DAYS).toFixed(1)} layouts tried, worst ${maxAttempts})`);
  }
}

// ---- dropfour: rules, opponent competence, and link forgery ----
// The link carries the entire position, and a URL is user-editable, so the
// unpack guard is a correctness feature rather than a nicety: without it a
// hand-typed board is indistinguishable from a real one.
console.log("\n[dropfour] rules, opponent and link integrity");
{
  const beforeDf = failures;
  load("apps/dropfour/engine.js");
  const D = global.window.DropFourEngine;
  const daily = global.window.Quirky.daily;
  const at = (b, r, c) => b[r * D.COLS + c];

  // ---- gravity ----------------------------------------------------------
  {
    let g = D.emptyBoard();
    g = D.drop(g, 3, 1);
    if (at(g, D.ROWS - 1, 3) !== 1) fail("a disc did not fall to the bottom of an empty column");
    g = D.drop(g, 3, 2);
    if (at(g, D.ROWS - 2, 3) !== 2) fail("the second disc did not stack on the first");
    for (let k = 0; k < D.ROWS - 2; k++) g = D.drop(g, 3, 1);
    if (D.drop(g, 3, 1) !== null) fail("a full column accepted another disc");
    if (D.validMoves(g).includes(3)) fail("validMoves offered a full column");
    if (D.validMoves(g).length !== D.COLS - 1) fail("validMoves miscounted the open columns");
    ok("gravity: discs stack from the bottom and a full column is refused");
  }

  // ---- win detection, all four orientations -----------------------------
  {
    const lines = [
      { name: "horizontal", cells: [[5, 0], [5, 1], [5, 2], [5, 3]] },
      { name: "vertical", cells: [[5, 0], [4, 0], [3, 0], [2, 0]] },
      { name: "diagonal up", cells: [[5, 0], [4, 1], [3, 2], [2, 3]] },
      { name: "diagonal down", cells: [[2, 0], [3, 1], [4, 2], [5, 3]] }
    ];
    let winBad = 0;
    for (const line of lines) {
      const b = D.emptyBoard();
      for (const [r, c] of line.cells) b[r * D.COLS + c] = 1;
      const st = D.status(b);
      if (st.state !== "win" || st.player !== 1) { winBad++; fail(`${line.name} four was not detected as a win`); }
      else if (st.cells.length !== 4) { winBad++; fail(`${line.name} win reported ${st.cells.length} cells`); }
    }
    // Three in a row must NOT be a win, and neither must a line broken by a gap.
    const near = D.emptyBoard();
    [[5, 0], [5, 1], [5, 2]].forEach(([r, c]) => { near[r * D.COLS + c] = 1; });
    if (D.status(near).state !== "playing") { winBad++; fail("three in a row was reported as a win"); }
    const split = D.emptyBoard();
    [[5, 0], [5, 1], [5, 3], [5, 4]].forEach(([r, c]) => { split[r * D.COLS + c] = 1; });
    if (D.status(split).state !== "playing") { winBad++; fail("a line broken by a gap was reported as a win"); }
    if (!winBad) ok("win detection: all four orientations found, three-in-a-row and broken lines correctly ignored");
  }

  // ---- the opponent is not embarrassing ---------------------------------
  // Two properties, checked over many random reachable positions rather than a
  // couple of hand-built ones: take a win when it exists, block one when it
  // does not. Everything past that is taste.
  {
    const rng = daily.mulberry32(4041);
    let winChances = 0, winTaken = 0, blockChances = 0, blockMade = 0;
    for (let trial = 0; trial < 300; trial++) {
      // Random legal position from alternating play, stopped before it ends.
      let b = D.emptyBoard(), p = 1;
      const plies = 2 + Math.floor(rng() * 12);
      let alive = true;
      for (let m = 0; m < plies && alive; m++) {
        const moves = D.validMoves(b);
        if (!moves.length) break;
        b = D.drop(b, moves[Math.floor(rng() * moves.length)], p);
        if (D.status(b).state !== "playing") alive = false;
        p = p === 1 ? 2 : 1;
      }
      if (!alive) continue;
      const me = p, opp = p === 1 ? 2 : 1;
      const winning = D.validMoves(b).filter((c) => D.status(D.drop(b, c, me)).state === "win");
      const losing = D.validMoves(b).filter((c) => D.status(D.drop(b, c, opp)).state === "win");
      const choice = D.bestMove(b, me, 4);
      if (winning.length) {
        winChances++;
        if (winning.includes(choice)) winTaken++;
      } else if (losing.length === 1) {
        blockChances++;
        if (choice === losing[0]) blockMade++;
      }
      if (!D.validMoves(b).includes(choice)) fail(`bestMove returned illegal column ${choice}`);
    }
    if (winChances && winTaken !== winChances) fail(`opponent missed ${winChances - winTaken} of ${winChances} immediate wins`);
    if (blockChances && blockMade !== blockChances) fail(`opponent missed ${blockChances - blockMade} of ${blockChances} forced blocks`);
    ok(`opponent: took ${winTaken}/${winChances} immediate wins and made ${blockMade}/${blockChances} forced blocks, always legally`);
  }

  // ---- a full game always terminates legally ----------------------------
  {
    let b = D.emptyBoard(), p = 1, plies = 0;
    while (D.status(b).state === "playing" && plies < D.N) {
      const c = D.bestMove(b, p, 4);
      const nb = D.drop(b, c, p);
      if (!nb) { fail("self-play produced an illegal move"); break; }
      b = nb; p = p === 1 ? 2 : 1; plies++;
    }
    const st = D.status(b);
    if (st.state === "playing") fail("self-play did not reach a terminal position");
    else ok(`self-play reaches a clean ${st.state} in ${plies} plies`);
  }

  // ---- link codec, including forgery -------------------------------------
  {
    let b = D.emptyBoard(), p = 1;
    for (let i = 0; i < 9; i++) { b = D.drop(b, D.validMoves(b)[0], p); p = p === 1 ? 2 : 1; }
    const packed = D.pack(b, p);
    const back = D.unpack(packed);
    if (!back || JSON.stringify(back.board) !== JSON.stringify(b) || back.turn !== p) fail("dropfour: a real position did not round-trip through the link codec");
    if (packed.length !== D.N + 2) fail(`dropfour: packed length ${packed.length}, expected ${D.N + 2}`);

    const forged = [
      ["", "empty"],
      ["nonsense", "gibberish"],
      ["0".repeat(41) + ".1", "too short"],
      ["0".repeat(43) + ".1", "too long"],
      ["3".repeat(42) + ".1", "an impossible cell value"],
      ["0".repeat(42) + ".3", "an impossible side to move"],
      ["1" + "0".repeat(41) + ".2", "a disc floating above empty space"],
      ["1".repeat(21) + "0".repeat(21) + ".1", "one side having moved far more than the other"]
    ];
    let forgeBad = 0;
    for (const [s, why] of forged) {
      if (D.unpack(s) !== null) { forgeBad++; fail(`dropfour: unpack accepted ${why} (${JSON.stringify(s.slice(0, 12))}…)`); }
    }
    if (!forgeBad) ok(`link codec: round-trips a real position and rejects all ${forged.length} forged ones, including floating discs and impossible move counts`);
  }

  if (failures === beforeDf) ok("dropfour engine green");
}

// ---- summary ----
console.log("\n" + (failures ? `FAILED — ${failures} issue(s)` : "PASSED — all dataset checks green"));
process.exit(failures ? 1 : 0);
