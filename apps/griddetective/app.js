/* Quirky — Grid Detective. A daily spot-the-difference: two nearly-identical
   5x5 grids of shapes, Grid A and Grid B, five cells apart. Tap the cell you
   think changed, in either grid, until all 5 are found.

   Zero localized CONTENT, same design philosophy as apps/chroma,
   apps/codebreak, apps/latinsquare and apps/pathfinder: the two grids are
   drawn from a seeded PRNG, not curated facts, so only the chrome needs
   translating. Extends Chroma's odd-swatch mechanic (find the one cell that
   differs) from a single grid to a pair of them, and from "different hue" to
   "different shape" — per GAME_IDEAS.md #13's explicit brief to stay
   abstract/procedural like Chroma/Nonogram rather than touch real photo
   assets, which the no-asset-pipeline constraint blocks anyway.

   Colourblind-safety by construction: a difference ALWAYS swaps the shape
   (never just the colour) — buildPuzzle() below only ever changes `shape` at
   a diff index, `color` is copied over unchanged. That guarantees every real
   difference is visible as a silhouette change regardless of colour vision,
   the same redundant-glyph trick apps/codebreak uses for its pegs and
   apps/latinsquare uses for its symbols. Shapes are announced to assistive
   tech as generic "cell N" labels, revealed as "found" only after a correct
   tap — never as a hint beforehand — the same "the puzzle is the picture,
   the label just numbers the tap target" rule apps/chroma established for
   its swatches.

   Determinism: buildPuzzle() reads the day's grid content, a Fisher-Yates
   cell order and each diff's replacement shape from ONE seeded stream
   (daily.rngFor("griddetective")), consumed in a fixed order — so a reload
   mid-run always rebuilds the identical pair of grids. There is no failure
   state: a wrong tap only adds a miss, never ends the run, so the "how good
   are your eyes" signal is purely time + miss count, tracked the same
   genuinely-elapsed-wall-clock way apps/pathfinder tracks its maze time. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, el = Quirky.ui.el, storage = Quirky.storage;

  Quirky.ui.initChrome({ root: "../../", app: "Grid Detective", accent: "#4f46e5" });

  var APP_ID = "griddetective";
  var N = 5;
  var DIFF_COUNT = 5;
  var SHAPES = ["●", "▲", "■", "★", "◆", "⬟", "⬢", "✚"];
  var PALETTE = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316"];

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  function range(n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(i);
    return out;
  }

  function shuffle(list, rng) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  // ---- Daily determinism -------------------------------------------------
  function buildPuzzle() {
    var rng = daily.rngFor("griddetective");
    var total = N * N;
    var gridA = [];
    for (var i = 0; i < total; i++) {
      gridA.push({ shape: Math.floor(rng() * SHAPES.length), color: Math.floor(rng() * PALETTE.length) });
    }
    var order = shuffle(range(total), rng);
    var diffIdx = order.slice(0, DIFF_COUNT);
    var gridB = gridA.map(function (c) { return { shape: c.shape, color: c.color }; });
    diffIdx.forEach(function (idx) {
      var others = [];
      for (var s = 0; s < SHAPES.length; s++) if (s !== gridA[idx].shape) others.push(s);
      gridB[idx] = { shape: others[Math.floor(rng() * others.length)], color: gridA[idx].color };
    });
    return { gridA: gridA, gridB: gridB, diffIdx: diffIdx };
  }
  var puzzle = buildPuzzle();

  // ---- State --------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("gd:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, found: [], misses: 0, done: false, startedAt: Date.now(), finishedAt: null };
  }
  function save() { storage.set("gd:state", state); }

  // ---- Actions --------------------------------------------------------------
  function tapCell(i) {
    if (state.done || state.found.indexOf(i) !== -1) return;
    if (puzzle.diffIdx.indexOf(i) !== -1) {
      state.found.push(i);
      if (state.found.length === DIFF_COUNT) {
        state.done = true;
        state.finishedAt = Date.now();
      }
      save();
      render();
      if (state.done) finish();
    } else {
      state.misses++;
      save();
      ui.toast(t("gd.miss"));
      render();
    }
  }

  function finish() {
    storage.recordResult(APP_ID, true, state.misses + 1);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("gd_done", { misses: state.misses, ms: state.finishedAt - state.startedAt });
  }

  // ---- Rendering ------------------------------------------------------------
  function formatTime(ms) {
    var totalSec = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(totalSec / 60), s = totalSec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function elapsedMs() {
    return (state.done ? state.finishedAt : Date.now()) - state.startedAt;
  }

  function statsLine(time) {
    return state.misses === 0
      ? fmt(t("gd.perfectStat"), { time: time })
      : fmt(t("gd.missStat"), { time: time, misses: state.misses });
  }

  function renderBoard(boardId, cells, labelKey, foundKey) {
    var board = document.getElementById(boardId);
    board.innerHTML = "";
    cells.forEach(function (cell, idx) {
      var found = state.found.indexOf(idx) !== -1;
      var btn = el("button", {
        class: "gd-cell" + (found ? " found" : ""),
        style: "color:" + PALETTE[cell.color],
        "aria-label": fmt(t(found ? foundKey : labelKey), { n: idx + 1 }),
        text: SHAPES[cell.shape]
      });
      btn.disabled = state.done || found;
      btn.addEventListener("click", function () { tapCell(idx); });
      board.appendChild(btn);
    });
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.hidden = false;
    document.getElementById("end-title").textContent = t("gd.solved");
    document.getElementById("end-stats").textContent = statsLine(formatTime(elapsedMs()));
    document.getElementById("next-in").textContent = t("gd.nextIn");
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("gd.puzzleNo"), { n: daily.dayNumber() });
    document.getElementById("gd-time").textContent = formatTime(elapsedMs());
    document.getElementById("gd-found").textContent = state.found.length + "/" + DIFF_COUNT;
    document.getElementById("gd-misses").textContent = state.misses;
    renderBoard("board-a", puzzle.gridA, "gd.cellA", "gd.cellAFound");
    renderBoard("board-b", puzzle.gridB, "gd.cellB", "gd.cellBFound");
    if (state.done) renderEnd();
    else document.getElementById("endgame").hidden = true;
  }

  var timerHandle = setInterval(function () {
    if (state.done) { clearInterval(timerHandle); return; }
    var elTime = document.getElementById("gd-time");
    if (elTime) elTime.textContent = formatTime(elapsedMs());
  }, 500);

  // ---- Share ----------------------------------------------------------------
  function shareText() {
    return fmt(t("gd.shareText"), {
      brand: Quirky.config.BRAND, n: daily.dayNumber(), stats: statsLine(formatTime(elapsedMs()))
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Grid Detective", text: shareText(), url: Quirky.share.siteUrl("apps/griddetective/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("gd_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#4f46e5",
      emoji: "🕵️",
      kicker: fmt(t("gd.puzzleNo"), { n: daily.dayNumber() }),
      title: t("gd.solved"),
      subtitle: statsLine(formatTime(elapsedMs())),
      file: "quirky-griddetective-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("gd_card");
  });

  // ---- Help -----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("gd.helpTitle"),
      body: "<p>" + t("gd.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("gd.help2") + "</li>" +
        "<li>" + t("gd.help3") + "</li>" +
        "<li>" + t("gd.help4") + "</li>" +
        "</ul><p class='faint'>" + t("gd.helpFoot") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("gd_start");
})();
