/* Quirky — anonymous product analytics + event beacon.
   Emits usage events (which app opened, results, shares, errors) tagged with an
   anonymous on-device id, to /track (a Cloudflare Pages Function that counts traffic
   and, if configured, forwards to a log sink). No names, no personal data. */
(function () {
  "use strict";
  window.Orbit = window.Orbit || {};

  function uid() {
    var v = null;
    try { v = Orbit.storage ? Orbit.storage.get("uid", null) : null; } catch (e) {}
    if (!v) {
      v = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
          : "u-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      try { if (Orbit.storage) Orbit.storage.set("uid", v); } catch (e) {}
    }
    return v;
  }

  function appId() {
    var m = location.pathname.match(/\/apps\/([a-z0-9]+)\//);
    return m ? m[1] : "hub";
  }

  var ENDPOINT = "/track";

  function send(payload) {
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) { navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" })); return; }
      fetch(ENDPOINT, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "application/json" } });
    } catch (e) { if (Orbit.log) Orbit.log.warn("analytics", "beacon failed", e.message); }
  }

  function track(name, props) {
    var ev = { uid: uid(), app: appId(), event: name, props: props || {}, path: location.pathname, ts: Date.now() };
    if (Orbit.config && Orbit.config.DEBUG && window.console && console.debug) console.debug("[quirky event]", ev);
    send(ev);
  }
  function pageview() { track("open"); }

  Orbit.analytics = { track: track, pageview: pageview, uid: uid };

  if (document.readyState === "complete") pageview();
  else window.addEventListener("load", pageview);

  // report uncaught errors as events too, so "issues encountered" show up per user/app
  window.addEventListener("error", function (e) {
    track("error", { message: String(e.message || "").slice(0, 300), at: (e.filename || "") + ":" + (e.lineno || "") });
  });
})();
