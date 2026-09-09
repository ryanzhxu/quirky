/* Compatibility — daily 10-question friend-overlap game.
   Author mode: answer 10 quick either/or questions about yourself, lock, get
   a challenge link. Compare mode (arriving via a link): answer the SAME 10
   questions honestly about YOURSELF (not a prediction of the friend — that
   is telepathy's game, this one is telepathy's sibling: two honest answer
   sets, scored by overlap), then reveal the compatibility percentage and
   flip into author mode for your own set.
   Requires: link.js (Quirky.compatLink), data/compatibility.js
   (Quirky.data.compatibility).

   No recordResult() here on purpose, same reasoning as wyr/pricecheck: there
   is no "tries to win" shape recordResult expects (guessCount) — answering
   for yourself and comparing overlap with a friend is not a win/loss, and a
   fabricated recordResult(true, 1) call would corrupt Wrapped's cross-app
   "first-try wins" stat. markDailyDone() still fires, so the cross-app
   streak works immediately. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily, cl = Quirky.compatLink;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Compatibility", accent: "#d946ef" });

  var APP_ID = "compatibility";
  var LIST = Quirky.data.compatibility;
  var Q_COUNT = 10;

  function curLang() {
    var l = document.documentElement.getAttribute("data-lang");
    return (Quirky.i18n && Quirky.i18n.SUPPORTED.indexOf(l) !== -1) ? l : "en";
  }

  function arraysEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  function emptyAnswers() {
    var a = []; for (var i = 0; i < Q_COUNT; i++) a.push(null); return a;
  }

  var todayKey = daily.todayKey();
  var todayDayNumber = daily.dayNumber();

  var state = Quirky.storage.get("cp:state", null);
  if (!state || state.date !== todayKey) {
    state = {
      date: todayKey,
      mode: "author",
      own: emptyAnswers(),
      ownLocked: false,
      incoming: null,
      compared: false,
      score: null
    };
  }
  var stats = Quirky.storage.get("cp:stats", {
    authored: 0, sent: 0, compared: 0, bestPct: null, avgNum: 0, avgDen: 0
  });

  function saveState() { Quirky.storage.set("cp:state", state); }
  function saveStats() { Quirky.storage.set("cp:stats", stats); }

  // ---- set resolution --------------------------------------------------------
  function boardForDay(day, idx) {
    if (idx !== null && idx !== undefined && LIST[idx]) return LIST[idx];
    if (day === todayDayNumber) return daily.pickDaily(LIST, "compatibility");
    return daily.pickDaily(LIST, "compatibility", cl.dateForDay(day));
  }
  // Index of today's own set, so a link we build can carry it.
  var todayIdx = LIST.indexOf(daily.pickDaily(LIST, "compatibility"));

  // ---- process an incoming challenge link, if any ---------------------------
  // Must run before ctx/board are resolved, since it can flip the mode.
  (function processIncoming() {
    var raw = cl.fromLocation();
    if (raw === null) return;
    cl.clearFromLocation();
    var decoded = cl.decode(raw);
    if (!decoded) { ui.toast(t("cp.badLink")); return; }

    // Opening the exact link you built yourself today — show your own
    // sealed board instead of turning it into a comparison against yourself.
    if (state.ownLocked && state.mode === "author" && state.own &&
        decoded.day === todayDayNumber && decoded.locale === curLang() &&
        arraysEqual(state.own, decoded.answers)) {
      ui.toast(t("cp.ownLink"));
      return;
    }

    state.mode = "compare";
    state.incoming = { code: raw, day: decoded.day, idx: decoded.idx, locale: decoded.locale };
    state.own = emptyAnswers();
    state.compared = false;
    state.score = null;
    saveState();
  })();

  // ---- effective context for this session ------------------------------------
  function computeCtx() {
    if (state.mode === "compare" && state.incoming) {
      return { day: state.incoming.day, idx: state.incoming.idx, locale: state.incoming.locale };
    }
    return { day: todayDayNumber, idx: todayIdx, locale: curLang() };
  }

  function verdictKey(score) {
    if (score === Q_COUNT) return "cp.verdictTwin";
    if (score >= 8) return "cp.verdictClose";
    if (score >= 5) return "cp.verdictSplit";
    return "cp.verdictOpposite";
  }

  // ---- rendering ---------------------------------------------------------------
  function render() {
    var ctx = computeCtx();
    var board = boardForDay(ctx.day, ctx.idx);
    var entry = board[ctx.locale] || board.en;
    var QS = entry.qs;

    document.getElementById("puzzle-no").textContent = t("cp.puzzleNo").replace("{n}", String(ctx.day));
    document.getElementById("cp-banner").classList.toggle("hidden", state.mode !== "compare");

    var noteEl = document.getElementById("locale-note");
    if (state.mode === "compare" && ctx.locale !== curLang()) {
      var nativeName = (Quirky.i18n && Quirky.i18n.NATIVE[ctx.locale]) || ctx.locale;
      noteEl.textContent = t("cp.localeNote").replace("{locale}", nativeName);
      noteEl.classList.remove("hidden");
    } else {
      noteEl.classList.add("hidden");
    }

    var locked = state.mode === "compare" ? state.compared : state.ownLocked;

    document.getElementById("cp-instr").textContent = state.mode === "compare" ? t("cp.instrCompare") : t("cp.instrAuthor");

    var filled = state.own.filter(function (a) { return a !== null; }).length;
    document.getElementById("cp-progress-bar").style.width = Math.round(filled / Q_COUNT * 100) + "%";
    document.getElementById("cp-progress-label").textContent = t("cp.progress").replace("{n}", String(filled));

    var host = document.getElementById("cp-questions");
    host.innerHTML = "";
    QS.forEach(function (item, qi) {
      var qCard = el("div", { class: "cp-q" + (locked ? " locked" : ""), "data-idx": String(qi) }, [
        el("p", { class: "cp-q-text", text: (qi + 1) + ". " + item.q })
      ]);
      var optsWrap = el("div", { class: "cp-opts" });
      item.opts.forEach(function (optText, oi) {
        var isSel = state.own[qi] === oi;
        var attrs = {
          class: "cp-opt" + (isSel ? " sel" : ""),
          type: "button",
          "data-qi": String(qi), "data-oi": String(oi),
          "aria-pressed": String(isSel),
          text: optText
        };
        if (locked) attrs.disabled = "disabled";
        optsWrap.appendChild(el("button", attrs));
      });
      qCard.appendChild(optsWrap);
      host.appendChild(qCard);
    });

    var btn = document.getElementById("btn-primary");
    btn.textContent = state.mode === "compare" ? t("cp.compare") : t("cp.lock");
    btn.classList.toggle("hidden", locked);
    btn.disabled = filled < Q_COUNT;

    if (locked) renderEnd(ctx, entry, QS);
    else document.getElementById("endgame").classList.add("hidden");
  }

  // ---- interaction: tap an option -----------------------------------------------
  document.getElementById("cp-questions").addEventListener("click", function (e) {
    var optBtn = e.target.closest(".cp-opt");
    if (!optBtn || optBtn.disabled) return;
    var qi = parseInt(optBtn.getAttribute("data-qi"), 10);
    var oi = parseInt(optBtn.getAttribute("data-oi"), 10);
    var locked = state.mode === "compare" ? state.compared : state.ownLocked;
    if (locked) return;
    state.own[qi] = oi;
    saveState();
    render();
  });

  document.getElementById("btn-primary").addEventListener("click", function () {
    if (state.mode === "compare") {
      if (state.compared || state.own.indexOf(null) !== -1) return;
      doCompare();
    } else {
      if (state.ownLocked || state.own.indexOf(null) !== -1) return;
      doLock();
    }
  });

  function doLock() {
    state.ownLocked = true;
    saveState();
    Quirky.storage.markDailyDone(APP_ID);
    stats.authored++;
    saveStats();
    Quirky.analytics.track("cp_lock", { day: todayDayNumber, locale: curLang() });
    render();
  }

  function doCompare() {
    var decoded = cl.decode(state.incoming.code);
    if (!decoded) { ui.toast(t("cp.badLink")); return; } // defensive; shouldn't happen
    var score = 0;
    for (var i = 0; i < Q_COUNT; i++) if (state.own[i] === decoded.answers[i]) score++;
    state.compared = true;
    state.score = score;
    saveState();
    Quirky.storage.markDailyDone(APP_ID);
    var pct = score * 10;
    if (stats.bestPct === null || pct > stats.bestPct) stats.bestPct = pct;
    stats.avgNum = (stats.avgNum || 0) + pct;
    stats.avgDen = (stats.avgDen || 0) + 1;
    stats.compared++;
    saveStats();
    Quirky.analytics.track("cp_compare", { pct: pct, day: state.incoming.day, locale: state.incoming.locale });
    render();
  }

  function doFlip() {
    state.mode = "author";
    saveState();
    render();
  }

  // ---- endgame ------------------------------------------------------------------
  function renderEnd(ctx, entry, QS) {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");

    var emoji = document.getElementById("end-emoji");
    var title = document.getElementById("end-title");
    var sub = document.getElementById("end-sub");
    var resultsEl = document.getElementById("cp-results");
    var flipBtn = document.getElementById("btn-flip");
    var shareBtn = document.getElementById("btn-share");

    if (state.mode === "compare" && state.compared) {
      var pct = state.score * 10;
      emoji.textContent = "💘";
      title.textContent = t("cp.scoreTitle").replace("{pct}", String(pct));
      sub.textContent = t(verdictKey(state.score));

      var decoded = cl.decode(state.incoming.code);
      var answers = decoded ? decoded.answers : [];
      resultsEl.innerHTML = "";
      QS.forEach(function (item, qi) {
        var match = state.own[qi] === answers[qi];
        var row = el("div", { class: "cp-result-row" + (match ? " ok" : " miss") }, [
          el("span", { class: "cp-result-mark", text: match ? "✓" : "✗" })
        ]);
        var text = match
          ? item.opts[answers[qi]]
          : t("cp.resultMiss").replace("{you}", item.opts[state.own[qi]]).replace("{them}", item.opts[answers[qi]]);
        row.appendChild(el("span", { class: "cp-result-text", text: text }));
        resultsEl.appendChild(row);
      });
      resultsEl.classList.remove("hidden");

      flipBtn.classList.remove("hidden");
      if (!state.ownLocked) {
        flipBtn.textContent = t("cp.flip");
        flipBtn.onclick = doFlip;
      } else {
        flipBtn.textContent = t("cp.shareOwnLink");
        flipBtn.onclick = shareOwn;
      }
      shareBtn.classList.remove("hidden");
      shareBtn.textContent = t("cp.shareScore");
      shareBtn.onclick = shareScore;
    } else {
      emoji.textContent = "💘";
      title.textContent = t("cp.sealedTitle");
      sub.textContent = t("cp.sealedSub");
      resultsEl.classList.add("hidden");

      flipBtn.classList.remove("hidden");
      flipBtn.textContent = t("cp.challenge");
      flipBtn.onclick = shareOwn;
      shareBtn.classList.add("hidden");
    }

    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  // ---- share --------------------------------------------------------------------
  function buildOwnChallengeUrl() {
    var base = Quirky.share.siteUrl("apps/compatibility/index.html");
    return cl.encodeUrl(base, { day: todayDayNumber, idx: todayIdx, locale: curLang(), answers: state.own });
  }

  function shareOwn() {
    var url = buildOwnChallengeUrl();
    var text = t("cp.shareAuthorText").replace("{n}", String(todayDayNumber));
    Quirky.share.shareResult({ title: "Compatibility", text: text, url: url });
    stats.sent++;
    saveStats();
    Quirky.analytics.track("cp_share", { kind: "author" });
  }

  function shareScore() {
    var n = state.incoming ? state.incoming.day : todayDayNumber;
    var pct = state.score * 10;
    var text = t("cp.shareScoreText").replace("{n}", String(n)).replace("{pct}", String(pct));
    var url = state.ownLocked ? buildOwnChallengeUrl() : Quirky.share.siteUrl("");
    Quirky.share.shareResult({ title: "Compatibility", text: text, url: url });
    Quirky.analytics.track("cp_share", { kind: "score", pct: pct });
  }

  document.getElementById("btn-card").addEventListener("click", function () {
    var ctx = computeCtx();
    var data;
    if (state.mode === "compare" && state.compared) {
      var decoded = cl.decode(state.incoming.code);
      var answers = decoded ? decoded.answers : [];
      var grid = "";
      var pct = state.score * 10;
      for (var i = 0; i < Q_COUNT; i++) grid += (state.own[i] === answers[i]) ? "🟩" : "⬛";
      data = {
        title: pct + "% — " + t(verdictKey(state.score)),
        grid: grid,
        chips: [t(verdictKey(state.score))]
      };
    } else {
      data = {
        title: t("cp.sealedTitle"),
        grid: "🟪🟪🟪🟪🟪🟪🟪🟪🟪🟪",
        chips: [t("cp.sealedChip")]
      };
    }
    Quirky.share.resultCard({
      accent: "#d946ef", emoji: "💘",
      kicker: "Compatibility #" + ctx.day,
      title: data.title, grid: data.grid, chips: data.chips,
      file: "quirky-compatibility"
    });
    Quirky.analytics.track("cp_share", { kind: "card" });
  });

  // ---- modals -------------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("cp.helpTitle"),
      body: "<p>" + t("cp.help1") + "</p><ul class='dim'><li>" + t("cp.help2") + "</li><li>" + t("cp.help3") + "</li></ul>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var avg = stats.avgDen ? Math.round(stats.avgNum / stats.avgDen) : null;
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(stats.authored, t("cp.authored")),
        statBox(stats.sent, t("cp.sent")),
        statBox(stats.compared, t("cp.comparedStat")),
        statBox(stats.bestPct === null ? "–" : stats.bestPct + "%", t("cp.best")),
        statBox(avg === null ? "–" : avg + "%", t("cp.avgKnown"))
      ])
    ]);
    ui.modal({ title: t("cp.statsTitle"), body: body });
  });
  function statBox(num, label) {
    return el("span", { class: "stat" }, [el("div", { class: "num", text: String(num) }), el("div", { class: "lab", text: label })]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });

  render();
  Quirky.analytics.track("cp_start", { day: computeCtx().day, locale: computeCtx().locale, mode: state.mode });
})();
