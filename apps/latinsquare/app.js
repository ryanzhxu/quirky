/* Quirky — Latin Square. A daily 5x5 logic grid, sudoku-shaped but lighter:
   only the row/column uniqueness rule, no 3x3 box, and symbols instead of
   1-9 (so it never brushes the "Sudoku" name).

   Zero localized CONTENT, same design philosophy as apps/chroma,
   apps/sequence and apps/codebreak: symbols are shapes, not words, so only
   the chrome needs translating. Each symbol is announced to assistive tech
   as "Symbol N" (never a shape name), the same trick Codebreak uses for
   colour, so no locale has to invent a translation for an arbitrary glyph.

   Determinism + guaranteed solvability: buildPuzzle() starts from the known-
   valid cyclic Latin square (r+c) mod 5, then applies a seeded row
   permutation, column permutation and symbol relabeling. All three keep a
   Latin square valid (each is a bijection composed with one), so every
   day's grid is provably a real Latin square, not just "probably fine" —
   see the comment on buildPuzzle() for the short proof. Because the
   day's own solution is always a valid completion of its own clues, a
   player can never be left with an unsolvable grid, only a partial fill
   that needs an earlier cell erased and retried.

   Win condition is structural, not exact-match: placing a symbol that
   already exists in the same row or column is blocked at the moment of
   entry, so a full grid is always a valid Latin square. This is the same
   scope tradeoff real Sudoku engines make when they DON'T verify uniqueness
   during play — the constraint the player must satisfy is "no repeats",
   proven achievable, not "match one hidden canonical answer".

   Share never reveals a symbol value — the grid line in the share text/card
   uses a locked-vs-solved shape (🔒 / ✅), the same "share the shape, not
   the answer" rule apps/nonogram uses for its picture. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, el = Quirky.ui.el, storage = Quirky.storage;

  Quirky.ui.initChrome({ root: "../../", app: "Latin Square", accent: "#06b6d4" });

  var APP_ID = "latinsquare";
  var N = 5;
  var SYMBOLS = ["●", "▲", "■", "◆", "★"];
  var GIVEN_COUNT = 10;
  var MIN_MOVES = N * N - GIVEN_COUNT;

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
  // Proof sketch that the result is always a valid Latin square: fix a row r.
  // As c runs over 0..N-1, colPerm[c] runs over a permutation of 0..N-1
  // (colPerm is a bijection), so (rowPerm[r] + colPerm[c]) mod N runs over
  // every residue exactly once — the row has no repeat. The symmetric
  // argument holds for a fixed column. symPerm then just relabels each of
  // those N distinct residues with another bijection, so rows and columns
  // stay repeat-free after relabeling too.
  function buildPuzzle() {
    var rng = daily.rngFor("latinsquare");
    var rowPerm = shuffle(range(N), rng);
    var colPerm = shuffle(range(N), rng);
    var symPerm = shuffle(range(N), rng);
    var solution = new Array(N * N);
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        solution[r * N + c] = symPerm[(rowPerm[r] + colPerm[c]) % N];
      }
    }
    var cellOrder = shuffle(range(N * N), rng);
    var givenMask = new Array(N * N).fill(false);
    cellOrder.slice(0, GIVEN_COUNT).forEach(function (idx) { givenMask[idx] = true; });
    return { solution: solution, givenMask: givenMask };
  }
  var puzzle = buildPuzzle();

  // ---- State --------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("ls:state", null);
  if (!state || state.date !== todayKey) {
    var grid = new Array(N * N).fill(null);
    for (var gi = 0; gi < N * N; gi++) if (puzzle.givenMask[gi]) grid[gi] = puzzle.solution[gi];
    state = { date: todayKey, grid: grid, moves: 0, done: false };
  }
  function save() { storage.set("ls:state", state); }

  var selected = -1; // in-progress cell selection, not persisted

  function rowColHasSymbol(symIdx, r, c, excludeIdx) {
    for (var cc = 0; cc < N; cc++) {
      var i = r * N + cc;
      if (i !== excludeIdx && state.grid[i] === symIdx) return true;
    }
    for (var rr = 0; rr < N; rr++) {
      var i2 = rr * N + c;
      if (i2 !== excludeIdx && state.grid[i2] === symIdx) return true;
    }
    return false;
  }

  function isFull() {
    for (var i = 0; i < N * N; i++) if (state.grid[i] === null) return false;
    return true;
  }

  // ---- Actions --------------------------------------------------------------
  function selectCell(idx) {
    if (state.done || puzzle.givenMask[idx]) return;
    selected = (selected === idx) ? -1 : idx;
    render();
  }

  function placeSymbol(symIdx) {
    if (state.done || selected === -1) return;
    var r = Math.floor(selected / N), c = selected % N;
    if (rowColHasSymbol(symIdx, r, c, selected)) { ui.toast(t("ls.blocked")); return; }
    state.grid[selected] = symIdx;
    state.moves++; // every placement counts, including a correction over a prior one
    selected = -1;
    if (isFull()) state.done = true;
    save();
    render();
    if (state.done) finish();
  }

  function eraseCell() {
    if (state.done || selected === -1 || state.grid[selected] === null) return;
    state.grid[selected] = null;
    save();
    render();
  }

  function clearBoard() {
    if (state.done) return;
    for (var i = 0; i < N * N; i++) if (!puzzle.givenMask[i]) state.grid[i] = null;
    selected = -1;
    save();
    render();
  }

  function finish() {
    storage.recordResult(APP_ID, true, state.moves);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("ls_done", { moves: state.moves });
  }

  // ---- Rendering ------------------------------------------------------------
  function renderBoard() {
    var board = document.getElementById("board");
    board.innerHTML = "";
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        (function (idx, row, col) {
          var val = state.grid[idx];
          var given = puzzle.givenMask[idx];
          var cls = "ls-cell";
          if (given) cls += " given";
          else if (val !== null) cls += " filled";
          else cls += " empty";
          if (selected === idx) cls += " selected";
          var label = given
            ? fmt(t("ls.cellGiven"), { r: row + 1, c: col + 1, n: val + 1 })
            : val !== null
              ? fmt(t("ls.cellFilled"), { r: row + 1, c: col + 1, n: val + 1 })
              : fmt(t("ls.cellEmpty"), { r: row + 1, c: col + 1 });
          var btn = el("button", {
            class: cls,
            "aria-label": label,
            text: val !== null ? SYMBOLS[val] : ""
          });
          btn.disabled = given || state.done;
          btn.addEventListener("click", function () { selectCell(idx); });
          board.appendChild(btn);
        })(r * N + c, r, c);
      }
    }
  }

  function renderPalette() {
    var wrap = document.getElementById("palette");
    wrap.innerHTML = "";
    var noSelection = state.done || selected === -1;
    var r = selected === -1 ? -1 : Math.floor(selected / N);
    var c = selected === -1 ? -1 : selected % N;
    SYMBOLS.forEach(function (sym, i) {
      var blocked = !noSelection && rowColHasSymbol(i, r, c, selected);
      var btn = el("button", {
        class: "ls-swatch",
        "aria-label": fmt(t("ls.symbolAria"), { n: i + 1 }),
        text: sym
      });
      btn.disabled = noSelection || blocked;
      btn.addEventListener("click", function () { placeSymbol(i); });
      wrap.appendChild(btn);
    });
    document.getElementById("btn-erase").disabled =
      state.done || selected === -1 || state.grid[selected] === null;
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.hidden = false;
    document.getElementById("end-title").textContent = t("ls.solved");
    document.getElementById("end-stats").textContent =
      fmt(t("ls.movesStat"), { moves: state.moves, min: MIN_MOVES });
    document.getElementById("next-in").textContent = t("ls.nextIn");
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("ls.puzzleNo"), { n: daily.dayNumber() });
    renderBoard();
    renderPalette();
    document.getElementById("build-row").hidden = state.done;
    if (state.done) renderEnd();
    else document.getElementById("endgame").hidden = true;
  }

  document.getElementById("btn-erase").addEventListener("click", eraseCell);
  document.getElementById("btn-clear").addEventListener("click", clearBoard);

  // ---- Share ----------------------------------------------------------------
  // Locked-vs-solved shape only, never the symbols — sharing the actual
  // grid would hand the day's answer to friends who have not played yet.
  function shareGrid() {
    var rows = [];
    for (var r = 0; r < N; r++) {
      var row = "";
      for (var c = 0; c < N; c++) row += puzzle.givenMask[r * N + c] ? "🔒" : "✅";
      rows.push(row);
    }
    return rows.join("\n");
  }
  function shareText() {
    return fmt(t("ls.shareText"), {
      brand: Quirky.config.BRAND,
      n: daily.dayNumber(),
      grid: shareGrid(),
      result: fmt(t("ls.movesStat"), { moves: state.moves, min: MIN_MOVES })
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Latin Square", text: shareText(), url: Quirky.share.siteUrl("apps/latinsquare/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("ls_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#06b6d4",
      emoji: "🧮",
      kicker: fmt(t("ls.puzzleNo"), { n: daily.dayNumber() }),
      title: t("ls.solved"),
      subtitle: fmt(t("ls.movesStat"), { moves: state.moves, min: MIN_MOVES }),
      grid: shareGrid(),
      file: "quirky-latinsquare-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("ls_card");
  });

  // ---- Help -----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("ls.helpTitle"),
      body: "<p>" + t("ls.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("ls.help2") + "</li>" +
        "<li>" + t("ls.help3") + "</li>" +
        "<li>" + t("ls.help4") + "</li>" +
        "</ul><p class='faint'>" + t("ls.helpFoot") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("ls_start");
})();
