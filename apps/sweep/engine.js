/* Sweep — board generation, the logic solver, and reveal rules.

   Separate file so test/data.test.js can load the real thing, same as
   apps/drift/course.js and apps/merge/engine.js.

   ---- The point of this file: NO GUESSING -----------------------------------

   The oldest complaint about minesweeper is that a board can back you into a
   coin-flip, and losing a solved-but-for-one-square board to a 50/50 feels like
   theft. For a DAILY board that would be much worse than a personal
   annoyance: everyone gets the same board, so a guessy day is a guessy day for
   every player at once, and the shared score stops meaning anything.

   So generation does not just place mines — it places them, opens a
   deterministic starting region, and then RUNS A SOLVER. If the solver cannot
   finish the board by pure deduction, that layout is thrown away and the next
   one is drawn from the same seeded stream. What ships is only ever a board a
   player can reason all the way to the end.

   The solver deliberately uses only the two rules a human actually applies:

     - a number equal to its flagged neighbours means every other neighbour is
       safe;
     - a number whose remaining count equals its unknown neighbours means every
       one of those is a mine.

   Nothing cleverer. A solver that used subset elimination or a full constraint
   search would certify boards that are technically deducible but that no
   ordinary player could finish, which is not the promise being made. Keeping
   the solver deliberately weak is what makes the guarantee honest. */
(function () {
  "use strict";
  var root = (typeof window !== "undefined") ? window : globalThis;

  var W = 9, H = 9, N = W * H, MINES = 10;
  var MAX_ATTEMPTS = 400;

  function neighbors(i) {
    var x = i % W, y = (i / W) | 0, out = [];
    for (var dy = -1; dy <= 1; dy++) {
      for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        var nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        out.push(ny * W + nx);
      }
    }
    return out;
  }

  // Precomputed once — neighbours() is called in the solver's inner loop and
  // recomputing it per call dominated generation time.
  var NB = [];
  for (var i0 = 0; i0 < N; i0++) NB.push(neighbors(i0));

  function countsFor(mine) {
    var c = new Array(N).fill(0);
    for (var i = 0; i < N; i++) {
      if (mine[i]) { c[i] = -1; continue; }
      var n = 0, nb = NB[i];
      for (var k = 0; k < nb.length; k++) if (mine[nb[k]]) n++;
      c[i] = n;
    }
    return c;
  }

  // Reveal i, cascading through any zero cells, exactly as a click does.
  function floodReveal(count, revealed, i) {
    if (revealed[i]) return;
    var stack = [i];
    while (stack.length) {
      var c = stack.pop();
      if (revealed[c]) continue;
      revealed[c] = true;
      if (count[c] !== 0) continue;
      var nb = NB[c];
      for (var k = 0; k < nb.length; k++) if (!revealed[nb[k]]) stack.push(nb[k]);
    }
  }

  // Can this board be finished by deduction alone from the opened start?
  // Returns true only when every safe square has been reasoned out.
  function solve(mine, count, revealedInit) {
    var revealed = revealedInit.slice();
    var flagged = new Array(N).fill(false);
    var progress = true;
    while (progress) {
      progress = false;
      for (var i = 0; i < N; i++) {
        if (!revealed[i] || count[i] <= 0) continue;
        var nb = NB[i], unknown = [], flags = 0;
        for (var k = 0; k < nb.length; k++) {
          var j = nb[k];
          if (flagged[j]) flags++;
          else if (!revealed[j]) unknown.push(j);
        }
        if (!unknown.length) continue;
        var remaining = count[i] - flags;
        if (remaining === 0) {
          for (var a = 0; a < unknown.length; a++) floodReveal(count, revealed, unknown[a]);
          progress = true;
        } else if (remaining === unknown.length) {
          for (var b = 0; b < unknown.length; b++) flagged[unknown[b]] = true;
          progress = true;
        }
      }
    }
    for (var m = 0; m < N; m++) if (!mine[m] && !revealed[m]) return false;
    return true;
  }

  // A deterministic, fully-deducible board for a given seed stream.
  // Returns null only if MAX_ATTEMPTS layouts all failed, which the committed
  // test asserts never happens across 400 days.
  function build(daily, salt, date) {
    var rng = daily.rngFor(salt, date);
    for (var attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      var mine = new Array(N).fill(false);
      var placed = 0;
      while (placed < MINES) {
        var p = Math.floor(rng() * N);
        if (p >= N) p = N - 1;
        if (mine[p]) continue;
        mine[p] = true;
        placed++;
      }
      var count = countsFor(mine);
      // The opening must be a zero cell, so the first reveal cascades and gives
      // the player something to reason from rather than a lone "1".
      var zeros = [];
      for (var z = 0; z < N; z++) if (count[z] === 0) zeros.push(z);
      if (!zeros.length) continue;
      var start = zeros[Math.min(zeros.length - 1, Math.floor(rng() * zeros.length))];
      var revealed = new Array(N).fill(false);
      floodReveal(count, revealed, start);
      if (solve(mine, count, revealed)) {
        return { mine: mine, count: count, start: start, revealed: revealed, attempts: attempt + 1 };
      }
    }
    return null;
  }

  root.SweepEngine = {
    W: W, H: H, N: N, MINES: MINES, MAX_ATTEMPTS: MAX_ATTEMPTS,
    neighbors: function (i) { return NB[i]; },
    countsFor: countsFor, floodReveal: floodReveal, solve: solve, build: build
  };
})();
