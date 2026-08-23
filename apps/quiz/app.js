/* Vibe Check — data-driven personality quiz engine.
   Quizzes come from data/quizzes/*.js (each pushes into Quirky.data.quizzes). */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  // Quiz content fields (title/subtitle/text/label/name/tagline/description/vibe/stat-label)
  // are stored as { en, "zh-hk", "zh-cn" } in data/quizzes/*.js. L() picks the
  // current language and falls back to en.
  function L(field) {
    if (!field) return field;
    return field[curLang()] || field.en;
  }

  Quirky.ui.initChrome({ root: "../../", app: "Vibe Check", accent: "#e879f9" });

  var quizzes = (Quirky.data && Quirky.data.quizzes) || [];
  var views = {
    landing: document.getElementById("view-landing"),
    quiz: document.getElementById("view-quiz"),
    result: document.getElementById("view-result")
  };
  var state = { quiz: null, qIndex: 0, tally: {} };

  function show(name) {
    Object.keys(views).forEach(function (k) { views[k].classList.toggle("hidden", k !== name); });
    window.scrollTo({ top: 0 });
  }

  // ---- Landing ---------------------------------------------------------------
  function quizTile(q) {
    return el("button", {
      class: "quiz-tile", style: "--tile-accent:" + q.accent,
      onclick: function () { start(q); }
    }, [
      el("span", { class: "big", "aria-hidden": "true", text: q.emoji }),
      el("span", {}, [
        el("span", { class: "t", text: L(q.title) }),
        el("br"),
        el("span", { class: "s", text: L(q.subtitle) })
      ])
    ]);
  }

  function renderLanding() {
    var grid = document.getElementById("quiz-grid");
    grid.innerHTML = "";
    quizzes.forEach(function (q) { grid.appendChild(quizTile(q)); });
  }

  // ---- Question flow -----------------------------------------------------------
  function start(quiz) {
    state.quiz = quiz;
    state.qIndex = 0;
    state.tally = {};
    quiz.results.forEach(function (r) { state.tally[r.id] = 0; });
    document.body.style.setProperty("--accent", quiz.accent);
    Quirky.analytics.track("quiz_start", { quiz: quiz.id });
    show("quiz");
    renderQuestion();
  }

  function renderQuestion() {
    var quiz = state.quiz;
    var q = quiz.questions[state.qIndex];
    document.getElementById("q-count").textContent = (state.qIndex + 1) + " / " + quiz.questions.length;
    document.getElementById("q-progress").style.width = Math.round(100 * state.qIndex / quiz.questions.length) + "%";
    var qText = document.getElementById("q-text");
    qText.textContent = L(q.text);
    qText.classList.remove("anim-in"); void qText.offsetWidth; qText.classList.add("anim-in");

    var zone = document.getElementById("q-options");
    zone.innerHTML = "";
    q.options.forEach(function (opt) {
      var btn = el("button", { class: "q-option anim-in" }, [
        el("span", { class: "emo", "aria-hidden": "true", text: opt.emoji }),
        el("span", { text: L(opt.label) })
      ]);
      btn.addEventListener("click", function () {
        if (btn.classList.contains("picked")) return;
        btn.classList.add("picked");
        Object.keys(opt.weights).forEach(function (rid) {
          state.tally[rid] = (state.tally[rid] || 0) + opt.weights[rid];
        });
        setTimeout(next, 220);
      });
      zone.appendChild(btn);
    });
  }

  function next() {
    state.qIndex++;
    if (state.qIndex >= state.quiz.questions.length) reveal();
    else renderQuestion();
  }

  function topResult() {
    var quiz = state.quiz, best = null, bestScore = -1;
    quiz.results.forEach(function (r) {
      if (state.tally[r.id] > bestScore) { bestScore = state.tally[r.id]; best = r; }
    });
    return best;
  }

  // ---- Result -------------------------------------------------------------------
  // firstSentence() pulls a share-card blurb out of a description. English
  // sentences split on ". "; zh sentences use the full-width "。".
  function firstSentence(text) {
    if (curLang().indexOf("zh") === 0) {
      var parts = text.split("。");
      return parts[0] ? parts[0] + "。" : text;
    }
    return text.split(". ")[0] + ".";
  }

  var lastRevealed = null; // { quiz, result } — re-rendered on language change, no side effects

  function reveal() {
    var quiz = state.quiz;
    var result = topResult();
    Quirky.analytics.track("quiz_finish", { quiz: quiz.id, result: result.id });
    Quirky.storage.set("quizResult:" + quiz.id, result.id);
    lastRevealed = { quiz: quiz, result: result };
    renderResultView(quiz, result);
  }

  function renderResultView(quiz, result) {
    document.getElementById("q-progress").style.width = "100%";

    var card = document.getElementById("result-card");
    card.innerHTML = "";
    card.appendChild(el("span", { class: "r-emoji", "aria-hidden": "true", text: result.emoji }));
    card.appendChild(el("div", { class: "r-kicker", text: L(quiz.title) }));
    card.appendChild(el("h2", { text: L(result.name) }));
    card.appendChild(el("div", { class: "r-tagline", text: L(result.tagline) }));
    card.appendChild(el("p", { class: "r-desc", text: L(result.description) }));

    var pal = el("div", { class: "palette-row", "aria-label": t("vq.paletteLabel") });
    (result.palette || []).forEach(function (c) {
      pal.appendChild(el("span", { class: "palette-dot", style: "background:" + c, title: c }));
    });
    card.appendChild(pal);

    var vibes = el("div", { class: "vibe-row" });
    (L(result.vibe) || []).forEach(function (v) { vibes.appendChild(el("span", { class: "chip", text: v })); });
    card.appendChild(vibes);

    var stats = el("div", { class: "r-stats" });
    (result.stats || []).forEach(function (s) {
      var row = el("div", { class: "r-stat" }, [
        el("div", { class: "lab" }, [el("span", { text: L(s.label) }), el("span", { text: s.value + "%" })]),
        el("div", { class: "progress" }, [el("div", { class: "bar", style: "width:0%" })])
      ]);
      stats.appendChild(row);
      setTimeout(function () { row.querySelector(".bar").style.width = s.value + "%"; }, 350);
    });
    card.appendChild(stats);

    // Card restarts its pop animation on every reveal.
    card.classList.remove("anim-in"); void card.offsetWidth; card.classList.add("anim-in");

    document.getElementById("btn-share-card").onclick = function () { shareCard(quiz, result); };
    document.getElementById("btn-copy-text").onclick = function () {
      var url = Quirky.share.siteUrl("apps/quiz/index.html");
      Quirky.share.shareResult({
        title: L(quiz.title),
        text: quiz.emoji + " " + L(quiz.title) + "\n" + t("vq.iGot") + " " + result.emoji + " " + L(result.name) + " — " + L(result.tagline),
        url: url
      });
    };

    var more = document.getElementById("more-quizzes");
    more.innerHTML = "";
    quizzes.filter(function (q) { return q.id !== quiz.id; }).forEach(function (q) { more.appendChild(quizTile(q)); });

    show("result");
  }

  function shareCard(quiz, result) {
    var canvas = Quirky.share.makeCard({
      accent: quiz.accent,
      emoji: result.emoji,
      kicker: L(quiz.title),
      title: L(result.name),
      subtitle: L(result.tagline),
      lines: [firstSentence(L(result.description))],
      chips: (L(result.vibe) || []).slice(0, 4),
      footer: undefined
    });
    Quirky.share.previewCard(canvas, "quirky-" + quiz.id + "-" + result.id + ".png");
    Quirky.analytics.track("quiz_share", { quiz: quiz.id, result: result.id });
  }

  document.getElementById("btn-quit").addEventListener("click", function () {
    document.body.style.setProperty("--accent", "#e879f9");
    show("landing");
  });

  document.addEventListener("quirky:languagechange", function () {
    if (!views.landing.classList.contains("hidden")) { renderLanding(); return; }
    if (!views.quiz.classList.contains("hidden")) { renderQuestion(); return; }
    if (!views.result.classList.contains("hidden") && lastRevealed) {
      renderResultView(lastRevealed.quiz, lastRevealed.result);
    }
  });
  renderLanding();
})();
