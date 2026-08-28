/* Quirky — Nonogram (數織). A daily 5x5 picross.

   The clues on each row and column give the runs of filled cells in order.
   Deduce the picture. Every puzzle in data/nonogram.js has been proven to have
   exactly one solution, so a correct chain of reasoning always exists and a
   stuck player is never stuck because the puzzle is unfair.

   Language-light by construction: the dataset is grids and numbers, so this
   game needed no transcreation and is playable in every locale from day one.

   The share is deliberately NOT the finished picture — that would be the
   answer. It carries the tap count instead. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui;

  Quirky.ui.initChrome({ root: "../../", app: "Nonogram", accent: "#0ea5e9" });

  var APP_ID = "nonogram";
  var N = 5;
  var EMPTY = 0, FILL = 1, MARK = 2;

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }

  // One index into one list, so the shared link codec applies directly.
  var resolved = Quirky.link.resolve(Quirky.data.nonogram, "nonogram");
  Quirky.link.strip();
  var puzzle = resolved.item;

  var solution = puzzle.g.split("").map(Number);

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("ng:state", null);
  if (!state || state.date !== todayKey || state.idx !== resolved.idx) {
    state = { date: todayKey, idx: resolved.idx, cells: new Array(N * N).fill(EMPTY),
              taps: 0, done: false };
  }

  function save() { Quirky.storage.set("ng:state", state); }

  function solved() {
    for (var i = 0; i < N * N; i++) {
      if (solution[i] === 1 && state.cells[i] !== FILL) return false;
      if (solution[i] === 0 && state.cells[i] === FILL) return false;
    }
    return true;
  }

  function finish() {
    state.done = true;
    save();
    Quirky.storage.recordResult(APP_ID, true, state.taps);
    Quirky.storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("nonogram_done", { taps: state.taps });
  }

  function tap(i) {
    if (state.done) return;
    // One control for touch: cycle empty -> filled -> marked -> empty. A mark
    // is the player's own "definitely blank" note; it never counts as filled.
    state.cells[i] = (state.cells[i] + 1) % 3;
    state.taps++;
    if (solved()) finish();
    save();
    render();
  }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "onclick") n.addEventListener("click", attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  function render() {
    document.getElementById("puzzle-no").textContent =
      t("ng.puzzleNo").replace("{n}", resolved.day);

    var board = document.getElementById("board");
    board.innerHTML = "";
    board.style.gridTemplateColumns = "auto repeat(" + N + ", 1fr)";

    // Corner spacer, then the column clues across the top.
    board.appendChild(el("div", { class: "ng-corner" }));
    for (var c = 0; c < N; c++) {
      board.appendChild(el("div", { class: "ng-clue ng-clue-col", text: puzzle.c[c].join(" ") }));
    }

    for (var r = 0; r < N; r++) {
      board.appendChild(el("div", { class: "ng-clue ng-clue-row", text: puzzle.r[r].join(" ") }));
      for (var cc = 0; cc < N; cc++) {
        var i = r * N + cc;
        var v = state.cells[i];
        var cell = el("button", {
          class: "ng-cell" + (v === FILL ? " fill" : v === MARK ? " mark" : ""),
          "aria-label": t("ng.cell").replace("{r}", String(r + 1)).replace("{c}", String(cc + 1)),
          "aria-pressed": String(v === FILL),
          text: v === MARK ? "✕" : ""
        });
        (function (idx) { cell.addEventListener("click", function () { tap(idx); }); })(i);
        board.appendChild(cell);
      }
    }

    var end = document.getElementById("endgame");
    end.hidden = !state.done;
    if (state.done) {
      document.getElementById("end-title").textContent = t("ng.solved");
      document.getElementById("end-stats").textContent =
        t("ng.stats").replace("{n}", state.taps);
      document.getElementById("end-sub").textContent = t("ng.nextIn");
    }
  }

  document.getElementById("btn-clear").addEventListener("click", function () {
    if (state.done) return;
    state.cells = new Array(N * N).fill(EMPTY);
    save();
    render();
  });

  document.getElementById("btn-share").addEventListener("click", function () {
    // No grid in the share: the finished picture IS the answer.
    // Taps, not a clock. A clock persisted across a refresh would report the
    // wall time since you first touched the grid, so anyone who wandered off
    // and came back would share a six-hour solve. Taps measure the thing that
    // is actually skill here: the minimum is one per filled square, and every
    // extra tap is a correction or a mark.
    var text = "🔲 " + Quirky.config.BRAND + " Nonogram #" + resolved.day + " — " +
      t("ng.stats").replace("{n}", state.taps);
    var url = Quirky.share.siteUrl("apps/nonogram/index.html");
    if (resolved.idx !== -1) {
      url = Quirky.link.encodeUrl(url, { day: resolved.day, idx: resolved.idx, locale: Quirky.i18n.current });
    }
    Quirky.share.shareResult({ title: "Nonogram", text: text, url: url });
    Quirky.analytics.track("ng_share");
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("ng.helpTitle"),
      body: "<p>" + t("ng.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("ng.help2") + "</li>" +
        "<li>" + t("ng.help3") + "</li>" +
        "</ul><p class='faint'>" + t("ng.helpFoot") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
})();
