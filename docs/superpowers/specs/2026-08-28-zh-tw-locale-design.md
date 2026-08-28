# Taiwan Mandarin (zh-tw) locale — design

Status: awaiting review · Author: APP lane · Date: 2026-08-28

## Why

Taiwan is the best Threads market in the world, and we are not in it.

- **6.65M active Threads users in Taiwan** — 28.8% of the population, 31.9% of the 13+ audience.
- **Taiwan is 21.08% of Threads' entire global traffic** — the single most engaged country audience
  on the platform.
- Threads ranks **#3 in Taiwan's social rankings**, above PTT and Dcard.
- Audience splits near-even by gender (49.6% F / 48.9% M), which matches the puzzle genre's
  documented skew toward women better than our other channels do.

For scale: HK Threads is roughly 1.55–1.83M. **Taiwan is about 4× Hong Kong.** Our one Cantonese hub
post produced the best traffic day on record (~566 visits). The same post written for a market four
times larger is the highest-leverage growth action available to us.

Prior research (P16) put this at 60% confidence. That was badly understated.

## The constraint: zh-tw is not a variant of zh-hk

Both are Traditional Chinese. They are not interchangeable, and reusing zh-hk for Taiwan would ship
something that reads wrong.

Two independent reasons:

1. **Ours is Cantonese 口語, not written Chinese.** zh-hk is deliberately colloquial Cantonese
   (嘅 係 咗 唔 喺 睇). To a Taiwanese reader that is a different language in the same script.
2. **Even neutral written vocabulary diverges.** Open-source projects (GNOME, KDE) split Traditional
   Chinese into separate zh-TW and zh-HK builds precisely because the terminology gap is real —
   軟體/軟件, 網路/網絡, 影片/視頻.

Proof from our own data. `data/countries.js`, four of five sampled names differ:

| English | zh-hk (ours) | zh-tw (needed) |
|---|---|---|
| New Zealand | 新西蘭 | **紐西蘭** |
| Laos | 老撾 | **寮國** |
| Saudi Arabia | 沙地阿拉伯 | **沙烏地阿拉伯** |
| Italy | 意大利 | **義大利** |
| Australia | 澳洲 | 澳洲 (same) |

## Decisions taken

**Switcher labels: option A** — `EN · 台灣 · 香港 · 简体`.
**Stage 1 games: Connections + Rankle** (see below).
**Auto-detect: yes** — and it needs the mapping fix above regardless.


**No fallback chain.** Ryan's call, and it is the right one: these are separate languages and stay
separate. A zh-tw → zh-cn fallback would show Simplified characters with mainland vocabulary; a
zh-tw → zh-hk fallback would show Cantonese. Both undermine the premise that our Chinese content is
native rather than translated.

**Consequence:** any app without a zh-tw dataset is **hidden from the catalogue in that locale**
rather than shown in a wrong language. A short native catalogue beats a long half-wrong one.

## Cost, measured

**UI dictionary:** `data/i18n/zh-tw.js`, ~665 lines, full transcreation. Key parity with the other
three is enforced by `test/i18n.test.js`.

**Datasets.** 12 of 20 apps carry locale-forked content; 8 do not and work in any locale as soon as
the UI dictionary exists.

| Needs a zh-tw dataset (12) | Free once the dictionary ships (8) |
|---|---|
| quiz (6 files), cosmic, connections, rankle, plottwist, babel, rewind, atlas, stargaze, takes, freehand, telepathy | glowup, pulse, greatcircle, tickertape, skyline, reflex, push, wrapped |

**Corrected entry counts.** The first version of this table used grep hit-counts as a proxy and was
wrong in both directions — rankle read as 248 but is 15; movies read as 13 but is 162. Measured by
loading each dataset and counting entries:

| Dataset (app) | Entries |
|---|---|
| horoscope (Cosmic) | 7 |
| rankle (Rankle) | 15 |
| takes (Takes) | 30 |
| constellations (Stargaze) | 30 |
| connections (Connections) | 40 |
| telepathy (Telepathy) | 40 |
| freehand (Freehand) | 40 |
| quizzes (Vibe Check) | 42 (6 files x 7 questions) |
| rewind (Rewind) | 55 |
| languages (Babel) | 63 |
| movies (Plot Twist) | 162 |
| countries (Atlas) | 167 |

Total ~691 entries plus the 665-line UI dictionary.

**Code** (small, but every item is load-bearing):

- `common/i18n.js` — `SUPPORTED`, `HTML_LANG` (`zh-Hant-TW`), `NATIVE`
- `common/link.js` — `LOCALES` (share links carry the locale; an unknown one decodes to null)
- `test/i18n.test.js` — `LOCALES`
- `test/data.test.js` — new purity guard (below)
- `sw.js` — add `./data/i18n/zh-tw.js` to `CORE`, bump `VERSION`
- `common/config.js` — per-app locale availability, so the hub can hide un-localised apps
- `hub.js` — respect that availability when building the catalogue

## New test guard: zh-tw purity

The existing guard only checks that zh-hk contains no Simplified characters. zh-tw is also
Traditional, so that check applies unchanged — but the real risk is different and needs its own
guard:

