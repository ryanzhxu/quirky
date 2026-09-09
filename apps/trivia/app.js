/* Quirky — Trivia Sprint. Rapid-fire multiple-choice trivia against a 60s clock.

   Determinism: one category a day via daily.pickDaily (cycles the whole
   5-category `order` list before any repeat — same mechanism as wyr's single
   daily pick). Every question in that day's category pool is shown, in a
   seeded-shuffled order, with each question's own 4 options independently
   seeded-shuffled too — so the correct answer's on-screen position moves
   between cycles even though the pool itself repeats every 5 days. Nothing
   is selected or dropped, matching Sorter's "show them all, just reorder"
   shape: no partial pool logic to get wrong.

   Both speed AND accuracy are scored by construction, with no separate speed
   metric to fake: the 60s clock is the only limit, a correct tap advances
   immediately, and the round ends the moment either the pool is exhausted or
   the clock hits zero — so a slow player simply answers fewer questions
   before time's up, while a fast-but-wrong player racks up taps without
   racking up correct answers. */
(function () {
  "use strict";
  var daily = Quirky.daily, storage = Quirky.storage, ui = Quirky.ui, el = Quirky.ui.el;

  Quirky.ui.initChrome({ root: "../../", app: "Trivia Sprint", accent: "#f97316" });

  var APP_ID = "trivia";
  var TIME_LIMIT_MS = 60000;
  var NEXT_DELAY_OK = 260, NEXT_DELAY_BAD = 620;
  var CAT_EMOJI = { sci: "🔬", geo: "🌍", hist: "📜", space: "🪐", lang: "🔤" };
  var CAT_KEY = { sci: "tr.catSci", geo: "tr.catGeo", hist: "tr.catHist", space: "tr.catSpace", lang: "tr.catLang" };

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }
  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(field) { return (field && (field[curLang()] || field.en)) || ""; }

  // ---- Daily determinism -------------------------------------------------
  var todayKey = daily.todayKey();
  var CATS = Quirky.data.trivia.order;
  var BANK = Quirky.data.trivia.bank;

  function puzzleFor() {
    var cat = daily.pickDaily(CATS, "trivia-cat");
    var pool = BANK[cat];
    var order = daily.seededShuffle(pool, daily.hashString("trivia-q:" + todayKey));
    var questions = order.map(function (q) {
      var optOrder = daily.seededShuffle([0, 1, 2, 3], daily.hashString("trivia-opt:" + todayKey + ":" + q.id));
      return { data: q, optOrder: optOrder, correctPos: optOrder.indexOf(q.correct) };
    });
    return { cat: cat, questions: questions };
  }
  var puzzle = puzzleFor();
  var TOTAL = puzzle.questions.length;

  function tierOf(correct, total) {
    if (total > 0 && correct === total) return { emoji: "⚡", key: "tierPerfect" };
    var frac = total ? correct / total : 0;
    return frac >= 0.75 ? { emoji: "🎯", key: "tierSharp" }
      : frac >= 0.5 ? { emoji: "🙂", key: "tierSolid" }
      : frac >= 0.25 ? { emoji: "🐢", key: "tierRusty" }
      : { emoji: "📚", key: "tierStudyUp" };
  }

  // ---- State ----------------------------------------------------------------
  var state = storage.get("tr:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, done: false, correct: 0, total: TOTAL, answered: 0, timeUsedMs: 0, cleared: false, cat: puzzle.cat };
  }
  function save() { storage.set("tr:state", state); }

  var phase = state.done ? "done" : "idle"; // idle | playing | done
  var idx = 0, correctCount = 0, answeredCount = 0, shownAt = 0, startTs = 0, answering = false, timerHandle = null;

  function startRun() {
    idx = 0; correctCount = 0; answeredCount = 0;
    phase = "playing";
    startTs = performance.now();
    render();
    showQuestion();
    timerHandle = setInterval(tick, 200);
  }

  function tick() {
    if (phase !== "playing") { clearInterval(timerHandle); return; }
    var remaining = TIME_LIMIT_MS - (performance.now() - startTs);
    if (remaining <= 0) { finish(); return; }
    var elTimer = document.getElementById("tr-timer");
    if (elTimer) elTimer.textContent = Math.ceil(remaining / 1000) + "s";
  }

  function showQuestion() {
    answering = true;
    shownAt = performance.now();
    render();
  }

  function flashCard(cls) {
    var card = document.getElementById("q-card");
    card.classList.add(cls);
    setTimeout(function () { card.classList.remove(cls); }, cls === "good" ? NEXT_DELAY_OK : NEXT_DELAY_BAD);
  }

  function answer(displayIdx) {
    if (phase !== "playing" || !answering) return;
    answering = false;
    var q = puzzle.questions[idx];
    var isCorrect = displayIdx === q.correctPos;
    answeredCount++;
    if (isCorrect) correctCount++;
    flashCard(isCorrect ? "good" : "bad");
    renderOptionFeedback(displayIdx, q.correctPos);
    setTimeout(function () {
      idx++;
      if (idx >= puzzle.questions.length) finish();
      else if (phase === "playing") showQuestion();
    }, isCorrect ? NEXT_DELAY_OK : NEXT_DELAY_BAD);
  }

  function finish() {
    if (phase !== "playing") return;
    phase = "done";
    if (timerHandle) clearInterval(timerHandle);
    var elapsedMs = Math.min(Math.round(performance.now() - startTs), TIME_LIMIT_MS);
    state.correct = correctCount;
    state.total = puzzle.questions.length;
    state.answered = answeredCount;
    state.timeUsedMs = elapsedMs;
    state.cleared = answeredCount >= puzzle.questions.length;
    state.cat = puzzle.cat;
    state.done = true;
    save();
    var prevBest = storage.get("tr:best", null);
    if (prevBest === null || state.correct > prevBest) storage.set("tr:best", state.correct);
    storage.recordResult(APP_ID, state.correct === puzzle.questions.length, Math.min(puzzle.questions.length - state.correct + 1, 6));
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("tr_done", { correct: state.correct, total: state.total, cleared: state.cleared });
    render();
  }

  // ---- Rendering --------------------------------------------------------
  function catBadge(cat) {
    return CAT_EMOJI[cat] + " " + t(CAT_KEY[cat]);
  }

  function renderIdle() {
    document.getElementById("tr-cat-badge").textContent = catBadge(puzzle.cat);
    document.getElementById("tr-cat-count").textContent = fmt(t("tr.poolLine"), { n: TOTAL });
  }

  var optButtons = [];
  function renderQuestion() {
    var q = puzzle.questions[idx];
    document.getElementById("progress-label").textContent = fmt(t("tr.progress"), { i: idx + 1, n: puzzle.questions.length });
    document.getElementById("q-text").textContent = L(q.data.q);

    var wrap = document.getElementById("q-options");
    wrap.innerHTML = "";
    optButtons = [];
    q.optOrder.forEach(function (origIdx, displayIdx) {
      var btn = el("button", {
        class: "btn btn-ghost tr-opt",
        onclick: function () { answer(displayIdx); }
      }, [
        el("span", { class: "tr-opt-letter", "aria-hidden": "true", text: String.fromCharCode(65 + displayIdx) }),
        el("span", { class: "tr-opt-text", text: L(q.data.opts[origIdx]) })
      ]);
      optButtons.push(btn);
      wrap.appendChild(btn);
    });
  }

  function renderOptionFeedback(displayIdx, correctPos) {
    optButtons.forEach(function (btn, i) {
      btn.disabled = true;
      if (i === correctPos) btn.classList.add("tr-correct");
      else if (i === displayIdx) btn.classList.add("tr-wrong");
    });
  }

  function renderEnd() {
    var tier = tierOf(state.correct, state.total);
    document.getElementById("end-emoji").textContent = tier.emoji;
    document.getElementById("end-title").textContent = fmt(t("tr.resultTitle"), { correct: state.correct, total: state.total });
    document.getElementById("end-sub").textContent = t("tr." + tier.key) + " · " +
      (state.cleared ? fmt(t("tr.timeLine"), { s: (state.timeUsedMs / 1000).toFixed(1) })
        : t("tr.timeUpLine"));
    document.getElementById("end-cat").textContent = catBadge(state.cat);
    document.getElementById("end-best").textContent = fmt(t("tr.bestLine"), { n: storage.get("tr:best", state.correct), total: state.total });
    Quirky.ui.mountNextUp(document.getElementById("endgame"), "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("tr.puzzleNo"), { n: daily.dayNumber() });

    document.getElementById("idle-panel").hidden = phase !== "idle";
    document.getElementById("play-panel").hidden = phase !== "playing";
    document.getElementById("endgame").hidden = phase !== "done";

    if (phase === "idle") renderIdle();
    if (phase === "playing") renderQuestion();
    if (phase === "done") renderEnd();
  }

  // ---- Wiring ---------------------------------------------------------------
  document.getElementById("btn-start").addEventListener("click", startRun);
  document.addEventListener("keydown", function (e) {
    if (phase !== "playing" || !answering) return;
    var n = { "1": 0, "2": 1, "3": 2, "4": 3 }[e.key];
    if (n !== undefined) answer(n);
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("tr.helpTitle"),
      body: "<p>" + t("tr.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("tr.help2") + "</li>" +
        "<li>" + t("tr.help3") + "</li>" +
        "</ul><p class='faint'>" + t("tr.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("tr.played")),
        statBox(storage.get("tr:best", 0), t("tr.best")),
        statBox(s.streak, t("tr.streak")),
        statBox(s.bestStreak, t("tr.bestStreak"))
      ])
    ]);
    ui.modal({ title: t("tr.statsTitle"), body: body });
  });

  function renderTips() {
    document.getElementById("tips-title").textContent = t("tr.tipsTitle");
    document.getElementById("tip-1").textContent = t("tr.tip1");
    document.getElementById("tip-2").textContent = t("tr.tip2");
    document.getElementById("tip-3").textContent = t("tr.tip3");
  }

  // ---- Share ----------------------------------------------------------------
  function shareText() {
    var tier = tierOf(state.correct, state.total);
    return fmt(t("tr.shareText"), {
      brand: Quirky.config.BRAND, n: daily.dayNumber(),
      correct: state.correct, total: state.total, emoji: tier.emoji,
      cat: catBadge(state.cat)
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Trivia Sprint", text: shareText(), url: Quirky.share.siteUrl("apps/trivia/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("tr_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    var tier = tierOf(state.correct, state.total);
    Quirky.share.resultCard({
      accent: "#f97316", emoji: tier.emoji,
      kicker: fmt(t("tr.puzzleNo"), { n: daily.dayNumber() }) + " · " + catBadge(state.cat),
      title: fmt(t("tr.resultTitle"), { correct: state.correct, total: state.total }),
      subtitle: t("tr." + tier.key),
      chips: [state.cleared ? fmt(t("tr.timeLine"), { s: (state.timeUsedMs / 1000).toFixed(1) }) : t("tr.timeUpLine")],
      file: "quirky-trivia-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("tr_card");
  });

  document.addEventListener("quirky:languagechange", function () { render(); renderTips(); });
  render();
  renderTips();
  if (Quirky.analytics) Quirky.analytics.track("tr_start");
})();
