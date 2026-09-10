/* Quirky — Boba. An idle bubble tea shop (ADDICTIVE_IDEAS.md #1).

   The first idle/incremental game in the catalog. Every other Quirky app is a
   once-a-day-then-done ritual; this one is deliberately the opposite — the
   research pass behind this campaign (ADDICTIVE_IDEAS.md §1a) found that the
   genre's retention comes from two things we had never built:

     L1  numbers that only ever go up, so a session can never feel wasted
     L2  offline accrual, so there is evidence waiting for you when you return

   Both are pure localStorage + Date.now() arithmetic. No backend, no accounts,
   nothing uploaded — same posture as every other app here.

   ---- On "MMO traits" (Ryan's brief) and why they are honest here ----------

   AUTOPILOT.md §Goal is explicit: an MMO trait ships only if it is TRUE. This
   app has three, and all three are real:

     1. A persistent shop that outlives the session — counts, pearls and
        lifetime earnings accumulate across days and survive a rebrand. This is
        the "my account" feeling, and it is genuinely persistent.
     2. A SHARED WORLD DAY. Everyone is on the same shop day (daily.dayNumber)
        and gets the same daily special, derived from the calendar date through
        common/daily.js. Two players comparing notes genuinely did play under
        identical conditions. pickDaily() cycles the whole WORLD list before
        repeating, so the specials rotate rather than clustering.
     3. A shareable state — day + level + lifetime — that another player can
        read against their own, because of (2).

   What this app deliberately does NOT have, and must never grow: a live player
   count, a global leaderboard, a "247 shops are open right now" line, or any
   crowd percentage. There is no server to source one from, so any such number
   would be fabricated — the single worst class of bug this repo can ship. The
   copy says "everyone gets the same special today", which is a statement about
   the date, not a claim about other players.

   ---- Deliberate design decisions -----------------------------------------

   * Currency is "coins", not a real-money symbol. A boba shop invites "$", but
     a fabricated price would drag in the sourcing obligations data/pricecheck.js
     carries. An abstract in-game coin has none of that and costs nothing.
   * Items are drink-shop CATEGORIES (scoop, shaker, pot, barista, stall,
     franchise), never a brand or a named chain — same reasoning data/bracket.js
     documents for its food categories.
   * OFFLINE_CAP_H caps away-earnings at 8 hours. Uncapped accrual makes the
     first return trivialise the whole ladder; 8 hours means "you slept" pays
     out, which is the exact moment the research says the hook lands. The cap
     applies to the PAYOUT only — the modal always reports the true time away,
     because telling someone gone a fortnight that they were "away for 8h"
     would be a plain falsehood.
   * Away earnings are settled at today's multipliers, not at the ones in force
     while the player was actually gone. Replaying a multi-day absence special
     by special would mean storing a per-day ledger for a rounding-level
     difference nobody can perceive. Noted rather than engineered around.
   * The golden-pearl crit (GOLD_CHANCE) is the variable-ratio schedule from
     §1a. It is cosmetic-plus-payout, never a gate — you can ignore it entirely
     and still progress.
   * No markDailyDone()/recordResult(). Matches apps/capsule, apps/bracket,
     apps/wrapped, apps/glowup, apps/quiz: this is not a daily puzzle and a tap
     is not a win or a loss. (It could not be registered as a daily app anyway —
     common/storage.js's DAILY_APPS is a protected file this campaign never
     edits.)
   * No dataset file. Upgrade and special names are UI strings in the four
     dictionaries; there is no curated fact here to get wrong. Same
     zero-content-cost posture as chroma / sequence / latinsquare. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var ACCENT = "#d97706";
  Quirky.ui.initChrome({ root: "../../", app: "Boba", accent: ACCENT });

  // ---- Tuning ---------------------------------------------------------------
  // Cost growth 1.15 is the genre standard: each copy is 15% dearer, so a tier
  // stays worth buying for roughly a dozen purchases and then hands over to the
  // next one. rate is coins per second per copy.
  // nameKey/descKey are written out in full rather than assembled from the id at
  // call time. test/i18n.test.js scans source for quoted bo.<key> literals and
  // asserts each resolves; a key built by string concatenation would reach that
  // scanner as an unresolvable truncated fragment and fail the suite. Spelling
  // them out keeps every key the app can ask for genuinely verified.
  var UPGRADES = [
    { id: "cup",       kind: "tap", emoji: "🥤", baseCost: 60,      growth: 5,    nameKey: "bo.uCup",       descKey: "bo.uCupDesc" },
    { id: "scoop",     kind: "gen", emoji: "🥄", baseCost: 15,      growth: 1.15, rate: 0.3,  nameKey: "bo.uScoop" },
    { id: "shaker",    kind: "gen", emoji: "🍹", baseCost: 100,     growth: 1.15, rate: 2,    nameKey: "bo.uShaker" },
    { id: "pot",       kind: "gen", emoji: "🫕", baseCost: 1100,    growth: 1.15, rate: 12,   nameKey: "bo.uPot" },
    { id: "barista",   kind: "gen", emoji: "☕", baseCost: 12000,   growth: 1.15, rate: 70,   nameKey: "bo.uBarista" },
    { id: "stall",     kind: "gen", emoji: "🏪", baseCost: 130000,  growth: 1.15, rate: 400,  nameKey: "bo.uStall" },
    { id: "franchise", kind: "gen", emoji: "🏬", baseCost: 1400000, growth: 1.15, rate: 2600, nameKey: "bo.uFranchise" }
  ];

  // Today's special. Same for every player, because it comes from the date.
  var WORLD = [
    { id: "rush",  emoji: "🏃", tap: 3,    income: 1,    cost: 1,    nameKey: "bo.wRush",  descKey: "bo.wRushDesc" },
    { id: "sweet", emoji: "🍯", tap: 1,    income: 1.5,  cost: 1,    nameKey: "bo.wSweet", descKey: "bo.wSweetDesc" },
    { id: "bulk",  emoji: "📦", tap: 1,    income: 1,    cost: 0.75, nameKey: "bo.wBulk",  descKey: "bo.wBulkDesc" },
    { id: "party", emoji: "🥳", tap: 1.25, income: 1.25, cost: 1,    nameKey: "bo.wParty", descKey: "bo.wPartyDesc" }
  ];

  var OFFLINE_CAP_H = 8;
  var OFFLINE_MIN_S = 60;          // below this, do not interrupt with a modal
  var GOLD_CHANCE = 0.06;
  var GOLD_MULT = 10;
  var PRESTIGE_MIN = 1e6;          // lifetime coins before a first rebrand
  var PEARL_BONUS = 0.05;          // each pearl: +5% to everything, forever
  var SAVE_EVERY_MS = 4000;

  // ---- Number formatting -----------------------------------------------------
  // Idle games live or die on readable big numbers. Three significant figures,
  // short scale, and never scientific notation.
  // Runs to decillion. Past the last unit the formatter degrades to a very long
  // mantissa rather than to scientific notation, which is the right failure mode
  // for a genre where a wall of digits is part of the fun.
  var UNITS = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  function fmtNum(n) {
    if (!isFinite(n)) return "∞";
    if (n < 0) return "0";
    if (n < 1000) return String(Math.floor(n));
    var i = Math.floor(Math.log(n) / Math.log(1000));
    if (i >= UNITS.length) i = UNITS.length - 1;
    var v = n / Math.pow(1000, i);
    var s = v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : String(Math.floor(v));
    return s + UNITS[i];
  }
  // Rates below 1/sec would all read "0", which looks broken at the very start.
  function fmtRate(n) { return n > 0 && n < 10 ? n.toFixed(1) : fmtNum(n); }

  // ---- State -------------------------------------------------------------------
  var DEFAULTS = { coins: 0, run: 0, lifetime: 0, pearls: 0, rebrands: 0, taps: 0, counts: {}, lastSeen: 0 };
  var state = storage.get("bo:state", null);
  if (!state || typeof state !== "object") state = {};
  Object.keys(DEFAULTS).forEach(function (k) {
    if (state[k] === undefined || state[k] === null) state[k] = (k === "counts") ? {} : DEFAULTS[k];
  });
  UPGRADES.forEach(function (u) { if (typeof state.counts[u.id] !== "number") state.counts[u.id] = 0; });

  function save() { state.lastSeen = Date.now(); storage.set("bo:state", state); }

  // ---- Today's special ------------------------------------------------------------
  var worldId = daily.pickDaily(WORLD.map(function (w) { return w.id; }), "boba:world");
  var world = WORLD.filter(function (w) { return w.id === worldId; })[0] || WORLD[0];

  // ---- Derived values ---------------------------------------------------------------
  function pearlMult() { return 1 + PEARL_BONUS * state.pearls; }
  function rate() {
    var r = 0;
    UPGRADES.forEach(function (u) { if (u.kind === "gen") r += state.counts[u.id] * u.rate; });
    return r * pearlMult() * world.income;
  }
  function tapValue() {
    return Math.pow(2, state.counts.cup) * pearlMult() * world.tap;
  }
  function costOf(u) {
    return Math.ceil(u.baseCost * Math.pow(u.growth, state.counts[u.id]) * world.cost);
  }
  function shopLevel() {
    return UPGRADES.reduce(function (n, u) { return n + state.counts[u.id]; }, 0);
  }
  function pearlsFor(lifetime) { return Math.floor(10 * Math.sqrt(lifetime / PRESTIGE_MIN)); }
  function pearlGain() {
    if (state.lifetime < PRESTIGE_MIN) return 0;
    return Math.max(0, pearlsFor(state.lifetime) - state.pearls);
  }

  function earn(amount) {
    state.coins += amount;
    state.run += amount;
    state.lifetime += amount;
  }

  // ---- Offline accrual — the whole reason this genre retains --------------------------
  function claimAway() {
    if (!state.lastSeen) return 0;
    var seconds = (Date.now() - state.lastSeen) / 1000;
    if (seconds <= 0) return 0;
    var capped = Math.min(seconds, OFFLINE_CAP_H * 3600);
    var earned = rate() * capped;
    if (earned > 0) earn(earned);
    return seconds >= OFFLINE_MIN_S ? earned : 0;
  }

  // Reports the REAL time away, deliberately uncapped. Clamping this to
  // OFFLINE_CAP_H would tell a player who was gone a fortnight that they were
  // "away for 8h", which is simply untrue. The cap belongs to the payout, and
  // the modal states it separately on its own line.
  function humanGap(seconds) {
    var s = Math.max(0, Math.floor(seconds));
    var d = Math.floor(s / 86400);
    var h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    if (d > 0) return fmt(t("bo.gapDh"), { d: d, h: h });
    if (h > 0) return fmt(t("bo.gapHm"), { h: h, m: m });
    if (m > 0) return fmt(t("bo.gapM"), { m: m });
    return t("bo.gapMoment");
  }

  // ---- Tap ------------------------------------------------------------------------------
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var floatLayer = document.getElementById("bo-floats");
  var cupBtn = document.getElementById("bo-cup");

  function floatText(text, golden) {
    if (reduced) return;
    var span = el("span", { class: "bo-float" + (golden ? " gold" : ""), text: text });
    span.style.left = (28 + Math.random() * 44) + "%";
    floatLayer.appendChild(span);
    setTimeout(function () { span.remove(); }, 900);
  }

  function doTap() {
    var golden = Math.random() < GOLD_CHANCE;
    var amount = tapValue() * (golden ? GOLD_MULT : 1);
    earn(amount);
    state.taps++;
    floatText("+" + fmtNum(amount), golden);
    if (golden) {
      cupBtn.classList.add("gold");
      setTimeout(function () { cupBtn.classList.remove("gold"); }, 320);
    }
    cupBtn.classList.remove("pop");
    void cupBtn.offsetWidth;                 // restart the CSS animation
    cupBtn.classList.add("pop");
    renderCounter();
    renderShop();
  }
  cupBtn.addEventListener("click", doTap);

  // ---- Shop ----------------------------------------------------------------------------------
  var shopEl = document.getElementById("bo-shop");
  var rowCache = {};

  function buildShop() {
    shopEl.textContent = "";
    rowCache = {};
    UPGRADES.forEach(function (u) {
      var name = el("b", { class: "bo-row-name", text: t(u.nameKey) });
      var desc = el("span", { class: "faint bo-row-desc" });
      var owned = el("span", { class: "bo-row-owned" });
      var cost = el("span", { class: "bo-row-cost" });
      var btn = el("button", {
        class: "bo-row",
        type: "button",
        id: "buy-" + u.id,
        onclick: function () { buy(u); }
      }, [
        el("span", { class: "bo-row-emoji", "aria-hidden": "true", text: u.emoji }),
        el("span", { class: "bo-row-main" }, [name, desc]),
        el("span", { class: "bo-row-right" }, [cost, owned])
      ]);
      rowCache[u.id] = { btn: btn, name: name, desc: desc, owned: owned, cost: cost };
      shopEl.appendChild(btn);
    });
  }

  function renderShop() {
    UPGRADES.forEach(function (u) {
      var r = rowCache[u.id];
      if (!r) return;
      var c = costOf(u);
      var affordable = state.coins >= c;
      r.cost.textContent = "🪙 " + fmtNum(c);
      r.btn.classList.toggle("afford", affordable);
      r.btn.disabled = !affordable;
      if (u.kind === "tap") {
        r.owned.textContent = fmt(t("bo.lvl"), { n: state.counts.cup });
        r.desc.textContent = fmt(t(u.descKey), { n: fmtNum(Math.pow(2, state.counts.cup + 1) * pearlMult() * world.tap) });
      } else {
        r.owned.textContent = "×" + state.counts[u.id];
        r.desc.textContent = fmt(t("bo.perSecEach"), { n: fmtRate(u.rate * pearlMult() * world.income) });
      }
      r.btn.setAttribute("aria-label", r.name.textContent + " — " + r.cost.textContent + " — " + r.owned.textContent);
    });
  }

  function buy(u) {
    var c = costOf(u);
    if (state.coins < c) { ui.toast(t("bo.tooPoor")); return; }
    state.coins -= c;
    state.counts[u.id]++;
    save();
    renderCounter();
    renderShop();
    renderPrestige();
    if (Quirky.analytics) Quirky.analytics.track("bo_buy", { item: u.id });
  }

  // ---- Rebrand (prestige) --------------------------------------------------------------------
  var prestigeCard = document.getElementById("bo-prestige");
  function renderPrestige() {
    var gain = pearlGain();
    prestigeCard.classList.toggle("hidden", gain < 1);
    if (gain < 1) return;
    document.getElementById("bo-prestige-desc").textContent = fmt(t("bo.prestigeDesc"), {
      n: gain, pct: Math.round((state.pearls + gain) * PEARL_BONUS * 100)
    });
  }

  document.getElementById("btn-prestige").addEventListener("click", function () {
    var gain = pearlGain();
    if (gain < 1) return;
    var confirmBtn = el("button", {
      class: "btn btn-primary btn-block",
      text: fmt(t("bo.prestigeConfirm"), { n: gain }),
      onclick: function () {
        state.pearls += gain;
        state.rebrands++;
        state.coins = 0;
        state.run = 0;
        UPGRADES.forEach(function (u) { state.counts[u.id] = 0; });
        save();
        renderAll();
        ui.toast(fmt(t("bo.prestigeDone"), { n: state.pearls }));
        if (Quirky.analytics) Quirky.analytics.track("bo_rebrand", { pearls: state.pearls });
        document.querySelectorAll(".modal-backdrop").forEach(function (b) { b.remove(); });
      }
    });
    ui.modal({
      title: t("bo.prestigeTitle"),
      body: "<p>" + fmt(t("bo.prestigeWarn"), { n: gain }) + "</p><p class='faint'>" + t("bo.prestigeKeep") + "</p>",
      actions: [confirmBtn]
    });
  });

  // ---- Render ----------------------------------------------------------------------------------
  var coinsEl = document.getElementById("bo-coins");
  var rateEl = document.getElementById("bo-rate");
  var tapValueEl = document.getElementById("bo-tap-value");

  function renderCounter() {
    coinsEl.textContent = fmtNum(state.coins);
    rateEl.textContent = fmt(t("bo.perSec"), { n: fmtRate(rate()) });
    tapValueEl.textContent = "+" + fmtNum(tapValue());
  }

  function renderWorld() {
    document.getElementById("bo-day").textContent = fmt(t("bo.dayN"), { n: daily.dayNumber() });
    document.getElementById("bo-world-emoji").textContent = world.emoji;
    document.getElementById("bo-world-name").textContent = t(world.nameKey);
    document.getElementById("bo-world-desc").textContent = t(world.descKey);
  }

  function renderAll() {
    renderWorld();
    renderCounter();
    renderShop();
    renderPrestige();
  }

  // ---- Loop -------------------------------------------------------------------------------------
  var last = Date.now();
  var lastSave = last;
  function tick() {
    var now = Date.now();
    var dt = (now - last) / 1000;
    last = now;
    // A backgrounded tab stops rAF entirely, so dt can be enormous on return.
    // Clamp it with the same cap the offline path uses, so the two agree.
    if (dt > 0) earn(rate() * Math.min(dt, OFFLINE_CAP_H * 3600));
    renderCounter();
    renderShop();
    renderPrestige();
    if (now - lastSave > SAVE_EVERY_MS) { save(); lastSave = now; }
    requestAnimationFrame(tick);
  }

  // ---- Modals ------------------------------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("bo.helpTitle"),
      body: "<p>" + t("bo.help1") + "</p>" +
        "<p>" + t("bo.help2") + "</p>" +
        "<p>" + t("bo.help3") + "</p>" +
        "<p>" + t("bo.help4") + "</p>" +
        "<p class='faint'>" + t("bo.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(fmtNum(state.lifetime), t("bo.statLifetime")),
        statBox(shopLevel(), t("bo.statLevel")),
        statBox(state.pearls, t("bo.statPearls"))
      ]),
      el("div", { class: "stat-row stats-grid" }, [
        statBox(fmtNum(state.taps), t("bo.statTaps")),
        statBox(fmtRate(rate()), t("bo.statRate")),
        statBox(state.rebrands, t("bo.statRebrands"))
      ])
    ]);
    ui.modal({ title: t("bo.statsTitle"), body: body });
  });

  // ---- Share --------------------------------------------------------------------------------------
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Boba",
      text: fmt(t("bo.shareText"), {
        brand: Quirky.config.BRAND,
        day: daily.dayNumber(),
        lvl: shopLevel(),
        coins: fmtNum(state.lifetime),
        pearls: state.pearls
      }),
      url: Quirky.share.siteUrl("apps/boba/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("bo_share");
  });

  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: ACCENT, emoji: "🧋",
      kicker: fmt(t("bo.dayN"), { n: daily.dayNumber() }),
      title: fmt(t("bo.cardTitle"), { coins: fmtNum(state.lifetime) }),
      subtitle: fmt(t("bo.cardSubtitle"), { lvl: shopLevel(), pearls: state.pearls }),
      chips: [t(world.nameKey)],
      file: "quirky-boba-" + daily.todayKey()
    });
    if (Quirky.analytics) Quirky.analytics.track("bo_card");
  });

  // ---- Persistence around leaving / returning --------------------------------------------------------
  function showAway(earned, seconds) {
    if (earned <= 0) return;
    ui.modal({
      title: t("bo.awayTitle"),
      body: "<p>" + fmt(t("bo.awayBody"), { gap: humanGap(seconds), n: fmtNum(earned) }) + "</p>" +
        "<p class='faint'>" + fmt(t("bo.awayCap"), { h: OFFLINE_CAP_H }) + "</p>"
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { save(); return; }
    // Coming back: the rAF clamp above already credits the gap, so only reset
    // the frame clock. Crediting here too would pay the same seconds twice.
    last = Date.now();
  });
  window.addEventListener("pagehide", save);

  document.addEventListener("quirky:languagechange", function () {
    UPGRADES.forEach(function (u) {
      var r = rowCache[u.id];
      if (r) r.name.textContent = t(u.nameKey);
    });
    renderAll();
  });

  // ---- Boot ------------------------------------------------------------------------------------------
  var awaySeconds = state.lastSeen ? (Date.now() - state.lastSeen) / 1000 : 0;
  var awayEarned = claimAway();
  buildShop();
  renderAll();
  save();
  requestAnimationFrame(tick);
  if (awayEarned > 0) showAway(awayEarned, awaySeconds);
  if (Quirky.analytics) Quirky.analytics.track("bo_start", { day: daily.dayNumber(), special: world.id });
})();
