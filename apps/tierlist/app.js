/* Quirky — Tier List. A daily personal-ranking game, judged against a real,
   cited published ranking instead of a fabricated "crowd."

   See data/tierlist.js's header for why the comparison point is a real
   citation (a poll or an official count) rather than the live community
   number GAME_IDEAS.md #20 originally asked for, and for why this is not a
   duplicate of Rankle: Rankle is one pairwise higher/lower comparison at a
   time; here the player places ALL of a category's items into their own
   full order in one sitting, then finds out how many landed in the exact
   real rank.

   Mechanic: tap an unplaced item to drop it into the next open rank slot
   (top to bottom); tap a filled slot to send that item back to the pool so
   a single placement can be undone without resetting everything. There is
   no wrong tap — any placement is allowed, so there is nothing to validate
   until lock-in, only something to reveal (same "no validation gate to
   fight" philosophy as apps/runway's rebalance()). Locking in reveals the
   real order next to the player's guess, row by row.

   No recordResult() call on purpose, same reasoning as apps/wyr, apps/
   compatibility, apps/almanac and apps/runway's own headers: this is a
   ranking exercise, not a win/loss, and a fabricated recordResult(true, 1)
   would inflate Wrapped's cross-app "first-try wins" stat the day this app
   is registered. markDailyDone() still fires on lock-in, so the cross-app
   streak works immediately once registered. A small app-local log (mirrors
   apps/runway's own LOG_MAX pattern) powers the stats modal instead. */
