/* FIRE Lab — compound growth, FIRE date and DCA in one live calculator.
   Everything computes in "today's money" (real returns). Fully client-side. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "FIRE Lab", accent: "#2dd4bf" });

  // ---- Currency ------------------------------------------------------------
  var sel = document.getElementById("in-currency");
  Quirky.data.currencies.forEach(function (c) {
    sel.appendChild(el("option", { value: c[0], text: c[0] + " — " + c[1] }));
  });

  function detectCurrency() {
    var saved = Quirky.storage.get("fire:currency");
    if (saved) return saved;
    try {
      var loc = new Intl.Locale(navigator.language || "en-US");
      var region = loc.region || (loc.maximize && loc.maximize().region);
      return (region && Quirky.data.regionCurrency[region]) || "USD";
    } catch (e) { return "USD"; }
  }
  sel.value = detectCurrency();
  if (!sel.value) sel.value = "USD";

  function fmt(v) {
    try {
      return new Intl.NumberFormat(navigator.language || "en-US", {
        style: "currency", currency: sel.value, maximumFractionDigits: 0
      }).format(v);
    } catch (e) { return sel.value + " " + Math.round(v).toLocaleString(); }
  }

  // ---- Inputs ----------------------------------------------------------------
  var IDS = ["in-age", "in-savings", "in-monthly", "in-return", "in-inflation", "in-spend", "in-swr"];
  function num(id) { return parseFloat(document.getElementById(id).value) || 0; }

  function readInputs() {
    return {
      age: Math.min(Math.max(num("in-age"), 14), 90),
      savings: Math.max(num("in-savings"), 0),
      monthly: Math.max(num("in-monthly"), 0),
      ret: num("in-return") / 100,
      inf: num("in-inflation") / 100,
      spend: Math.max(num("in-spend"), 0),
      swr: Math.max(num("in-swr"), 0.5) / 100
    };
  }

  // ---- Math --------------------------------------------------------------------
  var HORIZON_YEARS = 70;

  function project(p) {
    var realAnnual = (1 + p.ret) / (1 + p.inf) - 1;
    var rm = Math.pow(1 + realAnnual, 1 / 12) - 1;
    var target = p.spend / p.swr;
    var balances = [p.savings];
    var bal = p.savings;
    var fireMonth = bal >= target ? 0 : -1;
    for (var m = 1; m <= HORIZON_YEARS * 12; m++) {
      bal = bal * (1 + rm) + p.monthly;
      if (m % 12 === 0) balances.push(bal);
      if (fireMonth === -1 && bal >= target) fireMonth = m;
    }
    // Coast FI: pot that grows (no contributions) to the target by age 65.
    var yearsTo65 = Math.max(65 - p.age, 0);
    var coast = target / Math.pow(1 + realAnnual, yearsTo65);
    return {
      target: target,
      balances: balances,             // yearly, in today's money
      fireMonth: fireMonth,           // -1 = not within horizon
      coast: coast,
      lean: (p.spend * 0.7) / p.swr,
      fat: (p.spend * 1.5) / p.swr,
      realAnnual: realAnnual
    };
  }

  // ---- Chart ---------------------------------------------------------------------
  function drawChart(p, r) {
    var canvas = document.getElementById("fire-chart");
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 640, h = 260;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Show up to FIRE + 5 years (or 40 years if never).
    var years = r.fireMonth >= 0 ? Math.min(Math.ceil(r.fireMonth / 12) + 5, HORIZON_YEARS) : 40;
    years = Math.max(years, 10);
    var series = r.balances.slice(0, years + 1);
    var maxV = Math.max(Math.max.apply(null, series), r.target) * 1.08;

    var padL = 8, padR = 8, padT = 12, padB = 22;
    var iw = w - padL - padR, ih = h - padT - padB;
    function X(i) { return padL + (i / years) * iw; }
    function Y(v) { return padT + (1 - v / maxV) * ih; }

    var css = getComputedStyle(document.body);
    var gridCol = css.getPropertyValue("--border").trim() || "rgba(255,255,255,0.09)";
    var textCol = css.getPropertyValue("--text-faint").trim() || "#6b7186";

    // Target line
    ctx.strokeStyle = "#fbbf24";
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(padL, Y(r.target)); ctx.lineTo(w - padR, Y(r.target)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("FIRE " + fmt(r.target), padL + 4, Y(r.target) - 6);

    // X-axis year labels
    ctx.fillStyle = textCol;
    ctx.font = "11px system-ui, sans-serif";
    ctx.textAlign = "center";
    var step = years <= 15 ? 3 : years <= 30 ? 5 : 10;
    for (var yv = 0; yv <= years; yv += step) {
      ctx.fillText("+" + yv + t("fl.yAbbrev"), X(yv), h - 6);
      ctx.strokeStyle = gridCol;
      ctx.beginPath(); ctx.moveTo(X(yv), padT); ctx.lineTo(X(yv), h - padB); ctx.stroke();
    }

    // Balance area + line
    var grad = ctx.createLinearGradient(0, padT, 0, h - padB);
    grad.addColorStop(0, "rgba(45,212,191,0.3)");
    grad.addColorStop(1, "rgba(45,212,191,0)");
    ctx.beginPath();
    ctx.moveTo(X(0), Y(series[0]));
    for (var i = 1; i < series.length; i++) ctx.lineTo(X(i), Y(Math.min(series[i], maxV)));
    ctx.lineTo(X(series.length - 1), h - padB); ctx.lineTo(X(0), h - padB);
    ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(X(0), Y(series[0]));
    for (var j = 1; j < series.length; j++) ctx.lineTo(X(j), Y(Math.min(series[j], maxV)));
    ctx.strokeStyle = "#2dd4bf"; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();

    // FIRE point
    if (r.fireMonth >= 0 && r.fireMonth / 12 <= years) {
      var fx = X(r.fireMonth / 12), fy = Y(r.target);
      ctx.beginPath(); ctx.arc(fx, fy, 6, 0, 7);
      ctx.fillStyle = "#fbbf24"; ctx.fill();
      ctx.font = "16px system-ui, sans-serif";
      ctx.fillText("🔥", fx, fy - 12);
    }
  }

  // ---- Render --------------------------------------------------------------------
  var lastRun = null;

  function recalc() {
    var p = readInputs();
    var r = project(p);
    lastRun = { p: p, r: r };
    Quirky.storage.set("fire:currency", sel.value);

    document.getElementById("out-target").textContent = fmt(r.target);
    if (r.fireMonth === 0) {
      document.getElementById("out-years").textContent = t("fl.now");
      document.getElementById("out-age").textContent = p.age;
    } else if (r.fireMonth > 0) {
      var yrs = r.fireMonth / 12;
      document.getElementById("out-years").textContent =
        yrs < 1 ? Math.round(yrs * 12) + t("fl.mo") : (Math.round(yrs * 10) / 10) + t("fl.yr");
      document.getElementById("out-age").textContent = Math.round(p.age + yrs);
    } else {
      document.getElementById("out-years").textContent = t("fl.beyondYears");
      document.getElementById("out-age").textContent = "—";
    }

    var zone = document.getElementById("milestones");
    zone.innerHTML = "";
    [[t("fl.coastFi"), r.coast], [t("fl.leanFi"), r.lean], [t("fl.fireLabel"), r.target], [t("fl.fatFi"), r.fat]].forEach(function (m) {
      var reached = p.savings >= m[1];
      zone.appendChild(el("span", {
        class: "chip" + (reached ? "" : " chip-neutral"),
        text: m[0] + ": " + fmt(m[1]) + (reached ? " ✓" : "")
      }));
    });

    drawChart(p, r);
  }

  IDS.forEach(function (id) {
    document.getElementById(id).addEventListener("input", recalc);
  });
  sel.addEventListener("change", recalc);
  window.addEventListener("resize", function () { if (lastRun) drawChart(lastRun.p, lastRun.r); });
  new MutationObserver(function () { if (lastRun) drawChart(lastRun.p, lastRun.r); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // ---- Share ----------------------------------------------------------------------
  document.getElementById("btn-share-fire").addEventListener("click", function () {
    if (!lastRun) return;
    var p = lastRun.p, r = lastRun.r;
    var when = r.fireMonth === 0 ? t("fl.alreadyThere")
      : r.fireMonth > 0 ? t("fl.inYearsAge").replace("{y}", Math.round(r.fireMonth / 12 * 10) / 10).replace("{a}", Math.round(p.age + r.fireMonth / 12))
      : t("fl.beyondHorizon");
    var canvas = Quirky.share.makeCard({
      accent: "#2dd4bf",
      emoji: "🔥",
      kicker: t("fl.myPlan"),
      title: r.fireMonth >= 0 ? "FIRE " + when : t("fl.loadingTitle"),
      subtitle: t("fl.targetLabel") + fmt(r.target),
      lines: [t("fl.savingLine").replace("{amt}", fmt(p.monthly)).replace("{pct}", (p.ret * 100).toFixed(1))],
      chips: ["🌱 " + fmt(r.coast), "🎯 " + fmt(r.target)],
      footer: undefined
    });
    Quirky.share.previewCard(canvas, "quirky-fire-plan.png");
    Quirky.analytics.track("fire_share", {});
  });

  document.addEventListener("quirky:languagechange", function () { recalc(); });
  recalc();
})();
