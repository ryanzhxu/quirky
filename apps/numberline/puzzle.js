/* Quirky — Numberline puzzle engine. Pure logic, no DOM, no Date, no
   Math.random, no eval(). Loadable under Node with a `window` shim (same
   trick test/data.test.js uses) so verify.js can drive it directly.

   The game: four numbers, target 24, three binary moves (+ - x /) reduce the
   four tiles to one. Every daily puzzle is drawn from a pool of number-sets
   PROVEN solvable by exhaustive search over exact rational arithmetic — never
   generated-and-hoped. No floats anywhere: every value is {n, d} reduced by
   gcd, so equality to the target is an exact integer comparison. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  var daily = Quirky.daily;

  var TARGET_N = 24, TARGET_D = 1;
  var MIN_DIGIT = 1, MAX_DIGIT = 9;
  var EXPECTED_POOL = 404;   // asserted by verify.js — a self-check, not magic
  var POOL_VERSION = 1;
  var FALLBACK = [3, 3, 8, 8]; // proven solvable (8 / (3 - 8/3) = 24); never reached

  // ---- exact rational arithmetic -----------------------------------------
  function gcd(a, b) {
    a = a < 0 ? -a : a; b = b < 0 ? -b : b;
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }
  function rat(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }
  function fromInt(x) { return { n: x, d: 1 }; }
  function isTarget(v) { return v.n === TARGET_N && v.d === TARGET_D; }
  function fmt(v) { return v.d === 1 ? String(v.n) : v.n + "/" + v.d; }

  var OPS = ["+", "-", "x", "/"];

  // The single definition of an operation. The solver and the UI both call
  // this, so the space the solver proves reachable is EXACTLY the space the
  // player can physically tap. Returns null for an illegal op (divide by 0).
  function apply(op, a, b) {
    if (op === "+") return rat(a.n * b.d + b.n * a.d, a.d * b.d);
    if (op === "-") return rat(a.n * b.d - b.n * a.d, a.d * b.d);
    if (op === "x") return rat(a.n * b.n, a.d * b.d);
    if (op === "/") return b.n === 0 ? null : rat(a.n * b.d, a.d * b.n);
    return null;
  }

  // Ordered pairs, because a-b !== b-a and a/b !== b/a. + and x are emitted
  // only for i < j (commutative — emitting both would double-count). The
  // result takes the LEFT slot (min(i,j)) so tile order is stable and the UI
  // must use the identical rule.
  function successors(tiles) {
    var out = [], i, j, k, m;
    for (i = 0; i < tiles.length; i++) {
      for (j = 0; j < tiles.length; j++) {
        if (i === j) continue;
        for (k = 0; k < OPS.length; k++) {
          var op = OPS[k];
          if ((op === "+" || op === "x") && i > j) continue;
          var v = apply(op, tiles[i], tiles[j]);
          if (v === null) continue;
          var next = [];
          for (m = 0; m < tiles.length; m++) if (m !== i && m !== j) next.push(tiles[m]);
          next.splice(Math.min(i, j), 0, v);
          out.push({ i: i, j: j, op: op, value: v, next: next });
        }
      }
    }
    return out;
  }

  // Full DFS, no pruning. At most 1152 leaves for 4 tiles.
  function countSolutions(tiles) {
    if (tiles.length === 1) return isTarget(tiles[0]) ? 1 : 0;
    var s = successors(tiles), c = 0, i;
    for (i = 0; i < s.length; i++) c += countSolutions(s[i].next);
    return c;
  }

  // First solution in successors() order, integer-only pass preferred (nicer
  // to read), falling back to fractional. Deterministic: successors() order
  // is fixed, so every device shows the same reference solution.
  function firstSolution(tiles, intOnly, steps) {
    steps = steps || [];
    if (tiles.length === 1) return isTarget(tiles[0]) ? steps.slice() : null;
    var s = successors(tiles), i;
    for (i = 0; i < s.length; i++) {
      if (intOnly && s[i].value.d !== 1) continue;
      steps.push({ a: tiles[s[i].i], op: s[i].op, b: tiles[s[i].j], value: s[i].value });
      var got = firstSolution(s[i].next, intOnly, steps);
      steps.pop();
      if (got) return got;
    }
    return null;
  }
  function referenceSolution(nums) {
    var tiles = nums.map(fromInt);
    return firstSolution(tiles, true) || firstSolution(tiles, false);
  }

  // ---- pool: every solvable 4-multiset over 1..9 -------------------------
  function num4(s) { return s[0] * 1000 + s[1] * 100 + s[2] * 10 + s[3]; }

  function buildPool() {
    var out = [], a, b, c, d;
    for (a = MIN_DIGIT; a <= MAX_DIGIT; a++) {
      for (b = a; b <= MAX_DIGIT; b++) {
        for (c = b; c <= MAX_DIGIT; c++) {
          for (d = c; d <= MAX_DIGIT; d++) {
            var n = countSolutions([a, b, c, d].map(fromInt));
            if (n > 0) out.push({ s: [a, b, c, d], c: n });
          }
        }
      }
    }
    // Easiest (most solutions) first; tie-break on the digits so the order is
    // TOTAL and byte-identical on every device — Array.sort is not guaranteed
    // stable across every engine we care about, so never rely on input order.
    out.sort(function (p, q) { return q.c - p.c || (num4(p.s) - num4(q.s)); });
    return out;
  }

  var pool = null;
  function getPool() {
    if (pool) return pool;
    var cached = Quirky.storage && Quirky.storage.get ? Quirky.storage.get("nl:pool", null) : null;
    if (cached && cached.v === POOL_VERSION && cached.p && cached.p.length === EXPECTED_POOL) {
      pool = cached.p;
    } else {
      pool = buildPool();
      if (Quirky.storage && Quirky.storage.set) Quirky.storage.set("nl:pool", { v: POOL_VERSION, p: pool });
    }
    return pool;
  }

  // ---- difficulty tiers + daily selection --------------------------------
  // Weekly ramp, NYT-style. Tier sizes are proportional to how often each
  // tier appears in the week so all three cycles turn over together.
  var SCHEDULE = ["E", "E", "M", "M", "M", "H", "H"]; // index 0 = Monday
  var EPOCH_DOW = 3; // day 1 = 2026-01-01 = Thursday (0=Mon..6=Sun -> Thu=3)
  var WEEK = [];
  for (var w = 0; w < 7; w++) WEEK.push(SCHEDULE[(w + EPOCH_DOW) % 7]);
  var FREQ = { E: 0, M: 0, H: 0 };
  WEEK.forEach(function (x) { FREQ[x]++; });
  var SPLIT = { E: [0, 115], M: [115, 288], H: [288, 404] };

  var orders = {};
  function tierList(name) {
    if (orders[name]) return orders[name];
    var slice = getPool().slice(SPLIT[name][0], SPLIT[name][1]);
    // ONE fixed permutation per tier, forever. Deliberately NOT reseeded per
    // cycle — a fixed order gives a measured minimum repeat gap of 400 days;
    // reseeding per cycle let a tail set collide with a head set across the
    // boundary in testing.
    orders[name] = daily.seededShuffle(slice, daily.hashString("numberline:" + name));
    return orders[name];
  }

  function dailyPuzzle(dayN) {
    if (dayN == null) dayN = daily.dayNumber();
    var p = (((dayN - 1) % 7) + 7) % 7; // guard: never negative
    var full = Math.floor((dayN - 1) / 7);
    var name = WEEK[p];
    var inWeek = 0, i;
    for (i = 0; i <= p; i++) if (WEEK[i] === name) inWeek++;
    var ord = full * FREQ[name] + inWeek - 1; // 0-based ordinal among tier days
    var list = tierList(name);
    var idx = ((ord % list.length) + list.length) % list.length; // negative-safe
    var nums = list[idx].s.slice();

    // Hard gate. Never hand the UI a set we have not just re-proven solvable.
    if (countSolutions(nums.map(fromInt)) === 0) {
      if (Quirky.log) Quirky.log.warn("numberline", "pool entry unsolvable", nums);
      nums = FALLBACK.slice();
    }
    // Cosmetic only: don't always present the four numbers in ascending order.
    var shown = daily.seededShuffle(nums, daily.hashString("numberline:order:" + dayN));

    return {
      day: dayN, tier: name, target: 24, numbers: shown,
      solutions: list[idx].c, reference: referenceSolution(shown)
    };
  }

  Quirky.numberline = {
    rat: rat, fromInt: fromInt, apply: apply, fmt: fmt, isTarget: isTarget,
    successors: successors, countSolutions: countSolutions,
    firstSolution: firstSolution, referenceSolution: referenceSolution,
    buildPool: buildPool, getPool: getPool, dailyPuzzle: dailyPuzzle,
    OPS: OPS, EXPECTED_POOL: EXPECTED_POOL, SPLIT: SPLIT, WEEK: WEEK
  };
})();
