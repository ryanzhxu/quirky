/* Claw Rush — deterministic mine generation. Pure logic, no DOM, no canvas,
   so it is loadable headlessly by test/clawrush.test.js the same way
   data.test.js loads dataset files. Same rng (from Quirky.daily.rngFor) ->
   same mine for everyone, every day. */
(function () {
  "use strict";
  window.ClawRush = window.ClawRush || {};

  var ITEM_TYPES = {
    rock:    { value: 10,  weight: 1, radius: 0.035, spawnWeight: 35 },
    silver:  { value: 40,  weight: 1, radius: 0.040, spawnWeight: 25 },
    gold:    { value: 90,  weight: 2, radius: 0.050, spawnWeight: 20 },
    gem:     { value: 150, weight: 2, radius: 0.035, spawnWeight: 15 },
    diamond: { value: 300, weight: 3, radius: 0.030, spawnWeight: 5 }
  };
  var TYPE_ORDER = ["rock", "silver", "gold", "gem", "diamond"];
  var TOTAL_SPAWN_WEIGHT = TYPE_ORDER.reduce(function (sum, k) { return sum + ITEM_TYPES[k].spawnWeight; }, 0);

  var ITEM_COUNT = 10;
  var SWINGS_TOTAL = 6;

  var X_MIN = 0.08, X_MAX = 0.92;
  var Y_MIN = 0.22, Y_MAX = 0.95;
  var OVERLAP_MARGIN = 0.02;
  var MAX_ATTEMPTS = 200;

  // Shared geometry, also consumed by apps/clawrush/app.js and this file's
  // own test (test/clawrush.test.js). PIVOT/MAX_R live here rather than in
  // app.js so the reachability invariant below — every legal item position
  // must be within MAX_R of PIVOT — can be checked headlessly. MAX_R=1.05
  // comfortably covers the field's worst case (corner at ~0.975 from pivot);
  // app.js separately clamps the claw's actual reach per swing angle to the
  // canvas edge, so raising MAX_R here does not let the claw visually leave
  // the stage — it only stops it from running out of reach before touching
  // an item that is legitimately on the field.
  var PIVOT = { x: 0.5, y: 0.06 };
  var MAX_R = 1.05;

  function pickType(rng) {
    var r = rng() * TOTAL_SPAWN_WEIGHT;
    for (var i = 0; i < TYPE_ORDER.length; i++) {
      var t = TYPE_ORDER[i];
      r -= ITEM_TYPES[t].spawnWeight;
      if (r <= 0) return t;
    }
    return TYPE_ORDER[TYPE_ORDER.length - 1];
  }

  function overlaps(a, b) {
    var d = Math.hypot(a.x - b.x, a.y - b.y);
    return d < a.radius + b.radius + OVERLAP_MARGIN;
  }

  // Deterministic fallback grid: 5 columns x 4 rows across the spawn area
  // (20 cells, twice ITEM_COUNT), used when rejection sampling can't place an
  // item in MAX_ATTEMPTS tries. Scans cells in a fixed order starting at
  // `startIndex` and returns the first one that doesn't overlap anything
  // already placed, so the fallback can never ship an overlap itself.
  function fallbackPosition(startIndex, radius, placed) {
    var cols = 5, rows = 4, cells = cols * rows;
    for (var offset = 0; offset < cells; offset++) {
      var cell = (startIndex + offset) % cells;
      var col = cell % cols, row = Math.floor(cell / cols);
      var candidate = {
        x: X_MIN + (col + 0.5) * (X_MAX - X_MIN) / cols,
        y: Y_MIN + (row + 0.5) * (Y_MAX - Y_MIN) / rows,
        radius: radius
      };
      var hit = false;
      for (var i = 0; i < placed.length; i++) {
        if (overlaps(candidate, placed[i])) { hit = true; break; }
      }
      if (!hit) return candidate;
    }
    // Exhausted every cell (cannot happen with ITEM_COUNT=10 <= 20 cells,
    // each sized to comfortably fit every item's radius) — last resort,
    // still deterministic, just no longer overlap-free.
    var fallbackCell = startIndex % cells;
    return {
      x: X_MIN + ((fallbackCell % cols) + 0.5) * (X_MAX - X_MIN) / cols,
      y: Y_MIN + (Math.floor(fallbackCell / cols) + 0.5) * (Y_MAX - Y_MIN) / rows,
      radius: radius
    };
  }

  function buildMine(rng) {
    var placed = [];
    for (var idx = 0; idx < ITEM_COUNT; idx++) {
      var type = pickType(rng);
      var spec = ITEM_TYPES[type];
      var pos = null;
      for (var attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        var cand = { x: X_MIN + rng() * (X_MAX - X_MIN), y: Y_MIN + rng() * (Y_MAX - Y_MIN), radius: spec.radius };
        var hit = false;
        for (var i = 0; i < placed.length; i++) {
          if (overlaps(cand, placed[i])) { hit = true; break; }
        }
        if (!hit) { pos = cand; break; }
      }
      if (!pos) {
        pos = fallbackPosition(idx, spec.radius, placed);
      }
      placed.push({
        type: type, value: spec.value, weight: spec.weight, radius: spec.radius,
        x: pos.x, y: pos.y
      });
    }
    return placed;
  }

  window.ClawRush.ITEM_TYPES = ITEM_TYPES;
  window.ClawRush.ITEM_COUNT = ITEM_COUNT;
  window.ClawRush.SWINGS_TOTAL = SWINGS_TOTAL;
  window.ClawRush.PIVOT = PIVOT;
  window.ClawRush.MAX_R = MAX_R;
  window.ClawRush.FIELD = { xMin: X_MIN, xMax: X_MAX, yMin: Y_MIN, yMax: Y_MAX };
  window.ClawRush.buildMine = buildMine;
})();
