/* Quirky — challenge-link codec test. Zero dependencies.
   Run: node test/link.test.js  (also part of `npm test`)

   Guards the property we got WRONG once, at the cost of a real bug:

     Appending to a pool must not change what an outstanding link resolves to.

   v1 links carried only a day number and re-derived the board through
   pickDaily, which seededShuffle's the WHOLE array. Fisher-Yates over N+delta
   items yields a different permutation, so appending remapped every day->board
   assignment. An outstanding link then resolved to a DIFFERENT board while
   still applying the sender's answers positionally — silently corrupt, not
   visibly broken. v2 carries the board's index, so resolution no longer
   depends on the pool's length or on the mapping function at all.

   These tests exercise the real link.js files, not a reimplementation. */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
let failures = 0;
function ok(name, cond, detail) {
  if (cond) { console.log("  ✓ " + name); }
  else { failures++; console.error("  ✗ " + name + (detail ? "\n      " + detail : "")); }
}

// Load a link.js in a sandbox and hand back its Quirky namespace entry.
function loadCodec(app, globalName) {
  // In a browser `window` IS the global object, so link.js assigns
  // window.Quirky and then reads bare `Quirky`. Make the sandbox
  // self-referential or that second read is a ReferenceError.
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.location = { search: "", href: "https://quirky.gg/", pathname: "/", hash: "" };
  sandbox.history = { replaceState() {} };
  sandbox.URLSearchParams = URLSearchParams;
  sandbox.URL = URL;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "apps", app, "link.js"), "utf8"), sandbox);
  return sandbox.window.Quirky[globalName];
}

