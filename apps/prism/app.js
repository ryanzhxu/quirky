/* Prism — four-letter personality type quiz engine.
   Data comes from data/prism.js (Quirky.data.prism.questions + .types). Each
   question pulls one letter of one axis; whichever letter leads on each axis
   (E/I, S/N, T/F, J/P) wins that slot of the four-letter code. A tie on an
   axis (4-4 out of 8) favors the FIRST letter of the pair (E, S, T, J) —
   arbitrary but deterministic, so retaking with identical answers always
   gives the same type. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el;
  var ACCENT = "#6366f1";
  function t(k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; }
  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  // Question/type text fields are stored as { en, "zh-tw", "zh-hk", "zh-cn" }
  // in data/prism.js. L() picks the current language and falls back to en.
  function L(field) {
    if (!field) return field;
    return field[curLang()] || field.en;
  }

  Quirky.ui.initChrome({ root: "../../", app: "Prism", accent: ACCENT });

  var QUESTIONS = (Quirky.data && Quirky.data.prism && Quirky.data.prism.questions) || [];
  var TYPES = (Quirky.data && Quirky.data.prism && Quirky.data.prism.types) || {};
  var AXES = [
    { key: "EI", left: "E", right: "I", nameKey: "ps.axisEI" },
    { key: "SN", left: "S", right: "N", nameKey: "ps.axisSN" },
    { key: "TF", left: "T", right: "F", nameKey: "ps.axisTF" },
    { key: "JP", left: "J", right: "P", nameKey: "ps.axisJP" }
  ];

  var views = {
    intro: document.getElementById("view-intro"),
    quiz: document.getElementById("view-quiz"),
    result: document.getElementById("view-result")
  };
  var state = { qIndex: 0, tally: {} };
  var lastCode = null; // re-rendered on language change, no side effects

  function show(name) {
    Object.keys(views).forEach(function (k) { views[k].classList.toggle("hidden", k !== name); });
    window.scrollTo({ top: 0 });
  }

  function start() {
    state.qIndex = 0;
    state.tally = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    Quirky.analytics.track("prism_start", {});
    show("quiz");
    renderQuestion();
  }

  function renderQuestion() {
    var q = QUESTIONS[state.qIndex];
    document.getElementById("q-count").textContent = (state.qIndex + 1) + " / " + QUESTIONS.length;
    document.getElementById("q-progress").style.width = Math.round(100 * state.qIndex / QUESTIONS.length) + "%";

    var optA = document.getElementById("opt-a");
    var optB = document.getElementById("opt-b");
    optA.textContent = L(q.a.text);
    optB.textContent = L(q.b.text);
    optA.classList.remove("picked"); optB.classList.remove("picked");
    optA.disabled = false; optB.disabled = false;

    optA.onclick = function () { pick(optA, q.a.letter); };
    optB.onclick = function () { pick(optB, q.b.letter); };
  }

  function pick(btn, letter) {
    if (btn.disabled) return;
    document.getElementById("opt-a").disabled = true;
    document.getElementById("opt-b").disabled = true;
    btn.classList.add("picked");
    state.tally[letter] = (state.tally[letter] || 0) + 1;
    setTimeout(next, 200);
  }

  function next() {
    state.qIndex++;
    if (state.qIndex >= QUESTIONS.length) reveal();
    else renderQuestion();
  }

  function computeCode() {
    return AXES.map(function (a) {
      return state.tally[a.left] >= state.tally[a.right] ? a.left : a.right;
    }).join("");
  }

  // ---- Result -----------------------------------------------------------------
  function reveal() {
    var code = computeCode();
    var type = TYPES[code];
    Quirky.analytics.track("prism_finish", { type: code });
    lastCode = code;
    renderResultView(code, type);
  }

  function axisPct(a) {
    var lc = state.tally[a.left] || 0, rc = state.tally[a.right] || 0;
    var total = lc + rc || 1;
    return { leftPct: Math.round((lc / total) * 100), rightPct: Math.round((rc / total) * 100) };
  }

  function renderResultView(code, type) {
    document.getElementById("q-progress").style.width = "100%";

    var card = document.getElementById("result-card");
    card.innerHTML = "";
    card.appendChild(el("span", { class: "r-emoji", "aria-hidden": "true", text: type.emoji }));
    card.appendChild(el("div", { class: "r-kicker", text: t("ps.yourType") }));
    card.appendChild(el("h2", { text: code }));
    card.appendChild(el("span", { class: "chip r-name", text: L(type.name) }));
    card.appendChild(el("div", { class: "r-tagline", text: L(type.tagline) }));
    card.appendChild(el("p", { class: "r-desc", text: L(type.description) }));

    var axisList = el("div", { class: "axis-list" });
    AXES.forEach(function (a) {
      var pct = axisPct(a);
      var leftWin = pct.leftPct >= pct.rightPct;
      var heads = el("div", { class: "axis-heads" }, [
        el("span", { class: leftWin ? "win" : "lose", text: a.left + " " + pct.leftPct + "%" }),
        el("span", { class: leftWin ? "lose" : "win", text: a.right + " " + pct.rightPct + "%" })
      ]);
      var track = el("div", { class: "axis-track" }, [
        el("div", { class: "axis-dot", style: "left:" + pct.rightPct + "%" })
      ]);
      var name = el("div", { class: "axis-name", text: t(a.nameKey) });
      axisList.appendChild(el("div", { class: "axis-row" }, [heads, track, name]));
    });
    card.appendChild(axisList);

    card.classList.remove("anim-in"); void card.offsetWidth; card.classList.add("anim-in");

    document.getElementById("btn-share-card").onclick = function () { shareCard(code, type); };
    document.getElementById("btn-copy-text").onclick = function () {
      var url = Quirky.share.siteUrl("apps/prism/index.html");
      Quirky.share.shareResult({
        title: t("apps.prism.name"),
        text: "🌈 " + t("apps.prism.name") + "\n" + t("ps.iGot") + " " + type.emoji + " " + code + " · " + L(type.name) + " — " + L(type.tagline),
        url: url
      });
      Quirky.analytics.track("prism_share", { type: code, via: "text" });
    };
    document.getElementById("btn-retake").onclick = start;

    show("result");
  }

  function shareCard(code, type) {
    var chips = AXES.map(function (a) {
      var pct = axisPct(a);
      return pct.leftPct >= pct.rightPct ? (a.left + " " + pct.leftPct + "%") : (a.right + " " + pct.rightPct + "%");
    });
    var canvas = Quirky.share.makeCard({
      accent: ACCENT,
      emoji: type.emoji,
      kicker: t("apps.prism.name"),
      title: code,
      subtitle: L(type.name) + " — " + L(type.tagline),
      lines: [L(type.description)],
      chips: chips
    });
    Quirky.share.previewCard(canvas, "quirky-prism-" + code + ".png");
    Quirky.analytics.track("prism_share", { type: code, via: "card" });
  }

  document.getElementById("btn-start").addEventListener("click", start);
  document.getElementById("btn-quit").addEventListener("click", function () { show("intro"); });

  document.addEventListener("quirky:languagechange", function () {
    if (!views.quiz.classList.contains("hidden")) { renderQuestion(); return; }
    if (!views.result.classList.contains("hidden") && lastCode) {
      renderResultView(lastCode, TYPES[lastCode]);
    }
  });
})();
