/* Rankle — the daily higher/lower. 10 rounds, one stat each: is B's number
   higher or lower than A's? Deterministic rounds from the calendar date. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Rankle", accent: "#f472b6" });

  var APP_ID = "rankle";
  var ROUNDS = 10;

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }

  // ---- Deterministic rounds ------------------------------------------------
  // Category order: seeded shuffle, first 10 (all distinct). Items: rng picks
  // with a ≥5% value gap so no round hinges on a photo-finish.
  var cats = Quirky.data.rankle;
  var todayKey = daily.todayKey();
  var catOrder = daily.seededShuffle(cats, daily.hashString("rankle-cats:" + todayKey)).slice(0, ROUNDS);
  var rng = daily.rngFor("rankle");
  var rounds = catOrder.map(function (cat) {
    var a, b, tries = 0;
    do {
      a = cat.items[Math.floor(rng() * cat.items.length)];
      b = cat.items[Math.floor(rng() * cat.items.length)];
      tries++;
    } while ((a === b || closeCall(cat, a.v, b.v)) && tries < 40);
    if (a === b) b = cat.items[(cat.items.indexOf(a) + 1) % cat.items.length];
    return { cat: cat, a: a, b: b };
  });
  // Year-like categories set an ABSOLUTE gap (5% of 1996 vs 1997 means nothing);
  // everything else uses the 5% relative rule.
  function closeCall(cat, x, y) {
    if (cat.gap) return Math.abs(x - y) < cat.gap;
    return Math.abs(x - y) / Math.max(x, y) < 0.05;
  }

  var state = Quirky.storage.get("rk:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, round: 0, answers: [], score: 0, done: false };
  }

  function fmt(v, cat) {
    if (cat && cat.gap) return String(v); // year-like: no thousands separator
    return v.toLocaleString(undefined, { maximumFractionDigits: v < 10 ? 1 : 0 });
  }

  // ---- Round flow ----------------------------------------------------------
  var revealed = false; // current round answered, waiting for Next

  function answer(saidHigher) {
    if (state.done || revealed) return;
    var r = rounds[state.round];
    var correct = saidHigher === (r.b.v > r.a.v);
    state.answers.push(correct);
    if (correct) state.score++;
    revealed = true;
    Quirky.storage.set("rk:state", state);
    render();
  }

  function next() {
    if (!revealed) return;
    revealed = false;
    state.round++;
    if (state.round >= ROUNDS) {
      state.done = true;
      finish();
    }
    Quirky.storage.set("rk:state", state);
    render();
  }

  function finish() {
    var s = Quirky.storage.get("rk:stats", { played: 0, totalScore: 0, best: 0, perfect: 0 });
    s.played++; s.totalScore += state.score;
    if (state.score > s.best) s.best = state.score;
    if (state.score === ROUNDS) s.perfect++;
    Quirky.storage.set("rk:stats", s);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("rk_done", { score: state.score });
  }

  // ---- Rendering -----------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("rk.puzzleNo").replace("{n}", daily.dayNumber());
    var stage = document.getElementById("stage");
    var end = document.getElementById("endgame");

    if (state.done) {
      stage.classList.add("hidden");
      end.classList.remove("hidden");
      renderEnd();
      return;
    }
    stage.classList.remove("hidden");
    end.classList.add("hidden");

    var r = rounds[state.round];
    document.getElementById("round-no").textContent =
      t("rk.round").replace("{r}", state.round + 1).replace("{n}", ROUNDS) + " · " +
      t("rk.score").replace("{s}", state.score);
    document.getElementById("cat-label").textContent = L(r.cat.label);

    document.getElementById("a-name").textContent = L(r.a.n);
    document.getElementById("a-value").textContent = fmt(r.a.v, r.cat) + " " + L(r.cat.unit);
    document.getElementById("b-name").textContent = L(r.b.n);

    var bval = document.getElementById("b-value");
    var verdict = document.getElementById("verdict");
    var btns = document.getElementById("hl-btns");
    if (revealed) {
      var correct = state.answers[state.answers.length - 1];
      bval.textContent = fmt(r.b.v, r.cat) + " " + L(r.cat.unit);
      bval.classList.remove("mystery");
      verdict.textContent = correct ? t("rk.right") : t("rk.wrong");
      verdict.className = "rk-verdict " + (correct ? "good" : "bad");
      btns.classList.add("hidden");
      document.getElementById("btn-next").classList.remove("hidden");
      document.getElementById("btn-next").textContent =
        state.round === ROUNDS - 1 ? t("rk.results") : t("rk.next");
    } else {
      bval.textContent = "?";
      bval.classList.add("mystery");
      verdict.textContent = "";
      verdict.className = "rk-verdict";
      btns.classList.remove("hidden");
      document.getElementById("btn-next").classList.add("hidden");
    }

    // progress dots
    var dots = document.getElementById("progress");
    dots.innerHTML = "";
    for (var i = 0; i < ROUNDS; i++) {
      var cls = "rk-dot";
      if (i < state.answers.length) cls += state.answers[i] ? " good" : " bad";
      else if (i === state.round) cls += " now";
      dots.appendChild(el("span", { class: cls }));
    }
  }

  function endTitle() {
    if (state.score === ROUNDS) return t("rk.endPerfect");
    if (state.score >= 8) return t("rk.endGreat").replace("{s}", state.score);
    if (state.score >= 6) return t("rk.endGood").replace("{s}", state.score);
    return t("rk.endMeh").replace("{s}", state.score);
  }

  function renderEnd() {
    document.getElementById("end-emoji").textContent =
      state.score === ROUNDS ? "🏆" : state.score >= 8 ? "🎉" : state.score >= 6 ? "⚖️" : "🫠";
    document.getElementById("end-title").textContent = endTitle();
    document.getElementById("end-grid").textContent = shareGrid();
    document.getElementById("next-in").textContent = t("rk.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(document.getElementById("endgame"), "../../", APP_ID);
  }

  function shareGrid() {
    var out = "";
    for (var i = 0; i < state.answers.length; i++) {
      out += state.answers[i] ? "✅" : "❌";
      if (i === 4) out += "\n";
    }
    return out;
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#f472b6",
      emoji: "⚖️",
      kicker: "Rankle",
      title: state.score + "/" + ROUNDS,
      subtitle: t("rk.puzzleNo").replace("{n}", daily.dayNumber()),
      grid: shareGrid(),
      file: "quirky-rankle"
    });
    Quirky.analytics.track("rk_card");
  }

  function share() {
    var head = "⚖️ " + Quirky.config.BRAND + " Rankle #" + daily.dayNumber() + " — " + state.score + "/" + ROUNDS;
    Quirky.share.shareResult({
      title: "Rankle",
      text: head + "\n" + shareGrid(),
      url: Quirky.share.siteUrl("apps/rankle/index.html")
    });
    Quirky.analytics.track("rk_share");
  }

  // ---- Buttons / modals ----------------------------------------------------
  document.getElementById("btn-higher").addEventListener("click", function () { answer(true); });
  document.getElementById("btn-lower").addEventListener("click", function () { answer(false); });
  document.getElementById("btn-next").addEventListener("click", next);

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("rk.helpTitle"),
      body: "<p>" + t("rk.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("rk.help2") + "</li>" +
        "<li>" + t("rk.help3") + "</li>" +
        "</ul><p class='faint'>" + t("rk.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.get("rk:stats", { played: 0, totalScore: 0, best: 0, perfect: 0 });
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("rk.played")),
        statBox(s.played ? (s.totalScore / s.played).toFixed(1) : "–", t("rk.avg")),
        statBox(s.best, t("rk.best")),
        statBox(s.perfect, t("rk.perfect"))
      ])
    ]);
    ui.modal({ title: t("rk.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("rk_start");
})();
