/* Bluff — the daily two-truths-and-a-lie. Five rounds, three statements each:
   two are true, one is not. Rounds come from the calendar date, so everyone
   plays the same five. The reveal always explains WHY the lie is false —
   without that, a round is a one-in-three coin flip and teaches nothing. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Bluff", accent: "#8b5cf6" });

  var APP_ID = "bluff";
  var ROUNDS = 5;

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }

  // ---- Deterministic rounds ------------------------------------------------
  // Seeded shuffle of the whole pool, first 5. Shuffling the WHOLE pool (rather
  // than picking 5 indices off the day number) means appending rounds later
  // reshuffles future days instead of shifting every day by one.
  var todayKey = daily.todayKey();
  var rounds = daily
    .seededShuffle(Quirky.data.bluff, daily.hashString("bluff:" + todayKey))
    .slice(0, ROUNDS);

  // The three statements are shown in a per-day shuffled order too, so the same
  // round reappearing weeks later does not have its lie sitting in the same slot.
  var orders = rounds.map(function (r, i) {
    return daily.seededShuffle([0, 1, 2], daily.hashString("bluff-order:" + todayKey + ":" + i));
  });

  var state = Quirky.storage.get("bf:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, round: 0, answers: [], score: 0, done: false };
  }

  // ---- Round flow ----------------------------------------------------------
  var picked = -1; // display slot the player tapped this round, -1 while unanswered

  function answer(slot) {
    if (state.done || picked !== -1) return;
    picked = slot;
    var correct = orders[state.round][slot] === rounds[state.round].lie;
    state.answers.push(correct);
    if (correct) state.score++;
    Quirky.storage.set("bf:state", state);
    render();
  }

  function next() {
    if (picked === -1) return;
    picked = -1;
    state.round++;
    if (state.round >= ROUNDS) {
      state.done = true;
      finish();
    }
    Quirky.storage.set("bf:state", state);
    render();
  }

  function finish() {
    var s = Quirky.storage.get("bf:stats", { played: 0, totalScore: 0, best: 0, perfect: 0 });
    s.played++; s.totalScore += state.score;
    if (state.score > s.best) s.best = state.score;
    if (state.score === ROUNDS) s.perfect++;
    Quirky.storage.set("bf:stats", s);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("bf_done", { score: state.score });
  }

  // ---- Rendering -----------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("bf.puzzleNo").replace("{n}", daily.dayNumber());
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
    var order = orders[state.round];
    document.getElementById("round-no").textContent =
      t("bf.round").replace("{r}", state.round + 1).replace("{n}", ROUNDS);
    document.getElementById("topic-label").textContent = L(r.topic);

    var wrap = document.getElementById("cards");
    wrap.innerHTML = "";
    order.forEach(function (srcIdx, slot) {
      var cls = "bf-card";
      if (picked !== -1) {
        cls += srcIdx === r.lie ? " lie" : " truth";
        if (slot === picked) cls += " picked";
      }
      var btn = el("button", { class: cls, type: "button" }, [
        el("span", { class: "bf-no", text: String(slot + 1) }),
        el("span", { text: L(r.s[srcIdx]) })
      ]);
      if (picked !== -1) btn.disabled = true;
      else btn.addEventListener("click", function () { answer(slot); });
      wrap.appendChild(btn);
    });

    var reveal = document.getElementById("reveal");
    var nextBtn = document.getElementById("btn-next");
    if (picked !== -1) {
      var got = state.answers[state.round];
      var verdict = document.getElementById("verdict");
      verdict.textContent = got ? t("bf.right") : t("bf.wrong").replace("{n}", order.indexOf(r.lie) + 1);
      verdict.className = "bf-verdict " + (got ? "good" : "bad");
      document.getElementById("why").textContent = L(r.why);
      reveal.classList.remove("hidden");
      nextBtn.classList.remove("hidden");
      nextBtn.textContent = state.round === ROUNDS - 1 ? t("bf.results") : t("bf.next");
    } else {
      reveal.classList.add("hidden");
      nextBtn.classList.add("hidden");
    }

    var dots = document.getElementById("progress");
    dots.innerHTML = "";
    for (var i = 0; i < ROUNDS; i++) {
      var dcls = "bf-dot";
      if (i < state.answers.length) dcls += state.answers[i] ? " good" : " bad";
      else if (i === state.round) dcls += " now";
      dots.appendChild(el("span", { class: dcls }));
    }
  }

  function endTitle() {
    if (state.score === ROUNDS) return t("bf.endPerfect");
    if (state.score === 4) return t("bf.endGreat").replace("{s}", state.score);
    if (state.score >= 2) return t("bf.endGood").replace("{s}", state.score);
    return t("bf.endMeh").replace("{s}", state.score);
  }

  function renderEnd() {
    document.getElementById("end-emoji").textContent =
      state.score === ROUNDS ? "🏆" : state.score === 4 ? "🎉" : state.score >= 2 ? "🤥" : "🫠";
    document.getElementById("end-title").textContent = endTitle();
    document.getElementById("end-grid").textContent = shareGrid();
    document.getElementById("next-in").textContent = t("bf.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(document.getElementById("endgame"), "../../", APP_ID);
  }

  function shareGrid() {
    return state.answers.map(function (ok) { return ok ? "🟩" : "🟥"; }).join("");
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#8b5cf6",
      emoji: "🤥",
      kicker: "Bluff",
      title: state.score + "/" + ROUNDS,
      subtitle: t("bf.puzzleNo").replace("{n}", daily.dayNumber()),
      grid: shareGrid(),
      file: "quirky-bluff"
    });
    Quirky.analytics.track("bf_card");
  }

  function share() {
    var head = "🤥 " + Quirky.config.BRAND + " Bluff #" + daily.dayNumber() + " — " + state.score + "/" + ROUNDS;
    Quirky.share.shareResult({
      title: "Bluff",
      text: head + "\n" + shareGrid(),
      url: Quirky.share.siteUrl("apps/bluff/index.html")
    });
    Quirky.analytics.track("bf_share");
  }

  // ---- Buttons / modals ----------------------------------------------------
  document.getElementById("btn-next").addEventListener("click", next);

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("bf.helpTitle"),
      body: "<p>" + t("bf.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("bf.help2") + "</li>" +
        "<li>" + t("bf.help3") + "</li>" +
        "</ul><p class='faint'>" + t("bf.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.get("bf:stats", { played: 0, totalScore: 0, best: 0, perfect: 0 });
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("bf.played")),
        statBox(s.played ? (s.totalScore / s.played).toFixed(1) : "–", t("bf.avg")),
        statBox(s.best, t("bf.best")),
        statBox(s.perfect, t("bf.perfect"))
      ])
    ]);
    ui.modal({ title: t("bf.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("bf_start");
})();
