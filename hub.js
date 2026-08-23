/* Orbit hub — chrome + cross-app daily streak strip. */
(function () {
  "use strict";
  Orbit.ui.initChrome({ root: "./", accent: "#8b5cf6" });

  var DAILY = [
    { id: "cosmic", name: "Cosmic", href: "apps/cosmic/index.html", emoji: "🌙" },
    { id: "greatcircle", name: "Great Circle", href: "apps/greatcircle/index.html", emoji: "✈️" },
    { id: "tickertape", name: "Ticker Tape", href: "apps/tickertape/index.html", emoji: "📈" },
    { id: "skyline", name: "Skyline", href: "apps/skyline/index.html", emoji: "🌆" }
  ];

  var s = Orbit.storage.computeStreak();
  document.getElementById("streak-current").textContent = s.current;
  document.getElementById("streak-best").textContent = s.best;

  var zone = document.getElementById("streak-dailies");
  var t = function (k, fb) { return (window.Orbit && Orbit.i18n) ? Orbit.i18n.t(k) : fb; };
  function renderPills() {
    zone.innerHTML = "";
    DAILY.forEach(function (d) {
      var done = s.doneToday.indexOf(d.id) !== -1;
      var nm = t("apps." + d.id + ".name", d.name);
      zone.appendChild(Orbit.ui.el("a", {
        class: "daily-pill" + (done ? " done" : ""),
        href: d.href,
        "aria-label": nm + (done ? " — done today" : " — not done today")
      }, [d.emoji + " " + nm + " " + (done ? "✓" : "·")]));
    });
  }
  renderPills();
  document.addEventListener("orbit:languagechange", renderPills);
})();
