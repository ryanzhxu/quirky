/* Telepathy — daily 8-question friend-prediction game.
   Author mode: answer 8 personal questions about yourself, lock, get a
   challenge link. Guess mode (arriving via a link): predict a friend's
   answers, reveal your score, then flip into author mode for your own set.
   Requires: link.js (Quirky.mindLink), data/telepathy.js (Quirky.data.telepathy). */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily, ml = Quirky.mindLink;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Telepathy", accent: "#c084fc" });

  var APP_ID = "telepathy";
  var LIST = Quirky.data.telepathy;

  function curLang() {
    var l = document.documentElement.getAttribute("data-lang");
    return (Quirky.i18n && Quirky.i18n.SUPPORTED.indexOf(l) !== -1) ? l : "en";
  }

  function arraysEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  var todayKey = daily.todayKey();
  var todayDayNumber = daily.dayNumber();

  var state = Quirky.storage.get("tp:state", null);
  if (!state || state.date !== todayKey) {
    state = {
      date: todayKey,
      mode: "author",
      own: [null, null, null, null, null, null, null, null],
      ownLocked: false,
      incoming: null,
      guesses: [null, null, null, null, null, null, null, null],
      revealed: false,
      score: null
    };
  }
  var stats = Quirky.storage.get("tp:stats", {
    authored: 0, sent: 0, received: 0, bestKnown: null, avgNum: 0, avgDen: 0
  });

  function saveState() { Quirky.storage.set("tp:state", state); }
  function saveStats() { Quirky.storage.set("tp:stats", stats); }

  // ---- set resolution --------------------------------------------------------
  // A v2 link carries the set's index, so resolution never depends on the
  // pool's length: that is the whole point of v2 (see link.js). Only fall
  // back to the day-based pick for a v1 link or for our own daily.
  function boardForDay(day, idx) {
    if (idx !== null && idx !== undefined && LIST[idx]) return LIST[idx];
    if (day === todayDayNumber) return daily.pickDaily(LIST, "telepathy");
    return daily.pickDaily(LIST, "telepathy", ml.dateForDay(day));
  }
  // Index of today's own set, so a link we build can carry it.
  var todayIdx = LIST.indexOf(daily.pickDaily(LIST, "telepathy"));

  // ---- process an incoming challenge link, if any ---------------------------
  // Must run before ctx/board are resolved, since it can flip the mode.
  (function processIncoming() {
    var raw = ml.fromLocation();
    if (raw === null) return;
    ml.clearFromLocation();
    var decoded = ml.decode(raw);
    if (!decoded) { ui.toast(t("tp.badLink")); return; }

    // Opening the exact link you built yourself today — show your own
    // sealed board instead of turning it into a "guess" against yourself.
    if (state.ownLocked && state.own && decoded.day === todayDayNumber &&
        decoded.locale === curLang() && arraysEqual(state.own, decoded.answers)) {
      ui.toast(t("tp.ownLink"));
      return;
    }

    state.mode = "guess";
    state.incoming = { code: raw, day: decoded.day, idx: decoded.idx, locale: decoded.locale };
    state.guesses = [null, null, null, null, null, null, null, null];
    state.revealed = false;
    state.score = null;
    saveState();
    stats.received++;
    saveStats();
  })();

  // ---- effective context for this session ------------------------------------
  function computeCtx() {
    if (state.mode === "guess" && state.incoming) {
      // state.incoming.idx is undefined for a session saved before v2.
      var inIdx = state.incoming.idx === undefined ? null : state.incoming.idx;
      return { day: state.incoming.day, idx: inIdx, locale: state.incoming.locale };
    }
    return { day: todayDayNumber, idx: todayIdx, locale: curLang() };
  }

  function verdictKey(score) {
    if (score === 8) return "tp.verdictPsychic";
    if (score >= 6) return "tp.verdictClose";
    if (score >= 4) return "tp.verdictAcquainted";
    return "tp.verdictStrangers";
  }

  // ---- rendering ---------------------------------------------------------------
  function render() {
    var ctx = computeCtx();
    var board = boardForDay(ctx.day, ctx.idx);
    var entry = board[ctx.locale] || board.en;
    var QS = entry.qs;

    document.getElementById("puzzle-no").textContent = t("tp.puzzleNo").replace("{n}", String(ctx.day));
    document.getElementById("tp-banner").classList.toggle("hidden", state.mode !== "guess");

    var noteEl = document.getElementById("locale-note");
    if (state.mode === "guess" && ctx.locale !== curLang()) {
      var nativeName = (Quirky.i18n && Quirky.i18n.NATIVE[ctx.locale]) || ctx.locale;
      noteEl.textContent = t("tp.localeNote").replace("{locale}", nativeName);
      noteEl.classList.remove("hidden");
    } else {
      noteEl.classList.add("hidden");
    }

    var answers = state.mode === "guess" ? state.guesses : state.own;
    var locked = state.mode === "guess" ? state.revealed : state.ownLocked;

    document.getElementById("tp-instr").textContent = state.mode === "guess" ? t("tp.instrGuess") : t("tp.instrAuthor");

    var filled = answers.filter(function (a) { return a !== null; }).length;
    document.getElementById("tp-progress-bar").style.width = Math.round(filled / 8 * 100) + "%";
    document.getElementById("tp-progress-label").textContent = t("tp.progress").replace("{n}", String(filled));

    var host = document.getElementById("tp-questions");
    host.innerHTML = "";
    QS.forEach(function (item, qi) {
      var qCard = el("div", { class: "tp-q" + (locked ? " locked" : ""), "data-idx": String(qi) }, [
        el("p", { class: "tp-q-text", text: (qi + 1) + ". " + item.q })
      ]);
      var optsWrap = el("div", { class: "tp-opts" });
      item.opts.forEach(function (optText, oi) {
        var isSel = answers[qi] === oi;
        var attrs = {
          class: "tp-opt" + (isSel ? " sel" : ""),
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
    btn.textContent = state.mode === "guess" ? t("tp.reveal") : t("tp.lock");
    btn.classList.toggle("hidden", locked);
    btn.disabled = filled < 8;

    if (locked) renderEnd(ctx, entry, QS);
    else document.getElementById("endgame").classList.add("hidden");
  }

  // ---- interaction: tap an option -----------------------------------------------
  document.getElementById("tp-questions").addEventListener("click", function (e) {
    var optBtn = e.target.closest(".tp-opt");
    if (!optBtn || optBtn.disabled) return;
    var qi = parseInt(optBtn.getAttribute("data-qi"), 10);
    var oi = parseInt(optBtn.getAttribute("data-oi"), 10);
    if (state.mode === "guess") {
      if (state.revealed) return;
      state.guesses[qi] = oi;
    } else {
      if (state.ownLocked) return;
      state.own[qi] = oi;
    }
    saveState();
    render();
  });

  document.getElementById("btn-primary").addEventListener("click", function () {
    if (state.mode === "guess") {
      if (state.revealed || state.guesses.indexOf(null) !== -1) return;
      doReveal();
    } else {
      if (state.ownLocked || state.own.indexOf(null) !== -1) return;
      doLock();
    }
  });

  function doLock() {
    state.ownLocked = true;
    saveState();
    Quirky.storage.recordResult(APP_ID, true, 1);
    Quirky.storage.markDailyDone(APP_ID);
    stats.authored++;
    saveStats();
    Quirky.analytics.track("tp_lock", { day: todayDayNumber, locale: curLang() });
    render();
  }

  function doReveal() {
    var decoded = ml.decode(state.incoming.code);
    if (!decoded) { ui.toast(t("tp.badLink")); return; } // defensive; shouldn't happen
    var score = 0;
    for (var i = 0; i < 8; i++) if (state.guesses[i] === decoded.answers[i]) score++;
    state.revealed = true;
    state.score = score;
    saveState();
    Quirky.storage.markDailyDone(APP_ID);
    if (stats.bestKnown === null || score > stats.bestKnown) stats.bestKnown = score;
    stats.avgNum = (stats.avgNum || 0) + score;
    stats.avgDen = (stats.avgDen || 0) + 1;
    saveStats();
    Quirky.analytics.track("tp_reveal", { score: score, day: state.incoming.day, locale: state.incoming.locale });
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
    var resultsEl = document.getElementById("tp-results");
    var flipBtn = document.getElementById("btn-flip");
    var shareBtn = document.getElementById("btn-share");

    if (state.mode === "guess" && state.revealed) {
      emoji.textContent = "🧠";
      title.textContent = t("tp.scoreTitle").replace("{n}", String(state.score));
      sub.textContent = t(verdictKey(state.score));

      var decoded = ml.decode(state.incoming.code);
      var answers = decoded ? decoded.answers : [];
      resultsEl.innerHTML = "";
      QS.forEach(function (item, qi) {
        var correct = state.guesses[qi] === answers[qi];
        var row = el("div", { class: "tp-result-row" + (correct ? " ok" : " miss") }, [
          el("span", { class: "tp-result-mark", text: correct ? "✓" : "✗" })
        ]);
        var text = correct
          ? item.opts[answers[qi]]
          : t("tp.resultMiss").replace("{you}", item.opts[state.guesses[qi]]).replace("{them}", item.opts[answers[qi]]);
        row.appendChild(el("span", { class: "tp-result-text", text: text }));
        resultsEl.appendChild(row);
      });
      resultsEl.classList.remove("hidden");

      flipBtn.classList.remove("hidden");
      if (!state.ownLocked) {
        flipBtn.textContent = t("tp.flip");
        flipBtn.onclick = doFlip;
      } else {
        flipBtn.textContent = t("tp.shareOwnLink");
        flipBtn.onclick = shareOwn;
      }
      shareBtn.classList.remove("hidden");
      shareBtn.textContent = t("tp.shareScore");
      shareBtn.onclick = shareScore;
    } else {
      emoji.textContent = "🧠";
      title.textContent = t("tp.sealedTitle");
      sub.textContent = t("tp.sealedSub");
      resultsEl.classList.add("hidden");

      flipBtn.classList.remove("hidden");
      flipBtn.textContent = t("tp.challenge");
      flipBtn.onclick = shareOwn;
      shareBtn.classList.add("hidden");
    }

    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  // ---- share --------------------------------------------------------------------
  function buildOwnChallengeUrl() {
    var base = Quirky.share.siteUrl("apps/telepathy/index.html");
    return ml.encodeUrl(base, { day: todayDayNumber, idx: todayIdx, locale: curLang(), answers: state.own });
  }

  function shareOwn() {
    var url = buildOwnChallengeUrl();
    var text = t("tp.shareAuthorText").replace("{n}", String(todayDayNumber));
    Quirky.share.shareResult({ title: "Telepathy", text: text, url: url });
    stats.sent++;
    saveStats();
    Quirky.analytics.track("tp_share", { kind: "author" });
  }

  function shareScore() {
    var n = state.incoming ? state.incoming.day : todayDayNumber;
    var text = t("tp.shareScoreText").replace("{n}", String(n)).replace("{score}", String(state.score));
    var url = state.ownLocked ? buildOwnChallengeUrl() : Quirky.share.siteUrl("");
    Quirky.share.shareResult({ title: "Telepathy", text: text, url: url });
    Quirky.analytics.track("tp_share", { kind: "score", score: state.score });
  }

  document.getElementById("btn-card").addEventListener("click", function () {
    var ctx = computeCtx();
    var data;
    if (state.mode === "guess" && state.revealed) {
      var decoded = ml.decode(state.incoming.code);
      var answers = decoded ? decoded.answers : [];
      var grid = "";
      for (var i = 0; i < 8; i++) grid += (state.guesses[i] === answers[i]) ? "🟩" : "⬛";
      data = {
        title: state.score + "/8 — " + t(verdictKey(state.score)),
        grid: grid,
        chips: [t(verdictKey(state.score))]
      };
    } else {
      data = {
        title: t("tp.sealedTitle"),
        grid: "🟩🟩🟩🟩🟩🟩🟩🟩",
        chips: [t("tp.sealedChip")]
      };
    }
    Quirky.share.resultCard({
      accent: "#c084fc", emoji: "🧠",
      kicker: "Telepathy #" + ctx.day,
      title: data.title, grid: data.grid, chips: data.chips,
      file: "quirky-telepathy"
    });
    Quirky.analytics.track("tp_share", { kind: "card" });
  });

  // ---- modals -------------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("tp.helpTitle"),
      body: "<p>" + t("tp.help1") + "</p><ul class='dim'><li>" + t("tp.help2") + "</li><li>" + t("tp.help3") + "</li></ul>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var avg = stats.avgDen ? (stats.avgNum / stats.avgDen).toFixed(1) : "–";
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(stats.authored, t("tp.authored")),
        statBox(stats.sent, t("tp.sent")),
        statBox(stats.received, t("tp.received")),
        statBox(stats.bestKnown === null ? "–" : stats.bestKnown + "/8", t("tp.best")),
        statBox(avg === "–" ? "–" : avg + "/8", t("tp.avgKnown"))
      ])
    ]);
    ui.modal({ title: t("tp.statsTitle"), body: body });
  });
  function statBox(num, label) {
    return el("span", { class: "stat" }, [el("div", { class: "num", text: String(num) }), el("div", { class: "lab", text: label })]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });

  render();
  Quirky.analytics.track("tp_start", { day: computeCtx().day, locale: computeCtx().locale, mode: state.mode });
})();
