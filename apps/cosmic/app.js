/* Cosmic — daily horoscope, natal big three, compatibility.
   All astrology math runs on-device (see astro.js). Daily text is deterministic
   per sign + date, so everyone with the same sign sees the same stars today. */
(function () {
  "use strict";
  var ui = Orbit.ui, el = Orbit.ui.el, daily = Orbit.daily;
  var SIGNS = Orbit.data.signs;
  var H = Orbit.data.horoscope;
  var t = function (k) { return (window.Orbit && Orbit.i18n) ? Orbit.i18n.t(k) : k; };
  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function signName(s) { return s.name[curLang()] || s.name.en; }
  function signBlurb(s) { return s.blurb[curLang()] || s.blurb.en; }
  function localePool(loc) { return loc[curLang()] || loc.en; }

  Orbit.ui.initChrome({ root: "../../", app: "Cosmic", accent: "#a78bfa" });

  // ---- Tabs -----------------------------------------------------------------
  var tabs = document.querySelectorAll(".tab");
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      tabs.forEach(function (x) { x.classList.toggle("active", x === t); });
      ["today", "chart", "match"].forEach(function (name) {
        document.getElementById("tab-" + name).classList.toggle("hidden", name !== t.dataset.tab);
      });
    });
  });

  // ---- Sun sign from a date (exact, via solar longitude) ----------------------
  function sunSignForDate(y, m, d, hoursUTC) {
    var jd = Orbit.astro.julianDay(y, m, d, hoursUTC === undefined ? 12 : hoursUTC);
    return SIGNS[Orbit.astro.signIndex(Orbit.astro.sunLongitude(jd))];
  }

  // =================== TODAY ====================================================
  var currentSign = null;

  function renderSignPicker() {
    var zone = document.getElementById("sign-picker");
    zone.innerHTML = "";
    SIGNS.forEach(function (s) {
      var cell = el("button", {
        class: "sign-cell", role: "option",
        "aria-selected": String(currentSign && currentSign.id === s.id)
      }, [el("span", { class: "se", "aria-hidden": "true", text: s.emoji }), signName(s)]);
      cell.addEventListener("click", function () { pickSign(s); });
      zone.appendChild(cell);
    });
  }

  function pickSign(s) {
    currentSign = s;
    Orbit.storage.set("cosmic:sign", s.id);
    renderSignPicker();
    renderToday();
  }

  function composeToday(sign, date) {
    var rng = daily.rngFor("cosmic:" + sign.id, date);
    function pick(loc) { var arr = localePool(loc); return arr[Math.floor(rng() * arr.length)]; }
    return {
      text: pick(H.opener) + " " + pick(H.love) + " " + pick(H.career) + " " + pick(H.wellness) + " " + pick(H.closer),
      color: pick(H.luckyColors),
      emoji: H.luckyEmoji[Math.floor(rng() * H.luckyEmoji.length)],
      number: 1 + Math.floor(rng() * 99)
    };
  }

  function renderToday() {
    var card = document.getElementById("today-card");
    if (!currentSign) { card.classList.add("hidden"); return; }
    card.classList.remove("hidden");
    var today = composeToday(currentSign, new Date());
    document.getElementById("today-emoji").textContent = currentSign.emoji;
    document.getElementById("today-sign").textContent = signName(currentSign);
    document.getElementById("today-date").textContent = new Date().toLocaleDateString(document.documentElement.lang || undefined, { weekday: "long", month: "long", day: "numeric" });
    document.getElementById("today-text").textContent = today.text;
    var lucky = document.getElementById("lucky-row");
    lucky.innerHTML = "";
    lucky.appendChild(el("span", { class: "chip", text: t("co.luckyColor") + " " + today.color }));
    lucky.appendChild(el("span", { class: "chip", text: t("co.luckyNumber") + " " + today.number }));
    lucky.appendChild(el("span", { class: "chip", text: t("co.luckyCharm") + " " + today.emoji }));

    var btn = document.getElementById("btn-checkin");
    if (Orbit.storage.isDoneToday("cosmic")) {
      btn.textContent = t("co.checkedIn");
      btn.disabled = true;
    } else {
      btn.textContent = t("co.checkin");
      btn.disabled = false;
    }
    Orbit.ui.mountNextUp(document.getElementById("tab-today"), "../../", "cosmic");
  }

  document.getElementById("btn-checkin").addEventListener("click", function () {
    var s = Orbit.storage.markDailyDone("cosmic");
    ui.toast(t("co.streakToast").replace("{n}", s.current).replace("{s}", s.current === 1 ? "" : "s"));
    Orbit.analytics.track("cosmic_checkin", { streak: s.current });
    renderToday();
  });

  document.getElementById("btn-share-today").addEventListener("click", function () {
    if (!currentSign) return;
    var today = composeToday(currentSign, new Date());
    var canvas = Orbit.share.makeCard({
      accent: "#a78bfa",
      emoji: currentSign.emoji,
      kicker: t("co.kickerToday"),
      title: signName(currentSign),
      subtitle: new Date().toLocaleDateString(document.documentElement.lang || undefined, { month: "long", day: "numeric" }),
      lines: [today.text.split(" ").slice(0, 26).join(" ") + "…"],
      chips: ["🎨 " + today.color, "#" + today.number, today.emoji],
      footer: undefined
    });
    Orbit.share.previewCard(canvas, "orbit-cosmic-today.png");
  });

  // =================== MY CHART ==================================================
  var cities = Orbit.data.cities;
  var chosenCity = null;

  Orbit.ui.autocomplete(
    document.getElementById("birth-city"),
    function (q) {
      var lq = q.toLowerCase();
      return cities
        .filter(function (c) { return (c[0] + " " + c[1]).toLowerCase().indexOf(lq) !== -1; })
        .map(function (c) { return { label: c[0], sub: c[1], value: c }; });
    },
    function (item) {
      chosenCity = item.value;
      document.getElementById("birth-city").value = item.label + ", " + item.sub;
      document.getElementById("manual-coords").classList.add("hidden");
    }
  );

  document.getElementById("btn-manual").addEventListener("click", function () {
    document.getElementById("manual-coords").classList.toggle("hidden");
  });

  var lastChart = null;
  function renderBig3(sun, moon, rising, placeLabel) {
    var big3 = document.getElementById("big3");
    big3.innerHTML = "";
    [[t("co.sun"), sun, t("co.sunNote")],
     [t("co.moon"), moon, t("co.moonNote")],
     [t("co.rising"), rising, t("co.risingNote")]].forEach(function (row) {
      big3.appendChild(el("div", { class: "b3 anim-in" }, [
        el("span", { class: "glyph", "aria-hidden": "true", text: row[1].emoji }),
        el("span", {}, [
          el("div", { class: "what", text: row[0] }),
          el("div", { class: "who", text: signName(row[1]) }),
          el("div", { class: "why", text: signBlurb(row[1]) + " (" + row[2] + ")" })
        ])
      ]));
    });
    document.getElementById("chart-note").textContent = t("co.chartNote").replace("{place}", placeLabel);
  }

  document.getElementById("btn-compute").addEventListener("click", function () {
    var dateStr = document.getElementById("birth-date").value;
    var timeStr = document.getElementById("birth-time").value || "12:00";
    if (!dateStr) { ui.toast(t("co.toastNoDate")); return; }

    var lat, lon, tz, placeLabel;
    var manual = !document.getElementById("manual-coords").classList.contains("hidden");
    if (manual && document.getElementById("man-lat").value !== "") {
      lat = parseFloat(document.getElementById("man-lat").value);
      lon = parseFloat(document.getElementById("man-lon").value);
      tz = parseFloat(document.getElementById("man-tz").value);
      if (isNaN(lat) || isNaN(lon)) { ui.toast(t("co.toastBadCoords")); return; }
      if (isNaN(tz)) tz = Math.round(lon / 15);
      placeLabel = lat.toFixed(1) + "°, " + lon.toFixed(1) + "°";
    } else if (chosenCity) {
      lat = chosenCity[2]; lon = chosenCity[3]; tz = chosenCity[4];
      placeLabel = chosenCity[0];
    } else {
      ui.toast(t("co.toastNoCity"));
      return;
    }

    var p = dateStr.split("-").map(Number);
    var tp = timeStr.split(":").map(Number);
    var hoursUTC = tp[0] + tp[1] / 60 - tz;
    var jd = Orbit.astro.julianDay(p[0], p[1], p[2], hoursUTC);

    var sun = SIGNS[Orbit.astro.signIndex(Orbit.astro.sunLongitude(jd))];
    var moon = SIGNS[Orbit.astro.signIndex(Orbit.astro.moonLongitude(jd))];
    var rising = SIGNS[Orbit.astro.signIndex(Orbit.astro.ascendant(jd, lat, lon))];

    renderBig3(sun, moon, rising, placeLabel);
    document.getElementById("chart-result").classList.remove("hidden");
    lastChart = { sun: sun, moon: moon, rising: rising, place: placeLabel };

    Orbit.storage.set("cosmic:birth", { date: dateStr, time: timeStr, lat: lat, lon: lon, tz: tz, place: placeLabel });
    if (!currentSign) pickSign(sun);
    Orbit.analytics.track("cosmic_chart", { sun: sun.id });

    document.getElementById("btn-share-chart").onclick = function () {
      var canvas = Orbit.share.makeCard({
        accent: "#a78bfa",
        emoji: "🌌",
        kicker: t("co.kickerChart"),
        title: signName(sun) + " " + t("co.sun"),
        subtitle: signName(moon) + " " + t("co.moon") + " · " + signName(rising) + " " + t("co.rising"),
        lines: [signBlurb(sun)],
        chips: [sun.emoji + " " + t("co.sun"), moon.emoji + " " + t("co.moon"), rising.emoji + " " + t("co.rising")],
        footer: undefined
      });
      Orbit.share.previewCard(canvas, "orbit-cosmic-chart.png");
    };
  });

  // Restore saved birth details.
  (function restoreBirth() {
    var b = Orbit.storage.get("cosmic:birth");
    if (!b) return;
    document.getElementById("birth-date").value = b.date;
    document.getElementById("birth-time").value = b.time;
    document.getElementById("birth-city").value = b.place || "";
    chosenCity = b.place ? [b.place, "", b.lat, b.lon, b.tz] : null;
  })();

  // =================== MATCCH =====================================================
  var selA = document.getElementById("match-a"), selB = document.getElementById("match-b");
  function populateSignSelect(sel) {
    sel.innerHTML = "";
    SIGNS.forEach(function (s) {
      sel.appendChild(el("option", { value: s.id, text: s.emoji + " " + signName(s) }));
    });
  }
  populateSignSelect(selA);
  populateSignSelect(selB);
  selB.selectedIndex = 6;

  function elementRelation(a, b) {
    if (a.element === b.element) return "same";
    var complements = { fire: "air", air: "fire", earth: "water", water: "earth" };
    return complements[a.element] === b.element ? "complement" : "cross";
  }

  function matchScore(a, b) {
    var rel = elementRelation(a, b);
    var base = rel === "same" ? 84 : rel === "complement" ? 76 : 58;
    if (a.modality === b.modality) base += rel === "cross" ? 6 : 4;
    if (a.id === b.id) base = 90; // self-pairing: chaotic but iconic
    var jitter = daily.hashString("match:" + [a.id, b.id].sort().join("+")) % 10;
    return Math.min(99, base + jitter);
  }

  var lastMatch = null;
  function renderMatch(a, b) {
    var score = matchScore(a, b);
    var tier = score >= 84 ? "high" : score >= 70 ? "good" : "growth";
    var tierLabel = tier === "high" ? t("co.tierHigh") : tier === "good" ? t("co.tierGood") : t("co.tierGrowth");
    var arr = localePool(Orbit.data.compat[tier]);
    var text = arr[daily.hashString("compat:" + [a.id, b.id].sort().join("+")) % arr.length];

    document.getElementById("match-emojis").textContent = a.emoji + " ✦ " + b.emoji;
    document.getElementById("match-score").textContent = score + "%";
    document.getElementById("match-tier").textContent = tierLabel;
    document.getElementById("match-text").textContent = text;
    document.getElementById("match-result").classList.remove("hidden");

    document.getElementById("btn-share-match").onclick = function () {
      var canvas = Orbit.share.makeCard({
        accent: "#a78bfa",
        emoji: a.emoji + b.emoji,
        kicker: t("co.compatibility"),
        title: score + "%",
        subtitle: signName(a) + " ✦ " + signName(b),
        lines: [text],
        chips: [tierLabel],
        footer: undefined
      });
      Orbit.share.previewCard(canvas, "orbit-cosmic-match.png");
    };
  }

  document.getElementById("btn-match").addEventListener("click", function () {
    var a = SIGNS.find(function (s) { return s.id === selA.value; });
    var b = SIGNS.find(function (s) { return s.id === selB.value; });
    renderMatch(a, b);
    lastMatch = { a: a, b: b };
    Orbit.analytics.track("cosmic_match", { a: a.id, b: b.id, score: matchScore(a, b) });
  });

  // ---- Boot -------------------------------------------------------------------
  var savedSign = Orbit.storage.get("cosmic:sign");
  if (savedSign) currentSign = SIGNS.find(function (s) { return s.id === savedSign; }) || null;
  renderSignPicker();
  document.addEventListener("orbit:languagechange", function () {
    renderSignPicker();
    renderToday();

    var prevA = selA.value, prevB = selB.value;
    populateSignSelect(selA);
    populateSignSelect(selB);
    selA.value = prevA;
    selB.value = prevB;

    if (lastChart && !document.getElementById("chart-result").classList.contains("hidden")) {
      renderBig3(lastChart.sun, lastChart.moon, lastChart.rising, lastChart.place);
    }
    if (lastMatch && !document.getElementById("match-result").classList.contains("hidden")) {
      renderMatch(lastMatch.a, lastMatch.b);
    }
  });
  renderToday();
})();
