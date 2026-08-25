/* Quirky Wrapped — a monthly recap mined ENTIRELY from existing localStorage
   history. No new data is collected, no numbers are invented or projected.
   Every stat on screen is a real, honestly-labelled count derived from
   Quirky.storage.getDailyLog() and the per-game stats: keys.
   The only key this app ever writes is wr:seen:<month> (see markSeen()). */
(function () {
  "use strict";
  var el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Wrapped", accent: "#fbbf24" });
  Quirky.analytics.track("wr_open");

  var TOTAL_SLIDES = 5;
  var ACCENT = "#fbbf24";
  var UNLOCK_MIN = 3; // activeDays threshold for the recap to unlock

  var PERSONA_EMOJI = {
    cartographer: "🗺️",
    decoder: "🔍",
    gambler: "🎰",
    critic: "💅",
    mindreader: "🔮",
    puzzler: "🧩",
    stargazer: "🌠",
    regular: "🎮"
  };
  var PERSONA_GEO = ["greatcircle", "atlas", "skyline", "freehand"];
  var PERSONA_MEDIA = ["plottwist", "babel", "stargaze", "tickertape"];
  var PERSONA_PUZZLE = ["connections", "rankle", "rewind"];

  function personaFor(appId) {
    if (!appId) return "regular";
    if (PERSONA_GEO.indexOf(appId) !== -1) return "cartographer";
    if (PERSONA_MEDIA.indexOf(appId) !== -1) return "decoder";
    if (appId === "push") return "gambler";
    if (appId === "takes") return "critic";
    if (appId === "telepathy") return "mindreader";
    if (PERSONA_PUZZLE.indexOf(appId) !== -1) return "puzzler";
    if (appId === "cosmic") return "stargazer";
    return "regular";
  }

  function n(v) { return (v || 0).toLocaleString(); }

  function appMeta(id) {
    var list = Quirky.apps || [];
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; }
    return null;
  }
  function appName(id) {
    var m = appMeta(id);
    return t("apps." + id + ".name") || (m ? m.name : id);
  }

  // ---- Date-string arithmetic (no epoch-ms diffing, so DST never bites) ----
  function nextDayKey(key) {
    var p = key.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    d.setDate(d.getDate() + 1);
    return Quirky.daily.todayKey(d);
  }
  function longestRun(sortedKeys) {
    if (!sortedKeys.length) return 0;
    var best = 1, run = 1;
    for (var i = 1; i < sortedKeys.length; i++) {
      run = (nextDayKey(sortedKeys[i - 1]) === sortedKeys[i]) ? run + 1 : 1;
      if (run > best) best = run;
    }
    return best;
  }

  function prevMonthKey() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() - 1;
    if (m < 0) { m = 11; y--; }
    var mm = String(m + 1); if (mm.length < 2) mm = "0" + mm;
    return y + "-" + mm;
  }
  function monthsInLog() {
    var log = Quirky.storage.getDailyLog();
    var set = {};
    Object.keys(log).forEach(function (k) { set[k.slice(0, 7)] = 1; });
    return Object.keys(set).sort().reverse();
  }

  var LOCALE_TAG = { "en": "en-US", "zh-hk": "zh-Hant-HK", "zh-cn": "zh-Hans-CN" };
  function monthLabel(ym, opts) {
    var parts = ym.split("-");
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
    var loc = (Quirky.i18n && Quirky.i18n.current) || "en";
    try {
      return new Intl.DateTimeFormat(LOCALE_TAG[loc] || "en-US", opts || { month: "long", year: "numeric" }).format(d);
    } catch (e) { return ym; }
  }
  function scopeLabel(ym) { return ym === "all" ? t("wr.allTime") : monthLabel(ym); }

  // ---- Derivation: everything below reads storage, writes nothing --------
  function computeStats(scope) {
    var log = Quirky.storage.getDailyLog();
    var keys = Object.keys(log).filter(function (k) {
      return scope === "all" ? true : k.indexOf(scope) === 0;
    }).sort();

    var activeDays = keys.length, totalDone = 0, bigDays = 0, freq = {};
    keys.forEach(function (day) {
      var arr = log[day] || [];
      totalDone += arr.length;
      if (arr.length >= 10) bigDays++;
      arr.forEach(function (id) { freq[id] = (freq[id] || 0) + 1; });
    });

    var favorite = null, favCount = 0;
    Quirky.storage.DAILY_APPS.forEach(function (id) {
      var c = freq[id] || 0;
      if (c > favCount) { favCount = c; favorite = id; }
    });

    var bestStreak = longestRun(keys);

    // All-time, scope-independent (labelled as such wherever shown).
    var firstTries = 0;
    Quirky.storage.DAILY_APPS.forEach(function (id) {
      var st = Quirky.storage.loadStats(id);
      if (st && st.dist && st.dist[0]) firstTries += st.dist[0];
    });
    var tkStats = Quirky.storage.get("tk:stats", null);
    var bestTakesMatch = (tkStats && tkStats.bestMatch != null) ? tkStats.bestMatch : null;

    return {
      scope: scope, activeDays: activeDays, totalDone: totalDone, bigDays: bigDays,
      favorite: favorite, favCount: favCount, bestStreak: bestStreak,
      persona: personaFor(favorite), firstTries: firstTries, bestTakesMatch: bestTakesMatch
    };
  }

  // ---- Month selector ------------------------------------------------------
  var selEl = document.getElementById("wr-month");
  var selected = null;

  function buildMonthOptions(preserveSelected) {
    var existing = monthsInLog();
    var target = prevMonthKey();
    var options = existing.slice();
    if (options.indexOf(target) === -1) options.push(target);
    options.sort().reverse();

    selEl.innerHTML = "";
    options.forEach(function (m) { selEl.appendChild(el("option", { value: m }, [monthLabel(m)])); });
    selEl.appendChild(el("option", { value: "all" }, [t("wr.allTime")]));
    if (!preserveSelected || !selected) selected = target;
    selEl.value = selected;
  }
  selEl.addEventListener("change", function () { selected = selEl.value; enterScope(selected); });

  // ---- Locked / ready state --------------------------------------------------
  var viewLocked = document.getElementById("view-locked");
  var viewReady = document.getElementById("view-ready");

  function showLocked(stats) {
    viewReady.classList.add("hidden");
    viewLocked.classList.remove("hidden");
    var need = Math.max(1, UNLOCK_MIN - stats.activeDays);
    document.getElementById("wr-locked-body").textContent = t("wr.locked.body").replace("{n}", need);
  }

  var currentStats = null, currentYm = null, slideIdx = 0, completedFired = false;

  function showReady(stats, ym) {
    viewLocked.classList.add("hidden");
    viewReady.classList.remove("hidden");
    currentStats = stats; currentYm = ym; slideIdx = 0; completedFired = false;
    renderDots();
    renderSlide(0);
  }

  function enterScope(ym) {
    var stats = computeStats(ym);
    if (stats.activeDays < UNLOCK_MIN) showLocked(stats);
    else showReady(stats, ym);
  }

  // ---- Story slides ----------------------------------------------------------
  var dotsEl = document.getElementById("wr-dots");
  var slidesEl = document.getElementById("wr-slides");

  function renderDots() {
    dotsEl.innerHTML = "";
    for (var i = 0; i < TOTAL_SLIDES; i++) {
      dotsEl.appendChild(el("span", { class: i <= slideIdx ? "on" : "" }));
    }
  }

  function bonusLine(text) { return el("div", { class: "chip wr-bonus", text: text }); }

  function buildSlide(i, stats, ym) {
    var kicker = scopeLabel(ym).toUpperCase();
    switch (i) {
      case 0: {
        var wrap = el("div", { class: "wr-slide" }, [
          el("div", { class: "wr-emoji wr-pop", "aria-hidden": "true", text: "📅" }),
          el("div", { class: "wr-kicker", text: kicker }),
          el("div", { class: "wr-headline wr-pop", text: t("wr.s1.headline").replace("{n}", n(stats.activeDays)) }),
          el("div", { class: "wr-sub", text: t("wr.s1.sub").replace("{n}", n(stats.bestStreak)) })
        ]);
        return wrap;
      }
      case 1: {
        var children = [
          el("div", { class: "wr-emoji wr-pop", "aria-hidden": "true", text: "🎮" }),
          el("div", { class: "wr-kicker", text: kicker }),
          el("div", { class: "wr-headline wr-pop", text: t("wr.s2.headline").replace("{n}", n(stats.totalDone)) }),
          el("div", { class: "wr-sub", text: t("wr.s2.sub") })
        ];
        if (stats.bigDays > 0) children.push(bonusLine(t("wr.s2.bigDays").replace("{n}", n(stats.bigDays))));
        return el("div", { class: "wr-slide" }, children);
      }
      case 2: {
        var persona = stats.persona;
        return el("div", { class: "wr-slide" }, [
          el("div", { class: "wr-emoji wr-pop", "aria-hidden": "true", text: PERSONA_EMOJI[persona] }),
          el("div", { class: "wr-kicker", text: t("wr.s3.kicker") }),
          el("div", { class: "wr-headline wr-pop", text: t("wr.s3.favorite").replace("{game}", appName(stats.favorite)).replace("{n}", n(stats.favCount)) }),
          el("div", { class: "wr-divider", text: t("wr.s3.personaLead") }),
          el("div", { class: "wr-persona-name wr-pop", text: t("wr.persona." + persona + ".name") }),
          el("div", { class: "wr-sub", text: t("wr.persona." + persona + ".desc") })
        ]);
      }
      case 3: {
        var kids = [
          el("div", { class: "wr-emoji wr-pop", "aria-hidden": "true", text: "⚡" }),
          el("div", { class: "wr-kicker", text: t("wr.s4.kicker") }),
          el("div", { class: "wr-headline wr-pop", text: t("wr.s4.headline").replace("{n}", n(stats.firstTries)) }),
          el("div", { class: "wr-sub", text: t("wr.s4.sub") })
        ];
        if (stats.bestTakesMatch != null) kids.push(bonusLine(t("wr.s4.bestMatch").replace("{p}", stats.bestTakesMatch)));
        return el("div", { class: "wr-slide" }, kids);
      }
      case 4: {
        var p = stats.persona;
        var saveBtn = el("button", {
          class: "btn btn-primary btn-block", text: t("wr.share.btnImage"),
          onclick: function () { shareCard(stats, ym); }
        });
        var textBtn = el("button", {
          class: "btn btn-ghost btn-block", text: t("wr.share.btnText"),
          onclick: function () { shareText(stats, ym); }
        });
        return el("div", { class: "wr-slide" }, [
          el("div", { class: "wr-emoji wr-pop", "aria-hidden": "true", text: PERSONA_EMOJI[p] }),
          el("div", { class: "wr-kicker", text: t("wr.s5.kicker") }),
          el("div", { class: "wr-headline wr-pop", text: t("wr.s5.headline") }),
          el("div", { class: "wr-sub", text: t("wr.s5.sub").replace("{persona}", t("wr.persona." + p + ".name")) }),
          el("div", { class: "wr-actions" }, [saveBtn, textBtn])
        ]);
      }
    }
    return el("div", { class: "wr-slide" });
  }

  function renderSlide(i) {
    slidesEl.innerHTML = "";
    var node = buildSlide(i, currentStats, currentYm);
    node.classList.add("anim-in");
    slidesEl.appendChild(node);
  }

  function markSeen(ym) {
    Quirky.storage.set("wr:seen:" + ym, true);
    Quirky.analytics.track("wr_complete", { month: ym });
  }

  function goTo(i) {
    i = Math.max(0, Math.min(TOTAL_SLIDES - 1, i));
    slideIdx = i;
    renderDots();
    renderSlide(i);
    if (i === TOTAL_SLIDES - 1 && !completedFired) {
      completedFired = true;
      markSeen(currentYm);
    }
  }
  function next() { if (slideIdx < TOTAL_SLIDES - 1) goTo(slideIdx + 1); }
  function prev() { if (slideIdx > 0) goTo(slideIdx - 1); }

  document.getElementById("wr-tap-next").addEventListener("click", next);
  document.getElementById("wr-tap-prev").addEventListener("click", prev);
  document.getElementById("wr-skip").addEventListener("click", function () { goTo(TOTAL_SLIDES - 1); });

  document.addEventListener("keydown", function (e) {
    if (viewReady.classList.contains("hidden")) return;
    if (e.key === " " || e.key === "ArrowRight") { e.preventDefault(); next(); }
    else if (e.key === "ArrowLeft") { prev(); }
  });

  // ---- Share -------------------------------------------------------------
  function shareCard(stats, ym) {
    Quirky.analytics.track("wr_share");
    var kicker = ((t("wr.title") || "WRAPPED") + " · " + scopeLabel(ym)).toUpperCase();
    var card = Quirky.share.makeCard({
      accent: ACCENT,
      emoji: PERSONA_EMOJI[stats.persona],
      kicker: kicker,
      title: t("wr.persona." + stats.persona + ".name"),
      lines: [
        t("wr.share.line1").replace("{n}", n(stats.totalDone)),
        t("wr.share.line2").replace("{n}", n(stats.activeDays))
      ],
      chips: [appName(stats.favorite), "🔥 " + n(stats.bestStreak)]
    });
    var fname = "quirky-wrapped-" + (ym === "all" ? "alltime" : ym) + ".png";
    Quirky.share.previewCard(card, fname);
  }

  function shareText(stats, ym) {
    Quirky.analytics.track("wr_share");
    var personaName = t("wr.persona." + stats.persona + ".name");
    var text = ym === "all"
      ? t("wr.share.textAll").replace("{done}", n(stats.totalDone)).replace("{days}", n(stats.activeDays)).replace("{persona}", personaName)
      : t("wr.share.text").replace("{month}", monthLabel(ym, { month: "long" })).replace("{done}", n(stats.totalDone)).replace("{days}", n(stats.activeDays)).replace("{persona}", personaName);
    Quirky.share.shareResult({ title: personaName, text: text, url: Quirky.share.siteUrl("") });
  }

  document.addEventListener("quirky:languagechange", function () {
    buildMonthOptions(true);
    enterScope(selected);
  });

  buildMonthOptions(false);
  enterScope(selected);
})();
