/* Quirky hub — today's lineup, your games, the catalog.
   The hub's job is to express TODAY, not to dump the registry. A stranger
   should see three games to play, not a scoreboard of what they haven't done;
   a returning player should see their own games above the fold.
   Everything here derives from Quirky.apps + existing storage — no new state. */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "./", accent: "#8b5cf6" });

  var el = Quirky.ui.el;
  var t = function (k, fb) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : fb; };

  var APPS = Quirky.apps || [];
  var DAILIES = APPS.filter(function (a) { return a.daily; });
  var byId = {};
  APPS.forEach(function (a) { byId[a.id] = a; });

  function nameOf(a) { return t("apps." + a.id + ".name", a.name); }
  function hookOf(a) { return t("apps." + a.id + ".hook", a.hook); }
  function hrefOf(a) { return a.dir + "index.html"; }

  var s = Quirky.storage.computeStreak();

  // ---- First visit ----------------------------------------------------------
  // A stranger has no streak to be proud of and no badges to have earned, so
  // showing them is showing a wall of zeros. Any app state at all counts as
  // history; keys written merely by loading the page (lang/uid) do not.
  var VISIT_ONLY = { theme: 1, lang: 1, uid: 1, installDismissedAt: 1, adsRemoved: 1 };
  function hasHistory() {
    if (Object.keys(Quirky.storage.getDailyLog()).length) return true;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("quirky:") === 0 && !VISIT_ONLY[k.slice(7)]) return true;
      }
    } catch (e) { /* private mode — treat as first visit */ }
    return false;
  }
  var returning = hasHistory();

  // ---- Today's lineup -------------------------------------------------------
  // Three dailies, same three for everyone on the same local date, reshuffled
  // daily so all 14 rotate through the front page over roughly five days.
  function lineup() {
    var ids = DAILIES.map(function (a) { return a.id; });
    return Quirky.daily.pickDailyN(ids, "lineup", 3).map(function (id) { return byId[id]; });
  }

  function appCard(a, opts) {
    opts = opts || {};
    var done = s.doneToday.indexOf(a.id) !== -1;
    var tag = done
      ? el("span", { class: "tag-daily tag-done", text: t("hb.done", "✓ Done") })
      : el("span", { class: "tag-daily", text: t("tag.daily", "DAILY") });
    return el("a", {
      class: "card app-card" + (opts.big ? " app-card-big" : ""),
      href: hrefOf(a),
      style: "--card-accent:" + a.accent,
      onclick: function () { Quirky.analytics.track(opts.track || "hub_card_click", { id: a.id }); }
    }, [
      el("span", { class: "icon", "aria-hidden": "true", text: a.emoji }),
      el("span", { class: "meta" }, [
        el("span", { class: "name" }, [el("span", { text: nameOf(a) }), tag]),
        el("p", { class: "hook", text: hookOf(a) })
      ])
    ]);
  }

  function renderToday() {
    var zone = document.getElementById("today-zone");
    if (!zone) return;
    zone.innerHTML = "";
    var picks = lineup();
    var doneCount = picks.filter(function (a) { return s.doneToday.indexOf(a.id) !== -1; }).length;

    zone.appendChild(el("div", { class: "sec-head" }, [
      el("h2", { text: t("hb.today", "Today at Quirky") }),
      el("span", { class: "faint", text: doneCount + "/" + picks.length })
    ]));
    var grid = el("div", { class: "app-grid" });
    picks.forEach(function (a) { grid.appendChild(appCard(a, { track: "hub_lineup_click" })); });
    zone.appendChild(grid);

    if (doneCount === picks.length) {
      zone.appendChild(el("p", { class: "faint center", style: "margin-top:10px",
        text: t("hb.lineupDone", "Lineup complete. The rest of the catalog is below 👇") }));
    }
  }

  // ---- Jump back in ---------------------------------------------------------
  // The games this player actually plays, most recent first. Replaces the wall
  // of 14 pills, which asked everyone to scan the whole catalog every visit.
  function recentlyPlayed() {
    var log = Quirky.storage.getDailyLog();
    var last = {};
    Object.keys(log).sort().forEach(function (day) {
      (log[day] || []).forEach(function (id) { last[id] = day; });
    });
    return Object.keys(last)
      .filter(function (id) { return byId[id]; })
      .sort(function (a, b) { return last[a] < last[b] ? 1 : -1; })
      .slice(0, 6)
      .map(function (id) { return byId[id]; });
  }

  function renderJumpBack() {
    var zone = document.getElementById("jump-zone");
    if (!zone) return;
    var recent = returning ? recentlyPlayed() : [];
    zone.innerHTML = "";
    zone.classList.toggle("hidden", recent.length === 0);
    if (!recent.length) return;
    zone.appendChild(el("div", { class: "sec-head" }, [
      el("h2", { text: t("hb.jumpBack", "Jump back in") })
    ]));
    var row = el("div", { class: "streak-dailies" });
    recent.forEach(function (a) {
      var done = s.doneToday.indexOf(a.id) !== -1;
      row.appendChild(el("a", {
        class: "daily-pill" + (done ? " done" : ""),
        href: hrefOf(a),
        "aria-label": nameOf(a) + (done ? " — done today" : ""),
        onclick: function () { Quirky.analytics.track("hub_jump_click", { id: a.id }); }
      }, [a.emoji + " " + nameOf(a) + " " + (done ? "✓" : "·")]));
    });
    zone.appendChild(row);
  }

  // ---- NEW chips on the static catalog --------------------------------------
  var NEW_DAYS = 21;
  function markNewCards() {
    var now = new Date();
    APPS.forEach(function (a) {
      if (!a.added) return;
      var parts = a.added.split("-");
      var added = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      if ((now - added) / 86400000 > NEW_DAYS) return;
      var card = document.querySelector('.app-grid a[href="' + hrefOf(a) + '"]');
      if (!card || card.querySelector(".tag-new")) return;
      var nameEl = card.querySelector(".name");
      if (nameEl) nameEl.appendChild(el("span", { class: "tag-new", text: t("tag.new", "NEW") }));
    });
  }

  // ---- Wrapped chip ---------------------------------------------------------
  // Wrapped has no other discovery path, so surface it in the first week of a
  // month when last month actually has enough history to be worth opening.
  // Derived only — dismissal is "you viewed it", tracked by the app itself.
  function lastMonthKey() {
    var d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function renderWrappedChip() {
    var zone = document.getElementById("wrapped-zone");
    if (!zone) return;
    zone.innerHTML = "";
    zone.classList.add("hidden");
    if (!returning || new Date().getDate() > 7) return;
    var month = lastMonthKey();
    if (Quirky.storage.get("wr:seen:" + month, false)) return;
    var log = Quirky.storage.getDailyLog();
    var active = Object.keys(log).filter(function (d) { return d.indexOf(month) === 0; }).length;
    if (active < 3) return;
    zone.classList.remove("hidden");
    zone.appendChild(el("a", {
      class: "card", href: "apps/wrapped/index.html",
      style: "display:flex;align-items:center;gap:10px;padding:var(--space-3) var(--space-4);color:var(--text)",
      onclick: function () { Quirky.analytics.track("hub_wrapped_chip"); }
    }, [
      el("span", { style: "font-size:1.5rem", "aria-hidden": "true", text: "🎁" }),
      el("strong", { style: "flex:1", text: t("wr.readyChip", "Your Wrapped is ready") }),
      el("span", { class: "faint", text: "→" })
    ]));
  }

  // ---- First-run line -------------------------------------------------------
  function renderFirstRun() {
    var zone = document.getElementById("firstrun-zone");
    if (!zone) return;
    zone.innerHTML = "";
    zone.classList.toggle("hidden", returning);
    if (returning) return;
    zone.appendChild(el("p", { class: "dim center",
      text: t("hb.firstVisit", "New here? Today's lineup is 3 games, about 5 minutes.") }));
  }

  // Streak strip and badge case are for players, not strangers.
  function applyReturningVisibility() {
    var strip = document.querySelector(".streak-strip");
    if (strip) strip.classList.toggle("hidden", !returning);
  }

  // ---- Share my day ---------------------------------------------------------
  function doneCount() {
    return DAILIES.filter(function (a) { return s.doneToday.indexOf(a.id) !== -1; }).length;
  }
  function shareDay() {
    var line = DAILIES.map(function (a) {
      return a.emoji + (s.doneToday.indexOf(a.id) !== -1 ? "✅" : "·");
    }).join(" ");
    var text = "🎨 " + Quirky.config.BRAND + " Daily #" + Quirky.daily.dayNumber() +
      " — " + doneCount() + "/" + DAILIES.length + "\n" + line +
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
    row.appendChild(el("button", {
      id: "btn-share-day",
      class: "btn btn-sm btn-ghost",
      text: t("streak.shareDay", "Share my day 📤"),
      onclick: shareDay
    }));
  }

  // ---- Badge case -----------------------------------------------------------
  // Purely DERIVED from existing storage (dailyLog + per-game stats): no new
  // state is written, so badges appear retroactively and cannot corrupt saves.
  function badgeState() {
    var log = Quirky.storage.getDailyLog();
    var totalDone = 0, maxInDay = 0, playedIds = {};
    Object.keys(log).forEach(function (d) {
      totalDone += log[d].length;
      if (log[d].length > maxInDay) maxInDay = log[d].length;
      log[d].forEach(function (id) { playedIds[id] = 1; });
    });
    var anyWin = false, anyFirstTry = false;
    DAILIES.forEach(function (a) {
      var st = Quirky.storage.get("stats:" + a.id, null);
      if (st && st.wins > 0) anyWin = true;
      if (st && st.dist && st.dist[0] > 0) anyFirstTry = true;
    });
    return [
      { id: "firstWin", emoji: "🎯", on: anyWin },
      { id: "streak7", emoji: "🔥", on: s.best >= 7 },
      { id: "streak30", emoji: "🌋", on: s.best >= 30 },
      { id: "streak100", emoji: "💯", on: s.best >= 100 },
      { id: "fullHouse", emoji: "🌈", on: maxInDay >= DAILIES.length },
      { id: "allGames", emoji: "🧠", on: DAILIES.every(function (a) { return playedIds[a.id]; }) },
      { id: "fifty", emoji: "📚", on: totalDone >= 50 },
      { id: "firstTry", emoji: "⚡", on: anyFirstTry }
    ];
  }

  function renderBadges() {
    var zone = document.getElementById("badge-zone");
    if (!zone) return;
    var badges = badgeState();
    var earned = badges.filter(function (b) { return b.on; }).length;
    zone.innerHTML = "";
    zone.appendChild(el("div", { class: "row", style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px" }, [
      el("strong", {}, ["🏅 ", el("span", { "data-i18n": "badge.title", text: t("badge.title", "Badges") })]),
      el("span", { class: "faint", text: earned + "/" + badges.length })
    ]));
    var grid = el("div", { class: "badge-grid" });
    badges.forEach(function (b) {
      grid.appendChild(el("span", {
        class: "badge-chip" + (b.on ? " on" : ""),
        title: t("badge." + b.id + "Hint", ""),
        "aria-label": t("badge." + b.id, b.id) + (b.on ? "" : " (locked)")
      }, [
        el("span", { class: "be", text: b.emoji }),
        el("span", { class: "bn", "data-i18n": "badge." + b.id, text: t("badge." + b.id, b.id) })
      ]));
    });
    zone.appendChild(grid);
  }

  function renderAll() {
    document.getElementById("streak-current").textContent = s.current;
    document.getElementById("streak-best").textContent = s.best;
    renderFirstRun();
    renderWrappedChip();
    applyReturningVisibility();
    renderToday();
    renderJumpBack();
    renderShareBtn();
    renderBadges();
    markNewCards();
  }
  renderAll();

  // ---- PWA install prompt ---------------------------------------------------
  // Only appears when the browser says the site is installable; dismissal is
  // remembered for 14 days. (iOS has no beforeinstallprompt — nothing shows.)
  var deferredInstall = null;
  var DISMISS_MS = 14 * 86400000;

  function renderInstallCard() {
    if (document.getElementById("install-card")) return;
    var anchor = document.getElementById("today-zone");
    if (!anchor) return;
    var card = el("section", { class: "card", id: "install-card", style: "margin:0 0 var(--space-4); padding:var(--space-3) var(--space-4); display:flex; align-items:center; gap:12px; flex-wrap:wrap" }, [
      el("span", { style: "font-size:1.6rem", "aria-hidden": "true" }, ["📲"]),
      el("span", { style: "flex:1; min-width:180px" }, [
        el("strong", { "data-i18n": "pwa.title", text: t("pwa.title", "Install Quirky") }),
        el("div", { class: "dim", style: "font-size:0.85rem", "data-i18n": "pwa.body", text: t("pwa.body", "Your daily puzzles, one tap from the home screen.") })
      ]),
      el("button", {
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
      el("button", {
        class: "btn btn-ghost btn-sm", "data-i18n": "pwa.later", text: t("pwa.later", "Later"),
        onclick: function () {
          Quirky.storage.set("installDismissedAt", Date.now());
          card.remove();
        }
      })
    ]);
    anchor.parentNode.insertBefore(card, anchor);
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredInstall = e;
    var dismissed = Quirky.storage.get("installDismissedAt", 0);
    if (Date.now() - dismissed < DISMISS_MS) return;
    renderInstallCard();
  });

  document.addEventListener("quirky:languagechange", renderAll);
})();
