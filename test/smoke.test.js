/* Quirky — headless smoke test. Loads the hub + every app over file:// and
   asserts: zero uncaught page errors, zero unexpected console errors, and
   i18n applied (html[data-lang] set by Quirky.i18n.init).
   Run: node test/smoke.test.js  (also part of `npm test`)

   Uses the Playwright install that already lives in the promo workspace
   (../quirky-promo/node_modules) — no dependency added to this repo. If that
   install is missing, the test SKIPS with exit 0 so `npm test` still works
   anywhere. */
"use strict";
const path = require("path");
const fs = require("fs");
const { createRequire } = require("module");

const ROOT = path.resolve(__dirname, "..");
const PROMO = path.resolve(ROOT, "..", "quirky-promo");

let chromium;
try {
  const req = createRequire(path.join(PROMO, "package.json"));
  chromium = req("playwright").chromium;
} catch (e) {
  console.log("SKIP — playwright not found at " + PROMO + " (smoke test needs it; i18n/data tests still cover logic)");
  process.exit(0);
}

// Network noise that is expected on file:// (no Pages Functions, no fonts CDN
// in offline runs): never count these as failures.
const IGNORE = [
  /\/track/,                    // analytics beacon has no server on file://
  /Failed to load resource/,    // favicon / fonts / beacon fetches on file://
  /net::ERR_FAILED/, /net::ERR_FILE_NOT_FOUND/, /net::ERR_NAME_NOT_RESOLVED/,
  /fonts\.googleapis\.com|fonts\.gstatic\.com/,
  /sendBeacon/i,
  // WebGL texture fetches (globe.gl) are CORS-checked from origin "null" on
  // file:// — a headless/file-protocol artifact, not an app bug.
  /file:\/\/.*blocked by CORS policy/
];

const PAGES = ["index.html"].concat(
  fs.existsSync(path.join(ROOT, "privacy", "index.html")) ? ["privacy/index.html"] : [],
  fs.readdirSync(path.join(ROOT, "apps")).filter((d) =>
    fs.existsSync(path.join(ROOT, "apps", d, "index.html"))
  ).map((d) => path.join("apps", d, "index.html"))
);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let failures = 0;

  for (const rel of PAGES) {
    const errors = [];
    const onConsole = (msg) => {
      if (msg.type() !== "error") return;
      const text = msg.text();
      if (IGNORE.some((re) => re.test(text))) return;
      errors.push("console: " + text.slice(0, 200));
    };
    const onPageError = (err) => { errors.push("pageerror: " + String(err.message || err).slice(0, 200)); };
    page.on("console", onConsole);
    page.on("pageerror", onPageError);

    await page.goto("file://" + path.join(ROOT, rel), { waitUntil: "load" });
    await page.waitForTimeout(600); // let deferred scripts + init run

    const state = await page.evaluate(() => ({
      lang: document.documentElement.getAttribute("data-lang"),
      quirky: typeof window.Quirky === "object" && !!window.Quirky.i18n
    }));

    page.off("console", onConsole);
    page.off("pageerror", onPageError);

    if (!state.quirky) { failures++; console.error(`  ✗ ${rel}: window.Quirky.i18n missing`); }
    else if (!state.lang) { failures++; console.error(`  ✗ ${rel}: i18n did not apply (no data-lang)`); }
    else if (errors.length) { failures++; console.error(`  ✗ ${rel}:\n      ${errors.join("\n      ")}`); }
    else console.log(`  ✓ ${rel} (lang=${state.lang}, no errors)`);
  }

  await browser.close();
  console.log("\n" + (failures ? `FAILED — ${failures} page(s) with problems` : `PASSED — ${PAGES.length} pages load clean on file://`));
  process.exit(failures ? 1 : 0);
})();
