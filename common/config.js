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
  Quirky.apps = [
    { id: "quiz",        name: "Vibe Check",       dir: "apps/quiz/",        emoji: "✨", accent: "#e879f9", daily: false, hook: "Which aesthetic, era or archetype are you?" },
    { id: "glowup",      name: "Glow-Up Studio",   dir: "apps/glowup/",      emoji: "🪞", accent: "#fb7185", daily: false, hook: "A kind, on-device glow-up read of your selfie." },
    { id: "cosmic",      name: "Cosmic",           dir: "apps/cosmic/",      emoji: "🌙", accent: "#a78bfa", daily: true,  hook: "Your chart, your daily stars, your matches." },
    { id: "pulse",       name: "Pulse",            dir: "apps/pulse/",       emoji: "⚡", accent: "#facc15", daily: false, hook: "One tap. Perfect timing. Infinite combo." },
    { id: "greatcircle", name: "Great Circle",     dir: "apps/greatcircle/", emoji: "✈️", accent: "#38bdf8", daily: true,  hook: "Guess the mystery airport in 6 tries." },
    { id: "tickertape",  name: "Ticker Tape",      dir: "apps/tickertape/",  emoji: "📈", accent: "#34d399", daily: true,  hook: "Guess the company from its chart." },
    { id: "skyline",     name: "Skyline",          dir: "apps/skyline/",     emoji: "🌆", accent: "#fb923c", daily: true,  hook: "Guess the city from its silhouette." },
    { id: "fire",        name: "FIRE Lab",         dir: "apps/fire/",        emoji: "🔥", accent: "#2dd4bf", daily: false, hook: "When can you retire? Compound it out." },
    { id: "connections", name: "Connections",      dir: "apps/connections/", emoji: "🧩", accent: "#818cf8", daily: true,  hook: "16 words hide 4 secret groups. Find them." },
    { id: "rankle",      name: "Rankle",           dir: "apps/rankle/",      emoji: "⚖️", accent: "#f472b6", daily: true,  hook: "Higher or lower? 10 rounds of real stats." },
    { id: "plottwist",   name: "Plot Twist",       dir: "apps/plottwist/",   emoji: "🎬", accent: "#f87171", daily: true,  hook: "A famous movie, told in emoji. Guess it in 6." },
    { id: "babel",       name: "Babel",            dir: "apps/babel/",       emoji: "🗣️", accent: "#4ade80", daily: true,  hook: "One phrase, one mystery language. Name it in 6." },
    { id: "weeks",       name: "Life in Weeks",    dir: "apps/weeks/",       emoji: "🗓️", accent: "#93c5fd", daily: false, hook: "Your whole life as ~4,000 little squares." },
    { id: "split",       name: "Fair Split",       dir: "apps/split/",       emoji: "🧾", accent: "#a3e635", daily: false, hook: "Bill, tip, people — the per-person share in one second." },
    { id: "rewind",      name: "Rewind",           dir: "apps/rewind/",      emoji: "🕰️", accent: "#22d3ee", daily: true,  hook: "3 real events, 1 mystery year. Pin it in 6." },
    { id: "atlas",       name: "Atlas",            dir: "apps/atlas/",       emoji: "🗺️", accent: "#f59e0b", daily: true,  hook: "Guess the country from its outline." },
    { id: "reflex",      name: "Reflex",           dir: "apps/reflex/",      emoji: "🚦", accent: "#84cc16", daily: false, hook: "Wait for green. Tap fast. Rank up." },
    { id: "stargaze",    name: "Stargaze",         dir: "apps/stargaze/",    emoji: "🔭", accent: "#f0abfc", daily: true,  hook: "One star map, one constellation. Name it in 6." },
    { id: "push",        name: "Push",             dir: "apps/push/",        emoji: "🃏", accent: "#dc2626", daily: true,  added: "2026-08-25", hook: "Flip for more, or bank it. Same deck for everyone." },
    { id: "takes",       name: "Takes",            dir: "apps/takes/",       emoji: "💅", accent: "#ec4899", daily: true,  added: "2026-08-25", hook: "Today's tier list. There is no right answer." },
    { id: "freehand",    name: "Freehand",         dir: "apps/freehand/",    emoji: "✏️", accent: "#14b8a6", daily: true,  added: "2026-08-25", hook: "Draw two countries and a mystery shape from memory." },
    { id: "wrapped",     name: "Wrapped",          dir: "apps/wrapped/",     emoji: "🎁", accent: "#fbbf24", daily: false, added: "2026-08-25", hook: "Your month at Quirky, wrapped into one card." },
    { id: "telepathy",   name: "Telepathy",        dir: "apps/telepathy/",   emoji: "🧠", accent: "#c084fc", daily: true,  added: "2026-08-25", hook: "8 questions about you. Can your friend read your mind?" }
  ];
})();
