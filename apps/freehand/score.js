/* Freehand — pure scoring functions. NO DOM. Unit-testable from Node via
   module.exports, and loaded as a classic script in the browser via
   window.Quirky.freehandScore. Takes a player-drawn stroke and a target
   polyline (both arrays of [x,y] pairs, any shared scale) and returns a
   0-100 fairness-tuned score. */
(function () {
  "use strict";

  // Tuned empirically against synthetic strokes (exact match, light/heavy
  // jitter, a different shape, a random scribble) — see the freehand build
  // report for the full measured numbers and the one known tension (a
  // near-circular guess against a spiky target scores higher than the
  // acceptance gate's "below 30" target, because a circle's points sit
  // close to almost anything under this rotation-only, order-agnostic
  // metric; a genuinely different shape, e.g. a zigzag vs a star, does
  // land in the 20s as expected).
  var DEFAULT_K = 5.3;
  var N_RESAMPLE = 128;
  var ROTATIONS_DEG = [-10, -5, 0, 5, 10];
  var CLOSED_LOOP_MAX_RATIO = 0.25;
  var CLOSED_LOOP_CAP = 60;

  function dist(a, b) {
    var dx = a[0] - b[0], dy = a[1] - b[1];
    return Math.sqrt(dx * dx + dy * dy);
  }

  // Resample a polyline to n evenly-spaced points by walking arc length.
  function resample(points, n) {
    n = n || N_RESAMPLE;
    if (!points || points.length === 0) return [];
    if (points.length === 1) {
      var single = [];
      for (var s = 0; s < n; s++) single.push([points[0][0], points[0][1]]);
      return single;
    }
    var cum = [0];
    for (var i = 1; i < points.length; i++) cum.push(cum[i - 1] + dist(points[i - 1], points[i]));
    var total = cum[cum.length - 1];
    if (total <= 1e-9) {
      var out0 = [];
      for (var s2 = 0; s2 < n; s2++) out0.push([points[0][0], points[0][1]]);
      return out0;
    }
    var out = [];
    var step = total / (n - 1);
    var seg = 0;
    for (var k = 0; k < n; k++) {
      var target = k === n - 1 ? total : k * step; // avoid float overshoot on last point
      while (seg < cum.length - 2 && cum[seg + 1] < target) seg++;
      var segStart = cum[seg], segEnd = cum[seg + 1];
      var segLen = segEnd - segStart;
      var tt = segLen > 1e-9 ? (target - segStart) / segLen : 0;
      var p0 = points[seg], p1 = points[seg + 1];
      out.push([p0[0] + (p1[0] - p0[0]) * tt, p0[1] + (p1[1] - p0[1]) * tt]);
    }
    return out;
  }

  // Translate centroid to origin, uniform-scale so RMS distance from
  // centroid = 1. Forgives size and position entirely.
  function normalize(points) {
    var n = points.length;
    if (n === 0) return [];
    var cx = 0, cy = 0;
    for (var i = 0; i < n; i++) { cx += points[i][0]; cy += points[i][1]; }
    cx /= n; cy /= n;
    var sumSq = 0;
    var centered = new Array(n);
    for (var j = 0; j < n; j++) {
      var dx = points[j][0] - cx, dy = points[j][1] - cy;
      sumSq += dx * dx + dy * dy;
      centered[j] = [dx, dy];
    }
    var rms = Math.sqrt(sumSq / n);
    if (rms < 1e-9) rms = 1e-9;
    var out = new Array(n);
    for (var m = 0; m < n; m++) out[m] = [centered[m][0] / rms, centered[m][1] / rms];
    return out;
  }

  function rotate(points, angleDeg) {
    var a = (angleDeg * Math.PI) / 180;
    var cos = Math.cos(a), sin = Math.sin(a);
    return points.map(function (p) { return [p[0] * cos - p[1] * sin, p[0] * sin + p[1] * cos]; });
  }

  // Mean, over `a`, of the distance to the nearest point in `b`.
  function meanNearestDist(a, b) {
    if (a.length === 0 || b.length === 0) return 0;
    var sum = 0;
    for (var i = 0; i < a.length; i++) {
      var best = Infinity;
      var ax = a[i][0], ay = a[i][1];
      for (var j = 0; j < b.length; j++) {
        var dx = ax - b[j][0], dy = ay - b[j][1];
        var dd = dx * dx + dy * dy;
        if (dd < best) best = dd;
      }
      sum += Math.sqrt(best);
    }
    return sum / a.length;
  }

  // Symmetric mean nearest-neighbour distance between two point sets.
  function symmetricDist(a, b) {
    return (meanNearestDist(a, b) + meanNearestDist(b, a)) / 2;
  }

  // Try a handful of small rotations of `targetNorm` against `playerNorm`
  // and keep the best (lowest-distance) alignment. No mirroring — drawing
  // a shape backwards is not forgiven.
  function bestAlignment(playerNorm, targetNorm, angles) {
    angles = angles || ROTATIONS_DEG;
    var best = null;
    for (var i = 0; i < angles.length; i++) {
      var rotated = rotate(targetNorm, angles[i]);
      var d = symmetricDist(playerNorm, rotated);
      if (!best || d < best.d) best = { d: d, angle: angles[i], targetNorm: rotated };
    }
    return best;
  }

  function boundingBox(points) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    return { minX: minX, minY: minY, maxX: maxX, maxY: maxY, w: maxX - minX, h: maxY - minY };
  }

  // Full pipeline: raw player stroke + raw target polyline (any shared
  // scale, at least 2 points each) -> { score, d, angle, closed,
  // playerNorm, targetNorm } where playerNorm/targetNorm are the
  // resampled+normalized+best-rotated point sets (128 pts), handy for
  // drawing the reveal overlay.
  function scoreStroke(playerRaw, targetRaw, k) {
    k = typeof k === "number" ? k : DEFAULT_K;
    var playerNorm = normalize(resample(playerRaw, N_RESAMPLE));
    var targetNormBase = normalize(resample(targetRaw, N_RESAMPLE));
    var align = bestAlignment(playerNorm, targetNormBase);
    var raw = Math.round(100 * Math.exp(-k * align.d));
    var score = Math.max(0, Math.min(100, raw));

    var bbox = boundingBox(playerRaw);
    var diag = Math.sqrt(bbox.w * bbox.w + bbox.h * bbox.h);
    var startEnd = dist(playerRaw[0], playerRaw[playerRaw.length - 1]);
    var closed = diag > 1e-9 ? (startEnd / diag <= CLOSED_LOOP_MAX_RATIO) : true;
    if (!closed) score = Math.min(score, CLOSED_LOOP_CAP);

    return {
      score: score,
      d: align.d,
      angle: align.angle,
      closed: closed,
      playerNorm: playerNorm,
      targetNorm: align.targetNorm
    };
  }

  var api = {
    DEFAULT_K: DEFAULT_K,
    N_RESAMPLE: N_RESAMPLE,
    resample: resample,
    normalize: normalize,
    rotate: rotate,
    symmetricDist: symmetricDist,
    bestAlignment: bestAlignment,
    boundingBox: boundingBox,
    scoreStroke: scoreStroke
  };

  if (typeof window !== "undefined") {
    window.Quirky = window.Quirky || {};
    window.Quirky.freehandScore = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
