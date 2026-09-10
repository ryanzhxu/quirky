/* Quirky — Merge. The daily sliding-tile game (ADDICTIVE_IDEAS.md, campaign 3).

   The board rules and the seeded tile stream live in engine.js, which
   test/data.test.js loads directly. This file is the Quirky wrapper: chrome,
   input, rendering, storage, the relay link and the four locales.

   ---- What this adds that a sliding-tile game normally has not ----------------

   1. THE SAME LUCK FOR EVERYONE, EVERY DAY. Spawns come from common/daily.js
      seeded on the date instead of Math.random. In an ordinary game of this kind
      luck decides a great deal and two scores are not comparable; here the only
      variable is play. See engine.js's header for why boards still diverge
      between players even though the stream does not, and for the care taken in
      the copy: "the same run of tiles", never "the same board".

   2. PASSING A BOARD — co-operative async play, which is the one social verb no
      other Quirky app has. Every other sharing feature here is competitive: a
      score to beat, a ghost to race, a challenge to answer. This one hands your
      actual position to someone else so they can carry it further, and the score
      keeps counting from where you left it.

      A relay run deliberately does NOT touch your own solo best. Two people
      taking turns on one board is a different achievement from one person
      playing alone, and quietly merging them into the same number would make
      the solo record meaningless.

   ---- Deliberate design decisions ---------------------------------------------

   * The board is re-rendered wholesale after each move rather than animated
     tile-by-tile. Tracking tile identity across a slide is most of the code in a
     game like this and buys polish, not correctness. A short pop on cells that
     changed carries the feedback for a fraction of the complexity.
   * Three input routes — swipe, arrow keys, and on-screen arrows — because a
     four-direction game with only swipe is unusable on a desktop and only
     keyboard is unusable on a phone.
   * Today's board is saved as you play, so closing the tab does not cost the
     run. It is keyed to the date, so tomorrow starts clean on its own.
   * No markDailyDone()/recordResult(), matching apps/pulse, apps/stack and
     apps/drift: an arcade score is not a puzzle win, and DAILY_APPS is a
     protected file this campaign never edits.
   * No dataset file — tiles are numbers. Nothing to get factually wrong. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage, el = Quirky.ui.el;
  var E = window.MergeEngine;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var ACCENT = "#059669";
  Quirky.ui.initChrome({ root: "../../", app: "Merge", accent: ACCENT });

  var dayNo = daily.dayNumber();
  var todayKey = daily.todayKey();

  // ---- State -------------------------------------------------------------------
  var grid = null, score = 0, stream = null, relay = null, over = false;
  var lastChanged = {};

  var best = storage.get("mg:best", { key: null, score: 0 });
  if (best.key !== todayKey) best = { key: todayKey, score: 0 };
  var allTime = storage.get("mg:allTime", 0);
  var history = storage.get("mg:history", []);

  function saveRun() {
    if (relay) return;                      // a relay run is not your daily run
    storage.set("mg:run", { key: todayKey, grid: E.packGrid(grid), score: score, spawns: stream.count(), over: over });
  }

  function recordBest() {
    if (relay) return;
    if (score > best.score) { best = { key: todayKey, score: score }; storage.set("mg:best", best); }
    if (score > allTime) { allTime = score; storage.set("mg:allTime", allTime); }
    var idx = -1;
    for (var i = 0; i < history.length; i++) if (history[i].key === todayKey) idx = i;
    var entry = { key: todayKey, score: best.score };
    if (idx >= 0) history[idx] = entry; else history.push(entry);
    while (history.length > 200) history.shift();
    storage.set("mg:history", history);
  }

  // ---- Relay link ------------------------------------------------------------------
  // "<day>.<score>.<spawns>.<16 packed cells>"
  function encodeRelay() {
    return dayNo + "." + score + "." + stream.count() + "." + E.packGrid(grid);
  }
  function decodeRelay(raw) {
    var m = /^(\d+)\.(\d+)\.(\d+)\.([0-9a-z]{16})$/.exec(raw || "");
    if (!m) return null;
    var g = E.unpackGrid(m[4]);
    if (!g) return null;
    return { day: Number(m[1]), score: Number(m[2]), spawns: Number(m[3]), grid: g };
  }

  function readRelayParam() {
    var raw = (location.search.match(/[?&]b=([^&]*)/) || [])[1];
    if (!raw) return null;
    var r = decodeRelay(decodeURIComponent(raw));
    if (!r) return null;
    // A board only means anything against the run of tiles it was played on, so
    // a board from another day is refused rather than resumed on the wrong
    // stream — the same rule apps/drift applies to a stale ghost.
    if (r.day !== dayNo) return { stale: true, day: r.day };
    return r;
  }

  // ---- Setup ---------------------------------------------------------------------------
  function startFresh() {
    relay = null;
    over = false;
    score = 0;
    grid = E.emptyGrid();
    stream = E.makeStream(daily, undefined, 0);
    var a = stream.spawn(grid); grid = a.grid;
    var b = stream.spawn(grid); grid = b.grid;
    lastChanged = {};
    lastChanged[a.placed] = 1;
    lastChanged[b.placed] = 1;
    saveRun();
    render();
  }

  function resume(saved) {
    var g = E.unpackGrid(saved.grid);
    if (!g) { startFresh(); return; }
    relay = null;
    grid = g;
    score = saved.score;
    over = !!saved.over;
    stream = E.makeStream(daily, undefined, saved.spawns);
    lastChanged = {};
    render();
  }

  function startRelay(r) {
    relay = { from: r.score };
    over = false;
    grid = r.grid;
    score = r.score;
    stream = E.makeStream(daily, undefined, r.spawns);
    lastChanged = {};
    render();
  }

  // ---- Moves ---------------------------------------------------------------------------
  function doMove(dir) {
    if (over || !grid) return;
    var res = E.move(grid, dir);
    if (!res.moved) return;                 // an inert move must not spawn a tile
    var before = res.grid;
    score += res.gained;
    var sp = stream.spawn(before);
    grid = sp.grid;
    lastChanged = {};
    if (sp.placed >= 0) lastChanged[sp.placed] = 1;
    if (!E.canMove(grid)) endRun();
    saveRun();
    render();
    if (res.gained > 0 && Quirky.analytics) Quirky.analytics.track("mg_merge", { gained: res.gained });
  }

  function endRun() {
    over = true;
    recordBest();
    document.getElementById("over-kicker").textContent = t("mg.noMoves");
    document.getElementById("over-score").textContent = String(score);
    var d;
    if (relay) d = fmt(t("mg.relayEnd"), { n: relay.from, total: score });
    else if (score >= best.score && score > 0) d = t("mg.newBest");
    else d = fmt(t("mg.bestWas"), { n: best.score });
    document.getElementById("over-detail").textContent = d;
    document.getElementById("overlay-over").classList.remove("hidden");
    if (Quirky.analytics) Quirky.analytics.track("mg_over", { score: score, relay: !!relay });
  }

  // ---- Render -------------------------------------------------------------------------------
  var gridEl = document.getElementById("mg-grid");
  var cells = [];
  (function buildGrid() {
    for (var i = 0; i < E.N; i++) {
      var c = el("div", { class: "mg-cell", role: "gridcell" });
      cells.push(c);
      gridEl.appendChild(c);
    }
  })();

  function render() {
    for (var i = 0; i < E.N; i++) {
      var e = grid[i];
      var c = cells[i];
      c.textContent = e ? String(Math.pow(2, e)) : "";
      c.className = "mg-cell" + (e ? " v" + Math.min(e, 12) : "") + (lastChanged[i] ? " pop" : "");
      c.setAttribute("aria-label", e ? String(Math.pow(2, e)) : t("mg.emptyCell"));
    }
    document.getElementById("mg-day").textContent = fmt(t("mg.runN"), { n: dayNo });
    document.getElementById("mg-score").textContent = fmt(t("mg.scoreChip"), { n: score });
    document.getElementById("mg-best").textContent = fmt(t("mg.bestChip"), { n: best.score });
    renderRelayBanner();
  }

  function renderRelayBanner() {
    var b = document.getElementById("mg-relay-banner");
    b.classList.remove("stale");
    if (relay) {
      b.textContent = fmt(t("mg.relayCarry"), { n: relay.from });
      b.classList.remove("hidden");
    } else if (staleRelay) {
      b.textContent = fmt(t("mg.relayStale"), { theirs: staleRelay, today: dayNo });
      b.classList.add("stale");
      b.classList.remove("hidden");
    } else {
      b.classList.add("hidden");
    }
  }

  // ---- Input -----------------------------------------------------------------------------------
  var KEYS = {
    ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
    a: "left", d: "right", w: "up", s: "down"
  };
  document.addEventListener("keydown", function (e) {
    var dir = KEYS[e.key];
    if (!dir) return;
    if (document.activeElement && document.activeElement.tagName === "BUTTON") {
      // Arrow keys on a focused arrow button should still move the board, but
      // let the browser keep w/a/s/d for anything it normally does.
      if (!/^Arrow/.test(e.key)) return;
    }
    e.preventDefault();
    doMove(dir);
  });

  document.getElementById("mg-pad").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-dir]");
    if (btn) doMove(btn.getAttribute("data-dir"));
  });

  (function swipe() {
    var x0 = 0, y0 = 0, tracking = false;
    var MIN = 24;
    gridEl.addEventListener("pointerdown", function (e) { tracking = true; x0 = e.clientX; y0 = e.clientY; });
    gridEl.addEventListener("pointerup", function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) < MIN && Math.abs(dy) < MIN) return;
      doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    });
    gridEl.addEventListener("pointercancel", function () { tracking = false; });
  })();

  // ---- Buttons ------------------------------------------------------------------------------------
  document.getElementById("btn-again").addEventListener("click", function () {
    document.getElementById("overlay-over").classList.add("hidden");
    startFresh();
  });
  document.getElementById("btn-restart").addEventListener("click", function () {
    document.getElementById("overlay-over").classList.add("hidden");
    startFresh();
  });
  document.getElementById("btn-pass").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Merge",
      text: fmt(t("mg.passText"), { brand: Quirky.config.BRAND, day: dayNo, n: score }),
      url: Quirky.share.siteUrl("apps/merge/index.html") + "?b=" + encodeRelay()
    });
    if (Quirky.analytics) Quirky.analytics.track("mg_pass", { score: score });
  });
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Merge",
      text: fmt(t("mg.shareText"), { brand: Quirky.config.BRAND, day: dayNo, n: score }),
      url: Quirky.share.siteUrl("apps/merge/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("mg_share");
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("mg.helpTitle"),
      body: "<p>" + t("mg.help1") + "</p>" +
        "<p>" + t("mg.help2") + "</p>" +
        "<p>" + t("mg.help3") + "</p>" +
        "<p class='faint'>" + t("mg.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var played = history.length;
    var sum = history.reduce(function (a, h) { return a + h.score; }, 0);
    ui.modal({
      title: t("mg.statsTitle"),
      body: el("div", {}, [
        el("div", { class: "stat-row stats-grid" }, [
          statBox(best.score, t("mg.statToday")),
          statBox(allTime, t("mg.statAllTime")),
          statBox(played, t("mg.statDays"))
        ]),
        el("div", { class: "stat-row stats-grid" }, [
          statBox(played ? Math.round(sum / played) : 0, t("mg.statAvg"))
        ])
      ])
    });
  });

  // ---- Boot ------------------------------------------------------------------------------------------
  var staleRelay = null;
  var incoming = readRelayParam();
  if (incoming && incoming.stale) staleRelay = incoming.day;

  if (incoming && !incoming.stale) {
    startRelay(incoming);
  } else {
    var saved = storage.get("mg:run", null);
    if (saved && saved.key === todayKey && saved.grid) {
      resume(saved);
      if (over) endRun();
    } else {
      startFresh();
    }
  }

  document.addEventListener("quirky:languagechange", function () {
    render();
    if (over) endRun();
  });
  if (Quirky.analytics) Quirky.analytics.track("mg_start", { day: dayNo, relay: !!relay });
})();
