/* Firstline — guess the work from its real opening line.
   One deterministic book/speech per day; 6 guesses. The line is shown with
   its identifying names redacted from the start. Each miss reveals another
   hint — decade, then genre, then the redacted names, then the author —
   same "6 tries, reveal more" shape as babel/riddler/plottwist. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Firstline", accent: "#92400e" });

  var APP_ID = "firstline";
  var MAX_GUESSES = 6;
  var CAT_ICON = { book: "📖", speech: "🎙️" };
  // The redacted token sits inline inside the (always-English, see
  // data/firstline.js header) quoted line, so it stays a fixed English-style
  // placeholder in every locale rather than switching script mid-quote.
  var REDACTED = "[redacted]";

  var DATA = Quirky.data.firstline;
  var WORKS = DATA.list;
  var CATEGORIES = DATA.categories;
  var GENRES = DATA.genres;
  // Same "?p=" shared-puzzle resolution as babel/riddler — a friend's link
  // opens the exact work they played, not the viewer's own day.
  var resolved = Quirky.link.resolve(WORKS, "firstline");
  var target = resolved.item;
  if (resolved.shared) Quirky.link.strip();
  var byId = {};
  WORKS.forEach(function (w) { byId[w.id] = w; });

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("fl:state", null);
  // A shared link can land on a work that is not today's — key on the target
  // too, or reopening today's own state would show the wrong work's guesses
  // (or a stale "done" screen) instead of the shared puzzle.
  if (!state || state.date !== todayKey || state.target !== target.id) {
    state = { date: todayKey, target: target.id, guesses: [], done: false, won: false }; // guesses: work ids
  }

  function misses() { return state.guesses.length; }

  // The redacted names in `line` never localize — it is one real, fixed
  // source text (see data/firstline.js header), so a blank word is always a
  // literal English substring regardless of the viewer's UI language.
  function displayLine(revealBlanks) {
    if (revealBlanks) return target.line;
    var s = target.line;
    target.blanks.forEach(function (w) { s = s.split(w).join(REDACTED); });
    return s;
  }

  // ---- Autocomplete -----------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var out = [];
    WORKS.forEach(function (w) {
      if (state.guesses.indexOf(w.id) !== -1) return;
      var hay = (w.title.en + " " + w.title["zh-tw"] + " " + w.title["zh-hk"] + " " + w.title["zh-cn"]).toLowerCase();
      if (hay.indexOf(lq) !== -1) {
        out.push({ label: L(w.title), sub: curLang() === "en" ? "" : w.title.en, value: w.id });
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
    Quirky.storage.set("fl:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("fl_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ----------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("fl.puzzleNo").replace("{n}", resolved.day);
    document.getElementById("cat-badge").textContent = CAT_ICON[target.category] + " " + L(CATEGORIES[target.category]);

    document.getElementById("fl-line").textContent = displayLine(state.done || misses() >= 3);

    var hints = document.getElementById("hints");
    hints.innerHTML = "";
    function hint(text) { hints.appendChild(el("span", { class: "fl-hint", text: text })); }
    if (state.done || misses() >= 1) hint("🗓️ " + t("fl.decade").replace("{d}", String(Math.floor(target.year / 10) * 10)));
    if (state.done || misses() >= 2) hint("📚 " + L(GENRES[target.genre]));
    if (state.done || misses() >= 4) hint("✍️ " + L(target.author));
    if (!state.done && misses() < 1) {
      hints.appendChild(el("span", { class: "fl-hint faint", text: t("fl.hintsSoon") }));
    }

    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (id) {
      var hit = id === target.id;
      list.appendChild(el("div", { class: "guess-row" + (hit ? " win" : "") }, [
        el("span", { class: "who", text: L(byId[id].title) }),
        el("span", { class: "dir", text: hit ? "✅" : "❌" })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("fl.guess") + " " + (i + 1) }));
    }

    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "📖" : "🔖";
    document.getElementById("end-title").textContent = state.won
      ? t("fl.won").replace("{n}", state.guesses.length)
      : t("fl.wasIt");
    document.getElementById("end-answer").textContent =
      L(target.title) + (curLang() === "en" ? "" : " · " + target.title.en) + " — " + L(target.author);
    document.getElementById("next-in").textContent = t("fl.nextIn");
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
      accent: "#92400e",
      emoji: "📖",
      kicker: "Firstline",
      title: document.getElementById("end-title").textContent,
      subtitle: t("fl.puzzleNo").replace("{n}", resolved.day),
      grid: shareGrid(),
      file: "quirky-firstline"
    });
    Quirky.analytics.track("fl_card");
  }

  function share() {
    var head = "📖 " + Quirky.config.BRAND + " Firstline #" + resolved.day + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    // Carry the exact puzzle so whoever opens this guesses the SAME work, not
    // their own day's daily. Skip the link if the puzzle's index could not be
    // resolved (leave the plain site URL rather than emit a broken one).
    var url = Quirky.share.siteUrl("apps/firstline/index.html");
    if (resolved.idx !== -1) {
      url = Quirky.link.encodeUrl(url, { day: resolved.day, idx: resolved.idx, locale: curLang() });
    }
    Quirky.share.shareResult({
      title: "Firstline",
      text: head + "\n" + shareGrid(),
      url: url
    });
    Quirky.analytics.track("fl_share");
  }

  // ---- Modals ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("fl.helpTitle"),
      body: "<p>" + t("fl.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("fl.help2") + "</li>" +
        "<li>" + t("fl.help3") + "</li>" +
        "<li>" + t("fl.help4") + "</li>" +
        "</ul><p class='faint'>" + t("fl.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("fl.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("fl.winRate")),
        statBox(s.streak, t("fl.streak")),
        statBox(s.bestStreak, t("fl.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("fl.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("fl_start");
})();
