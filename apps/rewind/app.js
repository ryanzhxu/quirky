/* Rewind — guess the year. Three real events from one mystery year;
   6 guesses, hotter/colder feedback plus a narrowing range. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Rewind", accent: "#22d3ee" });

  var APP_ID = "rewind";
  var MAX_GUESSES = 6;
  var MIN_Y = 1900, MAX_Y = 2025;

  // Quirky.data.rewind is one canonical list shared by every locale — only
  // each event's text is locale-keyed, looked up below by the VIEWER's own
  // language. So a ?p= link's idx resolves the same year no matter who opens
  // it or in which locale; resolve() just also tells us whether this load
  // came from a shared link, and strips ?p= once read.
  var resolved = Quirky.link.resolve(Quirky.data.rewind, "rewind");
  var target = resolved.item;
  if (resolved.shared) Quirky.link.strip();

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("rw:state", null);
  // A shared link can land on a year that is not today's — key on the target
  // too, or reopening today's own state would show the wrong year's guesses
  // (or a stale "done" screen) instead of the shared puzzle.
  if (!state || state.date !== todayKey || state.target !== target.y) {
    state = { date: todayKey, target: target.y, guesses: [], done: false, won: false }; // guesses: years (numbers)
  }

  function heat(diff) {
    var d = Math.abs(diff);
    return d === 0 ? "🎯" : d <= 2 ? "🔥" : d <= 5 ? "🟧" : d <= 10 ? "🟨" : d <= 25 ? "🟦" : "⬛";
  }
  function heatWord(diff) {
    var d = Math.abs(diff);
    return d <= 2 ? t("rw.scorching") : d <= 5 ? t("rw.hot") : d <= 10 ? t("rw.warm") : d <= 25 ? t("rw.cool") : t("rw.cold");
  }

  var input = document.getElementById("year-input");
  var btnGuess = document.getElementById("btn-guess");

  function makeGuess() {
    if (state.done) return;
    var y = parseInt(input.value, 10);
    if (isNaN(y) || y < MIN_Y || y > MAX_Y) { ui.toast(t("rw.badYear").replace("{a}", MIN_Y).replace("{b}", MAX_Y)); return; }
    if (state.guesses.indexOf(y) !== -1) { ui.toast(t("rw.already")); return; }
    state.guesses.push(y);
    input.value = "";
    if (y === target.y) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("rw:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("rw_done", { won: state.won, guesses: state.guesses.length });
  }

  function bounds() {
    var lo = MIN_Y, hi = MAX_Y;
    state.guesses.forEach(function (y) {
      if (y < target.y && y + 1 > lo) lo = y + 1;
      if (y > target.y && y - 1 < hi) hi = y - 1;
    });
    return { lo: lo, hi: hi };
  }

  function render() {
    document.getElementById("puzzle-no").textContent = t("rw.puzzleNo").replace("{n}", resolved.day);

    var evZone = document.getElementById("events");
    evZone.innerHTML = "";
    target.e.forEach(function (ev, i) {
      evZone.appendChild(el("div", { class: "card rw-event" }, [
        el("span", { class: "rw-ev-no", text: String(i + 1) }),
        el("span", { text: L(ev) })
      ]));
    });

    // Narrowing range (only once it actually narrows).
    var b = bounds();
    var rangeEl = document.getElementById("range");
    if (!state.done && (b.lo > MIN_Y || b.hi < MAX_Y)) {
      rangeEl.textContent = t("rw.range").replace("{a}", b.lo).replace("{b}", b.hi);
      rangeEl.classList.remove("hidden");
    } else {
      rangeEl.classList.add("hidden");
    }

    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (y) {
      var diff = y - target.y;
      var hit = diff === 0;
      list.appendChild(el("div", { class: "guess-row" + (hit ? " win" : "") }, [
        el("span", { class: "who", text: String(y) }),
        el("span", { class: "rw-heat", text: hit ? "🎯" : heat(diff) + " " + heatWord(diff) }),
        el("span", { class: "dir", text: hit ? "✅" : (diff < 0 ? "▲ " + t("rw.later") : "▼ " + t("rw.earlier")) })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("rw.guess") + " " + (i + 1) }));
    }

    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;
    btnGuess.disabled = state.done;

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🕰️" : "📼";
    document.getElementById("end-title").textContent = state.won
      ? t("rw.won").replace("{n}", state.guesses.length)
      : t("rw.wasIt").replace("{y}", target.y);
    document.getElementById("next-in").textContent = t("rw.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    return state.guesses.map(function (y) {
      var diff = y - target.y;
      return diff === 0 ? "🟩" : heat(diff) + (diff < 0 ? "▲" : "▼");
    }).join(" ");
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#22d3ee",
      emoji: "🕰️",
      kicker: "Rewind",
      title: document.getElementById("end-title").textContent,
      subtitle: t("rw.puzzleNo").replace("{n}", resolved.day),
      grid: shareGrid(),
      file: "quirky-rewind"
    });
    Quirky.analytics.track("rw_card");
  }

  function share() {
    var head = "🕰️ " + Quirky.config.BRAND + " Rewind #" + resolved.day + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    // Carry the exact puzzle so whoever opens this plays the SAME year, not
    // their own day's daily. Skip the link if the puzzle's index could not
    // be resolved (leave the plain site URL rather than emit a broken one).
    var url = Quirky.share.siteUrl("apps/rewind/index.html");
    if (resolved.idx !== -1) {
      url = Quirky.link.encodeUrl(url, { day: resolved.day, idx: resolved.idx, locale: curLang() });
    }
    Quirky.share.shareResult({
      title: "Rewind",
      text: head + "\n" + shareGrid(),
      url: url
    });
    Quirky.analytics.track("rw_share");
  }

  btnGuess.addEventListener("click", makeGuess);
  input.addEventListener("keydown", function (e) { if (e.key === "Enter") makeGuess(); });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("rw.helpTitle"),
      body: "<p>" + t("rw.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("rw.help2") + "</li>" +
        "<li>" + t("rw.help3") + "</li>" +
        "<li>" + t("rw.help4") + "</li>" +
        "</ul><p class='faint'>" + t("rw.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("rw.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("rw.winRate")),
        statBox(s.streak, t("rw.streak")),
        statBox(s.bestStreak, t("rw.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("rw.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("rw_start");
})();
