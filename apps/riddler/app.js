/* Riddler — a mystery object describes itself in cryptic first-person clues.
   One deterministic object per day; 6 guesses. Clue 1 is shown up front,
   each wrong guess reveals the next clue (vaguest first, near-giveaway last),
   same "6 tries, reveal more" shape as babel/rewind but for general trivia
   nouns instead of language/year. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Riddler", accent: "#64748b" });

  var APP_ID = "riddler";
  var MAX_GUESSES = 6;

  var OBJECTS = Quirky.data.riddler;
  // Same "?p=" shared-puzzle resolution as babel/rewind/atlas — a friend's
  // link opens the exact object they played, not the viewer's own day.
  var resolved = Quirky.link.resolve(OBJECTS, "riddler");
  var target = resolved.item;
  if (resolved.shared) Quirky.link.strip();

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("rd:state", null);
  // A shared link can land on an object that is not today's — key on the
  // target too, or reopening today's own state would show the wrong
  // object's guesses (or a stale "done" screen) instead of the shared puzzle.
  if (!state || state.date !== todayKey || state.target !== target.id) {
    state = { date: todayKey, target: target.id, guesses: [], done: false, won: false }; // guesses: object ids
  }

  function misses() { return state.guesses.length; }
  function cluesShown() { return state.done ? 6 : Math.min(1 + misses(), 6); }

  // ---- Autocomplete ---------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var out = [];
    OBJECTS.forEach(function (o) {
      if (state.guesses.indexOf(o.id) !== -1) return;
      var hay = (o.name.en + " " + o.name["zh-tw"] + " " + o.name["zh-hk"] + " " + o.name["zh-cn"]).toLowerCase();
      if (hay.indexOf(lq) !== -1) {
        out.push({ label: L(o.name), sub: curLang() === "en" ? "" : o.name.en, value: o.id });
      }
    });
    return out;
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  var byId = {};
  OBJECTS.forEach(function (o) { byId[o.id] = o; });

  function makeGuess(id) {
    if (state.done || state.guesses.indexOf(id) !== -1) return;
    state.guesses.push(id);
    if (id === target.id) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("rd:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("rd_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("rd.puzzleNo").replace("{n}", resolved.day);

    var shown = cluesShown();
    var clueZone = document.getElementById("clues");
    clueZone.innerHTML = "";
    for (var c = 0; c < shown; c++) {
      clueZone.appendChild(el("div", { class: "card rd-clue" }, [
        el("span", { class: "rd-clue-no", text: String(c + 1) }),
        el("span", { text: L(target.clues)[c] })
      ]));
    }

    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (id) {
      var hit = id === target.id;
      list.appendChild(el("div", { class: "guess-row" + (hit ? " win" : "") }, [
        el("span", { class: "who", text: L(byId[id].name) }),
        el("span", { class: "dir", text: hit ? "✅" : "❌" })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("rd.guess") + " " + (i + 1) }));
    }

    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🔍" : "🤷";
    document.getElementById("end-title").textContent = state.won
      ? t("rd.won").replace("{n}", state.guesses.length)
      : t("rd.wasIt");
    document.getElementById("end-answer").textContent =
      L(target.name) + (curLang() === "en" ? "" : " · " + target.name.en);
    document.getElementById("next-in").textContent = t("rd.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    var out = "";
    state.guesses.forEach(function (id) { out += id === target.id ? "🟩" : "⬛"; });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) out += "⬜";
    return out;
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#64748b",
      emoji: "🔍",
      kicker: "Riddler",
      title: document.getElementById("end-title").textContent,
      subtitle: t("rd.puzzleNo").replace("{n}", resolved.day),
      grid: shareGrid(),
      file: "quirky-riddler"
    });
    Quirky.analytics.track("rd_card");
  }

  function share() {
    var head = "🔍 " + Quirky.config.BRAND + " Riddler #" + resolved.day + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    // Carry the exact puzzle so whoever opens this guesses the SAME object,
    // not their own day's daily. Skip the link if the puzzle's index could
    // not be resolved (leave the plain site URL rather than emit a broken one).
    var url = Quirky.share.siteUrl("apps/riddler/index.html");
    if (resolved.idx !== -1) {
      url = Quirky.link.encodeUrl(url, { day: resolved.day, idx: resolved.idx, locale: curLang() });
    }
    Quirky.share.shareResult({
      title: "Riddler",
      text: head + "\n" + shareGrid(),
      url: url
    });
    Quirky.analytics.track("rd_share");
  }

  // ---- Modals ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("rd.helpTitle"),
      body: "<p>" + t("rd.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("rd.help2") + "</li>" +
        "<li>" + t("rd.help3") + "</li>" +
        "<li>" + t("rd.help4") + "</li>" +
        "</ul><p class='faint'>" + t("rd.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("rd.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("rd.winRate")),
        statBox(s.streak, t("rd.streak")),
        statBox(s.bestStreak, t("rd.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("rd.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("rd_start");
})();
