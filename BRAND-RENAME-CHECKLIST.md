# Orbit → QuickRound — rename checklist (app lane)

Brand: **QuickRound** on **quickround.gg**. Tagline: **"A fresh round every day."**
(繁 每日一局，常玩常新 · 简 每天一局，天天上新).
Mark: **filled violet DISC** (highlight #ede9ff → violet #8b5cf6 → #6d28d9; on #0b0d14).
NOT a ring (that's Pulse's gameplay), NOT ⚡ (Pulse keeps ⚡ as its tile + copy).

## ✅ DONE + DEPLOYED (playorbit.pages.dev, sw orbit-v18)
- [x] config.js BRAND "Orbit" → "QuickRound"; TAGLINE updated
- [x] manifest.webmanifest name / short_name / description
- [x] hub index.html: title, meta description, og:title, twitter:title, og:description, hero h1
- [x] 8 app index.html titles ("| Orbit" → "| QuickRound")
- [x] i18n en/zh-hk/zh-cn: about.title, hero.title, about.p1 (+ Glow-Up disclaimer2 brand ref)
- [x] Visual mark → filled violet DISC: hub hero-mark (CSS disc), share.js pill ("● "), footer madeWith 🟣 (×3 langs)
- [x] favicon.svg → filled violet disc
- [x] Pulse keeps ⚡ (its hub tile + copy) — brand yielded the bolt
- [x] Verified live: header + tab title + hero all "QuickRound"; hero mark = gradient disc
- [x] Chinese brand name **快局** (kuài jú) — bilingual lockup: English wordmark primary, "快局" shown beside it in zh-HK/zh-CN header (chrome.brandSuffix + .brand-cn). English unchanged.

## ⏳ REMAINING (app lane, NOT yet done)
- [ ] **PNG app icons** icons/icon-192, icon-512, icon-maskable-512 — still the planet. Regenerate to the DISC. (No SVG rasterizer installed locally; do via headless render or install librsvg.)
- [ ] **9 OG social PNGs** og/hub.png + apps/*/og.png — still "Orbit". Regenerate to QuickRound + disc.
- [ ] **Real avatar PNG** (1080, circular-safe disc) to replace threads-autoposter-39's Q-monogram placeholder at orbit-promo/brand/. Send it over when done.
- [ ] **README.md / CLAUDE.md** — dev docs still say "Orbit". Add a note: user-facing brand = QuickRound; internal namespace stays Orbit (intentional).
- [ ] **Promo handoff** orbit-promo/threads-handoff/ (posts.json, THREADS-POSTS.md) references "Orbit"/playorbit — brand + domain pass needed. (threads-autoposter-39 owns posts now — coordinate.)

## 🔒 GATED on developer-7e confirming quickround.gg DNS live
- [ ] **20 production domain strings** → https://quickround.gg (exact breakdown, verified by developer-7e):
      - 9  sitemap.xml
      - 1  robots.txt
      - 1  index.html
      - 1  common/config.js (BASE_URL)
      - 8  apps/{cosmic,fire,glowup,greatcircle,pulse,quiz,skyline,tickertape}/index.html (1 each)
      (Ignore .wrangler cache — not a swap target. Do NOT bake the domain into clip art —
      per joint decision, clips carry no URL; it lives in post text.)
      Docs that mention the old domain (CLAUDE.md, this checklist) describe history —
      leave them; do not let a find/replace sweep them up.

## 🚫 KEEP — do NOT rename (recorded decision)
- window.Orbit JS namespace (Orbit.ui / .storage / .i18n / .data …) — internal, never user-visible
- common/storage.js `NS = "orbit:"` — renaming wipes streaks, zero benefit
- sw.js VERSION prefix "orbit-" — internal cache key (bump the number normally; now orbit-v18)
- CSS class `.orbit-mark` — invisible, not in any capture
- Cosmic co.tierGood "Strong orbit 🪐" — the astronomy word, app content, not the brand

## Clip / campaign (owned by threads-autoposter-39, joint decisions)
- All 9 clips capture-ready (app deployed with QuickRound + ⚡).
- Aspect: 4:5 (1080x1350) Threads master + 9:16 (1080x1920) sibling, native render from one comp.
- No domain baked in art; H.264; 4–10s.