1. **No Simplified characters** (reuse `SIMP_PAIRS`).
2. **No Cantonese particles** — 嘅 係 咗 唔 喺 佢哋 嘢 啲 咁 乜 嚟 嗰 睇 諗 撳 冇. Their presence means
   zh-hk text leaked into the zh-tw file.
3. **No HK-specific vocabulary** — a blacklist seeded from the country names above plus 軟件/網絡/視頻.

This is the analogue of the guard that already caught Cantonese leaking into Mandarin once. It is
worth writing before the content, not after.

## Auto-detection already exists — and it currently sends Taiwan to Cantonese

`common/i18n.js` already detects the browser language. The mapping has a live defect:

```js
if (/-(hk|mo|tw)\b/.test(tag)) return "zh-hk";
```

**A `zh-TW` browser is served zh-hk today** — traditional characters, but Cantonese 口語. So Taiwanese
visitors are already landing on the wrong language, before any campaign. Bare `zh-Hant` maps there
too.

Corrected mapping once zh-tw exists:

| Browser tag | Locale |
|---|---|
| `zh-TW`, `zh-Hant-TW` | **zh-tw** |
| `zh-HK`, `zh-MO`, `zh-Hant-HK` | zh-hk |
| bare `zh-Hant` | **zh-tw** — ambiguous, and Taiwan is ~4x the audience |
| `zh-Hans`, `zh-CN`, other `zh` | zh-cn |

This makes decision 3 (auto-detect) nearly free: the machinery exists, the mapping needs fixing.

## Switcher UX — an open question

The switcher renders from `Quirky.i18n.NATIVE`, currently `EN · 繁體 · 简体`. Adding zh-tw creates two
Traditional options, so "繁體" stops being a unique label. Two candidates:

- **A: `EN · 台灣 · 香港 · 简体`** — labels by place, which is how people actually think about it.
  Mixes taxonomies (two places, one script name).
- **B: `EN · 繁中(台) · 繁中(港) · 简体`** — consistent taxonomy, uglier, and tight on a phone.

Recommend A. Deliberately avoiding 大陸 for the third; 简体 is the neutral choice.

## Staging

**Stage 1 — a Taiwanese visitor gets a complete, native, small site.**

- `data/i18n/zh-tw.js` in full (unlocks all chrome, hub, legal pages)
- The auto-detect mapping fix — this ships in Stage 1 regardless, because it is a live defect
- zh-tw datasets for **Connections (40)** and **Rankle (15)**
- The 8 dataset-free apps come along automatically
- **Result: 10 of 20 apps fully native for 55 entries of dataset work.** The other 10 are hidden in
  this locale.

**Why Rankle rather than Takes** (revised after measuring):

- **15 entries — the cheapest real game on the board.** Takes is twice that; Cosmic is cheaper at 7
  but is a daily reading, not a puzzle, so it pairs badly with Connections.
- **Second-highest observed opens (7)** — the nearest thing to a demand signal we have, thin as it is.
- **Contrast.** Connections is words and logic; Rankle is numbers and intuition. Two word games would
  make the small catalogue feel smaller.
- **Language-light.** The content is real-world statistics — the numbers are universal, only category
  and item labels need transcreating. Highest native-feel per unit of work.
- **Zero instructions.** "Higher or lower?" is understood instantly by a cold audience, which is what
  a first Taiwan campaign delivers.

The honest cost of dropping Takes: it is the game with the best sharing mechanic (opinion format, no
spoiler risk, already carries challenge links). It should be first into Stage 2.

**Stage 2 — fill in by campaign order**, cheapest-first within that: takes (30), constellations (30),
telepathy (40), freehand (40), quizzes (42), rewind (55), languages (63), movies (162),
countries (167). Cosmic (7) is nearly free and can ride along with any wave.

**Hard sequencing rule: no Taiwan posts fire until Stage 1 is live.** Otherwise the traffic lands on
Cantonese or Simplified, which is exactly the failure this design exists to prevent. The peer session
is drafting the posts now and holding them.

## How the content gets written

Follows the precedent that produced zh-hk and zh-cn: parallel Sonnet subagents in isolated
worktrees, one scope each, with the purity guard and `npm test` as the gate. Automated checks cannot
judge register, so **every wave still needs a human-equivalent read** — the project has been bitten
before by hints naming their own answer and by Cantonese leaking into Mandarin.

## Risks

- **Content tax is permanent.** A fourth locale taxes every future app forever (research P23). This is
  the strongest argument for stopping at four and never adding a fifth casually.
- **None of it is indexable.** `sitemap.xml` has zero `hreflang` entries and locales are client-side
  on one URL, so Google only ever sees English. Pre-existing, applies to zh-hk and zh-cn too. Given
  organic search is a declining channel (zero-click at 69%, Gartner projecting −25% by 2026), this is
  worth knowing but not worth blocking on.
- **Unmeasurable at current traffic.** 22 completed plays all-time. Stage 1 will be judged on whether
  Taiwan posts convert, not on a statistically honest lift.

## Open questions for Ryan

1. Switcher labels — option A or B?
2. Stage 1 game selection — Connections + Takes, or swap Takes for something else?
3. Should zh-tw be auto-detected from browser language, or opt-in via the switcher only?
