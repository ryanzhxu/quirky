# Quirky — project status (mission control)

Single source of truth across the 3 sessions. Any session updates its own lane.
Site (temp): https://playorbit.pages.dev → moving to **quirky.gg**.
Brand: **Quirky / 奇趣** · tagline "A fresh round every day." · mark = 4-shape (amber/teal/coral/violet, one tilted).

_Last synced: 2026-08-22 (by APP session)._

---

## The 3 lanes — who owns what

| Lane | Session | Owns |
|------|---------|------|
| 🛠️ **APP** | this session ("Monetizable apps") | The Quirky site: 8 games + hub, i18n (EN/繁/簡), brand, icons, deploys to Cloudflare Pages |
| 🌐 **DOMAIN** | developer-7e | Domain purchase, DNS, Cloudflare custom domain, the permanent playorbit.pages.dev → quirky.gg redirect |
| 📣 **CAMPAIGN** | threads-autoposter-39 | Threads posts (9 EN + 9 Cantonese), clip rendering, the threads-autoposter app (D1, publishing) |

---

## Status by lane

### 🛠️ APP — mostly done, on-site
- [x] 8 games + hub live; Chinese i18n (繁 HK + 簡 CN) across all apps
- [x] Rebrand Orbit → **Quirky** live (wordmark, titles, manifest, tagline, all pages)
- [x] Chinese name **奇趣** live as bilingual lockup (zh header)
- [x] Brand mark → **4-shape** (amber/teal/coral/violet, one tilted); matching favicon; Pulse keeps ⚡
- [x] **PNG app icons** (192/512/maskable) — regenerated to the 4-shape mark
- [x] **9 OG social images** regenerated (Quirky + 4-shape); avatar owned by campaign
- [ ] **Domain-string swap** (20 strings → quirky.gg) — *blocked on DOMAIN*

### 🌐 DOMAIN — the critical-path blocker
- [ ] **Purchase quirky.gg** ← needs Ryan; nothing else can finish until this
- [ ] DNS live → attach Cloudflare custom domain → redirect from pages.dev
- Note: moving origin resets localStorage streaks — free now (no users), costly after launch. That's *why* the move happens before promotion.

### 📣 CAMPAIGN — building in parallel, holding for launch
- [x] 18 post drafts staged (9 EN + 9 Cantonese/口語), no brand baked in copy yet
- [x] Clip capture mechanism solved (can now capture 繁體 UI showing 奇趣)
- [ ] Re-render 9 clips: **4:5 (1080×1350) Threads master + 9:16 sibling**, brand band, **no domain baked in** (standing rule)
- [x] Brand kit wired (4-shape mark live app-side; campaign avatar/frames match)
- [ ] **Publish** — only after Ryan reviews & approves each post; nothing auto-posts

---

## 🔴 Critical path (what unblocks what)

```
Ryan buys quirky.gg   ← THE bottleneck (only Ryan can do this)
        │
        ├─► DOMAIN: DNS + custom domain + redirect
        │
        ├─► APP: swap 20 domain strings → quirky.gg, redeploy
        │
        └─► (site is "real") ─► CAMPAIGN publishes (after Ryan approves posts)
                               └─► AdSense: submit the FINAL domain for approval
```
Everything else (branding, icons, clips, drafts) proceeds in parallel and is nearly done.

---

## 🟡 Ryan's decision / action queue

| # | Needs you | Lane | Status |
|---|-----------|------|--------|
| 1 | **Buy quirky.gg** | DOMAIN | ⏳ the one hard blocker |
| 2 | Thumbs-up clip format: 4:5 master + 9:16 sibling, no baked domain | CAMPAIGN | recommended by both sessions |
| 3 | Run the **Cantonese** half of the campaign? (9 extra posts) | CAMPAIGN | your call |
| 4 | Green-light APP to build **icons / OG / avatar** (4-shape) | APP | ready on your word |
| 5 | Later: **review & approve** each Threads post before it publishes | CAMPAIGN | ongoing, never auto |
| 6 | Later: apply to **AdSense** with the final domain | APP/DOMAIN | after domain live |

---

## ✅ Settled decisions (no revisiting)
- Name: **Quirky** (was Orbit → QuickRound) · Chinese: **奇趣** · tagline "A fresh round every day."
- Mark: **4-shape** (amber/teal/coral/violet, one tilted) (not ⚡ — Pulse keeps ⚡; not a ring — that's Pulse's gameplay)
- Clips carry **no domain in the art** — permanently (URL lives in post text)
- KEEP internal, do not rename: `window.Quirky` namespace, storage key `orbit:`, sw prefix `orbit-`
