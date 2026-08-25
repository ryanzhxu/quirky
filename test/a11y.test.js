/* Quirky — accessibility regression test. Zero repo dependencies.
   Run: node test/a11y.test.js  (also part of `npm test`)

   Checks every page for the failures we have actually hit, so new apps can't
   quietly reintroduce them:
     - interactive elements with no accessible name
     - <img> without alt, <canvas> without a label
     - form controls with no label (explicit for=, implicit wrapping, or aria)
     - a missing <h1>
     - tap targets under WCAG 2.2 SC 2.5.8's 24x24 CSS px minimum

   Uses the Playwright install in ../quirky-promo (no dependency added here);
   SKIPS with exit 0 if that is missing, like smoke.test.js. */
"use strict";
const path = require("path");
const fs = require("fs");
const { createRequire } = require("module");

const ROOT = path.resolve(__dirname, "..");
const PROMO = path.resolve(ROOT, "..", "quirky-promo");

let chromium;
try {
  chromium = createRequire(path.join(PROMO, "package.json"))("playwright").chromium;
} catch (e) {
  console.log("SKIP — playwright not found at " + PROMO + " (a11y test needs it)");
  process.exit(0);
}

const PAGES = ["index.html"]
  .concat(["privacy", "terms", "contact", "refunds"]
    .filter((d) => fs.existsSync(path.join(ROOT, d, "index.html")))
    .map((d) => d + "/index.html"))
  .concat(fs.readdirSync(path.join(ROOT, "apps"))
    .filter((d) => fs.existsSync(path.join(ROOT, "apps", d, "index.html")))
    .map((d) => "apps/" + d + "/index.html"));

// Runs inside the page. Returns an array of human-readable problems.
function audit() {
  const problems = [];
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const accessibleName = (el) =>
    (el.getAttribute("aria-label") ||
     el.getAttribute("title") ||
     el.textContent || "").trim();

  document.querySelectorAll("button, a[href]").forEach((el) => {
    if (visible(el) && !accessibleName(el)) {
      problems.push("unnamed " + el.tagName.toLowerCase() + " #" + (el.id || "?") +
        " ." + String(el.className || "").split(" ")[0]);
    }
  });

  document.querySelectorAll("img").forEach((el) => {
    if (!el.hasAttribute("alt")) problems.push("img without alt: " + String(el.src || "").slice(-28));
  });

  // A canvas is fine if it is labelled itself, OR if any ancestor is — a
  // role="img" wrapper makes its descendants presentational, which is how the
  // vendored globe is labelled (the library builds the canvas several divs in).
  document.querySelectorAll("canvas").forEach((el) => {
    if (el.getAttribute("aria-label") || el.getAttribute("role")) return;
    if (el.closest('[aria-label], [role="img"]')) return;
    problems.push("canvas without a label (#" + (el.id || "?") + ")");
  });

  // A control counts as labelled by an explicit <label for>, an ancestor
  // <label> wrapping it (implicit labelling — a real pattern in this repo), or
  // aria-label / aria-labelledby.
  document.querySelectorAll("input, select, textarea").forEach((el) => {
    if (el.type === "hidden") return;
    const explicit = el.id && document.querySelector('label[for="' + el.id + '"]');
    const implicit = el.closest("label");
    const aria = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby");
    if (!explicit && !implicit && !aria) {
      problems.push("unlabelled " + el.tagName.toLowerCase() + " #" + (el.id || "?"));
    }
  });

  if (!document.querySelector("h1")) problems.push("no h1 on the page");

  // WCAG 2.2 SC 2.5.8 (AA): 24x24 CSS px minimum. Links sitting inside a
  // sentence or block of text are exempt under the criterion's inline
  // exception, so prose links in <p>/<li> are not counted.
  document.querySelectorAll("button, a[href]").forEach((el) => {
    if (!visible(el)) return;
    if (el.tagName === "A" && el.closest("p, li")) return;
    const r = el.getBoundingClientRect();
    if (r.height < 24 || r.width < 24) {
      problems.push("target under 24x24: \"" + accessibleName(el).slice(0, 18) + "\" " +
        Math.round(r.width) + "x" + Math.round(r.height));
    }
  });

  return problems;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  let failures = 0;

  for (const rel of PAGES) {
    await page.goto("file://" + path.join(ROOT, rel), { waitUntil: "load" });
    await page.waitForTimeout(400); // let deferred chrome render
    const problems = await page.evaluate(audit);
    if (problems.length) {
      failures++;
      console.error("  ✗ " + rel);
      problems.forEach((p) => console.error("      " + p));
    } else {
      console.log("  ✓ " + rel);
    }
  }

  await browser.close();
  console.log("\n" + (failures
    ? `FAILED — ${failures} page(s) with accessibility problems`
    : `PASSED — ${PAGES.length} pages clean (names, labels, alt, h1, 24x24 targets)`));
  process.exit(failures ? 1 : 0);
})();
