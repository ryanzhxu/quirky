/* Atlas — guess the country from its outline.
   One deterministic mystery country per day; guesses give distance, bearing
   and proximity (geo.js), exactly like Great Circle's spine. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, geo = Quirky.geo, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Atlas", accent: "#f59e0b" });

  var APP_ID = "atlas";
  var MAX_GUESSES = 6;

  var COUNTRIES = Quirky.data.countries;
  var link = Quirky.link.resolve(COUNTRIES, "atlas");
  var target = link.item;
  if (link.shared) Quirky.link.strip();

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function nameOf(c) { return c.n[curLang()] || c.n.en; }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("at:state", null);
  // Saved state is keyed on the date, but a shared link can hand you a
  // DIFFERENT puzzle on a day you have already played your own. Without the
  // index in the key you inherit that game's guesses, or land straight on a
  // finished screen for a puzzle you never saw.
  if (!state || state.date !== todayKey || state.idx !== link.idx) {
    state = { date: todayKey, idx: link.idx, guesses: [], done: false, won: false }; // guesses: indices into COUNTRIES
  }

  // ---- Outline drawing ------------------------------------------------------
  function drawOutline() {
    var canvas = document.getElementById("outline");
    var size = Math.min(canvas.parentElement.clientWidth || 340, 380);
    var dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr; canvas.height = size * dpr;
    canvas.style.width = size + "px"; canvas.style.height = size + "px";
    var ctx = canvas.getContext("2d");
    ctx.scale((size / 108) * dpr, (size / 108) * dpr); // 100 box + 4 padding each side
    ctx.translate(4, 4);
    ctx.beginPath();
    target.r.forEach(function (ring) {
      ring.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
      });
      ctx.closePath();
    });
    var accent = getComputedStyle(document.body).getPropertyValue("--accent").trim() || "#f59e0b";
    ctx.fillStyle = accent + "2e";
    ctx.strokeStyle = accent;
    ctx.lineWidth = 0.8;
    ctx.fill("evenodd");
    ctx.stroke();
  }

  // ---- Autocomplete ---------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var out = [];
    COUNTRIES.forEach(function (c, i) {
      if (state.guesses.indexOf(i) !== -1) return;
      var hay = (c.n.en + " " + c.n["zh-hk"] + " " + c.n["zh-cn"]).toLowerCase();
      if (hay.indexOf(lq) !== -1) {
        out.push({ label: nameOf(c), sub: curLang() === "en" ? "" : c.n.en, value: i });
      }
    });
    return out;
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  function guessInfo(i) {
    var c = COUNTRIES[i];
    var km = geo.distanceKm(c.c[0], c.c[1], target.c[0], target.c[1]);
    return {
      country: c,
      km: Math.round(km),
      bearing: geo.bearingDeg(c.c[0], c.c[1], target.c[0], target.c[1]),
      pct: geo.proximityPct(km),
      hit: c === target
    };
  }

  function makeGuess(i) {
    if (state.done || state.guesses.indexOf(i) !== -1) return;
    state.guesses.push(i);
    var g = guessInfo(i);
    if (g.hit) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("at:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("at_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("at.puzzleNo").replace("{n}", daily.dayNumber());

    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (i) {
      var g = guessInfo(i);
      list.appendChild(el("div", { class: "guess-row" + (g.hit ? " win" : "") }, [
        el("span", { class: "who", text: nameOf(g.country) }),
        el("span", { class: "dist", text: g.hit ? "🎯" : g.km.toLocaleString() + " km" }),
        el("span", { class: "dir", "aria-label": g.hit ? t("dir.correct") : t("dir.toward").replace("{d}", t("dir." + geo.bearingToDir(g.bearing))), text: g.hit ? "✅" : geo.bearingToArrow(g.bearing) }),
        el("span", { class: "pct", text: g.pct + "%" })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("at.guess") + " " + (i + 1) }));
    }

    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🗺️" : "🧭";
    document.getElementById("end-title").textContent = state.won
      ? t("at.won").replace("{n}", state.guesses.length)
      : t("at.wasIt");
    document.getElementById("end-answer").textContent =
      nameOf(target) + (curLang() === "en" ? "" : " · " + target.n.en);
    document.getElementById("next-in").textContent = t("at.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    return state.guesses.map(function (i) {
      var g = guessInfo(i);
      return g.hit ? "🎯✅" : geo.heatSquare(g.km) + geo.bearingToArrow(g.bearing);
    }).join("\n");
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#f59e0b",
      emoji: "🗺️",
      kicker: "Atlas",
      title: document.getElementById("end-title").textContent,
      subtitle: t("at.puzzleNo").replace("{n}", daily.dayNumber()),
      grid: shareGrid(),
      file: "quirky-atlas"
    });
    Quirky.analytics.track("at_card");
  }

  function share() {
    var head = "🗺️ " + Quirky.config.BRAND + " Atlas #" + daily.dayNumber() + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    var url = Quirky.share.siteUrl("apps/atlas/index.html");
    if (link.idx !== -1) url = Quirky.link.encodeUrl(url, { day: link.day, idx: link.idx, locale: curLang() });
    Quirky.share.shareResult({
      title: "Atlas",
      text: head + "\n" + shareGrid(),
      url: url
    });
    Quirky.analytics.track("at_share");
  }

  // ---- Modals ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("at.helpTitle"),
      body: "<p>" + t("at.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("at.help2") + "</li>" +
        "<li>" + t("at.help3") + "</li>" +
        "<li>" + t("at.help4").replace(/</g, "&lt;") + "</li>" +
        "</ul><p class='faint'>" + t("at.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("at.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("at.winRate")),
        statBox(s.streak, t("at.streak")),
        statBox(s.bestStreak, t("at.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("at.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  window.addEventListener("resize", drawOutline);
  document.addEventListener("quirky:languagechange", function () { render(); });
  drawOutline();
  render();
  Quirky.analytics.track("at_start");
})();
