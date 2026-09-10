/* Quirky — Sweep. The daily no-guess minesweeper (campaign 3).

   Generation, the solver and the reveal rules live in engine.js, which
   test/data.test.js loads directly and uses to prove that 400 consecutive daily
   boards are all finishable by deduction alone. See that file's header for why
   the solver is deliberately kept weak.

   ---- The two decisions that shape this app ---------------------------------

   1. THE BOARD OPENS PARTLY REVEALED. An ordinary minesweeper opens wherever
      you first click, which means no two players' boards are really the same —
      the first click decides the whole shape of the puzzle. Here the opening
      cascade is chosen during generation and is part of the board, so every
      player genuinely starts from the identical position and a shared time is
      a comparison of the same problem. It also removes the "first click is a
      free coin flip" awkwardness entirely.

   2. NO GUESSING, AND THAT IS A PROMISE, NOT A HOPE. Any layout the solver
      cannot finish is discarded during generation. This matters far more for a
      daily than for a private game: a guessy board would be guessy for
      everybody on the same day, and the shared result would stop meaning
      anything. The help text states the guarantee plainly because it is
      actually enforced, in a test, on every commit.

   ---- Deliberate design decisions -------------------------------------------

   * A flag/dig MODE TOGGLE rather than long-press. Long-press is invisible,
     conflicts with the browser's own text selection and context menu on some
     phones, and has no discoverable affordance. A toggle is uglier and works.
     Right-click still flags on a desktop, where that is the expected gesture.
   * The timer starts on the first player action, not on load, so reading the
     opening position costs nothing.
   * Practice boards are generated from an incrementing salt, so they are
     effectively endless while still being no-guess. The daily board is the
     ritual; practice is the "one more".
   * Progress on today's board is saved, so closing the tab does not cost the
     run. It is keyed to the date and starts clean tomorrow.
   * No markDailyDone()/recordResult() — DAILY_APPS is a protected file this
     campaign never edits, matching every other app built in this campaign. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage, el = Quirky.ui.el;
  var E = window.SweepEngine;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var ACCENT = "#be123c";
  Quirky.ui.initChrome({ root: "../../", app: "Sweep", accent: ACCENT });

  var dayNo = daily.dayNumber();
  var todayKey = daily.todayKey();

  // ---- State -----------------------------------------------------------------
  var board = null;              // { mine, count, start, revealed }
  var revealed = [], flagged = [];
  var mode = "dig";              // or "flag"
  var isDaily = true;
  var practiceNo = 0;
  var startedAt = null, elapsed = 0, finished = null;   // finished: "win" | "lose"
  var timerId = null;

  var stats = storage.get("sw:stats", { played: 0, wins: 0, bestMs: null, lastKey: null, streak: 0 });

  // ---- Board setup -------------------------------------------------------------
  function newBoard(dailyBoard) {
    isDaily = dailyBoard;
    var built = dailyBoard
      ? E.build(daily, "sweep")
      : E.build(daily, "sweep:practice:" + practiceNo + ":" + todayKey);
    // build() returns null only if MAX_ATTEMPTS layouts all failed. The
    // committed test says that never happens for the daily salt, but practice
    // salts are not covered by it, so fall back rather than render a dead grid.
    if (!built) { practiceNo++; built = E.build(daily, "sweep:practice:" + practiceNo + ":" + todayKey + ":alt"); }
    board = built;
    revealed = built ? built.revealed.slice() : new Array(E.N).fill(false);
    flagged = new Array(E.N).fill(false);
    startedAt = null; elapsed = 0; finished = null;
    stopTimer();
    document.getElementById("overlay-over").classList.add("hidden");
    render();
  }

  function restore(saved) {
    var built = E.build(daily, "sweep");
    if (!built) { newBoard(true); return; }
    board = built;
    revealed = saved.revealed.split("").map(function (c) { return c === "1"; });
    flagged = saved.flagged.split("").map(function (c) { return c === "1"; });
    elapsed = saved.elapsed || 0;
    finished = saved.finished || null;
    startedAt = null;
    isDaily = true;
    render();
    if (finished) showOver();
  }

  function saveDaily() {
    if (!isDaily) return;
    storage.set("sw:run", {
      key: todayKey,
      revealed: revealed.map(function (b) { return b ? "1" : "0"; }).join(""),
      flagged: flagged.map(function (b) { return b ? "1" : "0"; }).join(""),
      elapsed: currentMs(),
      finished: finished
    });
  }

  // ---- Timer --------------------------------------------------------------------
  function currentMs() { return elapsed + (startedAt ? Date.now() - startedAt : 0); }
  function startTimer() {
    if (startedAt || finished) return;
    startedAt = Date.now();
    timerId = setInterval(renderTimer, 250);
  }
  function stopTimer() {
    if (startedAt) { elapsed += Date.now() - startedAt; startedAt = null; }
    if (timerId) { clearInterval(timerId); timerId = null; }
  }
  function clockText(ms) {
    var s = Math.floor(ms / 1000);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  // ---- Play ------------------------------------------------------------------------
  function dig(i) {
    if (finished || revealed[i] || flagged[i]) return;
    startTimer();
    if (board.mine[i]) { lose(i); return; }
    E.floodReveal(board.count, revealed, i);
    checkWin();
    saveDaily();
    render();
  }

  function flag(i) {
    if (finished || revealed[i]) return;
    startTimer();
    flagged[i] = !flagged[i];
    saveDaily();
    render();
  }

  function checkWin() {
    for (var i = 0; i < E.N; i++) if (!board.mine[i] && !revealed[i]) return;
    finished = "win";
    stopTimer();
    recordResult(true);
    saveDaily();
    showOver();
  }

  function lose(hit) {
    finished = "lose";
    revealed[hit] = true;
    stopTimer();
    recordResult(false);
    saveDaily();
    render();
    showOver();
  }

  function recordResult(won) {
    if (!isDaily) return;
    if (stats.lastKey === todayKey) return;      // one recorded result per day
    stats.played++;
    if (won) {
      stats.wins++;
      var ms = currentMs();
      if (stats.bestMs === null || ms < stats.bestMs) stats.bestMs = ms;
      stats.streak = (stats.streak || 0) + 1;
    } else {
      stats.streak = 0;
    }
    stats.lastKey = todayKey;
    storage.set("sw:stats", stats);
  }

  // ---- Render ------------------------------------------------------------------------
  var gridEl = document.getElementById("sw-grid");
  var cells = [];
  (function buildGrid() {
    for (var i = 0; i < E.N; i++) {
      var b = el("button", { class: "sw-cell", type: "button", "data-i": String(i), role: "gridcell" });
      cells.push(b);
      gridEl.appendChild(b);
    }
  })();

  function flagsUsed() {
    var n = 0;
    for (var i = 0; i < E.N; i++) if (flagged[i]) n++;
    return n;
  }

  function render() {
    for (var i = 0; i < E.N; i++) {
      var c = cells[i], cls = "sw-cell", label;
      if (revealed[i]) {
        cls += " open";
        if (board.mine[i]) {
          c.textContent = "💣";
          cls += " boom";
          label = t("mw.cellMine");
        } else {
          c.textContent = board.count[i] ? String(board.count[i]) : "";
          if (board.count[i]) cls += " n" + board.count[i];
          label = board.count[i] ? String(board.count[i]) : t("mw.cellEmpty");
        }
      } else if (flagged[i]) {
        c.textContent = "🚩";
        cls += " flag";
        label = t("mw.cellFlagged");
      } else {
        // A lost board shows where the mines were, so the mistake is legible.
        if (finished === "lose" && board.mine[i]) { c.textContent = "💣"; cls += " shown"; label = t("mw.cellMine"); }
        else { c.textContent = ""; label = t("mw.cellHidden"); }
      }
      c.className = cls;
      c.setAttribute("aria-label", fmt(t("mw.cellAt"), { r: Math.floor(i / E.W) + 1, c: (i % E.W) + 1, s: label }));
    }
    document.getElementById("sw-board").textContent = isDaily
      ? fmt(t("mw.boardN"), { n: dayNo })
      : fmt(t("mw.practiceN"), { n: practiceNo + 1 });
    document.getElementById("sw-mines").textContent = "🚩 " + (E.MINES - flagsUsed());
    document.getElementById("btn-mode").textContent = mode === "dig" ? t("mw.modeDig") : t("mw.modeFlag");
    document.getElementById("btn-mode").setAttribute("aria-pressed", String(mode === "flag"));
    document.getElementById("btn-daily").setAttribute("aria-pressed", String(isDaily));
    document.getElementById("btn-practice").setAttribute("aria-pressed", String(!isDaily));
    renderTimer();
  }

  function renderTimer() {
    document.getElementById("sw-timer").textContent = clockText(currentMs());
  }

  function showOver() {
    var won = finished === "win";
    document.getElementById("over-kicker").textContent = won ? t("mw.cleared") : t("mw.boom");
    document.getElementById("over-score").textContent = won ? clockText(currentMs()) : "💣";
    var d;
    if (!won) d = t("mw.loseDetail");
    else if (isDaily) d = fmt(t("mw.winDaily"), { n: dayNo });
    else d = t("mw.winPractice");
    document.getElementById("over-detail").textContent = d;
    document.getElementById("overlay-over").classList.remove("hidden");
    if (Quirky.analytics) Quirky.analytics.track("sw_end", { won: won, daily: isDaily, ms: currentMs() });
  }

  // ---- Input ----------------------------------------------------------------------------
  gridEl.addEventListener("click", function (e) {
    var b = e.target.closest(".sw-cell");
    if (!b) return;
    var i = Number(b.getAttribute("data-i"));
    if (mode === "flag") flag(i); else dig(i);
  });
  gridEl.addEventListener("contextmenu", function (e) {
    var b = e.target.closest(".sw-cell");
    if (!b) return;
    e.preventDefault();
    flag(Number(b.getAttribute("data-i")));
  });

  document.getElementById("btn-mode").addEventListener("click", function () {
    mode = (mode === "dig") ? "flag" : "dig";
    render();
  });
  document.getElementById("btn-daily").addEventListener("click", function () {
    if (isDaily) return;
    var saved = storage.get("sw:run", null);
    if (saved && saved.key === todayKey) restore(saved); else newBoard(true);
  });
  document.getElementById("btn-practice").addEventListener("click", function () {
    practiceNo++;
    newBoard(false);
  });
  document.getElementById("btn-again").addEventListener("click", function () {
    practiceNo++;
    newBoard(false);
  });

  document.getElementById("btn-share").addEventListener("click", function () {
    var won = finished === "win";
    Quirky.share.shareResult({
      title: "Sweep",
      text: won
        ? fmt(t("mw.shareWin"), { brand: Quirky.config.BRAND, day: dayNo, time: clockText(currentMs()) })
        : fmt(t("mw.shareLose"), { brand: Quirky.config.BRAND, day: dayNo }),
      url: Quirky.share.siteUrl("apps/sweep/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("sw_share", { won: won });
  });

  // ---- Modals ------------------------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("mw.helpTitle"),
      body: "<p>" + t("mw.help1") + "</p>" +
        "<p>" + t("mw.help2") + "</p>" +
        "<p>" + t("mw.help3") + "</p>" +
        "<p class='faint'>" + t("mw.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var rate = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
    ui.modal({
      title: t("mw.statsTitle"),
      body: el("div", {}, [
        el("div", { class: "stat-row stats-grid" }, [
          statBox(stats.played, t("mw.statPlayed")),
          statBox(rate + "%", t("mw.statRate")),
          statBox(stats.streak || 0, t("mw.statStreak"))
        ]),
        el("div", { class: "stat-row stats-grid" }, [
          statBox(stats.bestMs === null ? "–" : clockText(stats.bestMs), t("mw.statBest"))
        ])
      ])
    });
  });

  // ---- Boot ----------------------------------------------------------------------------------
  var saved = storage.get("sw:run", null);
  if (saved && saved.key === todayKey && typeof saved.revealed === "string" && saved.revealed.length === E.N) {
    restore(saved);
  } else {
    newBoard(true);
  }

  document.addEventListener("quirky:languagechange", function () {
    render();
    if (finished) showOver();
  });
  window.addEventListener("pagehide", function () { stopTimer(); saveDaily(); });
  document.addEventListener("visibilitychange", function () {
    // Pause the clock while the tab is hidden — otherwise a shared time is a
    // measure of how long the tab was open, not how long the board took.
    if (document.hidden) { stopTimer(); saveDaily(); }
    else if (!finished && elapsed > 0) startTimer();
  });
  if (Quirky.analytics) Quirky.analytics.track("sw_start", { day: dayNo });
})();
