/* Quirky — OG image generator (1200×630), matching the existing og template:
   dark accent-tinted gradient, 4-shape mark + wordmark, big emoji, accent title,
   dim hook. Reads the app registry from common/config.js.
   Run:  node scripts/og-gen.js <appId> [appId…]     (writes apps/<id>/og.png)
   Uses the Playwright install in ../quirky-promo (no dependency added here). */
"use strict";
const path = require("path");
const fs = require("fs");
const { createRequire } = require("module");

const ROOT = path.resolve(__dirname, "..");
const req = createRequire(path.resolve(ROOT, "..", "quirky-promo", "package.json"));
const { chromium } = req("playwright");

// Load the registry through the same shim the tests use.
const Quirky = {};
global.window = { Quirky }; global.Quirky = Quirky;
eval(fs.readFileSync(path.join(ROOT, "common/config.js"), "utf8"));

const MARK = `<svg width="46" height="46" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="36" height="36" rx="9" fill="#e8b04b"/>
  <circle cx="74" cy="26" r="18" fill="#7fd3c4"/>
  <path d="M26 56 L46 92 L6 92 Z" fill="#e0714f"/>
  <rect x="56" y="56" width="36" height="36" rx="9" fill="#a78bfa" transform="rotate(21 74 74)"/>
</svg>`;

function pageFor(app) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    * { margin: 0; box-sizing: border-box; }
    body {
      width: 1200px; height: 630px; overflow: hidden;
      font-family: -apple-system, "Segoe UI", Roboto, sans-serif;
      background:
        radial-gradient(1000px 700px at 8% 0%, ${app.accent}2e, transparent 55%),
        radial-gradient(900px 700px at 100% 100%, ${app.accent}14, transparent 60%),
        #0b0d14;
      color: #f4f5fb; padding: 56px 90px; position: relative;
    }
    .brand { display: flex; align-items: center; gap: 14px; font-size: 34px; font-weight: 800; }
    .emoji { font-size: 96px; margin-top: 52px; }
    h1 { font-size: 104px; font-weight: 800; color: ${app.accent}; margin-top: 26px; letter-spacing: -0.01em; }
    .hook { font-size: 44px; color: rgba(230,232,245,0.72); margin-top: 26px; font-weight: 500; }
  </style></head><body>
    <div class="brand">${MARK}<span>Quirky</span></div>
    <div class="emoji">${app.emoji}</div>
    <h1>${app.name}</h1>
    <div class="hook">${app.hook}</div>
  </body></html>`;
}

(async () => {
  const ids = process.argv.slice(2);
  if (!ids.length) { console.error("usage: node scripts/og-gen.js <appId> [appId…]"); process.exit(1); }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const id of ids) {
    const app = Quirky.apps.find((a) => a.id === id);
    if (!app) { console.error("unknown app id: " + id); process.exitCode = 1; continue; }
    await page.setContent(pageFor(app), { waitUntil: "networkidle" });
    const out = path.join(ROOT, app.dir, "og.png");
    await page.screenshot({ path: out });
    console.log("wrote " + path.relative(ROOT, out));
  }
  await browser.close();
})();
