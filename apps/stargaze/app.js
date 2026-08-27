/* Stargaze — guess the constellation. A stylized star map per day;
   6 guesses, hints ladder: hemisphere → season → mythology → first letter. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Stargaze", accent: "#f0abfc" });

  var APP_ID = "stargaze";
  var MAX_GUESSES = 6;

  var DATA = Quirky.data.constellations;
  var LIST = DATA.list;
  var link = Quirky.link.resolve(LIST, "stargaze");
  var target = link.item;
  if (link.shared) Quirky.link.strip();
  var byId = {};
  LIST.forEach(function (c) { byId[c.id] = c; });

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("sg:state", null);
  // Saved state is keyed on the date, but a shared link can hand you a
  // DIFFERENT puzzle on a day you have already played your own. Without the
  // index in the key you inherit that game's guesses, or land straight on a
  // finished screen for a puzzle you never saw.
  if (!state || state.date !== todayKey || state.idx !== link.idx) {
    state = { date: todayKey, idx: link.idx, guesses: [], done: false, won: false }; // guesses: constellation ids
  }
  function misses() { return state.guesses.length; }

  // ---- Star map -------------------------------------------------------------
  function drawMap() {
    var canvas = document.getElementById("starmap");
    var size = Math.min(canvas.parentElement.clientWidth || 340, 380);
    var dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr; canvas.height = size * dpr;
    canvas.style.width = size + "px"; canvas.style.height = size + "px";
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    var s = size / 100;

    // Night sky + faint background stars (seeded, so stable per day).
    ctx.fillStyle = "#0a0920";
    ctx.fillRect(0, 0, size, size);
    var rnd = daily.mulberry32(daily.hashString("sgbg:" + todayKey));
    for (var i = 0; i < 60; i++) {
      ctx.globalAlpha = 0.08 + rnd() * 0.25;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(rnd() * size, rnd() * size, rnd() * 1.1 + 0.3, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Connecting lines.
    ctx.strokeStyle = "rgba(240,171,252,0.4)";
    ctx.lineWidth = 1.2;
    target.lines.forEach(function (ln) {
      var a = target.stars[ln[0]], b = target.stars[ln[1]];
      ctx.beginPath();
      ctx.moveTo(a[0] * s, a[1] * s);
      ctx.lineTo(b[0] * s, b[1] * s);
      ctx.stroke();
    });

    // Stars, sized by magnitude (1 = brightest).
    target.stars.forEach(function (st) {
      var r = (4.6 - st[2]) * 1.5 * (size / 340);
      var g = ctx.createRadialGradient(st[0] * s, st[1] * s, 0, st[0] * s, st[1] * s, r * 2.4);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.4, "rgba(240,171,252,0.5)");
      g.addColorStop(1, "rgba(240,171,252,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(st[0] * s, st[1] * s, r * 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(st[0] * s, st[1] * s, r, 0, 7); ctx.fill();
    });
  }

  // ---- Autocomplete ---------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var out = [];
    LIST.forEach(function (c) {
      if (state.guesses.indexOf(c.id) !== -1) return;
      var hay = (c.name.en + " " + c.name["zh-hk"] + " " + c.name["zh-cn"]).toLowerCase();
      if (hay.indexOf(lq) !== -1) {
        out.push({ label: L(c.name), sub: curLang() === "en" ? "" : c.name.en, value: c.id });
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
    Quirky.storage.set("sg:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("sg_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("sg.puzzleNo").replace("{n}", daily.dayNumber());

    var hints = document.getElementById("hints");
    hints.innerHTML = "";
    function hint(text) { hints.appendChild(el("span", { class: "sg-hint", text: text })); }
    if (state.done || misses() >= 1) hint("🧭 " + L(DATA.hemis[target.hemi]));
    if (state.done || misses() >= 2) hint("🗓️ " + L(DATA.seasons[target.season]));
    if (state.done || misses() >= 3) hint("📜 " + L(target.hint));
    if (state.done || misses() >= 5) hint("🅰️ " + t("sg.startsWith").replace("{c}", target.name.en[0]));
    if (!state.done && misses() < 1) {
      hints.appendChild(el("span", { class: "sg-hint faint", text: t("sg.hintsSoon") }));
    }

    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (id) {
      var g = byId[id];
      var hit = id === target.id;
      list.appendChild(el("div", { class: "guess-row" + (hit ? " win" : "") }, [
        el("span", { class: "who", text: L(g.name) }),
        el("span", { class: "sg-badge " + (hit || g.hemi === target.hemi ? "on" : "off"),
          text: "🧭" + (hit || g.hemi === target.hemi ? "✓" : "✗") }),
        el("span", { class: "dir", text: hit ? "🔭" : "❌" })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("sg.guess") + " " + (i + 1) }));
    }

    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🔭" : "🌌";
    document.getElementById("end-title").textContent = state.won
      ? t("sg.won").replace("{n}", state.guesses.length)
      : t("sg.wasIt");
    document.getElementById("end-answer").textContent =
      L(target.name) + (curLang() === "en" ? "" : " · " + target.name.en) + " — " + L(target.hint);
    document.getElementById("next-in").textContent = t("sg.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    var out = "";
    state.guesses.forEach(function (id) {
      out += id === target.id ? "🟩" : byId[id].hemi === target.hemi ? "🟨" : "⬛";
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) out += "⬜";
    return out;
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#f0abfc",
      emoji: "🔭",
      kicker: "Stargaze",
      title: document.getElementById("end-title").textContent,
      subtitle: t("sg.puzzleNo").replace("{n}", daily.dayNumber()),
      grid: shareGrid(),
      file: "quirky-stargaze"
    });
    Quirky.analytics.track("sg_card");
  }

  function share() {
    var head = "🔭 " + Quirky.config.BRAND + " Stargaze #" + daily.dayNumber() + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    var shareUrl = Quirky.share.siteUrl("apps/stargaze/index.html");
    if (link.idx !== -1) {
      shareUrl = Quirky.link.encodeUrl(shareUrl, { day: link.day, idx: link.idx, locale: curLang() });
    }
    Quirky.share.shareResult({
      title: "Stargaze",
      text: head + "\n" + shareGrid(),
      url: shareUrl
    });
    Quirky.analytics.track("sg_share");
  }

  // ---- Modals ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("sg.helpTitle"),
      body: "<p>" + t("sg.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("sg.help2") + "</li>" +
        "<li>" + t("sg.help3") + "</li>" +
        "<li>" + t("sg.help4") + "</li>" +
        "</ul><p class='faint'>" + t("sg.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("sg.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("sg.winRate")),
        statBox(s.streak, t("sg.streak")),
        statBox(s.bestStreak, t("sg.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("sg.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  window.addEventListener("resize", drawMap);
  document.addEventListener("quirky:languagechange", function () { render(); });
  drawMap();
  render();
  Quirky.analytics.track("sg_start");
})();
