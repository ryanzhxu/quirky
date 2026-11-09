/* Quirky — the ONE place for brand, monetization IDs, links, and flags.
   Classic script (no ES modules) so every page runs from file:// with a double-click. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  Quirky.config = {
    BRAND: "Quirky",
    TAGLINE: "Daily games, vibes and tools. Something new every day.",

    // Set after deploy. Used for canonical URLs and share links. No trailing slash.
    // Example: "https://quirky-games.netlify.app"
    BASE_URL: "https://quirky.gg",

    // Paste your Google AdSense publisher ID here. Example: "ca-pub-1234567890123456".
    ADSENSE_PUBLISHER_ID: "",
    // Set to true after you paste the publisher ID above.
    ADSENSE_ENABLED: false,

    // Optional. Example: "https://buymeacoffee.com/yourname". Empty string hides the link.
    BUYMEACOFFEE_URL: "",

    // Stripe Payment Link for the paid "remove ads" unlock. Empty string hides
    // the footer offer. Kept EMPTY on purpose: ADSENSE_ENABLED is false, so
    // ads.js hides every slot and there are no ads to remove — offering the
    // purchase would sell nothing. Restore this the same day ads go live, with
    // a LIVE link (the /unlock Function already verifies payments server-side).
    // Previous test link: https://buy.stripe.com/test_dRm5kD9DxfjR2MeegUasg00
    REMOVE_ADS_PAYMENT_LINK: "",

    // Optional privacy-friendly analytics ID. Empty string = analytics disabled (no-op).
    ANALYTICS_ID: "",

    // Contact address shown on /privacy/. Empty string hides that section.
    // AdSense review and GDPR both expect a reachable contact — set one.
    CONTACT_EMAIL: "hello@quirky.gg",

    FLAGS: {
      // Shows a "Remove ads" toggle in the footer. It only sets a localStorage flag.
      REMOVE_ADS_TOGGLE: true
    }
  };

  // App registry. The hub, sitemap and cross-links stay consistent through this list.
  //
  // i18nGaps lists locales in which an app has NO transcreated dataset yet. The
  // hub HIDES those apps in that locale instead of falling back, because every
  // available fallback shows the wrong language: zh-tw and zh-hk are both
  // Traditional but are different languages (Taiwan Mandarin vs Cantonese), and
  // zh-cn is a different script. A short native catalogue beats a long
  // half-wrong one. Delete the entry when that locale's dataset lands.
  Quirky.apps = [
    { id: "quiz",        name: "Vibe Check",       dir: "apps/quiz/",        emoji: "✨", accent: "#e879f9", daily: false, i18nGaps: ["zh-tw"], hook: "Which aesthetic, era or archetype are you?" },
    { id: "glowup",      name: "Glow-Up Studio",   dir: "apps/glowup/",      emoji: "🪞", accent: "#fb7185", daily: false, hook: "A kind, on-device glow-up read of your selfie." },
    { id: "cosmic",      name: "Cosmic",           dir: "apps/cosmic/",      emoji: "🌙", accent: "#a78bfa", daily: true,  hook: "Your chart, your daily stars, your matches." },
    { id: "pulse",       name: "Pulse",            dir: "apps/pulse/",       emoji: "⚡", accent: "#facc15", daily: false, hook: "One tap. Perfect timing. Infinite combo." },
    { id: "greatcircle", name: "Great Circle",     dir: "apps/greatcircle/", emoji: "✈️", accent: "#38bdf8", daily: true,  hook: "Guess the mystery airport in 6 tries." },
    { id: "tickertape",  name: "Ticker Tape",      dir: "apps/tickertape/",  emoji: "📈", accent: "#34d399", daily: true,  hook: "Guess the company from its chart." },
    { id: "skyline",     name: "Skyline",          dir: "apps/skyline/",     emoji: "🌆", accent: "#fb923c", daily: true,  hook: "Guess the city from its silhouette." },
    { id: "connections", name: "Connections",      dir: "apps/connections/", emoji: "🧩", accent: "#818cf8", daily: true, tier: 1,  hook: "16 words hide 4 secret groups. Find them." },
    { id: "rankle",      name: "Rankle",           dir: "apps/rankle/",      emoji: "⚖️", accent: "#f472b6", daily: true, tier: 1,  hook: "Higher or lower? 10 rounds of real stats." },
    { id: "plottwist",   name: "Plot Twist",       dir: "apps/plottwist/",   emoji: "🎬", accent: "#f87171", daily: true, tier: 1,  i18nGaps: ["zh-tw"], hook: "A famous movie, told in emoji. Guess it in 6." },
    { id: "babel",       name: "Babel",            dir: "apps/babel/",       emoji: "🗣️", accent: "#4ade80", daily: true,  hook: "One phrase, one mystery language. Name it in 6." },
    { id: "rewind",      name: "Rewind",           dir: "apps/rewind/",      emoji: "🕰️", accent: "#22d3ee", daily: true, tier: 1,  hook: "3 real events, 1 mystery year. Pin it in 6." },
    { id: "atlas",       name: "Atlas",            dir: "apps/atlas/",       emoji: "🗺️", accent: "#f59e0b", daily: true, tier: 1,  hook: "Guess the country from its outline." },
    { id: "chroma",      name: "Chroma",           dir: "apps/chroma/",      emoji: "🎨", accent: "#f43f5e", daily: true,  added: "2026-08-28", hook: "One swatch is a different colour. Find it." },
    { id: "nonogram",    name: "Nonogram",         dir: "apps/nonogram/",    emoji: "🔲", accent: "#0ea5e9", daily: true,  added: "2026-08-28", hook: "The numbers give the runs. Deduce the picture." },
    { id: "reflex",      name: "Reflex",           dir: "apps/reflex/",      emoji: "🚦", accent: "#84cc16", daily: false, hook: "Wait for green. Tap fast. Rank up." },
    { id: "stargaze",    name: "Stargaze",         dir: "apps/stargaze/",    emoji: "🔭", accent: "#f0abfc", daily: true,  hook: "One star map, one constellation. Name it in 6." },
    { id: "push",        name: "Push",             dir: "apps/push/",        emoji: "🃏", accent: "#dc2626", daily: true,  added: "2026-08-25", hook: "Flip for more, or bank it. Same deck for everyone." },
    { id: "freehand",    name: "Freehand",         dir: "apps/freehand/",    emoji: "✏️", accent: "#14b8a6", daily: true,  added: "2026-08-25", hook: "Draw two countries and a mystery shape from memory." },
    { id: "wrapped",     name: "Wrapped",          dir: "apps/wrapped/",     emoji: "🎁", accent: "#fbbf24", daily: false, added: "2026-08-25", hook: "Your month at Quirky, wrapped into one card." },
    { id: "telepathy",   name: "Telepathy",        dir: "apps/telepathy/",   emoji: "🧠", accent: "#c084fc", daily: true,  added: "2026-08-25", i18nGaps: ["zh-tw"], hook: "8 questions about you. Can your friend read your mind?" },
    { id: "bluff",       name: "Bluff",            dir: "apps/bluff/",       emoji: "🤥", accent: "#8b5cf6", daily: true,  added: "2026-09-03", hook: "Two truths and a lie, five times over. Spot the fake." },
    { id: "sequence",    name: "Sequence",         dir: "apps/sequence/",    emoji: "🔁", accent: "#6366f1", daily: true,  added: "2026-09-08", hook: "Watch the pattern. Play it back. It gets longer." },
    { id: "wyr",         name: "Would You Rather", dir: "apps/wyr/",         emoji: "🤔", accent: "#eab308", daily: true,  added: "2026-09-08", hook: "One impossible choice a day. Pick a side." },
    { id: "numberline",  name: "Numberline",       dir: "apps/numberline/",  emoji: "🔢", accent: "#3b82f6", daily: true,  added: "2026-09-08", hook: "Four numbers. Three moves. Make 24." },

    // Campaign 3 — registered together as one "New" batch on 2026-09-10.
    { id: "pricecheck",    name: "Price Check",    dir: "apps/pricecheck/",    emoji: "🏷️", accent: "#10b981", daily: true,  added: "2026-09-10", hook: "One real price a day. How close can you get?" },
    { id: "codebreak",     name: "Codebreak",      dir: "apps/codebreak/",     emoji: "🔐", accent: "#2dd4bf", daily: true,  added: "2026-09-10", hook: "Crack the secret 4-peg code before you run out of tries." },
    { id: "latinsquare",   name: "Latin Square",   dir: "apps/latinsquare/",   emoji: "🧮", accent: "#06b6d4", daily: true,  added: "2026-09-10", hook: "Every row and column needs each symbol, exactly once." },
    { id: "compatibility", name: "Compatibility",  dir: "apps/compatibility/", emoji: "💘", accent: "#d946ef", daily: true,  added: "2026-09-10", hook: "10 quick either/or questions — see how much you and a friend overlap." },
    { id: "sorter",        name: "Sorter",         dir: "apps/sorter/",        emoji: "🗂️", accent: "#65a30d", daily: true,  added: "2026-09-10", hook: "12 items, one hidden rule. Sort them all before the clock catches you." },
    { id: "trivia",        name: "Trivia Sprint",  dir: "apps/trivia/",        emoji: "🎯", accent: "#f97316", daily: true,  added: "2026-09-10", hook: "One rotating category, real questions, 60 seconds on the clock. How many can you get?" },
    { id: "earworm",       name: "Earworm",        dir: "apps/earworm/",       emoji: "🎧", accent: "#a3e635", daily: true,  added: "2026-09-10", hook: "A synthesized snippet of a real melody. Name the piece in 6 tries — wrong guesses unlock more." },
    { id: "riddler",       name: "Riddler",        dir: "apps/riddler/",       emoji: "🔍", accent: "#64748b", daily: true,  added: "2026-09-10", hook: "A mystery object describes itself in riddles. Guess what it is in 6 tries." },
    { id: "firstline",     name: "Firstline",      dir: "apps/firstline/",     emoji: "📖", accent: "#92400e", daily: true,  added: "2026-09-10", hook: "A real opening line, names redacted. Guess the book or speech in 6 tries." },
    { id: "roastcard",     name: "Roast Card",     dir: "apps/roastcard/",     emoji: "🔥", accent: "#e11d48", daily: false, added: "2026-09-10", hook: "Upload a photo. Get an on-device, satirical roast of its lighting, colour and vibe — never about you." },
    { id: "pathfinder",    name: "Pathfinder",     dir: "apps/pathfinder/",    emoji: "🧭", accent: "#22c55e", daily: true,  added: "2026-09-10", hook: "A fresh daily maze. Fewest moves, fastest time — brag about both." },
    { id: "griddetective", name: "Grid Detective", dir: "apps/griddetective/", emoji: "🕵️", accent: "#4f46e5", daily: true,  added: "2026-09-10", hook: "Two nearly-identical grids of shapes. Spot all 5 that changed." },
    { id: "snapcaption",   name: "Snap Caption",   dir: "apps/snapcaption/",   emoji: "📸", accent: "#f9a8d4", daily: true,  added: "2026-09-10", hook: "One witty caption a day. Slap it on your photo and share." },
    { id: "almanac",       name: "Almanac",        dir: "apps/almanac/",       emoji: "📅", accent: "#b45309", daily: true,  added: "2026-09-10", hook: "One real, verified moment from history, revealed once a day. No score, no guessing." },
    { id: "tactics",       name: "Tactics",        dir: "apps/tactics/",       emoji: "♟️", accent: "#78716c", daily: true,  added: "2026-09-10", hook: "One chess position a day. Find White's forced mate in 2." },
    { id: "runway",        name: "Runway",         dir: "apps/runway/",        emoji: "💰", accent: "#16a34a", daily: true,  added: "2026-09-10", hook: "One income amount a day. Split it, then meet the 50/30/20 rule." },
    { id: "tierlist",      name: "Tier List",      dir: "apps/tierlist/",      emoji: "🏆", accent: "#9333ea", daily: true,  added: "2026-09-10", hook: "Rank 7 real items your way, then see how many landed in the exact real position." },
    { id: "capsule",       name: "Capsule",        dir: "apps/capsule/",       emoji: "💌", accent: "#991b1b", daily: false, added: "2026-09-10", hook: "Write a note to your future self, sealed until the date you pick." },
    { id: "bracket",       name: "Bracket",        dir: "apps/bracket/",       emoji: "🥊", accent: "#c2410c", daily: false, added: "2026-09-10", hook: "Pick a themed bracket. Vote your way to a champion, one round a day." },
    { id: "boba",          name: "Boba",           dir: "apps/boba/",          emoji: "🧋", accent: "#d97706", daily: false, added: "2026-09-10", hook: "Tap, sell, automate — and it keeps earning while you're gone." },
    { id: "stack",         name: "Stack",          dir: "apps/stack/",         emoji: "🧱", accent: "#7c3aed", daily: false, added: "2026-09-10", hook: "One tap, one tower. Everyone gets the same one today." },
    { id: "drift",         name: "Drift",          dir: "apps/drift/",         emoji: "🪁", accent: "#0284c7", daily: false, added: "2026-09-10", hook: "Hold to rise, let go to fall — and race a friend's real run." },
    { id: "merge",         name: "Merge",          dir: "apps/merge/",         emoji: "➕", accent: "#059669", daily: false, added: "2026-09-10", hook: "Equal numbers combine. Everyone gets the same tiles today." },
    { id: "sweep",         name: "Sweep",          dir: "apps/sweep/",         emoji: "🚩", accent: "#be123c", daily: false, added: "2026-09-10", hook: "The daily minesweeper that never makes you guess." },
    { id: "dropfour",      name: "Drop Four",      dir: "apps/dropfour/",      emoji: "🔴", accent: "#ca8a04", daily: false, added: "2026-09-10", hook: "Four in a row — against the computer, or a friend by link." },
    { id: "clawrush",      name: "Claw Rush",      dir: "apps/clawrush/",      emoji: "⛏️", accent: "#a16207", daily: true,  added: "2026-11-08", hook: "Six swings, one mine. Grab the value, not just the gold." },
    { id: "blockexit",     name: "Block Exit",     dir: "apps/blockexit/",     emoji: "🧊", accent: "#0891b2", daily: true,  added: "2026-11-08", hook: "A fresh daily block-rolling puzzle. Fewest moves wins — beat the par." }
  ];
})();
