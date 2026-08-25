/* Quirky — Telepathy challenge-link codec.
   Mirrors apps/takes/link.js exactly, adapted for 8 answers over 4 options.

   Format appended to the app URL: ?c=<v>.<day>.<idx>.<locale>.<code>
     v      = format version (2). v1 links (no <idx>) still decode; see below.
     day    = Quirky.daily.dayNumber() for the set the author locked (the day
              they authored, NOT necessarily "today" for whoever opens it).
              Display only in v2 — it is NOT how the set is resolved.
     idx    = the set's canonical index in data/telepathy.js. v1 carried only
              <day> and re-derived the set through pickDaily, which shuffles
              the WHOLE array: appending sets changed every day->set mapping,
              so an outstanding link silently resolved to a DIFFERENT set while
              still applying the sender's answers positionally — corrupt, not
              broken. Carrying the index makes resolution independent of the
              pool's length and of the mapping function forever.
     locale = the set's locale ("en" / "zh-hk" / "zh-cn") — sets are fully
              transcreated per locale (see data/telepathy.js), so a link must
              always be read back against the SAME locale's set it was made
              from, never the visitor's own UI language.
     code   = exactly 8 characters, one per question index 0-7 (the
              question's canonical position in data/telepathy.js), each
              character the option 0-3 the author picked for that question.

   decode() is defensive: any structural mismatch returns null so the caller
   can fall back to the normal daily instead of crashing on a bad link. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var VERSION = 2;
  var LOCALES = ["en", "zh-hk", "zh-cn"];
  var PARAM = "c";
  // Epoch mirrors common/daily.js: puzzle #1 is 2026-01-01 (local time).
  var EPOCH = { y: 2026, m: 0, d: 1 };

  // opts: { day, idx, locale, answers } where answers is an array of 8 ints
  // (0-3), indexed by the question's canonical position. Returns the raw
  // "2.5.12.en.03210123" string (without the leading "?c=").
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
  // malformed in any way: unknown version, day isn't a plain positive
  // integer, locale isn't one of the three supported locales, code isn't
  // exactly 8 chars each in 0-3.
  //
  // idx is null for a v1 link, which carried no index. The caller must then
  // fall back to resolving by day, accepting that a v1 link made before a
  // pool change resolves to whatever that day maps to now.
  function decode(raw) {
    if (!raw || typeof raw !== "string") return null;
    var parts = raw.split(".");
    var v = parts[0];
    if (v !== "1" && v !== "2") return null;
    if (parts.length !== (v === "2" ? 5 : 4)) return null;

    if (!/^\d+$/.test(parts[1])) return null;
    var day = parseInt(parts[1], 10);
    if (!isFinite(day) || day < 1) return null;

    var idx = null;
    if (v === "2") {
      if (!/^\d+$/.test(parts[2])) return null;
      idx = parseInt(parts[2], 10);
      if (!isFinite(idx) || idx < 0) return null;
    }

    var locale = parts[v === "2" ? 3 : 2];
    if (LOCALES.indexOf(locale) === -1) return null;
    var code = parts[v === "2" ? 4 : 3];
    if (!/^[0-3]{8}$/.test(code)) return null;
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

  Quirky.mindLink = {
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
