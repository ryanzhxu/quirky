/* Quirky — anonymous product analytics + event beacon.
   Emits usage events (which app opened, results, shares, errors) tagged with an
   anonymous on-device id, to /track (a Cloudflare Pages Function that counts traffic
   and, if configured, forwards to a log sink). No names, no personal data. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  // QA / testing traffic exclusion: visit ?qa=1 once on a device to flag it
  // (persists in storage); ?qa=0 clears it. Capture scripts set the same flag.
  try {
    var qp = new URLSearchParams(location.search);
    if (qp.has("qa") && Quirky.storage) Quirky.storage.set("qa", qp.get("qa") !== "0");
  } catch (e) {}

  function uid() {
    var v = null;
    try { v = Quirky.storage ? Quirky.storage.get("uid", null) : null; } catch (e) {}
    if (!v) {
      v = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
          : "u-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
      try { if (Quirky.storage) Quirky.storage.set("uid", v); } catch (e) {}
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
      if (Quirky.storage && Quirky.storage.get("qa", false)) return; // testing traffic, never counted
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) { navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "application/json" })); return; }
      fetch(ENDPOINT, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "application/json" } });
    } catch (e) { if (Quirky.log) Quirky.log.warn("analytics", "beacon failed", e.message); }
  }

  function track(name, props) {
    var ev = { uid: uid(), app: appId(), event: name, props: props || {}, path: location.pathname, ts: Date.now() };
    if (Quirky.config && Quirky.config.DEBUG && window.console && console.debug) console.debug("[quirky event]", ev);
    send(ev);
  }
  // A visit carrying a puzzle link is provably a share arrival. Without this
  // those visits land in analytics as "direct" — which is exactly where
  // private shares (DMs, group chats) have always been invisible to us.
  // The param name mirrors common/link.js PARAM; it is duplicated as a literal
  // rather than read from Quirky.link because analytics.js loads on every page
  // including the hub, which does not load the link codec at all.
  function arrival() {
    try {
      return new URLSearchParams(location.search).has("p") ? { via: "share" } : {};
    } catch (e) { return {}; }
  }
  function pageview() { track("open", arrival()); }

  Quirky.analytics = { track: track, pageview: pageview, uid: uid };

  if (document.readyState === "complete") pageview();
  else window.addEventListener("load", pageview);

  // report uncaught errors as events too, so "issues encountered" show up per user/app
  window.addEventListener("error", function (e) {
    track("error", { message: String(e.message || "").slice(0, 300), at: (e.filename || "") + ":" + (e.lineno || "") });
  });
})();
