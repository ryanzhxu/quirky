/* Plot Twist — guess the movie from its emoji plot.
   One deterministic movie per day. Two emoji to start; each miss reveals
   another, then a decade hint, then the genre. 6 guesses. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Plot Twist", accent: "#f87171" });

  var APP_ID = "plottwist";
  var MAX_GUESSES = 6;

  var MOVIES = Quirky.data.movies.list;
  var GENRES = Quirky.data.movies.genres;
  var resolved = Quirky.link.resolve(MOVIES, "plottwist");
  Quirky.link.strip();
  var target = resolved.item;

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function titleOf(m) {
    var lang = curLang();
    return lang === "zh-hk" ? m.hk : lang === "zh-cn" ? m.cn : m.t;
  }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("pt:state", null);
  // Saved state is keyed on the date, but a shared link can hand you a
  // DIFFERENT puzzle on a day you have already played your own. Without the
  // index in the key you inherit that game's guesses, or land straight on a
  // finished screen for a puzzle you never saw.
  if (!state || state.date !== todayKey || state.idx !== resolved.idx) {
    state = { date: todayKey, idx: resolved.idx, guesses: [], done: false, won: false }; // guesses: movie index, or -1 = skipped
  }

  function misses() { return state.guesses.length; }

  // ---- Guessing -------------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var out = [];
    MOVIES.forEach(function (m, i) {
      if (state.guesses.indexOf(i) !== -1) return;
      var hay = (m.t + " " + m.hk + " " + m.cn).toLowerCase();
      if (hay.indexOf(lq) !== -1) out.push({ label: titleOf(m), sub: curLang() === "en" ? "" : m.t, value: i });
    });
    return out;
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  function makeGuess(idx) {
    if (state.done || state.guesses.indexOf(idx) !== -1) return;
    state.guesses.push(idx);
    if (idx !== -1 && MOVIES[idx] === target) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("pt:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("pt_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("pt.puzzleNo").replace("{n}", resolved.day);

    // Emoji reel: 2 shown at start, +1 per miss.
    var shown = state.done ? target.e.length : Math.min(2 + misses(), target.e.length);
    var reel = document.getElementById("emoji-reel");
    reel.innerHTML = "";
    target.e.forEach(function (em, i) {
      reel.appendChild(el("span", {
        class: "pt-frame" + (i < shown ? " shown" : ""),
        text: i < shown ? em : "❓",
        "aria-hidden": i < shown ? "false" : "true"
      }));
    });

    // Hints.
    var hints = document.getElementById("hints");
    hints.innerHTML = "";
    if (state.done || misses() >= 3) {
      hints.appendChild(el("span", { class: "pt-hint", text: "🗓️ " + (Math.floor(target.y / 10) * 10) + "s" }));
    }
    if (state.done || misses() >= 4) {
      var g = GENRES[target.g];
      hints.appendChild(el("span", { class: "pt-hint", text: "🎞️ " + (g[curLang()] || g.en) }));
    }
    if (!state.done && misses() < 3) {
      hints.appendChild(el("span", { class: "pt-hint faint", text: t("pt.hintsSoon") }));
    }

    // Guess rows.
    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (idx) {
      var hit = idx !== -1 && MOVIES[idx] === target;
      list.appendChild(el("div", { class: "guess-row" + (hit ? " win" : "") }, [
        el("span", { class: "who", text: idx === -1 ? t("pt.skipped") : titleOf(MOVIES[idx]) }),
        el("span", { class: "dir", text: hit ? "🎬" : idx === -1 ? "⏭️" : "❌" })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("pt.guess") + " " + (i + 1) }));
    }

    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;
    document.getElementById("btn-skip").disabled = state.done;

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🎬" : "🍿";
    document.getElementById("end-title").textContent = state.won
      ? t("pt.won").replace("{n}", state.guesses.length)
      : t("pt.wasIt");
    document.getElementById("end-answer").textContent =
      target.e.join("") + " = " + titleOf(target) + " (" + target.y + ")" +
      (curLang() === "en" ? "" : " · " + target.t);
    document.getElementById("next-in").textContent = t("pt.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    var out = "";
    state.guesses.forEach(function (idx) {
      out += (idx !== -1 && MOVIES[idx] === target) ? "🟩" : idx === -1 ? "⬛" : "🟥";
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) out += "⬜";
    return out;
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#f87171",
      emoji: "🎬",
      kicker: "Plot Twist",
      title: document.getElementById("end-title").textContent,
      subtitle: t("pt.puzzleNo").replace("{n}", resolved.day),
      grid: shareGrid(),
      file: "quirky-plottwist"
    });
    Quirky.analytics.track("pt_card");
  }

  function share() {
    var head = "🎬 " + Quirky.config.BRAND + " Plot Twist #" + resolved.day + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    var base = Quirky.share.siteUrl("apps/plottwist/index.html");
    var url = resolved.idx === -1 ? base :
      Quirky.link.encodeUrl(base, { day: resolved.day, idx: resolved.idx, locale: curLang() });
    Quirky.share.shareResult({
      title: "Plot Twist",
      text: head + "\n" + shareGrid() + "\n" + target.e.slice(0, 2).join("") + "…",
      url: url
    });
    Quirky.analytics.track("pt_share");
  }

  // ---- Buttons / modals -----------------------------------------------------
  document.getElementById("btn-skip").addEventListener("click", function () { makeGuess(-1); });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("pt.helpTitle"),
      body: "<p>" + t("pt.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("pt.help2") + "</li>" +
        "<li>" + t("pt.help3") + "</li>" +
        "<li>" + t("pt.help4") + "</li>" +
        "</ul><p class='faint'>" + t("pt.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("pt.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("pt.winRate")),
        statBox(s.streak, t("pt.streak")),
        statBox(s.bestStreak, t("pt.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("pt.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("pt_start");
})();
