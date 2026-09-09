/* Quirky — Runway. A daily budget-split toy, compared against a real,
   cited guideline instead of a fabricated "crowd."

   GAME_IDEAS.md #23 asked for "see how your allocation compares to the
   aggregate crowd split" — the same social-proof mechanic as Would You
   Rather (#21) and Streakline (#5). AUTOPILOT.md's standing rule for this
   whole cluster is explicit: no new backend (functions/track.js's KV write
   budget is already at its documented ceiling), and no fabricated live
   number ever. So there is no crowd here. Instead, the comparison point is
   the 50/30/20 rule — a real, well-documented budgeting guideline from
   Elizabeth Warren and Amelia Warren Tyagi's 2005 book "All Your Worth: The
   Ultimate Lifetime Money Plan" (verified via web search before writing this
   file, not quoted from memory) — shown with its source in the UI copy
   itself, exactly like data/wyr.js's {est, source} pair. It is a fixed
   number attributed to a real citation, never presented as measured or
   live.

   Zero curated content, same design philosophy as apps/chroma,
   apps/sequence, apps/codebreak, apps/latinsquare, apps/sorter and
   apps/pathfinder: the only thing that changes day to day is one income
   amount, drawn from daily.rngFor("runway") — procedural, not authored, so
   there is nothing here that could be a wrong fact. Only chrome needs
   translating.

   Mechanic: the player has three sliders — Needs, Wants, Savings — that
   always sum to exactly 100. Dragging one proportionally redistributes the
   remainder across the other two (rebalance() below), so "the total is
   100%" is a construction invariant, never a validation gate the player has
   to fight with. Locking in reveals the split next to the 50/30/20 rule and
   a combined-points-off score.

   No recordResult() call on purpose, same reasoning as apps/wyr, apps/
   compatibility and apps/almanac's own headers: choosing a budget split is
   not a win or a loss, and Wrapped sums stats:*.dist[0] across every
   DAILY_APPS id for its "first-try wins" headline — a fabricated
   recordResult(true, 1) would inflate that the day this app is registered.
   markDailyDone() still fires on lock-in, so the cross-app streak works
   immediately once registered. A small app-local log (mirroring apps/wyr's
   own LOG_MAX pattern) powers the stats modal instead. */
