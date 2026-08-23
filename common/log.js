/* Quirky — lightweight logger. Loads right after config.js on every page.
   Purpose: surface real problems (uncaught errors, failed storage / model / share /
   network), NOT routine gameplay. Keeps the last 60 entries in a ring buffer so you
   can dump recent context from the console when a bug is reported: Quirky.log.dump().
   Set Quirky.config.DEBUG = true to also see info-level logs. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};
  if (Quirky.log) return;

  var buf = [];
  function record(level, scope, args) {
    var entry = { t: new Date().toISOString(), level: level, scope: scope,
                  args: Array.prototype.slice.call(args) };
    buf.push(entry);
    if (buf.length > 60) buf.shift();
    return entry;
  }
  function emit(fn, level, scope, args) {
    record(level, scope, args);
    if (window.console && console[fn]) {
      try { console[fn].apply(console, ["[quirky:" + scope + "]"].concat(Array.prototype.slice.call(args))); }
      catch (e) { /* console unavailable */ }
    }
  }

  Quirky.log = {
    // Quirky.log.error("share", "canvas failed", err)
    error: function (scope) { emit("error", "error", scope, [].slice.call(arguments, 1)); },
    warn:  function (scope) { emit("warn", "warn", scope, [].slice.call(arguments, 1)); },
    info:  function (scope) {
      if (Quirky.config && Quirky.config.DEBUG) emit("info", "info", scope, [].slice.call(arguments, 1));
      else record("info", scope, [].slice.call(arguments, 1));
    },
    dump: function () { return buf.slice(); }
  };

  // The main win: catch everything that escapes, from any app, with context.
  window.addEventListener("error", function (ev) {
    Quirky.log.error("uncaught", ev.message,
      (ev.filename || "") + ":" + (ev.lineno || "") + ":" + (ev.colno || ""),
      ev.error && ev.error.stack ? ev.error.stack : "");
  });
  window.addEventListener("unhandledrejection", function (ev) {
    var r = ev.reason;
    Quirky.log.error("promise", r && (r.stack || r.message) ? (r.stack || r.message) : r);
  });
})();
