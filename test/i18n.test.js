/* Quirky — i18n & brand regression test. Zero dependencies.
   Run: node test/i18n.test.js  (or: npm test)
   Guards the bug classes we actually hit: locale key drift, placeholder loss,
   missing keys referenced by code, and stale brand strings after a rename. */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
const rd = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

let failures = 0;
function fail(msg) { failures++; console.error("  ✗ " + msg); }
function ok(msg) { console.log("  ✓ " + msg); }

// ---- load the three dictionaries through a shim ----
const store = {};
const Quirky = { i18n: { register: (loc, dict) => { store[loc] = dict; } } };
global.window = { Quirky }; global.Quirky = Quirky;
const LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];
for (const loc of LOCALES) {
  // eslint-disable-next-line no-eval
  eval(rd(`data/i18n/${loc}.js`));
}

function leaves(obj, prefix, acc) {
  for (const k in obj) {
    const v = obj[k], kp = prefix ? prefix + "." + k : k;
    if (v && typeof v === "object" && !Array.isArray(v)) leaves(v, kp, acc);
    else acc[kp] = Array.isArray(v) ? v.join("") : v;
  }
  return acc;
}

// ---- 0. every page loads every dictionary ----
// A locale can be fully written, key-perfect and registered in SUPPORTED, and
// still be dead on the site because no page has a <script> tag for it. That
// shipped once: zh-tw was complete and in the service worker's CORE list, but
// absent from all 25 pages, so the UI silently stayed English.
console.log("\n[0] every page loads every locale dictionary");
{
  const pages = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name === ".git" || e.name === ".claude" || e.name === "docs") continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith(".html")) pages.push(full);
    }
  })(ROOT);
  let bad = 0;
  for (const page of pages) {
    const src = fs.readFileSync(page, "utf8");
    if (!src.includes("data/i18n/en.js")) continue; // not a localised page
    for (const loc of LOCALES) {
      if (!src.includes(`data/i18n/${loc}.js`)) {
        bad++;
        fail(`${path.relative(ROOT, page)} does not load data/i18n/${loc}.js`);
      }
    }
  }
  if (!bad) ok(`all localised pages load every one of ${LOCALES.length} dictionaries`);
}

