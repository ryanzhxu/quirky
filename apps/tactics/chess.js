/* Quirky — Tactics chess engine. Pure logic, no DOM, no localized content.
   Board = array of 64 squares, index = rank*8+file (file 0=a..7=h, rank
   0=rank1..7=rank8). Each square is null or { color: "w"|"b", type:
   "K"|"Q"|"R"|"B"|"N"|"P" }.

   Deliberately does NOT implement castling or en passant: every puzzle in
   data/tactics.js gives Black nothing but a bare king (see that file's
   header), so Black can never castle (needs its own rook) and can never
   capture en passant (needs its own pawn) — the two special rules simply
   never apply to the side being mated, so omitting them costs nothing and
   removes two classic sources of chess-engine bugs from a from-scratch
   implementation this small. Pawns still auto-promote to a queen on
   reaching the last rank (no puzzle needs underpromotion, but the rule
   still has to exist for legal-move generation to be correct in general).

   Mate-in-2 is proven, not eyeballed: findForcedMateIn2() tries every legal
   White move, and for each one checks that EVERY Black legal reply still
   lets White deliver checkmate next move. A move only counts as a key move
   if ALL of Black's replies lead to a proven mate — exhaustive search over
   the rules above, the same "prove it, don't eyeball it" standard
   apps/latinsquare and apps/pathfinder already set for this campaign's
   procedural apps. test/data.test.js runs this same function against every
   shipped puzzle before it can pass, and separately checks the engine
   itself against textbook-fixed facts (the standard perft(1..3) move
   counts from the start position, and a famous named checkmate). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var FILES = "abcdefgh";

  function sq(file, rank) { return rank * 8 + file; }
  function fileOf(s) { return s % 8; }
  function rankOf(s) { return Math.floor(s / 8); }
  function squareName(s) { return FILES[fileOf(s)] + (rankOf(s) + 1); }
  function inBounds(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }
  function opponent(color) { return color === "w" ? "b" : "w"; }

  // FEN field 3 (castling) and field 4 (en passant) are intentionally never
  // read — see the file header for why neither rule is ever reachable here.
  function parseFEN(fen) {
    var parts = fen.trim().split(/\s+/);
    var rows = parts[0].split("/");
    var board = new Array(64).fill(null);
    for (var r = 0; r < 8; r++) {
      var rank = 7 - r;
      var file = 0;
      var rowStr = rows[r];
      for (var i = 0; i < rowStr.length; i++) {
        var ch = rowStr[i];
        if (ch >= "1" && ch <= "8") {
          file += ch.charCodeAt(0) - 48;
        } else {
          var color = (ch === ch.toUpperCase()) ? "w" : "b";
          board[sq(file, rank)] = { color: color, type: ch.toUpperCase() };
          file++;
        }
      }
    }
    return { board: board, turn: parts[1] === "b" ? "b" : "w" };
  }

  var KNIGHT_OFFSETS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  var KING_OFFSETS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var BISHOP_DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  var ROOK_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  // Pseudo-legal moves for the piece on `from` — does not check whether the
  // move leaves its own king in check; generateLegalMoves filters that.
  function pieceMoves(board, from) {
    var piece = board[from];
    var f0 = fileOf(from), r0 = rankOf(from);
    var moves = [];

    function step(f, r) {
      if (!inBounds(f, r)) return false;
      var to = sq(f, r);
      var target = board[to];
      if (target && target.color === piece.color) return false;
      moves.push({ from: from, to: to, piece: piece.type, captured: target ? target.type : null });
      return !target; // true = square was empty, a sliding piece may continue past it
    }

    if (piece.type === "N") {
      KNIGHT_OFFSETS.forEach(function (o) { step(f0 + o[0], r0 + o[1]); });
    } else if (piece.type === "K") {
      KING_OFFSETS.forEach(function (o) { step(f0 + o[0], r0 + o[1]); });
    } else if (piece.type === "B" || piece.type === "R" || piece.type === "Q") {
      var dirs = piece.type === "B" ? BISHOP_DIRS : piece.type === "R" ? ROOK_DIRS : BISHOP_DIRS.concat(ROOK_DIRS);
      dirs.forEach(function (d) {
        var f = f0 + d[0], r = r0 + d[1];
        while (step(f, r)) { f += d[0]; r += d[1]; }
      });
    } else if (piece.type === "P") {
      var dir = piece.color === "w" ? 1 : -1;
      var startRank = piece.color === "w" ? 1 : 6;
      var promoRank = piece.color === "w" ? 7 : 0;
      if (inBounds(f0, r0 + dir) && !board[sq(f0, r0 + dir)]) {
        addPawnAdvance(moves, from, sq(f0, r0 + dir), promoRank, null);
        if (r0 === startRank && !board[sq(f0, r0 + 2 * dir)]) {
          moves.push({ from: from, to: sq(f0, r0 + 2 * dir), piece: "P", captured: null });
        }
      }
      [-1, 1].forEach(function (df) {
        var f = f0 + df, r = r0 + dir;
        if (!inBounds(f, r)) return;
        var target = board[sq(f, r)];
        if (target && target.color !== piece.color) addPawnAdvance(moves, from, sq(f, r), promoRank, target.type);
      });
    }
    return moves;
  }

  function addPawnAdvance(moves, from, to, promoRank, captured) {
    var move = { from: from, to: to, piece: "P", captured: captured || null };
    if (rankOf(to) === promoRank) move.promotion = "Q"; // auto-queen; no shipped puzzle needs underpromotion
    moves.push(move);
  }

  // Does `byColor` attack `target`? Pawns are checked by their diagonal
  // attack pattern directly (pieceMoves only lists a pawn capture when the
  // target square is actually occupied by an enemy piece, but an attacked
  // square is a threat whether or not a king is standing on it right now).
  function isSquareAttacked(board, target, byColor) {
    var tf = fileOf(target), tr = rankOf(target);
    for (var s = 0; s < 64; s++) {
      var p = board[s];
      if (!p || p.color !== byColor) continue;
      if (p.type === "P") {
        var dir = byColor === "w" ? 1 : -1;
        if (rankOf(s) + dir === tr && Math.abs(fileOf(s) - tf) === 1) return true;
        continue;
      }
      var moves = pieceMoves(board, s);
      for (var i = 0; i < moves.length; i++) if (moves[i].to === target) return true;
    }
    return false;
  }

  function applyMove(board, move) {
    var next = board.slice();
    var piece = next[move.from];
    next[move.from] = null;
    next[move.to] = { color: piece.color, type: move.promotion || piece.type };
    return next;
  }

  function findKing(board, color) {
    for (var s = 0; s < 64; s++) {
      var p = board[s];
      if (p && p.color === color && p.type === "K") return s;
    }
    return -1;
  }

  function isInCheck(board, color) {
    var k = findKing(board, color);
    return k !== -1 && isSquareAttacked(board, k, opponent(color));
  }

  // Legal = pseudo-legal AND does not leave the mover's own king in check.
  // Checked by actually making the move and looking at the result, which
  // sidesteps every subtlety about sliding attacks through a king's own
  // vacated square (the applied board already reflects the king having
  // moved away).
  function generateLegalMoves(board, color) {
    var legal = [];
    for (var s = 0; s < 64; s++) {
      var p = board[s];
      if (!p || p.color !== color) continue;
      var pseudo = pieceMoves(board, s);
      for (var i = 0; i < pseudo.length; i++) {
        var next = applyMove(board, pseudo[i]);
        if (!isInCheck(next, color)) legal.push(pseudo[i]);
      }
    }
    return legal;
  }

  function isCheckmate(board, color) {
    return isInCheck(board, color) && generateLegalMoves(board, color).length === 0;
  }

  function isStalemate(board, color) {
    return !isInCheck(board, color) && generateLegalMoves(board, color).length === 0;
  }

  // Every move m1 for `color` such that, for EVERY legal reply Black has,
  // some White move m3 delivers checkmate. A branch where Black has zero
  // replies (m1 itself mates or stalemates) is excluded — that is a
  // different puzzle shape, not a clean two-mover.
  function findForcedMateIn2(board, color) {
    var opp = opponent(color);
    var keyMoves = [];
    var m1s = generateLegalMoves(board, color);
    for (var i = 0; i < m1s.length; i++) {
      var after1 = applyMove(board, m1s[i]);
      var replies = generateLegalMoves(after1, opp);
      if (replies.length === 0) continue;
      var allMate = true;
      for (var j = 0; j < replies.length; j++) {
        var after2 = applyMove(after1, replies[j]);
        var m3s = generateLegalMoves(after2, color);
        var found = false;
        for (var k = 0; k < m3s.length; k++) {
          if (isCheckmate(applyMove(after2, m3s[k]), opp)) { found = true; break; }
        }
        if (!found) { allMate = false; break; }
      }
      if (allMate) keyMoves.push(m1s[i]);
    }
    return keyMoves;
  }

  function hasMateInOne(board, color) {
    var opp = opponent(color);
    return generateLegalMoves(board, color).some(function (m) {
      return isCheckmate(applyMove(board, m), opp);
    });
  }

  Quirky.tacticsChess = {
    parseFEN: parseFEN,
    squareName: squareName,
    generateLegalMoves: generateLegalMoves,
    applyMove: applyMove,
    isInCheck: isInCheck,
    isCheckmate: isCheckmate,
    isStalemate: isStalemate,
    findForcedMateIn2: findForcedMateIn2,
    hasMateInOne: hasMateInOne
  };
})();
