/* Orbit — ad-slot injector.
   With ADSENSE_ENABLED + a publisher ID in config.js, every .ad-slot becomes a
   responsive AdSense unit. Without one, a clean labeled placeholder keeps the
   layout stable. "Remove ads" (localStorage flag) hides all slots. */
(function () {
  "use strict";
  window.Orbit = window.Orbit || {};

  var loaderAdded = false;

  function addLoader(pub) {
    if (loaderAdded) return;
    loaderAdded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(pub);
    s.crossOrigin = "anonymous";
    document.head.appendChild(s);
  }

  function init() {
    var cfg = Orbit.config;
    var removed = Orbit.storage.get("adsRemoved", false);
    var slots = document.querySelectorAll(".ad-slot");
    slots.forEach(function (slot) {
      slot.innerHTML = "";
      if (removed) { slot.hidden = true; return; }
      slot.hidden = false;
      if (cfg.ADSENSE_ENABLED && cfg.ADSENSE_PUBLISHER_ID) {
        addLoader(cfg.ADSENSE_PUBLISHER_ID);
        var ins = document.createElement("ins");
        ins.className = "adsbygoogle";
        ins.style.display = "block";
        ins.setAttribute("data-ad-client", cfg.ADSENSE_PUBLISHER_ID);
        ins.setAttribute("data-ad-format", "auto");
        ins.setAttribute("data-full-width-responsive", "true");
        slot.appendChild(ins);
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* blocked */ }
      } else {
        slot.hidden = true;
      }
    });
  }

  Orbit.ads = { init: init, refresh: init };
})();
