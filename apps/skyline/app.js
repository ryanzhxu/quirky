/* Skyline — guess the city from its silhouette.
   Answers come from cities with hand-authored landmark silhouettes; guesses
   come from the full ~150-city dataset. Distance/bearing reuse Quirky.geo. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, geo = Quirky.geo, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Skyline", accent: "#fb923c" });

  var APP_ID = "skyline";
  var MAX_GUESSES = 6;

  var cities = Quirky.data.cities.map(function (c) {
    return { name: c[0], country: c[1], lat: c[2], lon: c[3] };
  });
  var byName = {};
  cities.forEach(function (c) { byName[c.name] = c; });

  var POOL = Object.keys(Quirky.data.landmarks)
    .map(function (name) { return byName[name]; })
    .filter(Boolean);

  var link = Quirky.link.resolve(POOL, "skyline");
  var target = link.item;
  if (link.shared) Quirky.link.strip();
  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("sk:state", null);
  // Saved state is keyed on the date, but a shared link can hand you a
  // DIFFERENT puzzle on a day you have already played your own. Without the
  // index in the key you inherit that game's guesses, or land straight on a
  // finished screen for a puzzle you never saw.
  if (!state || state.date !== todayKey || state.idx !== link.idx) {
    state = { date: todayKey, idx: link.idx, guesses: [], done: false, won: false };
  }


  function drawSkyline() {
    Quirky.silhouette.draw(
      document.getElementById("skyline"),
      Quirky.data.landmarks[target.name],
      target.name,
      { height: 300 }
    );
  }

  // ---- Autocomplete -----------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    return cities
      .filter(function (c) {
        if (state.guesses.indexOf(c.name) !== -1) return false;
        return (c.name + " " + c.country).toLowerCase().indexOf(lq) !== -1;
      })
      .sort(function (a, b) {
        var as = a.name.toLowerCase().indexOf(lq) === 0 ? 0 : 1;
        var bs = b.name.toLowerCase().indexOf(lq) === 0 ? 0 : 1;
        return as - bs;
      })
      .map(function (c) { return { label: c.name, sub: c.country, value: c }; });
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  // ---- Game -----------------------------------------------------------------------
  function guessInfo(c) {
    var km = geo.distanceKm(c.lat, c.lon, target.lat, target.lon);
    return {
      city: c,
      km: Math.round(km),
      bearing: geo.bearingDeg(c.lat, c.lon, target.lat, target.lon),
      pct: geo.proximityPct(km),
      hit: c.name === target.name
    };
  }

  function makeGuess(c) {
    if (state.done || state.guesses.indexOf(c.name) !== -1) return;
    state.guesses.push(c.name);
    var g = guessInfo(c);
    if (g.hit) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("sk:state", state);
    render();
    if (state.done) {
      Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
      Quirky.storage.markDailyDone(APP_ID);
      Quirky.analytics.track("sk_done", { won: state.won, guesses: state.guesses.length });
    }
  }

  function render() {
    document.getElementById("puzzle-no").textContent = t("sk.cityNo").replace("{n}", daily.dayNumber());
    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (name) {
      var g = guessInfo(byName[name]);
      list.appendChild(el("div", { class: "guess-row" + (g.hit ? " win" : "") }, [
        el("span", { class: "who" }, [
          el("span", { text: g.city.name }),
          el("span", { class: "place", text: g.city.country })
        ]),
        el("span", { class: "dist", text: g.hit ? "🎯" : g.km.toLocaleString() + " km" }),
        el("span", { class: "dir", "aria-label": g.hit ? t("dir.correct") : t("dir.toward").replace("{d}", t("dir." + geo.bearingToDir(g.bearing))), text: g.hit ? "✅" : geo.bearingToArrow(g.bearing) }),
        el("span", { class: "pct", text: g.pct + "%" })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("sk.guess") + " " + (i + 1) }));
    }
    input.disabled = state.done;
    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🎉" : "🌃";
    document.getElementById("end-title").textContent = state.won
      ? t("sk.won").replace("{n}", state.guesses.length)
      : t("sk.wasIt") + " " + target.name;
    document.getElementById("end-fact").textContent =
      target.name + ", " + target.country + " — " + t("sk.lookAgain");
    document.getElementById("next-in").textContent = t("sk.nextIn");
    document.getElementById("btn-share").onclick = share;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function share() {
    var grid = state.guesses.map(function (name) {
      var g = guessInfo(byName[name]);
      return g.hit ? "🎯✅" : geo.heatSquare(g.km) + geo.bearingToArrow(g.bearing);
    }).join("\n");
    var head = "🌆 Skyline #" + daily.dayNumber() + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    var shareUrl = Quirky.share.siteUrl("apps/skyline/index.html");
    if (link.idx !== -1) {
      shareUrl = Quirky.link.encodeUrl(shareUrl, { day: link.day, idx: link.idx, locale: Quirky.i18n.current });
    }
    Quirky.share.shareResult({
      title: "Skyline",
      text: head + "\n" + grid,
      url: shareUrl
    });
  }

  // ---- Help & stats ----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("sk.helpTitle"),
      body: "<p>" + t("sk.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("sk.help2") + "</li>" +
        "<li>" + t("sk.help3").replace(/</g, "&lt;") + "</li>" +
        "<li>" + t("sk.help4") + "</li>" +
        "</ul><p class='faint'>" + t("sk.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row", style: "margin:14px 0" }, [
        statBox(s.played, t("sk.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("sk.winRate")),
        statBox(s.streak, t("sk.streak")),
        statBox(s.bestStreak, t("sk.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("sk.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });
  drawSkyline();
  render();
  window.addEventListener("resize", drawSkyline);
})();
