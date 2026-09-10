/* Quirky — Drop Four. Four in a row, including against a real person (campaign 3).

   Rules, the opponent and the link codec live in engine.js, which
   test/data.test.js loads directly.

   ---- Why this app exists ----------------------------------------------------

   Every other app in this catalog — all 48 of them — is played alone. The
   sharing features that exist are all one-directional: a score to beat, a ghost
   to race, a board to carry on, a challenge to answer. None of them is two
   people playing the same game against each other.

   This is that. Your move, their move, back and forth, and the entire position
   travels inside the URL — 42 characters plus whose turn it is — so it needs no
   account, no server and no matchmaking. It is correspondence chess's oldest
   trick applied to the simplest possible game.

   ---- The honesty rule this app has to keep ----------------------------------

   The computer opponent is labelled the computer, everywhere, in all four
   locales. It is never presented as a person, never given a name, never dressed
   up as "someone online". The entire value of Friend mode is that the opponent
   really is a friend, and a fake opponent elsewhere in the same app would
   poison that. engine.js's header says the same thing about the search itself.

   ---- Deliberate design decisions ---------------------------------------------

   * Opening a link makes you the side to move, whichever colour that is. There
     is no identity to establish and nothing to log in to; the position says
     whose turn it is and that is the whole protocol.
   * unpack() rejects positions that could not have arisen from real alternating
     play — a disc floating above a gap, or one side having moved twice more
     than the other. A URL is user-editable, so a forged board would otherwise
     be indistinguishable from a real one. It is refused rather than loaded.
   * The computer replies after a short delay. Instant replies read as a lookup
     table rather than an opponent, and the delay costs nothing.
   * Nothing here is a daily puzzle, so no seeded content, no markDailyDone()
     and no recordResult() — matching apps/wrapped, apps/capsule and the rest of
     this campaign. Win/loss/draw tallies are kept locally for the stats modal. */
