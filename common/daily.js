/* Quirky — deterministic daily-puzzle utilities.
   Same local calendar date -> same puzzle for everyone. No server needed. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  // Puzzle #1 is 2026-01-01 (local time).
  var EPOCH = { y: 2026, m: 0, d: 1 };

  function todayKey(date) {
    var dt = date || new Date();
    var m = String(dt.getMonth() + 1);
    var d = String(dt.getDate());
    if (m.length < 2) m = "0" + m;
    if (d.length < 2) d = "0" + d;
    return dt.getFullYear() + "-" + m + "-" + d;
  }

  function dayNumber(date) {
    var dt = date || new Date();
    var a = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    var b = new Date(EPOCH.y, EPOCH.m, EPOCH.d);
    return Math.round((a - b) / 86400000) + 1;
  }

  // FNV-1a string hash -> unsigned 32-bit int.
  function hashString(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Small, fast seeded PRNG. Returns a function that yields floats in [0, 1).
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Seeded RNG for a given salt + local date.
  function rngFor(salt, date) {
    return mulberry32(hashString(salt + ":" + todayKey(date)));
  }

  // Stable Fisher-Yates shuffle from a numeric seed. Does not mutate the input.
  function seededShuffle(list, seed) {
    var rng = mulberry32(seed);
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  // Daily pick that cycles through the WHOLE list once before any repeat.
  function pickDaily(list, salt, date) {
    var order = seededShuffle(list, hashString(salt));
    var n = dayNumber(date);
    var idx = ((n % order.length) + order.length) % order.length;
    return order[idx];
  }

  // Deterministic pick of one item from a pool for a salt + date.
  function pickFrom(pool, salt, date) {
    var rng = rngFor(salt, date);
    return pool[Math.floor(rng() * pool.length)];
  }

  // Deterministic pick of N distinct items for a salt + date. Used for the
  // hub's daily lineup: same set for everyone, reshuffled every day, so the
  // whole catalog rotates through the front page over time.
  function pickDailyN(list, salt, n, date) {
    var order = seededShuffle(list, hashString(salt + ":" + todayKey(date)));
    return order.slice(0, Math.min(n, order.length));
  }

  Quirky.daily = {
    todayKey: todayKey,
    dayNumber: dayNumber,
    hashString: hashString,
    mulberry32: mulberry32,
    rngFor: rngFor,
    seededShuffle: seededShuffle,
    pickDaily: pickDaily,
    pickDailyN: pickDailyN,
    pickFrom: pickFrom
  };
})();
