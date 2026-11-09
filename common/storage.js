/* Quirky — localStorage wrappers. All state stays on the device.
   Requires: daily.js (for todayKey). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var NS = "quirky:";

  function get(key, fallback) {
    try {
      var raw = localStorage.getItem(NS + key);
      return raw === null ? (fallback === undefined ? null : fallback) : JSON.parse(raw);
    } catch (e) {
      if (Quirky.log) Quirky.log.warn("storage", "get failed", key, e.message);
      return fallback === undefined ? null : fallback;
    }
  }

  function set(key, value) {
    try { localStorage.setItem(NS + key, JSON.stringify(value)); } catch (e) { if (Quirky.log) Quirky.log.warn("storage", "set failed", key, e.message); }
  }

  function remove(key) {
    try { localStorage.removeItem(NS + key); } catch (e) { /* ignore */ }
  }

  // ---- Cross-app daily streak -------------------------------------------
  // A day counts toward the streak when the player completes at least one
  // daily game that day. Log shape: { "2026-08-20": ["greatcircle", "cosmic"] }

  var DAILY_APPS = ["cosmic", "greatcircle", "tickertape", "skyline", "connections", "rankle", "plottwist", "babel", "rewind", "atlas", "chroma", "nonogram", "stargaze", "push", "freehand", "telepathy", "bluff", "sequence", "wyr", "numberline", "pricecheck", "codebreak", "latinsquare", "compatibility", "sorter", "trivia", "earworm", "riddler", "firstline", "pathfinder", "griddetective", "snapcaption", "almanac", "tactics", "runway", "tierlist", "clawrush", "blockexit"];

  function getDailyLog() { return get("dailyLog", {}); }

  function markDailyDone(appId) {
    var todayKey = Quirky.daily.todayKey;
    var log = getDailyLog();
    var today = todayKey();
    var day = log[today] || [];
    if (day.indexOf(appId) === -1) day.push(appId);
    log[today] = day;
    // Keep the log bounded (~400 most recent days).
    var keys = Object.keys(log).sort();
    while (keys.length > 400) delete log[keys.shift()];
    set("dailyLog", log);
    var s = computeStreak(log);
    if (s.current > get("bestStreak", 0)) set("bestStreak", s.current);
    return s;
  }

  function computeStreak(logArg) {
    var todayKey = Quirky.daily.todayKey;
    var log = logArg || getDailyLog();
    var current = 0;
    var d = new Date();
    // If today has no entry yet, the streak from yesterday is still alive.
    if (!log[todayKey(d)]) d.setDate(d.getDate() - 1);
    while (log[todayKey(d)]) { current++; d.setDate(d.getDate() - 1); }
    var best = Math.max(get("bestStreak", 0), current);
    return { current: current, best: best, doneToday: log[todayKey(new Date())] || [] };
  }

  function isDoneToday(appId) {
    var log = getDailyLog();
    var day = log[Quirky.daily.todayKey()] || [];
    return day.indexOf(appId) !== -1;
  }

  // ---- Per-game guess stats (played / wins / distribution) ---------------

  function loadStats(appId) {
    return get("stats:" + appId, { played: 0, wins: 0, dist: [0, 0, 0, 0, 0, 0], streak: 0, bestStreak: 0, lastWinDate: null });
  }

  function recordResult(appId, won, guessCount) {
    var s = loadStats(appId);
    s.played++;
    if (won) {
      s.wins++;
      var i = Math.min(Math.max(guessCount - 1, 0), s.dist.length - 1);
      s.dist[i]++;
      var today = Quirky.daily.todayKey();
      var y = new Date(); y.setDate(y.getDate() - 1);
      var yesterday = Quirky.daily.todayKey(y);
      s.streak = (s.lastWinDate === yesterday || s.lastWinDate === today) ? s.streak + 1 : 1;
      if (s.lastWinDate === today) s.streak--; // same-day double count guard
      s.lastWinDate = today;
      if (s.streak > s.bestStreak) s.bestStreak = s.streak;
    } else {
      s.streak = 0;
    }
    set("stats:" + appId, s);
    return s;
  }

  Quirky.storage = {
    get: get,
    set: set,
    remove: remove,
    DAILY_APPS: DAILY_APPS,
    getDailyLog: getDailyLog,
    markDailyDone: markDailyDone,
    computeStreak: computeStreak,
    isDoneToday: isDoneToday,
    loadStats: loadStats,
    recordResult: recordResult
  };
})();
