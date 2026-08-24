/* Quirky hub — chrome + cross-app daily streak strip. */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "./", accent: "#8b5cf6" });

  var DAILY = [
    { id: "cosmic", name: "Cosmic", href: "apps/cosmic/index.html", emoji: "🌙" },
    { id: "greatcircle", name: "Great Circle", href: "apps/greatcircle/index.html", emoji: "✈️" },
    { id: "tickertape", name: "Ticker Tape", href: "apps/tickertape/index.html", emoji: "📈" },
    { id: "skyline", name: "Skyline", href: "apps/skyline/index.html", emoji: "🌆" },
    { id: "connections", name: "Connections", href: "apps/connections/index.html", emoji: "🧩" },
    { id: "rankle", name: "Rankle", href: "apps/rankle/index.html", emoji: "⚖️" },
    { id: "plottwist", name: "Plot Twist", href: "apps/plottwist/index.html", emoji: "🎬" },
    { id: "babel", name: "Babel", href: "apps/babel/index.html", emoji: "🗣️" },
    { id: "rewind", name: "Rewind", href: "apps/rewind/index.html", emoji: "🕰️" },
    { id: "atlas", name: "Atlas", href: "apps/atlas/index.html", emoji: "🗺️" }
  ];

  var s = Quirky.storage.computeStreak();
  document.getElementById("streak-current").textContent = s.current;
  document.getElementById("streak-best").textContent = s.best;

  var zone = document.getElementById("streak-dailies");
  var t = function (k, fb) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : fb; };
  function renderPills() {
    zone.innerHTML = "";
    DAILY.forEach(function (d) {
      var done = s.doneToday.indexOf(d.id) !== -1;
      var nm = t("apps." + d.id + ".name", d.name);
      zone.appendChild(Quirky.ui.el("a", {
        class: "daily-pill" + (done ? " done" : ""),
        href: d.href,
        "aria-label": nm + (done ? " — done today" : " — not done today")
      }, [d.emoji + " " + nm + " " + (done ? "✓" : "·")]));
    });
  }
  renderPills();

  // "Share my day" — one combined result for all dailies (shows once ≥1 done).
  function doneCount() {
    return DAILY.filter(function (d) { return s.doneToday.indexOf(d.id) !== -1; }).length;
  }
  function shareDay() {
    var line = DAILY.map(function (d) {
      return d.emoji + (s.doneToday.indexOf(d.id) !== -1 ? "✅" : "·");
    }).join(" ");
    var text = "🎨 " + Quirky.config.BRAND + " Daily #" + Quirky.daily.dayNumber() +
      " — " + doneCount() + "/" + DAILY.length + "\n" + line +
      "\n🔥 " + s.current + t("streak.unit", "-day streak");
    Quirky.share.shareResult({
      title: Quirky.config.BRAND + " Daily",
      text: text,
      url: Quirky.share.siteUrl("")
    });
    Quirky.analytics.track("hub_share_day", { done: doneCount() });
  }
  function renderShareBtn() {
    var row = document.querySelector(".streak-strip .row");
    if (!row) return;
    var old = document.getElementById("btn-share-day");
    if (old) old.remove();
    if (doneCount() < 1) return;
    row.appendChild(Quirky.ui.el("button", {
      id: "btn-share-day",
      class: "btn btn-sm btn-ghost",
      text: t("streak.shareDay", "Share my day 📤"),
      onclick: shareDay
    }));
  }
  renderShareBtn();

  // ---- PWA install prompt ---------------------------------------------------
  // Only appears when the browser says the site is installable; dismissal is
  // remembered for 14 days. (iOS has no beforeinstallprompt — nothing shows.)
  var deferredInstall = null;
  var DISMISS_MS = 14 * 86400000;

  function renderInstallCard() {
    if (document.getElementById("install-card")) return;
    var strip = document.querySelector(".streak-strip");
    if (!strip) return;
    var card = Quirky.ui.el("section", { class: "card", id: "install-card", style: "margin:0 0 var(--space-4); padding:var(--space-3) var(--space-4); display:flex; align-items:center; gap:12px; flex-wrap:wrap" }, [
      Quirky.ui.el("span", { style: "font-size:1.6rem", "aria-hidden": "true" }, ["📲"]),
      Quirky.ui.el("span", { style: "flex:1; min-width:180px" }, [
        Quirky.ui.el("strong", { "data-i18n": "pwa.title", text: t("pwa.title", "Install Quirky") }),
        Quirky.ui.el("div", { class: "dim", style: "font-size:0.85rem", "data-i18n": "pwa.body", text: t("pwa.body", "Your daily puzzles, one tap from the home screen.") })
      ]),
      Quirky.ui.el("button", {
        class: "btn btn-primary btn-sm", "data-i18n": "pwa.install", text: t("pwa.install", "Install"),
        onclick: function () {
          if (!deferredInstall) return;
          deferredInstall.prompt();
          deferredInstall.userChoice.then(function (choice) {
            Quirky.analytics.track("hub_install", { outcome: choice.outcome });
            if (choice.outcome === "accepted") card.remove();
          });
        }
      }),
      Quirky.ui.el("button", {
        class: "btn btn-ghost btn-sm", "data-i18n": "pwa.later", text: t("pwa.later", "Later"),
        onclick: function () {
          Quirky.storage.set("installDismissedAt", Date.now());
          card.remove();
        }
      })
    ]);
    strip.parentNode.insertBefore(card, strip.nextSibling);
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredInstall = e;
    var dismissed = Quirky.storage.get("installDismissedAt", 0);
    if (Date.now() - dismissed < DISMISS_MS) return;
    renderInstallCard();
  });

  document.addEventListener("quirky:languagechange", function () { renderPills(); renderShareBtn(); });
})();
