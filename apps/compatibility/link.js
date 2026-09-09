/* Quirky — Compatibility challenge-link codec.
   Loosely mirrors apps/telepathy/link.js, simplified: this is a new app with
   no legacy version to stay compatible with, so there is only one format
   (no v1/v2 split), and answers are binary (this-or-that, 2 options) instead
   of telepathy's 4-way pick, so the code is exactly 10 characters of "0"/"1".

   Format appended to the app URL: ?c=<v>.<day>.<idx>.<locale>.<code>
     v      = format version (1).
     day    = Quirky.daily.dayNumber() for the set the author answered (the
               day they authored, NOT necessarily "today" for whoever opens
               the link). Display only — not how the set is resolved.
     idx    = the set's canonical index in data/compatibility.js. Carrying the
               index (not re-deriving it from day via pickDaily) makes
               resolution independent of the pool's length forever — the same
               fix telepathy's own v2 format made after its v1 mistake.
     locale = the set's locale ("en" / "zh-tw" / "zh-hk" / "zh-cn") — sets are
               fully transcreated per locale (see data/compatibility.js), so a
               link must always be read back against the SAME locale's set it
               was made from, never the visitor's own UI language.
     code   = exactly 10 characters, one per question index 0-9 (the
               question's canonical position in data/compatibility.js), each
               character the option 0-1 the author picked for that question.

   decode() is defensive: any structural mismatch returns null so the caller
   can fall back to the normal daily instead of crashing on a bad link. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var VERSION = 1;
  var LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];
  var PARAM = "c";
  // Epoch mirrors common/daily.js: puzzle #1 is 2026-01-01 (local time).
  var EPOCH = { y: 2026, m: 0, d: 1 };

  // opts: { day, idx, locale, answers } where answers is an array of 10 ints
  // (0-1), indexed by the question's canonical position. Returns the raw
  // "1.5.2.en.0101100110" string (without the leading "?c=").
  function encode(opts) {
    var code = opts.answers.map(function (a) { return String(a); }).join("");
    return [VERSION, opts.day, opts.idx, opts.locale, code].join(".");
  }

  // Appends "?c=..." (or "&c=...") to baseUrl.
  function encodeUrl(baseUrl, opts) {
    var sep = baseUrl.indexOf("?") === -1 ? "?" : "&";
    return baseUrl + sep + PARAM + "=" + encodeURIComponent(encode(opts));
  }

  // Returns { day, idx, locale, answers } on success, or null if raw is
  // malformed in any way: unknown version, day/idx aren't plain non-negative
  // integers, locale isn't one of the four supported locales, code isn't
  // exactly 10 chars each "0" or "1".
  function decode(raw) {
    if (!raw || typeof raw !== "string") return null;
    var parts = raw.split(".");
    if (parts.length !== 5) return null;
    if (parts[0] !== String(VERSION)) return null;

    if (!/^\d+$/.test(parts[1])) return null;
    var day = parseInt(parts[1], 10);
    if (!isFinite(day) || day < 1) return null;

    if (!/^\d+$/.test(parts[2])) return null;
    var idx = parseInt(parts[2], 10);
    if (!isFinite(idx) || idx < 0) return null;

    var locale = parts[3];
    if (LOCALES.indexOf(locale) === -1) return null;
    var code = parts[4];
    if (!/^[0-1]{10}$/.test(code)) return null;
    var answers = code.split("").map(function (c) { return parseInt(c, 10); });
    return { day: day, idx: idx, locale: locale, answers: answers };
  }

  // Reads ?c= from the current URL. Returns the raw string, or null if the
  // param is absent. Does NOT validate — call decode() on the result.
  function fromLocation() {
    try {
      var qp = new URLSearchParams(location.search);
      return qp.has(PARAM) ? qp.get(PARAM) : null;
    } catch (e) { return null; }
  }

  // Strips ?c= from the visible URL (history only, no reload) once it has
  // been read, so refreshing or re-sharing the page doesn't re-trigger it.
  function clearFromLocation() {
    try {
      var url = new URL(location.href);
      url.searchParams.delete(PARAM);
      var qs = url.searchParams.toString();
      history.replaceState(null, "", url.pathname + (qs ? "?" + qs : "") + url.hash);
    } catch (e) { /* ignore */ }
  }

  // Converts a Quirky.daily dayNumber back into a local Date, so a challenge
  // link for a past day can resolve the same historical set via
  // Quirky.daily.pickDaily(list, salt, thatDate). Epoch matches daily.js.
  function dateForDay(dayNumber) {
    var d = new Date(EPOCH.y, EPOCH.m, EPOCH.d);
    d.setDate(d.getDate() + (dayNumber - 1));
    return d;
  }

  Quirky.compatLink = {
    VERSION: VERSION,
    LOCALES: LOCALES,
    PARAM: PARAM,
    encode: encode,
    encodeUrl: encodeUrl,
    decode: decode,
    fromLocation: fromLocation,
    clearFromLocation: clearFromLocation,
    dateForDay: dateForDay
  };
})();
