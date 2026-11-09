/* Block Exit — pure engine. Tilt physics, the BFS solver, and deterministic
   level generation. No DOM, no canvas, so it is loadable headlessly by
   test/blockexit.test.js the same way apps/clawrush/mine.js is. */
(function () {
  "use strict";
  window.BlockExit = window.BlockExit || {};

  var COLS = 8, ROWS = 8;

  var DIRS = {
    up:    { dr: -1, dc: 0 },
    down:  { dr: 1,  dc: 0 },
    left:  { dr: 0,  dc: -1 },
    right: { dr: 0,  dc: 1 }
  };

  function rc(idx) { return { r: Math.floor(idx / COLS), c: idx % COLS }; }
  function idxOf(r, c) { return r * COLS + c; }
  function onGrid(r, c) { return r >= 0 && r < ROWS && c >= 0 && c < COLS; }
  function legal(r, c, floorSet) { return onGrid(r, c) && floorSet.has(idxOf(r, c)); }

  // ---- Tilt physics -----------------------------------------------------
  function tilt(cells, dir, floorSet) {
    var d = DIRS[dir];
    if (cells.length === 1) {
      var p = rc(cells[0]);
      var r1 = p.r + d.dr, c1 = p.c + d.dc;
      var r2 = p.r + 2 * d.dr, c2 = p.c + 2 * d.dc;
      if (!legal(r1, c1, floorSet) || !legal(r2, c2, floorSet)) return null;
      return [idxOf(r1, c1), idxOf(r2, c2)];
    }
    // Lying: two cells, adjacent either horizontally or vertically.
    var pa = rc(cells[0]), pb = rc(cells[1]);
    var axisVertical = pa.c === pb.c; // same column -> lying vertically
    var alongAxis = axisVertical ? (d.dc === 0) : (d.dr === 0);
    if (!alongAxis) {
      // Perpendicular: both cells shift by d, stay lying.
      var na = { r: pa.r + d.dr, c: pa.c + d.dc };
      var nb = { r: pb.r + d.dr, c: pb.c + d.dc };
      if (!legal(na.r, na.c, floorSet) || !legal(nb.r, nb.c, floorSet)) return null;
      return [idxOf(na.r, na.c), idxOf(nb.r, nb.c)];
    }
    // Along axis: roll up onto the single cell one step past whichever of
    // the two cells is already farther along direction d.
    var farCell = axisVertical
      ? (d.dr > 0 ? (pa.r > pb.r ? pa : pb) : (pa.r < pb.r ? pa : pb))
      : (d.dc > 0 ? (pa.c > pb.c ? pa : pb) : (pa.c < pb.c ? pa : pb));
    var nr = farCell.r + d.dr, nc = farCell.c + d.dc;
    if (!legal(nr, nc, floorSet)) return null;
    return [idxOf(nr, nc)];
  }

  function isWin(cells, holeIdx) {
    return cells.length === 1 && cells[0] === holeIdx;
  }

  var DIR_NAMES = ["up", "down", "left", "right"];

  function cellsKey(cells) {
    return cells.slice().sort(function (a, b) { return a - b; }).join(",");
  }

  function solve(floorSet, startIdx, holeIdx) {
    var start = [startIdx];
    var visited = {};
    visited[cellsKey(start)] = true;
    var queue = [{ cells: start, dist: 0 }];
    var qi = 0;
    while (qi < queue.length) {
      var node = queue[qi++];
      if (isWin(node.cells, holeIdx)) return { solvable: true, par: node.dist };
      for (var i = 0; i < DIR_NAMES.length; i++) {
        var next = tilt(node.cells, DIR_NAMES[i], floorSet);
        if (!next) continue;
        var key = cellsKey(next);
        if (visited[key]) continue;
        visited[key] = true;
        queue.push({ cells: next, dist: node.dist + 1 });
      }
    }
    return { solvable: false, par: null };
  }

  // ---- Level generation ---------------------------------------------------
  var FLOOR_COUNT = 24;
  var MIN_PAR = 6;
  var START_SEED_CELL = idxOf(4, 1);
  var MAX_ATTEMPTS = 30;

  // A hand-authored, independently solve()-verified level (24 cells, par 9),
  // used only if MAX_ATTEMPTS carve/hole-search attempts all fail — cannot
  // happen with these constants on a correctly working carve+solve, but
  // buildLevel must never throw. A 3-row boustrophedon snake: row 0 left to
  // right, row 1 right to left, row 2 left to right.
  function fallbackLevel() {
    var cells = [];
    for (var r = 0; r <= 2; r++) {
      if (r % 2 === 0) { for (var c = 0; c <= 7; c++) cells.push(idxOf(r, c)); }
      else { for (var c2 = 7; c2 >= 0; c2--) cells.push(idxOf(r, c2)); }
    }
    return { cols: COLS, rows: ROWS, floor: cells.slice(), start: cells[0], hole: cells[23], par: 9 };
  }

  function carveFloor(rng) {
    var floor = {};
    floor[START_SEED_CELL] = true;
    var size = 1;
    function neighborsOf(cellIdx) {
      var p = rc(cellIdx);
      var out = [];
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) {
        var nr = p.r + d[0], nc = p.c + d[1];
        if (onGrid(nr, nc)) out.push(idxOf(nr, nc));
      });
      return out;
    }
    function computeFrontier() {
      var seen = {}, frontier = [];
      Object.keys(floor).forEach(function (k) {
        neighborsOf(+k).forEach(function (n) {
          if (!floor[n] && !seen[n]) { seen[n] = true; frontier.push(n); }
        });
      });
      return frontier;
    }
    while (size < FLOOR_COUNT) {
      var frontier = computeFrontier();
      if (!frontier.length) break; // carve painted itself into a corner; caller retries
      var pick = frontier[Math.floor(rng() * frontier.length)];
      floor[pick] = true;
      size++;
    }
    if (size < FLOOR_COUNT) return null;
    return Object.keys(floor).map(Number);
  }

  function buildLevel(rng) {
    for (var attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      var floorArr = carveFloor(rng);
      if (!floorArr) continue;
      var floorSet = {};
      floorArr.forEach(function (i) { floorSet[i] = true; });
      var hasFn = { has: function (i) { return !!floorSet[i]; } };
      var best = null;
      for (var i = 0; i < floorArr.length; i++) {
        var candidateHole = floorArr[i];
        if (candidateHole === START_SEED_CELL) continue;
        var r = solve(hasFn, START_SEED_CELL, candidateHole);
        if (r.solvable && r.par >= MIN_PAR && (!best || r.par > best.par)) best = { hole: candidateHole, par: r.par };
      }
      if (best) {
        return { cols: COLS, rows: ROWS, floor: floorArr.slice().sort(function (a, b) { return a - b; }), start: START_SEED_CELL, hole: best.hole, par: best.par };
      }
    }
    return fallbackLevel();
  }

  window.BlockExit.COLS = COLS;
  window.BlockExit.ROWS = ROWS;
  window.BlockExit.tilt = tilt;
  window.BlockExit.isWin = isWin;
  window.BlockExit.solve = solve;
  window.BlockExit.buildLevel = buildLevel;
})();