(function () {
  "use strict";
  var daily = Quirky.daily, storage = Quirky.storage, ui = Quirky.ui, el = Quirky.ui.el;

  Quirky.ui.initChrome({ root: "../../", app: "Runway", accent: "#16a34a" });

  var APP_ID = "runway";
  var LOG_MAX = 90;
  var KEYS = ["needs", "wants", "savings"];
  var GUIDE = { needs: 50, wants: 30, savings: 20 };
  var DEFAULT_SPLIT = { needs: 34, wants: 33, savings: 33 };

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }
  function fmtMoney(n) {
    var s = String(Math.round(n));
    return "$" + s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  // ---- Daily income (procedural, never authored) ------------------------
  function incomeFor() {
    var rng = daily.rngFor("runway");
    var min = 1500, max = 8000, step = 50;
    var steps = Math.round((max - min) / step);
    return min + Math.floor(rng() * (steps + 1)) * step;
  }
  var income = incomeFor();
  var day = daily.dayNumber();

  // ---- Tiering ------------------------------------------------------------
  function deltaOf(split) {
    return Math.abs(split.needs - GUIDE.needs) +
      Math.abs(split.wants - GUIDE.wants) +
      Math.abs(split.savings - GUIDE.savings);
  }
  function tierOf(delta) {
    return delta <= 8 ? { emoji: "🎯", key: "tierTextbook" }
      : delta <= 24 ? { emoji: "👍", key: "tierClose" }
      : delta <= 50 ? { emoji: "🤷", key: "tierOwnStyle" }
      : { emoji: "🎨", key: "tierCreative" };
  }

  // ---- State ---------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("rn:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, needs: DEFAULT_SPLIT.needs, wants: DEFAULT_SPLIT.wants, savings: DEFAULT_SPLIT.savings, locked: false };
  }
  function save() { storage.set("rn:state", state); }

  function logResult(delta) {
    var log = storage.get("rn:log", []);
    log.push({ d: day, delta: delta });
    while (log.length > LOG_MAX) log.shift();
    storage.set("rn:log", log);
    return log;
  }

  // ---- Rebalance: dragging one slider redistributes the other two so the
  // total is always exactly 100 by construction, never a gate to satisfy. ---
  function rebalance(changedKey, rawVal) {
    var val = Math.max(0, Math.min(100, Math.round(rawVal)));
    var others = KEYS.filter(function (k) { return k !== changedKey; });
    var oldOtherSum = state[others[0]] + state[others[1]];
    var remaining = 100 - val;
    var v0;
    if (oldOtherSum <= 0) v0 = Math.round(remaining / 2);
    else v0 = Math.round(remaining * (state[others[0]] / oldOtherSum));
    state[changedKey] = val;
    state[others[0]] = v0;
    state[others[1]] = remaining - v0;
  }

  // ---- Rendering ------------------------------------------------------------
  function renderSliders() {
    KEYS.forEach(function (k) {
      document.getElementById("sl-" + k).value = state[k];
      document.getElementById("pct-" + k).textContent = state[k] + "%";
    });
  }

  function barSegments(split) {
    return KEYS.map(function (k) {
      return el("div", { class: "rn-seg rn-seg-" + k, style: "width:" + split[k] + "%" });
    });
  }
  function legend(split) {
    return KEYS.map(function (k) {
      return el("span", { class: "rn-legend-item" }, [
        el("span", { class: "rn-dot rn-dot-" + k, "aria-hidden": "true" }),
        t("rn." + k + "Label") + " " + split[k] + "%"
      ]);
    });
  }

  function renderEnd() {
    var split = { needs: state.needs, wants: state.wants, savings: state.savings };
    var delta = deltaOf(split);
    var tier = tierOf(delta);

    document.getElementById("end-emoji").textContent = tier.emoji;
    document.getElementById("end-title").textContent = t("rn.resultTitle");

    var yourBar = document.getElementById("bar-you");
    yourBar.innerHTML = ""; barSegments(split).forEach(function (n) { yourBar.appendChild(n); });
    var yourLegend = document.getElementById("legend-you");
    yourLegend.innerHTML = ""; legend(split).forEach(function (n) { yourLegend.appendChild(n); });

    var guideBar = document.getElementById("bar-guide");
    guideBar.innerHTML = ""; barSegments(GUIDE).forEach(function (n) { guideBar.appendChild(n); });
    var guideLegend = document.getElementById("legend-guide");
    guideLegend.innerHTML = ""; legend(GUIDE).forEach(function (n) { guideLegend.appendChild(n); });

    document.getElementById("delta-line").textContent = fmt(t("rn.deltaLine"), { n: delta });
    document.getElementById("tier-line").textContent = tier.emoji + " " + t("rn." + tier.key);
    Quirky.ui.mountNextUp(document.getElementById("endgame"), "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("rn.puzzleNo"), { n: day });
    document.getElementById("income-line").textContent = fmt(t("rn.incomeLine"), { amount: fmtMoney(income) });

    document.getElementById("edit-panel").hidden = state.locked;
    document.getElementById("endgame").hidden = !state.locked;

    if (!state.locked) renderSliders();
    else renderEnd();
  }

  function lockIn() {
    if (state.locked) return;
    state.locked = true;
    save();
    var delta = deltaOf({ needs: state.needs, wants: state.wants, savings: state.savings });
    logResult(delta);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("rn_lock", { delta: delta });
    render();
  }

  // ---- Wiring ---------------------------------------------------------------
  KEYS.forEach(function (k) {
    document.getElementById("sl-" + k).addEventListener("input", function (e) {
      rebalance(k, e.target.value);
      renderSliders();
    });
  });
  document.getElementById("btn-lock").addEventListener("click", lockIn);

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("rn.helpTitle"),
      body: "<p>" + t("rn.help1") + "</p>" +
        "<ul class='dim'><li>" + t("rn.help2") + "</li><li>" + t("rn.help3") + "</li></ul>" +
        "<p class='faint'>" + t("rn.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var log = storage.get("rn:log", []);
    var best = log.length ? Math.min.apply(null, log.map(function (r) { return r.delta; })) : null;
    var avg = log.length ? Math.round(log.reduce(function (a, r) { return a + r.delta; }, 0) / log.length) : null;
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(log.length, t("rn.played")),
        statBox(best === null ? "–" : best, t("rn.bestDelta")),
        statBox(avg === null ? "–" : avg, t("rn.avgDelta"))
      ])
    ]);
    ui.modal({ title: t("rn.statsTitle"), body: body });
  });

  // ---- Share ------------------------------------------------------------
  function shareText() {
    var split = { needs: state.needs, wants: state.wants, savings: state.savings };
    var tier = tierOf(deltaOf(split));
    return fmt(t("rn.shareText"), {
      brand: Quirky.config.BRAND, n: day,
      needs: split.needs, wants: split.wants, savings: split.savings,
      emoji: tier.emoji, tier: t("rn." + tier.key)
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Runway", text: shareText(), url: Quirky.share.siteUrl("apps/runway/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("rn_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    var split = { needs: state.needs, wants: state.wants, savings: state.savings };
    var tier = tierOf(deltaOf(split));
    Quirky.share.resultCard({
      accent: "#16a34a", emoji: "💰",
      kicker: fmt(t("rn.cardKicker"), { n: day }),
      title: t("rn.resultTitle"),
      subtitle: fmt(t("rn.cardSubtitle"), { needs: split.needs, wants: split.wants, savings: split.savings, tier: t("rn." + tier.key) }),
      chips: [tier.emoji + " " + t("rn." + tier.key)],
      file: "quirky-runway-" + day
    });
    if (Quirky.analytics) Quirky.analytics.track("rn_card");
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("rn_start");
})();
