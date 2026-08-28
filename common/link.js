/* Quirky — shared "play my exact puzzle" link codec for the GUESS dailies.

   Not to be confused with apps/takes/link.js and apps/telepathy/link.js.
   Those encode the challenger's OWN ANSWERS, which only works because those
   two games have no right answer. Every other daily has a correct answer, so
   an answer-carrying link would spoil the puzzle. This codec deliberately
   carries no answer payload: it says "open the board I played", nothing more.

   Format appended to the app URL: ?p=<v>.<day>.<idx>.<locale>
     v      = format version (1).
     day    = Quirky.daily.dayNumber() for the puzzle being shared. Display
              only — it is NOT how the puzzle is resolved.
     idx    = the puzzle's canonical index in the app's own dataset. This is
              the whole point of the format. pickDaily() seeded-shuffles the
              WHOLE list, so appending puzzles remaps every day->puzzle pair;
              a link that carried only <day> would silently resolve to a
              DIFFERENT puzzle after any dataset growth. Carrying the index
              makes resolution independent of pool length and of the mapping.
     locale = the dataset locale the puzzle was drawn from ("en"/"zh-tw"/
              "zh-hk"/"zh-cn"). Datasets are transcreated per locale, so a link
              must be read back against the SAME locale it was made from, never
              the visitor's UI language. zh-tw and zh-hk are both Traditional
              but are NOT interchangeable: zh-hk is Cantonese, zh-tw is Taiwan
              Mandarin.

   The param doubles as traffic instrumentation: an arrival carrying ?p= is
   provably a share arrival, not "direct". See functions/track.js.

   decode() is defensive — any structural mismatch returns null so the caller
   falls back to today's normal daily instead of crashing on a bad link. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var VERSION = 1;
  var LOCALES = ["en", "zh-tw", "zh-hk", "zh-cn"];
  var PARAM = "p";

  // opts: { day, idx, locale }. Returns the raw "1.5.12.en" string
  // (without the leading "?p=").
  function encode(opts) {
    return [VERSION, opts.day, opts.idx, opts.locale].join(".");
  }

  // Appends "?p=..." (or "&p=...") to baseUrl.
  function encodeUrl(baseUrl, opts) {
    var sep = baseUrl.indexOf("?") === -1 ? "?" : "&";
    return baseUrl + sep + PARAM + "=" + encodeURIComponent(encode(opts));
  }

  // Returns { day, idx, locale } on success, or null if raw is malformed in
  // any way: unknown version, day or idx not a plain non-negative integer,
  // locale not one of the supported locales.
  function decode(raw) {
    if (!raw || typeof raw !== "string") return null;
    var parts = raw.split(".");
    if (parts.length !== 4) return null;
    if (parseInt(parts[0], 10) !== VERSION) return null;

    var day = parts[1], idx = parts[2], locale = parts[3];
    if (!/^\d+$/.test(day) || !/^\d+$/.test(idx)) return null;
    if (LOCALES.indexOf(locale) === -1) return null;

    return { day: parseInt(day, 10), idx: parseInt(idx, 10), locale: locale };
  }

  // Reads ?p= from the current URL. Returns the raw string, or null if absent.
  function fromUrl() {
    try {
      return new URLSearchParams(window.location.search).get(PARAM);
    } catch (e) {
      return null;
    }
  }

  // Strips ?p= from the visible URL (history only, no reload) once it has
  // been consumed, so a refresh does not re-enter shared-puzzle mode and the
  // address bar stays clean for the next share.
  function strip() {
    try {
      var url = new URL(window.location.href);
      if (!url.searchParams.has(PARAM)) return;
      url.searchParams.delete(PARAM);
      var q = url.searchParams.toString();
      window.history.replaceState({}, "", url.pathname + (q ? "?" + q : ""));
    } catch (e) { /* history unavailable on file:// in some browsers */ }
  }

  // The canonical index of today's puzzle in `list`. Apps call this when
  // building a share link, so the link points at exactly what they played.
  // Returns -1 if the pick cannot be located (defensive; caller should then
  // skip offering a link rather than emit a broken one).
  function indexOfDaily(list, salt, date) {
    var pick = Quirky.daily.pickDaily(list, salt, date);
    return list.indexOf(pick);
  }

  // The one call an app needs. Given its dataset and salt, returns:
  //   { item, idx, day, shared }
  // `shared` is true when a valid incoming link resolved; false means the
  // caller got today's normal daily. An out-of-range or malformed link falls
  // back silently rather than erroring.
  function resolve(list, salt, date) {
    var incoming = decode(fromUrl());
    if (incoming && incoming.idx < list.length) {
      return {
        item: list[incoming.idx],
        idx: incoming.idx,
        day: incoming.day,
        locale: incoming.locale,
        shared: true
      };
    }
    var idx = indexOfDaily(list, salt, date);
    return {
      item: idx === -1 ? null : list[idx],
      idx: idx,
      day: Quirky.daily.dayNumber(date),
      locale: null,
      shared: false
    };
  }

  Quirky.link = {
    PARAM: PARAM,
    encode: encode,
    encodeUrl: encodeUrl,
    decode: decode,
    fromUrl: fromUrl,
    strip: strip,
    indexOfDaily: indexOfDaily,
    resolve: resolve
  };
})();