// ---- 0b. every app page ships its own OG image ----
// Lives in this file because the page walker above is already here. Two apps
// shipped pointing og:image at the hub's generic card, which is what a link
// preview shows — and link previews are this project's main channel.
console.log("\n[0b] every app page has its own og image");
{
  const cfgSrc = fs.readFileSync(path.join(ROOT, "common/config.js"), "utf8");
  const ids = [...cfgSrc.matchAll(/\{ id: "([a-z0-9]+)"/g)].map((m) => m[1]);
  let bad = 0;
  for (const id of ids) {
    const page = path.join(ROOT, "apps", id, "index.html");
    if (!fs.existsSync(page)) continue;
    if (!fs.existsSync(path.join(ROOT, "apps", id, "og.png"))) {
      bad++; fail(`apps/${id}/og.png is missing (run: node scripts/og-gen.js ${id})`);
      continue;
    }
    const src = fs.readFileSync(page, "utf8");
    if (!/property="og:image" content="og\.png"/.test(src)) {
      bad++; fail(`apps/${id}/index.html does not point og:image at its own og.png`);
    }
  }
  if (!bad) ok(`all ${ids.length} registered apps ship and reference their own og image`);
}

// ---- 1. locale key parity ----
console.log("\n[1] locale key parity");
const en = leaves(store.en, "", {});
const enKeys = Object.keys(en).sort();
for (const loc of ["zh-hk", "zh-cn"]) {
  const lk = Object.keys(leaves(store[loc], "", {})).sort();
  const missing = enKeys.filter((k) => !lk.includes(k));
  const extra = lk.filter((k) => !enKeys.includes(k));
  if (missing.length) fail(`${loc} missing ${missing.length} keys: ${missing.slice(0, 8).join(", ")}${missing.length > 8 ? "…" : ""}`);
  if (extra.length) fail(`${loc} has ${extra.length} extra keys: ${extra.slice(0, 8).join(", ")}${extra.length > 8 ? "…" : ""}`);
  if (!missing.length && !extra.length) ok(`${loc}: ${lk.length} keys, identical set to en`);
}

// ---- 2. placeholder preservation ----
console.log("\n[2] placeholder preservation ({tokens})");
let phBad = 0;
for (const loc of ["zh-hk", "zh-cn"]) {
  const lv = leaves(store[loc], "", {});
  for (const k of enKeys) {
    const toks = String(en[k]).match(/\{[a-z]+\}/g) || [];
    for (const t of toks) {
      if (t === "{s}") continue; // English plural suffix; CJK has no plural marker
      if (!String(lv[k] || "").includes(t)) { fail(`${loc} ${k} lost placeholder ${t}`); phBad++; }
    }
  }
}
if (!phBad) ok("all placeholders preserved across locales ({s} plural exempt)");

// ---- 3. every code-referenced key exists in en ----
console.log("\n[3] code-referenced keys resolve");
const PREFIXES = "gc|sk|tt|co|vq|gu|pu|cx|rk|pt|bb|rw|at|rx|sg|ph|tk|fh|hb|nextup|wr|tp|pwa|badge|pp|chrome|about|privacy|hero|streak|tag|apps|switcher|toast|dir|tm|rf|ct|sq|wy|nl|pc|cb|ls|cp|so|tr|ew|rd|fl|rc|pf|gd|sc|al|tc|rn|tl|cs|br|bo|st|dr|mg|mw|df|cw|be";
const codeFiles = [];
(function walk(dir) {
  for (const f of fs.readdirSync(path.join(ROOT, dir))) {
    const rel = path.join(dir, f), abs = path.join(ROOT, rel);
    if (fs.statSync(abs).isDirectory()) { if (!/node_modules|vendor|\.git/.test(rel)) walk(rel); }
    else if (/\.(js|html)$/.test(f) && !/i18n\/(en|zh-hk|zh-cn)\.js$/.test(rel)) codeFiles.push(rel);
  }
})("apps"); ["index.html", "hub.js", "common"].forEach((p) => {
  const abs = path.join(ROOT, p);
  if (fs.statSync(abs).isDirectory()) { for (const f of fs.readdirSync(abs)) if (/\.js$/.test(f)) codeFiles.push(path.join(p, f)); }
  else codeFiles.push(p);
});
// keys only ever appear inside quotes or after a colon (data-i18n-attr="attr:gc.ph"),
// so require that boundary — avoids matching JS property access like `foo.tag.indexOf`.
const refRe = new RegExp("[\"':](" + PREFIXES + ")\\.[a-zA-Z0-9_]+", "g");
const refs = new Set();
for (const rel of codeFiles) {
  const txt = rd(rel);
  let m; while ((m = refRe.exec(txt))) refs.add(m[0].slice(1));
}
let missRef = 0;
for (const r of refs) {
  const [a, b] = r.split(".");
  const block = store.en[a];
  // only treat as an i18n key if the top-level block exists in the dict AND b is a plausible leaf
  if (block && typeof block === "object" && !(b in block)) {
    // apps.<id> refs like apps.quiz.name go one deeper — skip 2-level here
    if (a !== "apps") { fail(`missing en key referenced in code: ${r}`); missRef++; }
  }
}
if (!missRef) ok(`${refs.size} referenced keys checked; all resolve (or are non-i18n property access)`);

// ---- 4. stale-brand guard ----
console.log("\n[4] stale brand strings");
const BANNED = ["QuickRound", "快局", "window.Orbit", "fresh round", "A fresh round", "About Orbit", "關於 Orbit", "关于 Orbit", "orbits back"];
let brandBad = 0;
const scanForBrand = codeFiles.concat(["manifest.webmanifest", "data/i18n/en.js", "data/i18n/zh-hk.js", "data/i18n/zh-cn.js"]);
for (const rel of [...new Set(scanForBrand)]) {
  const txt = rd(rel);
  for (const b of BANNED) {
    if (txt.includes(b)) { fail(`stale brand string "${b}" in ${rel}`); brandBad++; }
  }
}
if (!brandBad) ok("no stale brand strings (QuickRound/快局/fresh round/…) in code or dicts");

// ---- summary ----
console.log("\n" + (failures ? `FAILED — ${failures} issue(s)` : "PASSED — all i18n & brand checks green"));
process.exit(failures ? 1 : 0);
