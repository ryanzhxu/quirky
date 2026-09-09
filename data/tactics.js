/* Quirky dataset — Tactics daily mate-in-2 chess puzzles.
   Every entry is { id, fen }. Nothing else — no natural-language content at
   all, the same "zero i18n risk" shape as data-free apps/codebreak and
   apps/latinsquare (a chessboard and its algebraic square names, a1-h8, are
   the same in every locale; only apps/tactics/app.js's surrounding chrome
   needs translating).

   Each `fen` is Forsyth-Edwards Notation, White always to move (field 2 is
   always "w"; fields 3/4, castling rights and the en-passant target, are
   always "-" because they are structurally irrelevant here — see
   apps/tactics/chess.js's header for why). Every puzzle gives Black nothing
   but a bare king: with no black rook, castling is impossible for the side
   being mated; with no black pawn, so is en passant. That is not a
   simplification of the puzzles' content — bare-king checkmate technique
   (mating with just a queen, just a rook, two rooks, queen+minor, rook+minor,
   or two minors) is genuine, standard chess instruction, one clean lesson
   per material combination, which is also why the ids below are named by
   material rather than by a fabricated puzzle title or invented "composer"
   attribution (never claim a source that does not exist).

   Every position was NOT hand-verified by eye and hoped to be correct — it
   was found by a brute-force search using apps/tactics/chess.js itself (the
   exact engine that also runs the puzzle in the browser), then filtered to
   require: Black not already in check/mate/stalemate, White has NO immediate
   mate in 1 (a real mate-in-1 shortcut would mislabel the puzzle), and at
   least one White move that provably forces checkmate on move 2 against
   EVERY legal Black reply — not just one line someone tried. test/data.test.js
   re-derives and checks all of this again on every test run, so a future
   edit that breaks a position (or the engine) fails loudly instead of
   shipping a puzzle with no real solution.

   APPEND-ONLY, LIKE TELEPATHY.JS/COMPATIBILITY.JS: a puzzle's position in
   this array is its "day slot", picked by Quirky.daily.pickDaily. NEVER
   reorder, insert, or delete a shipped entry — only ever append. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  Quirky.data = Quirky.data || {};

  Quirky.data.tactics = [
    { id: "queen-corner", fen: "8/8/8/8/8/8/8/k2KQ3 w - - 0 1" },
    { id: "rook-edge", fen: "8/8/8/8/4R3/8/8/4K2k w - - 0 1" },
    { id: "two-rook-ladder", fen: "k7/8/8/K7/8/8/8/R6R w - - 0 1" },
    { id: "queen-rook", fen: "7k/8/8/4K3/8/8/8/QR6 w - - 0 1" },
    { id: "queen-bishop", fen: "8/8/8/8/8/8/B7/k1KQ4 w - - 0 1" },
    { id: "queen-knight", fen: "8/8/8/8/8/8/8/QN2K2k w - - 0 1" },
    { id: "rook-bishop", fen: "k7/8/8/K7/8/8/8/2BR4 w - - 0 1" },
    { id: "two-bishop", fen: "7k/8/6KB/8/8/8/8/1B6 w - - 0 1" },
    { id: "rook-knight", fen: "8/8/8/8/8/8/8/kNKR4 w - - 0 1" },
    { id: "bishop-knight", fen: "8/8/8/8/8/8/8/B2N1K1k w - - 0 1" }
  ];
})();
