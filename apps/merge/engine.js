/* Merge — the board rules and the seeded tile stream, in one testable place.

   Separated from app.js for the same reason apps/drift/course.js is: this is
   the part that has to be RIGHT, and test/data.test.js loads this exact file to
   check it. A slide rule restated inside a test drifts from the one players get.

   Board representation: a flat array of 16 EXPONENTS, not face values. 0 is an
   empty cell, 1 is a "2", 2 is a "4", and so on. Exponents make the merge rule
   a plain equality-then-increment, keep every cell a single base-36 character
   when a board is packed into a link, and cannot lose precision the way
   doubling a face value eventually would.

   ---- Why the tile stream is seeded ------------------------------------------

   In an ordinary sliding-tile game the spawns are random, luck decides a great
   deal, and two players' scores are not really comparable. Here the stream comes
   from common/daily.js seeded on the calendar date, so every player draws the
   same values in the same order and the only variable left is how they play.

   Boards still diverge between players — which free cell a tile lands in depends
   on which cells are free, which depends on your own moves — but the underlying
   luck is identical, exactly as in a seeded roguelike. The copy says "the same
   run of tiles" and "the same luck", never "the same board", because the second
   would not be true.

   Each spawn consumes EXACTLY TWO numbers from the stream: one for the value,
   one for the cell. That fixed cost is what makes a passed board resumable —
   fast-forwarding is just drawing 2 x spawnCount numbers and throwing them away.
   Change that arity and every relay link in the wild silently desynchronises. */
(function () {
  "use strict";
  var root = (typeof window !== "undefined") ? window : globalThis;

  var SIZE = 4;
  var N = SIZE * SIZE;
  var FOUR_CHANCE = 0.1;        // a spawn is a "4" this often, else a "2"
  var RANDS_PER_SPAWN = 2;      // see header — do not change casually

  // ---- Sliding ---------------------------------------------------------------
  // One row, slid toward index 0. Returns the new row plus the points gained.
  // A tile that has just been formed by a merge cannot merge again in the same
  // move, which is what the i++ below enforces.
  function slideRow(row) {
    var vals = [], i;
    for (i = 0; i < row.length; i++) if (row[i] !== 0) vals.push(row[i]);
    var out = [], gained = 0;
    for (i = 0; i < vals.length; i++) {
      if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
        var e = vals[i] + 1;
        out.push(e);
        gained += Math.pow(2, e);
        i++;
      } else {
        out.push(vals[i]);
      }
    }
    while (out.length < row.length) out.push(0);
    var moved = false;
    for (i = 0; i < row.length; i++) if (out[i] !== row[i]) moved = true;
    return { row: out, gained: gained, moved: moved };
  }

  // Read the board as four rows oriented so that "slide toward index 0" is the
  // requested direction, then write them back the same way. One pair of index
  // maps replaces four near-identical copies of the slide loop.
  function indexFor(dir, r, c) {
    if (dir === "left")  return r * SIZE + c;
    if (dir === "right") return r * SIZE + (SIZE - 1 - c);
    if (dir === "up")    return c * SIZE + r;
    return (SIZE - 1 - c) * SIZE + r;            // "down"
  }

  function move(grid, dir) {
    var next = grid.slice(), gained = 0, moved = false;
    for (var r = 0; r < SIZE; r++) {
      var row = [];
      for (var c = 0; c < SIZE; c++) row.push(grid[indexFor(dir, r, c)]);
      var res = slideRow(row);
      if (res.moved) moved = true;
      gained += res.gained;
      for (c = 0; c < SIZE; c++) next[indexFor(dir, r, c)] = res.row[c];
    }
    return { grid: next, gained: gained, moved: moved };
  }

  function freeCells(grid) {
    var out = [];
    for (var i = 0; i < N; i++) if (grid[i] === 0) out.push(i);
    return out;
  }

  // Over when the board is full AND no orthogonal neighbours are equal.
  function canMove(grid) {
    if (freeCells(grid).length) return true;
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var v = grid[r * SIZE + c];
        if (c + 1 < SIZE && grid[r * SIZE + c + 1] === v) return true;
        if (r + 1 < SIZE && grid[(r + 1) * SIZE + c] === v) return true;
      }
    }
    return false;
  }

  // ---- The seeded stream -------------------------------------------------------
  // draws is how many spawns have already happened; the stream is fast-forwarded
  // past them so a resumed board continues the same sequence.
  function makeStream(daily, date, draws) {
    var rng = daily.rngFor("merge", date);
    var skip = (draws || 0) * RANDS_PER_SPAWN;
    for (var i = 0; i < skip; i++) rng();
    var used = draws || 0;
    return {
      spawn: function (grid) {
        var free = freeCells(grid);
        if (!free.length) return { grid: grid, placed: -1 };
        var v = rng(), p = rng();
        used++;
        var out = grid.slice();
        var cell = free[Math.min(free.length - 1, Math.floor(p * free.length))];
        out[cell] = (v < FOUR_CHANCE) ? 2 : 1;
        return { grid: out, placed: cell };
      },
      count: function () { return used; }
    };
  }

  function emptyGrid() {
    var g = [];
    for (var i = 0; i < N; i++) g.push(0);
    return g;
  }

  // ---- Packing a board into a link ----------------------------------------------
  // 16 cells, one base-36 character each. Exponent 35 is 2^35, which no reachable
  // board can hold, so a single character is always enough.
  var A36 = "0123456789abcdefghijklmnopqrstuvwxyz";
  function packGrid(grid) {
    var s = "";
    for (var i = 0; i < N; i++) s += A36.charAt(Math.max(0, Math.min(35, grid[i])));
    return s;
  }
  function unpackGrid(s) {
    if (typeof s !== "string" || s.length !== N) return null;
    var g = [];
    for (var i = 0; i < N; i++) {
      var v = A36.indexOf(s.charAt(i));
      if (v < 0) return null;
      g.push(v);
    }
    return g;
  }

  root.MergeEngine = {
    SIZE: SIZE, N: N, RANDS_PER_SPAWN: RANDS_PER_SPAWN, FOUR_CHANCE: FOUR_CHANCE,
    slideRow: slideRow, move: move, freeCells: freeCells, canMove: canMove,
    makeStream: makeStream, emptyGrid: emptyGrid,
    packGrid: packGrid, unpackGrid: unpackGrid
  };
})();
