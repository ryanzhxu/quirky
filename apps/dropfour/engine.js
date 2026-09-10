/* Drop Four — board rules, win detection, the opponent, and the link codec.

   Separate file so test/data.test.js loads the real thing, same as
   apps/drift/course.js, apps/merge/engine.js and apps/sweep/engine.js.

   Board: 42 cells, column-major-free but stored row-major, index = r * COLS + c
   with r = 0 at the TOP. 0 empty, 1 and 2 for the two sides. A drop falls to the
   lowest empty cell in its column, which is the only movement rule the game has.

   ---- On the opponent --------------------------------------------------------

   The computer player is a plain negamax search with alpha-beta pruning. It is
   labelled as the computer everywhere in the UI, and it is never dressed up as
   another person — the whole point of this app is that the OTHER mode is a real
   human, so blurring the two would be exactly the kind of fake-multiplayer this
   repo does not ship.

   Two properties the committed test pins, because they are what "the computer
   is not embarrassing" actually means in this game:
     - it takes an immediate win when one exists;
     - it blocks an immediate loss when one exists and it cannot win first.
   Everything past that is search depth, which is a taste setting, not a
   correctness one. */
(function () {
  "use strict";
  var root = (typeof window !== "undefined") ? window : globalThis;

  var COLS = 7, ROWS = 6, N = COLS * ROWS;
  var WIN = 4;

  function emptyBoard() {
    var b = [];
    for (var i = 0; i < N; i++) b.push(0);
    return b;
  }

  function idx(r, c) { return r * COLS + c; }

  // Lowest empty row in a column, or -1 when the column is full.
  function landingRow(board, c) {
    for (var r = ROWS - 1; r >= 0; r--) if (board[idx(r, c)] === 0) return r;
    return -1;
  }

  function validMoves(board) {
    var out = [];
    for (var c = 0; c < COLS; c++) if (landingRow(board, c) >= 0) out.push(c);
    return out;
  }

  // Returns a NEW board, or null when the column is full.
  function drop(board, c, player) {
    var r = landingRow(board, c);
    if (r < 0) return null;
    var next = board.slice();
    next[idx(r, c)] = player;
    return next;
  }

  // The four directions each line can run in. Checking from every cell in all
  // four covers every line exactly once per direction.
  var DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

  // Returns { player, cells } for a completed four, or null.
  function findWin(board) {
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var p = board[idx(r, c)];
        if (!p) continue;
        for (var d = 0; d < DIRS.length; d++) {
          var dr = DIRS[d][0], dc = DIRS[d][1];
          var rr = r + dr * (WIN - 1), cc = c + dc * (WIN - 1);
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
          var cells = [idx(r, c)], okLine = true;
          for (var k = 1; k < WIN; k++) {
            var i = idx(r + dr * k, c + dc * k);
            if (board[i] !== p) { okLine = false; break; }
            cells.push(i);
          }
          if (okLine) return { player: p, cells: cells };
        }
      }
    }
    return null;
  }

  function isFull(board) {
    for (var i = 0; i < N; i++) if (board[i] === 0) return false;
    return true;
  }

  // "playing" | "win" | "draw"
  function status(board) {
    var w = findWin(board);
    if (w) return { state: "win", player: w.player, cells: w.cells };
    if (isFull(board)) return { state: "draw" };
    return { state: "playing" };
  }

  // ---- Opponent --------------------------------------------------------------
  // Window-based evaluation from `me`'s point of view: an open three is worth a
  // lot, an open two a little, and the mirror image counts against.
  function scoreWindow(vals, me) {
    var mine = 0, theirs = 0, empty = 0;
    for (var i = 0; i < vals.length; i++) {
      if (vals[i] === me) mine++;
      else if (vals[i] === 0) empty++;
      else theirs++;
    }
    if (mine && theirs) return 0;
    if (mine === 4) return 100000;
    if (theirs === 4) return -100000;
    if (mine === 3 && empty === 1) return 60;
    if (theirs === 3 && empty === 1) return -80;   // blocking is worth slightly more than building
    if (mine === 2 && empty === 2) return 8;
    if (theirs === 2 && empty === 2) return -8;
    return 0;
  }

  function evaluate(board, me) {
    var score = 0, r, c, d, k;
    // Centre control is the one positional heuristic worth having here: the
    // middle column takes part in more lines than any other.
    for (r = 0; r < ROWS; r++) if (board[idx(r, 3)] === me) score += 6;
    for (r = 0; r < ROWS; r++) {
      for (c = 0; c < COLS; c++) {
        for (d = 0; d < DIRS.length; d++) {
          var dr = DIRS[d][0], dc = DIRS[d][1];
          var rr = r + dr * 3, cc = c + dc * 3;
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
          var vals = [];
          for (k = 0; k < 4; k++) vals.push(board[idx(r + dr * k, c + dc * k)]);
          score += scoreWindow(vals, me);
        }
      }
    }
    return score;
  }

  var ORDER = [3, 2, 4, 1, 5, 0, 6];    // centre-first improves alpha-beta cuts

  function other(p) { return p === 1 ? 2 : 1; }

  // Canonical negamax: the value returned is always from the perspective of
  // `player`, the side to move at this node, so the recursion simply negates.
  // Carrying a separate "me" alongside player is the classic way to get a sign
  // error in this function, and it did on the first attempt here.
  function negamax(board, depth, alpha, beta, player) {
    var st = status(board);
    if (st.state === "win") {
      // Whoever completed the four was the side that moved INTO this position,
      // i.e. other(player). So a finished board is always a loss for `player`.
      // Adding depth prefers a slower loss and, mirrored, a faster win.
      return -(100000 + depth);
    }
    if (st.state === "draw") return 0;
    if (depth === 0) return evaluate(board, player);

    var best = -Infinity;
    for (var i = 0; i < ORDER.length; i++) {
      var c = ORDER[i];
      var next = drop(board, c, player);
      if (!next) continue;
      var score = -negamax(next, depth - 1, -beta, -alpha, other(player));
      if (score > best) best = score;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best === -Infinity ? 0 : best;
  }

  // Chooses a column for `player`. Depth 5 is comfortably instant in a browser
  // and strong enough to punish an obvious mistake without being unbeatable.
  function bestMove(board, player, depth) {
    depth = depth || 5;
    var moves = validMoves(board);
    if (!moves.length) return -1;
    var opp = other(player);

    // Exhaustive one-ply checks first. These are cheap, and they are the two
    // behaviours the test pins, so it is worth them not depending on the search
    // finding them under a horizon.
    for (var i = 0; i < moves.length; i++) {
      var w = drop(board, moves[i], player);
      if (w && status(w).state === "win") return moves[i];
    }
    for (var j = 0; j < moves.length; j++) {
      var t = drop(board, moves[j], opp);
      if (t && status(t).state === "win") return moves[j];
    }

    var bestC = moves[0], bestV = -Infinity;
    for (var k = 0; k < ORDER.length; k++) {
      var c = ORDER[k];
      var next = drop(board, c, player);
      if (!next) continue;
      var v = -negamax(next, depth - 1, -Infinity, Infinity, opp);
      if (v > bestV) { bestV = v; bestC = c; }
    }
    return bestC;
  }

  // ---- Link codec --------------------------------------------------------------
  // "<42 cells>.<side to move>". One character per cell keeps it readable and
  // trivially validated; 43 characters is nothing in a URL.
  function pack(board, turn) {
    return board.join("") + "." + turn;
  }
  function unpack(s) {
    var m = /^([012]{42})\.([12])$/.exec(s || "");
    if (!m) return null;
    var board = m[1].split("").map(Number);
    // A board can be forged by hand-editing the URL, so reject anything that
    // could not have arisen from real alternating play: the two side counts must
    // differ by at most one, and no disc may float above an empty cell.
    var c1 = 0, c2 = 0, i;
    for (i = 0; i < board.length; i++) { if (board[i] === 1) c1++; else if (board[i] === 2) c2++; }
    if (Math.abs(c1 - c2) > 1) return null;
    for (var c = 0; c < COLS; c++) {
      var seenEmptyBelow = false;
      for (var r = ROWS - 1; r >= 0; r--) {
        var v = board[idx(r, c)];
        if (v === 0) seenEmptyBelow = true;
        else if (seenEmptyBelow) return null;      // a disc floating in mid-air
      }
    }
    return { board: board, turn: Number(m[2]) };
  }

  root.DropFourEngine = {
    COLS: COLS, ROWS: ROWS, N: N,
    emptyBoard: emptyBoard, idx: idx, landingRow: landingRow, validMoves: validMoves,
    drop: drop, findWin: findWin, isFull: isFull, status: status,
    evaluate: evaluate, bestMove: bestMove, pack: pack, unpack: unpack
  };
})();
