/* Life in Weeks — your whole life as one square per week, drawn on a canvas.
   Entirely on-device: the birthday lives in localStorage and never leaves. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Life in Weeks", accent: "#93c5fd" });

  var WEEK_MS = 7 * 86400000;
  var birthEl = document.getElementById("birth");
  var spanEl = document.getElementById("span");
  var spanOut = document.getElementById("span-out");
  var readout = document.getElementById("readout");
  var emptyHint = document.getElementById("empty-hint");
  var canvas = document.getElementById("grid");
  var trackedRender = false;

  // ---- State ---------------------------------------------------------------
  var birth = Quirky.storage.get("wk:birth", null); // "YYYY-MM-DD"
  var span = Quirky.storage.get("wk:span", 80);
  if (birth) birthEl.value = birth;
  spanEl.value = span; spanOut.textContent = span;

  function stats() {
    if (!birth) return null;
    var b = new Date(birth + "T00:00:00");
    if (isNaN(b)) return null;
    var now = new Date();
    if (b > now) return { future: true };
    var days = Math.floor((now - b) / 86400000);
    var lived = Math.floor((now - b) / WEEK_MS);
    var total = span * 52;
    var left = Math.max(0, total - lived);
    var age = Math.floor(days / 365.25);
    return {
      days: days, lived: lived, total: total, left: left,
      pct: Math.min(100, Math.round(100 * lived / total)),
      summers: Math.max(0, span - age), age: age
    };
  }

  // ---- Canvas grid ---------------------------------------------------------
  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function draw(s) {
    var cols = 52, rows = span;
    var wrap = canvas.parentElement;
    var maxW = Math.min(wrap.clientWidth || 640, 660);
    var gutter = 34;
    var cell = Math.max(4, Math.floor((maxW - gutter) / cols) - 2);
    var step = cell + 2;
    var w = gutter + cols * step, h = rows * step + 18;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    var ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    var accent = cssVar("--accent", "#93c5fd");
    var dimText = cssVar("--text-faint", "#6b7186");
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.textAlign = "right";

    for (var r = 0; r < rows; r++) {
      if (r % 10 === 0) { ctx.fillStyle = dimText; ctx.fillText(String(r), gutter - 8, r * step + cell); }
      for (var c = 0; c < cols; c++) {
        var idx = r * cols + c;
        var x = gutter + c * step, y = r * step + 6;
        if (idx < s.lived) {
          ctx.fillStyle = accent;
          ctx.globalAlpha = 0.9;
        } else if (idx === s.lived) {
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = dimText;
          ctx.globalAlpha = 0.18;
        }
        ctx.fillRect(x, y, cell, cell);
        ctx.globalAlpha = 1;
      }
    }
    // Halo around the current week so it reads as "you are here".
    var cur = s.lived, cx = gutter + (cur % cols) * step, cy = Math.floor(cur / cols) * step + 6;
    if (Math.floor(cur / cols) < rows) {
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
      ctx.strokeRect(cx - 2, cy - 2, cell + 4, cell + 4);
    }
  }

  // ---- Readout -------------------------------------------------------------
  function chip(text) { return el("span", { class: "chip", text: text }); }
  function n(v) { return v.toLocaleString(); }

  function render() {
    var s = stats();
    if (!s) { readout.classList.add("hidden"); emptyHint.classList.remove("hidden"); return; }
    if (s.future) { ui.toast(t("wk.futureBirth")); return; }
    readout.classList.remove("hidden"); emptyHint.classList.add("hidden");

    document.getElementById("week-title").textContent =
      t("wk.weekTitle").replace("{n}", n(s.lived + 1)).replace("{t}", n(s.total));
    var chips = document.getElementById("chips");
    chips.innerHTML = "";
    chips.appendChild(chip(t("wk.pctUsed").replace("{p}", s.pct)));
    chips.appendChild(chip(t("wk.lived").replace("{n}", n(s.lived))));
    chips.appendChild(chip(t("wk.left").replace("{n}", n(s.left))));
    chips.appendChild(chip(t("wk.daysOld").replace("{n}", n(s.days))));
    chips.appendChild(chip(t("wk.summers").replace("{n}", n(s.summers))));
    draw(s);
    if (!trackedRender) { trackedRender = true; Quirky.analytics.track("weeks_render", { span: span }); }
  }

  // ---- Events --------------------------------------------------------------
  birthEl.addEventListener("change", function () {
    birth = birthEl.value || null;
    Quirky.storage.set("wk:birth", birth);
    render();
  });
  spanEl.addEventListener("input", function () {
    span = parseInt(spanEl.value, 10) || 80;
    spanOut.textContent = span;
    Quirky.storage.set("wk:span", span);
    render();
  });

  document.getElementById("btn-share").addEventListener("click", function () {
    var s = stats();
    if (!s || s.future) return;
    Quirky.analytics.track("weeks_share");
    var card = Quirky.share.makeCard({
      accent: "#93c5fd",
      emoji: "🗓️",
      kicker: t("wk.kicker"),
      title: t("wk.cardTitle").replace("{p}", s.pct),
      subtitle: t("wk.weekTitle").replace("{n}", n(s.lived + 1)).replace("{t}", n(s.total)),
      chips: [
        t("wk.lived").replace("{n}", n(s.lived)),
        t("wk.left").replace("{n}", n(s.left)),
        t("wk.summers").replace("{n}", n(s.summers))
      ]
    });
    Quirky.share.previewCard(card, "quirky-weeks.png");
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("wk.helpTitle"),
      body: "<p>" + t("wk.help1") + "</p><p>" + t("wk.help2") + "</p><p>" + t("wk.help3") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", render);
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      if (muts[i].attributeName === "data-theme") { render(); return; }
    }
  }).observe(document.documentElement, { attributes: true });
  window.addEventListener("resize", function () { if (birth) render(); });

  render();
})();
