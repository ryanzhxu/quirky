/* Quirky — Tactics. A daily mate-in-2 chess puzzle: the same position for
   everyone on a given date, White to move, forced checkmate in exactly 2.

   Zero localized CONTENT, same design philosophy as apps/chroma,
   apps/codebreak and apps/latinsquare: a chessboard's algebraic squares
   (a1-h8) and its pieces (king/queen/rook/bishop/knight) are the same in
   every locale, so only the chrome + piece-name/aria vocabulary needs
   translating — see chess.js and data/tactics.js for the correctness
   engineering (a from-scratch legal-move generator, proven against
   perft(1-3) and every shipped puzzle in test/data.test.js).

   Gameplay never needs a hardcoded "the" solution: chess.js can always
   answer, live, whether a candidate first move forces mate in 2 (used to
   validate the player's move 1) and whether a candidate second move is an
   actual checkmate (used to validate move 2). Only White is ever
   player-controlled — Black is a bare king by dataset design (see
   data/tactics.js's header), so Black's reply after a correct move 1 is
   simply played by the engine itself: EVERY Black legal reply is already
   proven to lead to a forced mate, so any deterministic pick is correct;
   this picks the lexicographically-first one for reproducibility.

   Every clickable square is enabled/disabled to exactly match what a legal
   click means right now (select this piece / deselect / play this
   destination) — same trust-the-disabled-state convention apps/latinsquare
   and apps/pathfinder already use, so onCellClick never has to re-validate
   what render() already decided. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, el = Quirky.ui.el, storage = Quirky.storage, chess = Quirky.tacticsChess;

  Quirky.ui.initChrome({ root: "../../", app: "Tactics", accent: "#78716c" });

  var APP_ID = "tactics";

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var GLYPH = {
    w: { K: "♔", Q: "♕", R: "♖", B: "♗", N: "♘", P: "♙" },
    b: { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" }
  };
  var PIECE_KEY = { K: "pieceKing", Q: "pieceQueen", R: "pieceRook", B: "pieceBishop", N: "pieceKnight" };

  // ---- Daily puzzle + one-time proof of its forced mate-in-2 ---------------
  var puzzle = daily.pickDaily(Quirky.data.tactics, "tactics");
  var startBoard = chess.parseFEN(puzzle.fen).board;
  var keyMoves = chess.findForcedMateIn2(startBoard, "w");

  // ---- State ----------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("tc:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, board: startBoard, awaitingMove2: false, mistakes: 0, done: false, startedAt: Date.now(), finishedAt: null };
  }
  function save() { storage.set("tc:state", state); }

  var selected = -1; // in-progress square selection, not persisted

  // ---- Actions ----------------------------------------------------------------
  function attemptMove(move) {
    if (!state.awaitingMove2) {
      var isKey = keyMoves.some(function (k) { return k.from === move.from && k.to === move.to; });
      if (!isKey) {
        state.mistakes++;
        selected = -1;
        save(); render();
        ui.toast(t("tc.notForcing"));
        return;
      }
      var after1 = chess.applyMove(state.board, move);
      var replies = chess.generateLegalMoves(after1, "b")
        .slice()
        .sort(function (a, b) { return (a.from - b.from) || (a.to - b.to); });
      state.board = chess.applyMove(after1, replies[0]);
      state.awaitingMove2 = true;
      selected = -1;
      save(); render();
      return;
    }
    var after2 = chess.applyMove(state.board, move);
    if (!chess.isCheckmate(after2, "b")) {
      state.mistakes++;
      selected = -1;
      save(); render();
      ui.toast(t("tc.notMate"));
      return;
    }
    state.board = after2;
    state.done = true;
    state.finishedAt = Date.now();
    selected = -1;
    save();
    finish();
    render();
  }

  function onCellClick(i) {
    if (state.done) return;
    if (selected === -1) { selected = i; render(); return; }
    if (i === selected) { selected = -1; render(); return; }
    var legal = chess.generateLegalMoves(state.board, "w");
    var match = legal.filter(function (m) { return m.from === selected && m.to === i; })[0];
    attemptMove(match);
  }

  function finish() {
    storage.recordResult(APP_ID, true, state.mistakes);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("tc_done", { mistakes: state.mistakes, ms: state.finishedAt - state.startedAt });
  }

  // ---- Rendering ------------------------------------------------------------
  function formatTime(ms) {
    var totalSec = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(totalSec / 60), s = totalSec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function elapsedMs() { return (state.done ? state.finishedAt : Date.now()) - state.startedAt; }
  function statsLine() { return fmt(t("tc.resultStat"), { n: state.mistakes, time: formatTime(elapsedMs()) }); }

  function squareLabel(i, piece, isSelected, isLegalDest) {
    var name = chess.squareName(i);
    if (isLegalDest) return fmt(t("tc.cellMove"), { sq: name });
    if (piece) {
      var colorWord = t(piece.color === "w" ? "tc.colorWhite" : "tc.colorBlack");
      var pieceWord = t("tc." + PIECE_KEY[piece.type]);
      return fmt(t(isSelected ? "tc.cellPieceSelected" : "tc.cellPiece"), { sq: name, color: colorWord, piece: pieceWord });
    }
    return fmt(t("tc.cellEmpty"), { sq: name });
  }

  function renderBoard() {
    var board = document.getElementById("board");
    board.innerHTML = "";
    var legal = state.done ? [] : chess.generateLegalMoves(state.board, "w");
    var legalDests = selected === -1 ? [] : legal.filter(function (m) { return m.from === selected; }).map(function (m) { return m.to; });
    var selectable = selected !== -1 ? [] : legal.map(function (m) { return m.from; });
    for (var rank = 7; rank >= 0; rank--) {
      for (var file = 0; file < 8; file++) {
        (function (i) {
          var piece = state.board[i];
          var isLight = (file + rank) % 2 === 1;
          var isLegalDest = legalDests.indexOf(i) !== -1;
          var isSelected = i === selected;
          var cls = "tc-cell " + (isLight ? "light" : "dark");
          if (piece) cls += piece.color === "w" ? " piece-white" : " piece-black";
          if (isSelected) cls += " selected";
          if (isLegalDest) cls += " legal-move";
          var enabled = !state.done && (isSelected || isLegalDest || selectable.indexOf(i) !== -1);
          var btn = el("button", {
            class: cls,
            "aria-label": squareLabel(i, piece, isSelected, isLegalDest),
            text: piece ? GLYPH[piece.color][piece.type] : ""
          });
          btn.disabled = !enabled;
          btn.addEventListener("click", function () { onCellClick(i); });
          board.appendChild(btn);
        })(rank * 8 + file);
      }
    }
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.hidden = false;
    document.getElementById("end-title").textContent = t("tc.solved");
    document.getElementById("end-stats").textContent = statsLine();
    document.getElementById("next-in").textContent = t("tc.nextIn");
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("tc.puzzleNo"), { n: daily.dayNumber() });
    document.getElementById("move-prompt").textContent = state.done ? "" : t(state.awaitingMove2 ? "tc.move2" : "tc.move1");
    document.getElementById("stats-line").textContent = statsLine();
    renderBoard();
    if (state.done) renderEnd();
    else document.getElementById("endgame").hidden = true;
  }

  var timerHandle = setInterval(function () {
    if (state.done) { clearInterval(timerHandle); return; }
    var line = document.getElementById("stats-line");
    if (line) line.textContent = statsLine();
  }, 500);

  // ---- Share ------------------------------------------------------------------
  function shareText() {
    return fmt(t("tc.shareText"), { brand: Quirky.config.BRAND, n: daily.dayNumber(), result: statsLine() });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Tactics", text: shareText(), url: Quirky.share.siteUrl("apps/tactics/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("tc_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#78716c",
      emoji: "♟️",
      kicker: fmt(t("tc.cardKicker"), { n: daily.dayNumber() }),
      title: t("tc.solved"),
      subtitle: statsLine(),
      file: "quirky-tactics-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("tc_card");
  });

  // ---- Help -----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("tc.helpTitle"),
      body: "<p>" + t("tc.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("tc.help2") + "</li>" +
        "<li>" + t("tc.help3") + "</li>" +
        "<li>" + t("tc.help4") + "</li>" +
        "</ul><p class='faint'>" + t("tc.helpFoot") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("tc_start");
})();
