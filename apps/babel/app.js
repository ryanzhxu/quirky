/* Babel — guess the language. One real phrase in a mystery language per day;
   6 guesses. Hints reveal in order: script → family → region → a second
   phrase → first letter. Wrong guesses show script/family/region matches. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Babel", accent: "#4ade80" });

  var APP_ID = "babel";
  var MAX_GUESSES = 6;

  var DATA = Quirky.data.languages;
  var LANGS = DATA.list;
  // LANGS is one canonical list shared by every locale — only the display
  // strings (name/family/script/region) are locale-keyed, looked up below by
  // the VIEWER's own language. So a ?p= link's idx resolves the same puzzle
  // no matter who opens it or in which locale; resolve() just also tells us
  // whether this load came from a shared link, and strips ?p= once read.
  var resolved = Quirky.link.resolve(LANGS, "babel");
  var target = resolved.item;
  if (resolved.shared) Quirky.link.strip();
  var byId = {};
  LANGS.forEach(function (l) { byId[l.id] = l; });

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("bb:state", null);
  // A shared link can land on a puzzle that is not today's — key on the
  // target too, or reopening today's own state would show the wrong target's
  // guesses (or a stale "done" screen) instead of the shared puzzle.
  if (!state || state.date !== todayKey || state.target !== target.id) {
    state = { date: todayKey, target: target.id, guesses: [], done: false, won: false }; // guesses: language ids
  }

  function misses() { return state.guesses.length; }

  // ---- Autocomplete ---------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var out = [];
    LANGS.forEach(function (l) {
      if (state.guesses.indexOf(l.id) !== -1) return;
      var hay = (l.name.en + " " + l.name["zh-hk"] + " " + l.name["zh-cn"]).toLowerCase();
      if (hay.indexOf(lq) !== -1) {
        out.push({ label: L(l.name), sub: curLang() === "en" ? "" : l.name.en, value: l.id });
      }
    });
    return out;
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  function makeGuess(id) {
    if (state.done || state.guesses.indexOf(id) !== -1) return;
    state.guesses.push(id);
    if (id === target.id) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("bb:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("bb_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("bb.puzzleNo").replace("{n}", resolved.day);

    document.getElementById("phrase-1").textContent = target.p[0];
    document.getElementById("phrase-1-meaning").textContent = L(DATA.meanings.greet);

    var p2wrap = document.getElementById("phrase-2-wrap");
    if (state.done || misses() >= 4) {
      p2wrap.classList.remove("hidden");
      document.getElementById("phrase-2").textContent = target.p[1];
      document.getElementById("phrase-2-meaning").textContent = L(DATA.meanings.thanks);
    } else {
      p2wrap.classList.add("hidden");
    }

    // Hints ladder.
    var hints = document.getElementById("hints");
    hints.innerHTML = "";
    function hint(text) { hints.appendChild(el("span", { class: "bb-hint", text: text })); }
    if (state.done || misses() >= 1) hint("🔤 " + L(DATA.scripts[target.script]));
    if (state.done || misses() >= 2) hint("🌳 " + L(DATA.families[target.fam]));
    if (state.done || misses() >= 3) hint("🗺️ " + L(DATA.regions[target.region]));
    if (state.done || misses() >= 5) hint("🅰️ " + t("bb.startsWith").replace("{c}", target.name.en[0]));
    if (!state.done && misses() < 1) {
      hints.appendChild(el("span", { class: "bb-hint faint", text: t("bb.hintsSoon") }));
    }

    // Guess rows with match badges.
    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (id) {
      var g = byId[id];
      var hit = id === target.id;
      var row = el("div", { class: "guess-row" + (hit ? " win" : "") }, [
        el("span", { class: "who", text: L(g.name) }),
        el("span", { class: "bb-badges" }, hit ? [el("span", { text: "🎯" })] : [
          badge("🔤", g.script === target.script),
          badge("🌳", g.fam === target.fam),
          badge("🗺️", g.region === target.region)
        ])
      ]);
      list.appendChild(row);
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("bb.guess") + " " + (i + 1) }));
    }

    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;

    if (state.done) renderEnd();
  }

  function badge(emoji, on) {
    return el("span", {
      class: "bb-badge " + (on ? "on" : "off"),
      "aria-label": emoji + (on ? " match" : " no match"),
      text: emoji + (on ? "✓" : "✗")
    });
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🗣️" : "🌍";
    document.getElementById("end-title").textContent = state.won
      ? t("bb.won").replace("{n}", state.guesses.length)
      : t("bb.wasIt");
    document.getElementById("end-answer").textContent =
      L(target.name) + (curLang() === "en" ? "" : " · " + target.name.en) + " — " +
      L(DATA.families[target.fam]) + " · " + L(DATA.regions[target.region]);
    document.getElementById("next-in").textContent = t("bb.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    var out = "";
    state.guesses.forEach(function (id) {
      var g = byId[id];
      out += id === target.id ? "🟩" : g.fam === target.fam ? "🟨" : g.script === target.script ? "🟦" : "⬛";
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) out += "⬜";
    return out;
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#4ade80",
      emoji: "🗣️",
      kicker: "Babel",
      title: document.getElementById("end-title").textContent,
      subtitle: t("bb.puzzleNo").replace("{n}", resolved.day),
      grid: shareGrid(),
      file: "quirky-babel"
    });
    Quirky.analytics.track("bb_card");
  }

  function share() {
    var head = "🗣️ " + Quirky.config.BRAND + " Babel #" + resolved.day + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    // Carry the exact puzzle so whoever opens this plays the SAME language,
    // not their own day's daily. Skip the link if the puzzle's index could
    // not be resolved (leave the plain site URL rather than emit a broken one).
    var url = Quirky.share.siteUrl("apps/babel/index.html");
    if (resolved.idx !== -1) {
      url = Quirky.link.encodeUrl(url, { day: resolved.day, idx: resolved.idx, locale: curLang() });
    }
    Quirky.share.shareResult({
      title: "Babel",
      text: head + "\n" + shareGrid(),
      url: url
    });
    Quirky.analytics.track("bb_share");
  }

  // ---- Modals ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("bb.helpTitle"),
      body: "<p>" + t("bb.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("bb.help2") + "</li>" +
        "<li>" + t("bb.help3") + "</li>" +
        "<li>" + t("bb.help4") + "</li>" +
        "</ul><p class='faint'>" + t("bb.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("bb.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("bb.winRate")),
        statBox(s.streak, t("bb.streak")),
        statBox(s.bestStreak, t("bb.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("bb.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("bb_start");
})();
