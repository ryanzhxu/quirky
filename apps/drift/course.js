/* Drift — the course generator and the flight constants, in one place.

   This is a separate file for one reason: test/data.test.js loads it and PROVES
   every daily course is flyable, the same way test/numberline.test.js proves
   every daily 24-puzzle is solvable. If these constants lived inside app.js's
   IIFE the test would have to restate them, and a restated constant drifts from
   the real one silently — which for a DAILY game means shipping an unwinnable
   day to everybody at once.

   The trap this exists to close: gap centres drawn independently at random can
   sit further apart than the flier can physically travel between two walls. At
   SPEED_MAX the time between walls is SPACING/SPEED_MAX ≈ 0.65s, and from a
   standstill the flier covers roughly 190px in that time. Two adjacent centres
   300px apart are therefore not "hard", they are impossible — and being
   date-seeded, that day would be impossible for every player simultaneously.
   MAX_DELTA clamps consecutive centres to a distance the physics can actually
   cover, with margin, and the committed test re-derives 400 days and flies each
   one to confirm it.

   Loaded as a classic script before app.js. No module syntax — see CLAUDE.md. */
(function () {
  "use strict";
  var root = (typeof window !== "undefined") ? window : globalThis;

  var C = {
    // Field
    W: 360, H: 440,
    PX: 96, R: 9,

    // Flight
    GRAVITY: 1180,          // px/s^2 down, always
    LIFT: 2380,             // px/s^2 up while held (net -1200 while holding)
    VY_MAX: 470, VY_MIN: -390,

    // Course
    WALL_W: 34,
    SPACING: 196,
    GAP_START: 156, GAP_MIN: 98, GAP_SHRINK: 3,
    // Consecutive gap centres never differ by more than this. Chosen against
    // the worst case (SPEED_MAX, narrowest gap): required travel is roughly
    // MAX_DELTA - GAP_MIN/2 = 81px inside 0.65s, against a ~190px capability.
    MAX_DELTA: 130,
    EDGE_MARGIN: 26,
    GATES: 400,

    // Scroll
    SPEED0: 152, SPEED_PER_GATE: 3.4, SPEED_MAX: 300
  };

  C.speedAt = function (passed) {
    return Math.min(C.SPEED_MAX, C.SPEED0 + passed * C.SPEED_PER_GATE);
  };

  // Deterministic course for a date. Same date -> identical array, for everyone.
  C.build = function (daily, date) {
    var rng = daily.rngFor("drift", date);
    var out = [];
    var prev = C.H / 2;
    for (var i = 0; i < C.GATES; i++) {
      var gap = Math.max(C.GAP_MIN, C.GAP_START - i * C.GAP_SHRINK);
      var lo = gap / 2 + C.EDGE_MARGIN;
      var hi = C.H - lo;
      // Draw freely inside the field, then pull the result back to within
      // MAX_DELTA of the previous centre. Clamping rather than re-rolling keeps
      // the sequence a pure function of the seed.
      var want = lo + rng() * (hi - lo);
      var center = Math.max(prev - C.MAX_DELTA, Math.min(prev + C.MAX_DELTA, want));
      center = Math.max(lo, Math.min(hi, center));
      out.push({ x: 420 + i * C.SPACING, gap: gap, center: center });
      prev = center;
    }
    return out;
  };

  root.DriftCourse = C;
})();