// The resolution rule both apps implement (see their boardForDay): prefer the
// carried index; fall back to the day-based pick only when there isn't one.
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hashString(s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seededShuffle(list, seed) {
  var rng = mulberry32(seed), out = list.slice();
  for (var i = out.length - 1; i > 0; i--) {
    var j = Math.floor(rng() * (i + 1));
    var t = out[i]; out[i] = out[j]; out[j] = t;
  }
  return out;
}
function pickDaily(list, salt, day) {
  var order = seededShuffle(list, hashString(salt));
  return order[((day % order.length) + order.length) % order.length];
}
function resolve(pool, salt, decoded) {
  if (decoded.idx !== null && decoded.idx !== undefined && pool[decoded.idx]) return pool[decoded.idx];
  return pickDaily(pool, salt, decoded.day);
}

const CASES = [
  { app: "telepathy", global: "mindLink", salt: "telepathy", answers: [0, 3, 1, 2, 0, 1, 3, 2], field: "answers" },
  { app: "takes", global: "tierChallenge", salt: "takes", tiers: [0, 4, 1, 2, 3, 0, 4, 1], field: "tiers" }
];

for (const c of CASES) {
  console.log("\n[" + c.app + "] challenge-link codec");
  const codec = loadCodec(c.app, c.global);
  const payload = c[c.field];

  // A pool of named boards, then the same pool with 15 appended.
  const pool = Array.from({ length: 25 }, (_, i) => "board" + i);
  const grown = pool.concat(Array.from({ length: 15 }, (_, i) => "new" + i));

  const day = 40;
  const idx = pool.indexOf(pickDaily(pool, c.salt, day));
  const opts = { day: day, idx: idx, locale: "en" };
  opts[c.field] = payload;

  const raw = codec.encode(opts);
  ok("encode emits a v2 five-field code", /^2\.\d+\.\d+\.en\.\d{8}$/.test(raw), "got: " + raw);

  const back = codec.decode(raw);
  ok("round-trips day, idx, locale and payload",
    back && back.day === day && back.idx === idx && back.locale === "en" &&
    JSON.stringify(back[c.field]) === JSON.stringify(payload),
    JSON.stringify(back));

  // THE regression: same link, pool grown underneath it.
  ok("resolves to the SAME board after the pool grows 25 -> 40",
    resolve(pool, c.salt, back) === resolve(grown, c.salt, back),
    "before=" + resolve(pool, c.salt, back) + " after=" + resolve(grown, c.salt, back));

  // Proof the bug was real, not theoretical: the v1 shape does drift.
  const v1 = ["1", day, "en", payload.join("")].join(".");
  const v1back = codec.decode(v1);
  ok("still decodes a v1 link, with idx null", v1back && v1back.idx === null, JSON.stringify(v1back));
  ok("v1 link DOES drift when the pool grows (the bug v2 fixes)",
    resolve(pool, c.salt, v1back) !== resolve(grown, c.salt, v1back),
    "v1 happened to land on the same board; pick another day for this fixture");

  // Defensive decoding — a bad link must fall back, never throw.
  const bad = ["", "2.1.0.en", "2.1.0.en.0123456", "2.1.0.xx.01230123",
    "2.0.0.en.01230123", "3.1.0.en.01230123", "2.1.-1.en.01230123",
    "2.1.x.en.01230123", "1.1.en.0123456"];
  ok("rejects every malformed shape", bad.every((b) => codec.decode(b) === null),
    "accepted: " + bad.filter((b) => codec.decode(b) !== null).join(" | "));

  // An index past the end of the pool must not crash the resolver; the app
  // falls back to the day pick, which always yields a real board.
  const far = codec.decode(codec.encode(Object.assign({}, opts, { idx: 9999 })));
  ok("an out-of-range index falls back instead of returning undefined",
    resolve(pool, c.salt, far) !== undefined);
}

// ---------------------------------------------------------------------------
// common/link.js — the "play my exact puzzle" codec used by the GUESS dailies.
//
// Different contract from the two codecs above: it carries NO answer payload,
// because every app that uses it HAS a right answer and an answer-carrying
// link would spoil the puzzle. The index property is the same one, and matters
// for the same reason, so it is guarded the same way.
console.log("\n[common] shared puzzle-link codec");
{
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.location = { search: "", href: "https://quirky.gg/", pathname: "/", hash: "" };
  sandbox.history = { replaceState() {} };
  sandbox.URLSearchParams = URLSearchParams;
  sandbox.URL = URL;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "common", "daily.js"), "utf8"), sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "common", "link.js"), "utf8"), sandbox);
  const link = sandbox.window.Quirky.link;

  const pool = Array.from({ length: 25 }, (_, i) => "puzzle" + i);
  const grown = pool.concat(Array.from({ length: 15 }, (_, i) => "new" + i));
  const day = 40;
  const idx = 7;

  const raw = link.encode({ day: day, idx: idx, locale: "en" });
  ok("encode emits a v1 FOUR-field code", /^1\.\d+\.\d+\.en$/.test(raw), "got: " + raw);

  // Structural guarantee, not a style check: a fourth dot would mean the
  // format had gained a payload slot, i.e. room to leak the answer.
  ok("format has no slot for an answer payload", raw.split(".").length === 4, raw);

  const back = link.decode(raw);
  ok("round-trips day, idx and locale",
    back && back.day === day && back.idx === idx && back.locale === "en",
    JSON.stringify(back));

  // Resolve reads the live URL, so drive it the way a browser would.
  function resolveWith(search, list) {
    sandbox.location.search = search;
    return link.resolve(list, "guess");
  }

  // THE regression, same as above: a link must survive its pool growing.
  const before = resolveWith("?p=" + raw, pool);
  const after = resolveWith("?p=" + raw, grown);
  ok("resolves to the SAME puzzle after the pool grows 25 -> 40",
    before.item === after.item && before.item === pool[idx],
    "before=" + before.item + " after=" + after.item);

  ok("marks a link arrival as shared", before.shared === true);

  const plain = resolveWith("", pool);
  ok("no link falls through to today's daily",
    plain.shared === false && pool.indexOf(plain.item) !== -1,
    JSON.stringify(plain));

  ok("an out-of-range index falls back to the daily instead of undefined",
    resolveWith("?p=1.40.9999.en", pool).item !== undefined);

  const bad = ["", "1.40.7", "1.40.7.en.0123", "2.40.7.en", "1.40.7.xx",
    "1.x.7.en", "1.40.-1.en", "1.40.7.EN", "garbage"];
  ok("rejects every malformed shape", bad.every((b) => link.decode(b) === null),
    "accepted: " + bad.filter((b) => link.decode(b) !== null).join(" | "));

  ok("encodeUrl appends with the right separator",
    link.encodeUrl("https://quirky.gg/apps/atlas/", { day: 1, idx: 2, locale: "en" })
      .endsWith("/?p=1.1.2.en") &&
    link.encodeUrl("https://quirky.gg/apps/atlas/?x=1", { day: 1, idx: 2, locale: "en" })
      .endsWith("&p=1.1.2.en"));
}

console.log("\n" + (failures
  ? "FAILED — " + failures + " link-codec check(s)"
  : "PASSED — challenge links survive pool growth (v2 carries the board index)"));
process.exit(failures ? 1 : 0);