(function () {
  "use strict";
  var ui = Quirky.ui, storage = Quirky.storage, el = Quirky.ui.el;
  var E = window.DropFourEngine;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var ACCENT = "#ca8a04";
  Quirky.ui.initChrome({ root: "../../", app: "Drop Four", accent: ACCENT });

  var YOU = 1, THEM = 2;                 // in computer mode; in friend mode "you"
                                         // is simply whoever is to move.
  var THINK_MS = 420;

  var board = E.emptyBoard();
  var turn = 1;
  var mode = "cpu";                      // "cpu" | "friend"
  var mySide = 1;                        // which colour this device is playing
  var done = null;                       // status object once finished
  var thinking = false;
  var forged = false;

  var stats = storage.get("df:stats", { wins: 0, losses: 0, draws: 0, sent: 0 });

  // ---- Incoming link -----------------------------------------------------------
  (function readLink() {
    var raw = (location.search.match(/[?&]m=([^&]*)/) || [])[1];
    if (!raw) return;
    var p = E.unpack(decodeURIComponent(raw));
    if (!p) { forged = true; return; }
    board = p.board;
    turn = p.turn;
    mode = "friend";
    mySide = p.turn;                     // you are whoever is to move
  })();

  // ---- Board ---------------------------------------------------------------------
  var boardEl = document.getElementById("df-board");
  var cells = [];
  (function buildBoard() {
    for (var r = 0; r < E.ROWS; r++) {
      for (var c = 0; c < E.COLS; c++) {
        var b = el("button", {
          class: "df-cell", type: "button", role: "gridcell",
          "data-c": String(c), "data-r": String(r)
        }, [el("span", { class: "df-disc" })]);
        cells.push(b);
        boardEl.appendChild(b);
      }
    }
  })();

  function colorName(p) { return p === 1 ? t("df.red") : t("df.yellow"); }

  function render() {
    var win = done && done.state === "win" ? done.cells : null;
    for (var i = 0; i < E.N; i++) {
      var v = board[i];
      var c = cells[i];
      c.className = "df-cell" + (v ? " p" + v : "") + (win && win.indexOf(i) >= 0 ? " win" : "");
      c.disabled = !!done || thinking || E.landingRow(board, i % E.COLS) < 0;
      c.setAttribute("aria-label", fmt(t("df.cellAt"), {
        c: (i % E.COLS) + 1,
        r: Math.floor(i / E.COLS) + 1,
        s: v ? colorName(v) : t("df.empty")
      }));
    }
    document.getElementById("btn-mode-cpu").setAttribute("aria-pressed", String(mode === "cpu"));
    document.getElementById("btn-mode-friend").setAttribute("aria-pressed", String(mode === "friend"));
    renderStatus();
    renderSend();
  }

  function renderStatus() {
    var s = document.getElementById("df-status");
    if (forged) { s.textContent = t("df.forged"); s.className = "df-status warn"; return; }
    s.className = "df-status";
    if (done) {
      s.textContent = done.state === "draw" ? t("df.drawn")
        : fmt(t("df.wonLine"), { who: colorName(done.player) });
      return;
    }
    if (mode === "cpu") {
      s.textContent = thinking ? t("df.thinking")
        : (turn === YOU ? t("df.yourTurn") : t("df.cpuTurn"));
    } else {
      s.textContent = (turn === mySide)
        ? fmt(t("df.yourTurnAs"), { who: colorName(mySide) })
        : fmt(t("df.sendTurn"), { who: colorName(turn) });
    }
  }

  function renderSend() {
    var b = document.getElementById("btn-send");
    b.classList.toggle("hidden", !(mode === "friend" && !done));
  }

  // ---- Moves ------------------------------------------------------------------------
  function play(c) {
    if (done || thinking) return;
    if (mode === "cpu" && turn !== YOU) return;
    // Friend mode deliberately lets EITHER side move on this device. Two people
    // round one phone is half the point of the mode, and restricting input to
    // the colour that opened the link would break exactly that. There is no
    // server and nothing to cheat against, so the restriction would buy nothing.
    var next = E.drop(board, c, turn);
    if (!next) return;
    board = next;
    finishMove();
  }

  function finishMove() {
    var st = E.status(board);
    if (st.state !== "playing") { end(st); return; }
    turn = (turn === 1) ? 2 : 1;
    render();
    if (mode === "cpu" && turn === THEM) {
      thinking = true;
      render();
      // A visible pause: an instant reply reads as a lookup table, not a game.
      setTimeout(function () {
        var c = E.bestMove(board, THEM, 5);
        thinking = false;
        if (c >= 0) {
          var nb = E.drop(board, c, THEM);
          if (nb) { board = nb; finishMove(); return; }
        }
        render();
      }, THINK_MS);
    }
  }

  function end(st) {
    done = st;
    thinking = false;
    if (mode === "cpu") {
      if (st.state === "draw") stats.draws++;
      else if (st.player === YOU) stats.wins++;
      else stats.losses++;
      storage.set("df:stats", stats);
    }
    render();
    document.getElementById("over-kicker").textContent = st.state === "draw" ? t("df.drawKicker") : t("df.winKicker");
    document.getElementById("over-score").textContent = st.state === "draw" ? "🤝" : (st.player === 1 ? "🔴" : "🟡");
    var d;
    if (st.state === "draw") d = t("df.drawDetail");
    else if (mode === "cpu") d = st.player === YOU ? t("df.youBeatCpu") : t("df.cpuBeatYou");
    else d = fmt(t("df.wonLine"), { who: colorName(st.player) });
    document.getElementById("over-detail").textContent = d;
    document.getElementById("overlay-over").classList.remove("hidden");
    if (Quirky.analytics) Quirky.analytics.track("df_end", { mode: mode, state: st.state });
  }

  boardEl.addEventListener("click", function (e) {
    var b = e.target.closest(".df-cell");
    if (!b) return;
    play(Number(b.getAttribute("data-c")));
  });

  // ---- Controls -------------------------------------------------------------------------
  function reset(newMode) {
    board = E.emptyBoard();
    turn = 1;
    done = null;
    thinking = false;
    forged = false;
    mode = newMode || mode;
    mySide = 1;
    document.getElementById("overlay-over").classList.add("hidden");
    render();
  }

  document.getElementById("btn-mode-cpu").addEventListener("click", function () { reset("cpu"); });
  document.getElementById("btn-mode-friend").addEventListener("click", function () { reset("friend"); });
  document.getElementById("btn-restart").addEventListener("click", function () { reset(); });
  document.getElementById("btn-again").addEventListener("click", function () { reset(); });

  document.getElementById("btn-send").addEventListener("click", function () {
    var url = Quirky.share.siteUrl("apps/dropfour/index.html") + "?m=" + E.pack(board, turn);
    stats.sent++;
    storage.set("df:stats", stats);
    Quirky.share.shareResult({
      title: "Drop Four",
      text: fmt(t("df.sendText"), { brand: Quirky.config.BRAND }),
      url: url
    });
    if (Quirky.analytics) Quirky.analytics.track("df_send");
  });

  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Drop Four",
      text: t("df.shareText").split("{brand}").join(Quirky.config.BRAND),
      url: Quirky.share.siteUrl("apps/dropfour/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("df_share");
  });

  // ---- Modals -----------------------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("df.helpTitle"),
      body: "<p>" + t("df.help1") + "</p>" +
        "<p>" + t("df.help2") + "</p>" +
        "<p>" + t("df.help3") + "</p>" +
        "<p class='faint'>" + t("df.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    ui.modal({
      title: t("df.statsTitle"),
      body: el("div", {}, [
        el("div", { class: "stat-row stats-grid" }, [
          statBox(stats.wins, t("df.statWins")),
          statBox(stats.losses, t("df.statLosses")),
          statBox(stats.draws, t("df.statDraws"))
        ]),
        el("div", { class: "stat-row stats-grid" }, [
          statBox(stats.sent, t("df.statSent"))
        ]),
        el("p", { class: "faint", text: t("df.statsNote") })
      ])
    });
  });

  // ---- Boot ---------------------------------------------------------------------------------
  document.addEventListener("quirky:languagechange", function () {
    render();
    if (done) end(done);
  });
  // A link can carry an already-finished position — the last move somebody made
  // was the winning one. Settle that before the first render rather than showing
  // a live board that cannot be played.
  (function settleIncoming() {
    var st = E.status(board);
    if (st.state !== "playing") { end(st); return; }
    render();
  })();
  if (Quirky.analytics) Quirky.analytics.track("df_start", { mode: mode });
})();
