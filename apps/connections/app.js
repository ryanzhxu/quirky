/* Quirky Connections — find the four groups of four.
   One deterministic puzzle per day; each locale plays its own transcreated
   board (same puzzle index, same tile positions — words differ per locale). */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Connections", accent: "#818cf8" });

  var APP_ID = "connections";
  var MAX_MISTAKES = 4;
  var COLORS = ["#eab308", "#22c55e", "#3b82f6", "#a855f7"];
  var SQUARES = ["🟨", "🟩", "🟦", "🟪"];

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }

  var resolved = Quirky.link.resolve(Quirky.data.connections, "connections");
  Quirky.link.strip();
  var puzzle = resolved.item;
  function board() { return puzzle[curLang()] || puzzle.en; }

  // Tile order: seeded shuffle of the 16 (group, word) pairs — same for everyone today.
  var pairs = [];
  for (var g = 0; g < 4; g++) for (var w = 0; w < 4; w++) pairs.push([g, w]);
  var order = daily.seededShuffle(pairs, daily.hashString("cx:" + daily.todayKey()));

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("cx:state", null);
  // Saved state is keyed on the date, but a shared link can hand you a
  // DIFFERENT puzzle on a day you have already played your own. Without the
  // index in the key you inherit that game's guesses, or land straight on a
  // finished screen for a puzzle you never saw.
  if (!state || state.date !== todayKey || state.idx !== resolved.idx) {
    state = { date: todayKey, idx: resolved.idx, guesses: [], solved: [], mistakes: 0, done: false, won: false };
  }
  var selected = []; // array of "g,w" keys

  function wordFor(pair) { return board().groups[pair[0]].words[pair[1]]; }
  function keyOf(pair) { return pair[0] + "," + pair[1]; }

  // ---- Guess handling -------------------------------------------------------
  function sameGuess(a, b) {
    var sa = a.slice().sort().join("|"), sb = b.slice().sort().join("|");
    return sa === sb;
  }

  function submit() {
    if (state.done || selected.length !== 4) return;
    var guess = selected.slice();
    var already = state.guesses.some(function (old) { return sameGuess(old, guess); });
    if (already) { ui.toast(t("cx.already")); return; }

    var counts = {};
    guess.forEach(function (k) { var g = k.split(",")[0]; counts[g] = (counts[g] || 0) + 1; });
    var groups = Object.keys(counts);
    state.guesses.push(guess);

    if (groups.length === 1) {
      state.solved.push(Number(groups[0]));
      selected = [];
      if (state.solved.length === 4) { state.done = true; state.won = true; }
    } else {
      state.mistakes++;
      var oneAway = groups.some(function (g) { return counts[g] === 3; });
      if (state.mistakes >= MAX_MISTAKES) {
        state.done = true; state.won = false;
        // Reveal the remaining groups in difficulty order.
        for (var g = 0; g < 4; g++) if (state.solved.indexOf(g) === -1) state.solved.push(g);
        selected = [];
      } else if (oneAway) {
        ui.toast(t("cx.oneAway"));
      } else {
        ui.toast(t("cx.nope"));
      }
    }
    Quirky.storage.set("cx:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.mistakes + 1);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("cx_done", { won: state.won, mistakes: state.mistakes });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("cx.puzzleNo").replace("{n}", resolved.day);

    // Solved banners, in solve order.
    var solvedZone = document.getElementById("solved-zone");
    solvedZone.innerHTML = "";
    state.solved.forEach(function (g) {
      var grp = board().groups[g];
      solvedZone.appendChild(el("div", { class: "cx-banner", style: "--gcol:" + COLORS[g] }, [
        el("div", { class: "cx-banner-name", text: grp.name }),
        el("div", { class: "cx-banner-words", text: grp.words.join(" · ") })
      ]));
    });

    // Remaining tiles.
    var grid = document.getElementById("tile-grid");
    grid.innerHTML = "";
    order.forEach(function (pair) {
      if (state.solved.indexOf(pair[0]) !== -1) return;
      var k = keyOf(pair);
      var isSel = selected.indexOf(k) !== -1;
      grid.appendChild(el("button", {
        class: "cx-tile" + (isSel ? " sel" : ""),
        "aria-pressed": String(isSel),
        text: wordFor(pair),
        onclick: function () {
          if (state.done) return;
          var i = selected.indexOf(k);
          if (i !== -1) selected.splice(i, 1);
          else if (selected.length < 4) selected.push(k);
          render();
        }
      }));
    });

    // Mistake dots.
    var dots = document.getElementById("mistake-dots");
    dots.innerHTML = "";
    for (var i = 0; i < MAX_MISTAKES; i++) {
      dots.appendChild(el("span", { class: "cx-dot" + (i < MAX_MISTAKES - state.mistakes ? " on" : "") }));
    }

    document.getElementById("btn-submit").disabled = state.done || selected.length !== 4;
    document.getElementById("btn-deselect").disabled = state.done || selected.length === 0;
    document.getElementById("btn-shuffle").disabled = state.done;

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? (state.mistakes === 0 ? "🏆" : "🎉") : "🧩";
    document.getElementById("end-title").textContent = state.won
      ? (state.mistakes === 0 ? t("cx.perfect") : t("cx.won").replace("{n}", state.mistakes))
      : t("cx.lost");
    document.getElementById("next-in").textContent = t("cx.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    return state.guesses.map(function (guess) {
      return guess.map(function (k) { return SQUARES[Number(k.split(",")[0])]; }).join("");
    }).join("\n");
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#818cf8",
      emoji: "🧩",
      kicker: "Connections",
      title: document.getElementById("end-title").textContent,
      subtitle: t("cx.puzzleNo").replace("{n}", resolved.day),
      grid: shareGrid(),
      file: "quirky-connections"
    });
    Quirky.analytics.track("cx_card");
  }

  function share() {
    var head = "🧩 " + Quirky.config.BRAND + " Connections #" + resolved.day + " " +
      (state.won ? (state.mistakes === 0 ? "🏆" : state.mistakes + "❌") : "💥");
    var base = Quirky.share.siteUrl("apps/connections/index.html");
    var url = resolved.idx === -1 ? base :
      Quirky.link.encodeUrl(base, { day: resolved.day, idx: resolved.idx, locale: curLang() });
    Quirky.share.shareResult({
      title: "Quirky Connections",
      text: head + "\n" + shareGrid(),
      url: url
    });
    Quirky.analytics.track("cx_share");
  }

  // ---- Buttons --------------------------------------------------------------
  document.getElementById("btn-submit").addEventListener("click", submit);
  document.getElementById("btn-deselect").addEventListener("click", function () { selected = []; render(); });
  document.getElementById("btn-shuffle").addEventListener("click", function () {
    // Reshuffle only the display order of unsolved tiles (cosmetic).
    var unsolved = order.filter(function (p) { return state.solved.indexOf(p[0]) === -1; });
    var solvedPairs = order.filter(function (p) { return state.solved.indexOf(p[0]) !== -1; });
    for (var i = unsolved.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = unsolved[i]; unsolved[i] = unsolved[j]; unsolved[j] = tmp;
    }
    order = solvedPairs.concat(unsolved);
    render();
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("cx.helpTitle"),
      body: "<p>" + t("cx.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("cx.help2") + "</li>" +
        "<li>" + t("cx.help3") + "</li>" +
        "<li>" + t("cx.help4") + "</li>" +
        "</ul><p class='faint'>" + t("cx.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("cx.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("cx.winRate")),
        statBox(s.streak, t("cx.streak")),
        statBox(s.bestStreak, t("cx.best"))
      ])
    ]);
    ui.modal({ title: t("cx.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  if (state.done && state.guesses.length) {
    // Returning player: make sure today's completion is on the streak log.
    Quirky.storage.markDailyDone(APP_ID);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("cx_start");
})();