(function () {
  "use strict";
  var daily = Quirky.daily, storage = Quirky.storage, ui = Quirky.ui, el = Quirky.ui.el;

  Quirky.ui.initChrome({ root: "../../", app: "Tier List", accent: "#9333ea" });

  var APP_ID = "tierlist";
  var LOG_MAX = 90;
  var POOL = Quirky.data.tierlist || [];

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var day = daily.dayNumber();
  var cat = daily.pickDaily(POOL, "tierlist");
  var items = cat.items;
  var n = items.length;

  function locName(key) {
    var lang = document.documentElement.lang || "en";
    return (cat[key] && (cat[key][lang] || cat[key].en)) || "";
  }

  // ---- State ---------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("tl:state", null);
  if (!state || state.date !== todayKey || state.catId !== cat.id) {
    state = { date: todayKey, catId: cat.id, slots: new Array(n).fill(null), locked: false };
  }
  function save() { storage.set("tl:state", state); }

  // Pool display order is seeded per day+category — distinct from the real
  // rank order, so the unplaced list never hands out the answer for free.
  var poolOrder = daily.seededShuffle(
    items.map(function (_, i) { return i; }),
    daily.hashString("tierlist-pool:" + cat.id + ":" + todayKey)
  );

  function logResult(matches) {
    var log = storage.get("tl:log", []);
    log.push({ d: day, matches: matches, n: n });
    while (log.length > LOG_MAX) log.shift();
    storage.set("tl:log", log);
    return log;
  }

  // ---- Tiering ------------------------------------------------------------
  function tierOf(matches) {
    return matches === n ? { emoji: "🏆", key: "tierPerfect" }
      : matches === n - 1 ? { emoji: "🥇", key: "tierNearly" }
      : matches >= Math.ceil(n / 2) ? { emoji: "👍", key: "tierHalf" }
      : { emoji: "🤷", key: "tierScattered" };
  }

  // ---- Rendering ------------------------------------------------------------
  function itemLabel(item) {
    return item.meta ? item.name + " (" + item.meta + ")" : item.name;
  }

  function renderSlots() {
    var host = document.getElementById("slots");
    host.innerHTML = "";
    state.slots.forEach(function (poolIdx, i) {
      var filled = poolIdx !== null;
      var label = filled
        ? fmt(t("tl.slotFilled"), { n: i + 1, item: itemLabel(items[poolIdx]) })
        : fmt(t("tl.slotEmpty"), { n: i + 1 });
      var attrs = { class: "tl-slot" + (filled ? " tl-slot-filled" : ""), "aria-label": label };
      if (filled) attrs.onclick = function () { unplace(i); };
      var btn = el("button", attrs, [
        el("span", { class: "tl-slot-num", text: String(i + 1) }),
        el("span", { class: "tl-slot-text", text: filled ? itemLabel(items[poolIdx]) : "—" })
      ]);
      if (!filled) btn.disabled = true;
      host.appendChild(el("li", {}, [btn]));
    });
  }

  function renderPool() {
    var host = document.getElementById("pool");
    host.innerHTML = "";
    var placedSet = new Set(state.slots.filter(function (v) { return v !== null; }));
    poolOrder.forEach(function (idx) {
      if (placedSet.has(idx)) return;
      var item = items[idx];
      host.appendChild(el("button", {
        class: "tl-pool-item",
        onclick: function () { place(idx); }
      }, [itemLabel(item)]));
    });
  }

  function place(idx) {
    if (state.locked) return;
    var slot = state.slots.indexOf(null);
    if (slot === -1) return;
    state.slots[slot] = idx;
    save();
    renderSlots();
    renderPool();
    updateLockButton();
  }

  function unplace(slotIdx) {
    if (state.locked) return;
    state.slots[slotIdx] = null;
    save();
    renderSlots();
    renderPool();
    updateLockButton();
  }

  function updateLockButton() {
    var btn = document.getElementById("btn-lock");
    btn.disabled = state.slots.indexOf(null) !== -1;
  }

  function matchesFor(slots) {
    var m = 0;
    slots.forEach(function (poolIdx, i) { if (poolIdx === i) m++; });
    return m;
  }

  function renderEnd() {
    var matches = matchesFor(state.slots);
    var tier = tierOf(matches);

    document.getElementById("end-emoji").textContent = tier.emoji;
    document.getElementById("end-title").textContent = t("tl.resultTitle");
    document.getElementById("score-line").textContent = fmt(t("tl.scoreLine"), { m: matches, n: n }) + " " + tier.emoji + " " + t("tl." + tier.key);

    var host = document.getElementById("reveal");
    host.innerHTML = "";
    items.forEach(function (real, i) {
      var yourIdx = state.slots[i];
      var correct = yourIdx === i;
      var rows = [
        el("span", { class: "tl-reveal-rank", text: String(i + 1) }),
        el("span", { class: "tl-reveal-name", text: itemLabel(real) }),
        el("span", { class: "tl-reveal-mark", "aria-hidden": "true", text: correct ? "✅" : "❌" })
      ];
      var li = el("li", { class: "tl-reveal-row" + (correct ? " tl-correct" : "") }, rows);
      if (!correct) {
        li.appendChild(el("div", { class: "tl-reveal-you faint", text: fmt(t("tl.youPlaced"), { item: itemLabel(items[yourIdx]) }) }));
      }
      host.appendChild(li);
    });

    document.getElementById("source-line").textContent = fmt(t("tl.sourceLine"), { source: cat.source, asOf: cat.asOf });
    Quirky.ui.mountNextUp(document.getElementById("endgame"), "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("tl.puzzleNo"), { n: day });
    document.getElementById("cat-label").textContent = locName("label");
    document.getElementById("cat-detail").textContent = locName("detail");

    document.getElementById("edit-panel").hidden = state.locked;
    document.getElementById("endgame").hidden = !state.locked;

    if (!state.locked) { renderSlots(); renderPool(); updateLockButton(); }
    else renderEnd();
  }

  function lockIn() {
    if (state.locked || state.slots.indexOf(null) !== -1) return;
    state.locked = true;
    save();
    var matches = matchesFor(state.slots);
    logResult(matches);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("tl_lock", { matches: matches, n: n });
    render();
  }

  // ---- Wiring ---------------------------------------------------------------
  document.getElementById("btn-lock").addEventListener("click", lockIn);

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("tl.helpTitle"),
      body: "<p>" + t("tl.help1") + "</p>" +
        "<ul class='dim'><li>" + t("tl.help2") + "</li><li>" + t("tl.help3") + "</li></ul>" +
        "<p class='faint'>" + t("tl.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var log = storage.get("tl:log", []);
    var best = log.length ? Math.max.apply(null, log.map(function (r) { return r.matches; })) : null;
    var avg = log.length ? Math.round((log.reduce(function (a, r) { return a + r.matches / r.n; }, 0) / log.length) * 100) : null;
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(log.length, t("tl.played")),
        statBox(best === null ? "–" : best, t("tl.bestMatches")),
        statBox(avg === null ? "–" : avg + "%", t("tl.avgAccuracy"))
      ])
    ]);
    ui.modal({ title: t("tl.statsTitle"), body: body });
  });

  // ---- Share ------------------------------------------------------------
  function shareText() {
    var matches = matchesFor(state.slots);
    var tier = tierOf(matches);
    return fmt(t("tl.shareText"), {
      brand: Quirky.config.BRAND, n: day, m: matches, total: n,
      cat: locName("label"), emoji: tier.emoji, tier: t("tl." + tier.key)
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Tier List", text: shareText(), url: Quirky.share.siteUrl("apps/tierlist/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("tl_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    var matches = matchesFor(state.slots);
    var tier = tierOf(matches);
    Quirky.share.resultCard({
      accent: "#9333ea", emoji: "🏆",
      kicker: fmt(t("tl.cardKicker"), { n: day }),
      title: locName("label"),
      subtitle: fmt(t("tl.cardSubtitle"), { m: matches, total: n }),
      chips: [tier.emoji + " " + t("tl." + tier.key)],
      file: "quirky-tierlist-" + day
    });
    if (Quirky.analytics) Quirky.analytics.track("tl_card");
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("tl_start");
})();
