/* Ticker Tape — guess the company from its (approximate) historical chart.
   Clues drip after each miss: sector → market-cap bucket → HQ country →
   first letter → ticker length. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Ticker Tape", accent: "#34d399" });

  var APP_ID = "tickertape";
  var MAX_GUESSES = 6;
  function mcapLabel(m) {
    return m === "mega" ? t("tt.mcapMega") : m === "large" ? t("tt.mcapLarge") : m === "mid" ? t("tt.mcapMid") : t("tt.mcapSmall");
  }

  var companies = Quirky.data.tickers.map(function (t) {
    return { ticker: t[0], name: t[1], sector: t[2], hqCountry: t[3], mcap: t[4], startY: t[5], startQ: t[6], period: t[7], series: t[8] };
  });
  var byTicker = {};
  companies.forEach(function (c) { byTicker[c.ticker] = c; });

  // Resolve either an incoming ?p= link (someone else's exact chart) or
  // today's normal daily. idx/day travel with a share so the link keeps
  // pointing at THIS chart even after the dataset grows (see common/link.js).
  var linkResult = Quirky.link.resolve(companies, "tickertape");
  var target = linkResult.item;
  if (linkResult.shared) Quirky.link.strip();
  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("tt:state", null);
  // Saved state is keyed on the date, but a shared link can hand you a
  // DIFFERENT puzzle on a day you have already played your own. Without the
  // index in the key you inherit that game's guesses, or land straight on a
  // finished screen for a puzzle you never saw.
  if (!state || state.date !== todayKey || state.idx !== linkResult.idx) {
    state = { date: todayKey, idx: linkResult.idx, guesses: [], done: false, won: false };
  }


  // ---- Chart --------------------------------------------------------------
  function drawChart() {
    var canvas = document.getElementById("chart");
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 640, h = 260;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var s = target.series;
    var min = Math.min.apply(null, s), max = Math.max.apply(null, s);
    var pad = (max - min) * 0.1 || 1;
    min -= pad; max += pad;
    var padL = 46, padR = 10, padT = 10, padB = 22;
    var iw = w - padL - padR, ih = h - padT - padB;
    function X(i) { return padL + (i / (s.length - 1)) * iw; }
    function Y(v) { return padT + (1 - (v - min) / (max - min)) * ih; }

    var css = getComputedStyle(document.body);
    var gridCol = css.getPropertyValue("--border").trim() || "rgba(255,255,255,0.09)";
    var textCol = css.getPropertyValue("--text-faint").trim() || "#6b7186";

    // Grid + y labels
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = textCol;
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var v = min + (g / 4) * (max - min);
      var y = Y(v);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText("$" + (v >= 100 ? Math.round(v) : v.toFixed(v >= 10 ? 1 : 2)), padL - 6, y + 4);
    }
    // X labels: year marks
    ctx.textAlign = "center";
    for (var i = 0; i < s.length; i++) {
      var q = (target.startQ - 1 + i) % 4;
      var yy = target.startY + Math.floor((target.startQ - 1 + i) / 4);
      if (q === 0 && yy % 2 === 1) ctx.fillText("'" + String(yy).slice(2), X(i), h - 6);
    }

    // Area fill + line
    var up = s[s.length - 1] >= s[0];
    var lineCol = up ? "#34d399" : "#f87171";
    var grad = ctx.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, up ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.beginPath();
    ctx.moveTo(X(0), Y(s[0]));
    for (var j = 1; j < s.length; j++) ctx.lineTo(X(j), Y(s[j]));
    ctx.lineTo(X(s.length - 1), h - padB); ctx.lineTo(X(0), h - padB); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(X(0), Y(s[0]));
    for (var k = 1; k < s.length; k++) ctx.lineTo(X(k), Y(s[k]));
    ctx.strokeStyle = lineCol; ctx.lineWidth = 2.5;
    ctx.lineJoin = "round"; ctx.stroke();
  }

  // ---- Clues --------------------------------------------------------------------
  function clueList() {
    return [
      t("tt.clueSector").replace("{v}", target.sector),
      t("tt.clueMcap").replace("{v}", mcapLabel(target.mcap)),
      t("tt.clueHQ").replace("{v}", target.hqCountry),
      t("tt.clueStarts").replace("{v}", target.name.charAt(0)),
      t("tt.clueLen").replace("{n}", String(target.ticker.replace(".", "").length))
    ];
  }

  function renderClues() {
    var zone = document.getElementById("clues");
    zone.innerHTML = "";
    var wrongCount = state.guesses.filter(function (tk) { return tk !== target.ticker; }).length;
    clueList().slice(0, Math.min(wrongCount, 5)).forEach(function (c) {
      zone.appendChild(el("span", { class: "chip clue", text: c }));
    });
    if (wrongCount === 0 && !state.done) {
      zone.appendChild(el("span", { class: "chip chip-neutral", text: t("tt.cluesHint") }));
    }
  }

  // ---- Autocomplete ---------------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    return companies
      .filter(function (c) {
        if (state.guesses.indexOf(c.ticker) !== -1) return false;
        return c.ticker.toLowerCase().indexOf(lq) === 0 || c.name.toLowerCase().indexOf(lq) !== -1;
      })
      .map(function (c) { return { label: c.ticker + " · " + c.name, sub: c.sector, value: c }; });
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  // ---- Game ------------------------------------------------------------------------
  function makeGuess(c) {
    if (state.done || state.guesses.indexOf(c.ticker) !== -1) return;
    state.guesses.push(c.ticker);
    if (c.ticker === target.ticker) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("tt:state", state);
    render();
    if (state.done) {
      Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
      Quirky.storage.markDailyDone(APP_ID);
      Quirky.analytics.track("tt_done", { won: state.won, guesses: state.guesses.length });
    }
  }

  function hintFor(c) {
    if (c.ticker === target.ticker) return "";
    var same = [];
    if (c.sector === target.sector) same.push(t("tt.hintSector"));
    if (c.hqCountry === target.hqCountry) same.push(t("tt.hintHQ"));
    if (c.mcap === target.mcap) same.push(t("tt.hintSize"));
    return same.length ? same.join(" · ") : t("tt.noMatch");
  }

  function render() {
    document.getElementById("puzzle-no").textContent = t("tt.chartNo").replace("{n}", linkResult.day);
    document.getElementById("chart-period").textContent = target.period + t("tt.chartNote");
    renderClues();
    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (t) {
      var c = byTicker[t];
      var win = t === target.ticker;
      var row = el("div", { class: "guess-row" + (win ? " win" : "") }, [
        el("span", {}, [
          el("span", { class: "code", text: c.ticker }),
          el("span", { text: c.name })
        ]),
        el("span", { class: "hint" + (hintFor(c).indexOf("✓") !== -1 ? " close" : ""), text: win ? "🎯" : hintFor(c) })
      ]);
      list.appendChild(row);
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("tt.guess") + " " + (i + 1) }));
    }
    input.disabled = state.done;
    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    var first = target.series[0], lastV = target.series[target.series.length - 1];
    var change = Math.round(100 * (lastV - first) / first);
    document.getElementById("end-emoji").textContent = state.won ? "🎉" : "🧾";
    document.getElementById("end-title").textContent = state.won
      ? t("tt.won").replace("{n}", state.guesses.length)
      : t("tt.wasIt") + " " + target.ticker + " — " + target.name;
    document.getElementById("end-fact").textContent =
      target.name + " (" + target.ticker + ") · " + target.sector + " · " + t("tt.hq") + " " + target.hqCountry +
      " · " + (change >= 0 ? "+" : "") + change + "% " + t("tt.overWindow");
    document.getElementById("next-in").textContent = t("tt.nextIn");
    document.getElementById("btn-share").onclick = share;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function share() {
    var grid = state.guesses.map(function (t) {
      if (t === target.ticker) return "🟩";
      return byTicker[t].sector === target.sector ? "🟨" : "⬛";
    }).join("");
    var head = "📈 Ticker Tape #" + linkResult.day + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    var url = Quirky.share.siteUrl("apps/tickertape/index.html");
    if (linkResult.idx !== -1) {
      url = Quirky.link.encodeUrl(url, { day: linkResult.day, idx: linkResult.idx, locale: Quirky.i18n.current });
    }
    Quirky.share.shareResult({
      title: "Ticker Tape",
      text: head + "\n" + grid,
      url: url
    });
  }

  // ---- Help & stats -------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("tt.helpTitle"),
      body: "<p>" + t("tt.help1") + " <strong>" + t("tt.help1b") + "</strong></p>" +
        "<ul class='dim'>" +
        "<li>" + t("tt.help2") + "</li>" +
        "<li>" + t("tt.help3") + "</li>" +
        "</ul>" +
        "<p class='faint'>" + t("tt.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row", style: "margin:14px 0" }, [
        statBox(s.played, t("tt.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("tt.winRate")),
        statBox(s.streak, t("tt.streak")),
        statBox(s.bestStreak, t("tt.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("tt.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  drawChart();
  render();
  window.addEventListener("resize", drawChart);
  // Redraw on theme change (grid colors come from CSS variables).
  new MutationObserver(drawChart).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
