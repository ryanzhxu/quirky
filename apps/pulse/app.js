/* Pulse — Quirky wrapper around the standalone game core (game.js).
   Two modes: Endless (lives + combos) and Daily (12-round accuracy challenge,
   same targets for everyone today, shareable %). game.js stays portal-ready. */
(function () {
  "use strict";
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Pulse", accent: "#facc15" });

  var canvas = document.getElementById("game");
  if (!canvas.getContext || !canvas.getContext("2d")) return;

  var best = Quirky.storage.get("pulse:best", 0);
  var bestChip = document.getElementById("best-chip");
  var lastResult = null;

  function renderBestChip() {
    bestChip.textContent = t("pu.best").replace("{n}", best);
  }

  function renderEnd() {
    if (!lastResult) return;
    if (lastResult.mode === "endless") {
      document.getElementById("over-kicker").textContent = t("pu.runOver");
      document.getElementById("over-score").textContent = lastResult.score;
      document.getElementById("over-detail").textContent =
        (lastResult.score >= lastResult.best && lastResult.score > 0 ? t("pu.newBest") : "") +
        t("pu.longestChain").replace("{n}", lastResult.combo);
    } else {
      document.getElementById("over-kicker").textContent = t("pu.dailyKicker");
      document.getElementById("over-score").textContent = lastResult.avg + "%";
      document.getElementById("over-detail").textContent =
        t("pu.accuracyOver").replace("{n}", lastResult.list.length) +
        (lastResult.isBest && lastResult.avg > 0 ? t("pu.bestSuffix") : "");
    }
  }

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var overlayStart = document.getElementById("overlay-start");
  var overlayOver = document.getElementById("overlay-over");
  var lastMode = "endless";
  var lastDaily = null;

  // Deterministic 12-target sequence from the calendar date — same for everyone.
  function dailyTargets() {
    var seed = ((Quirky.daily && Quirky.daily.dayNumber ? Quirky.daily.dayNumber() : 1) * 2654435761) >>> 0;
    function rng() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var arr = [], a = -Math.PI / 2;
    for (var i = 0; i < 12; i++) { a += 1.5 + rng() * 2.7; arr.push(a); }
    return arr;
  }

  var game = new PulseGame(canvas, {
    best: best,
    reducedMotion: reduced,
    onScore: function () { /* HUD is on-canvas */ },
    onGameOver: function (score, combo, newBest) {
      if (newBest > best) {
        best = newBest; Quirky.storage.set("pulse:best", best); renderBestChip();
      }
      lastResult = { mode: "endless", score: score, combo: combo, best: best };
      renderEnd();
      overlayOver.classList.remove("hidden");
      Quirky.analytics.track("pulse_over", { score: score, combo: combo });
    },
    onDailyDone: function (avg, list) {
      lastDaily = { avg: avg, list: list };
      var db = Quirky.storage.get("pulse:dailyBest", 0);
      var isBest = avg > db;
      if (isBest) Quirky.storage.set("pulse:dailyBest", avg);
      lastResult = { mode: "daily", avg: avg, list: list, isBest: isBest };
      renderEnd();
      overlayOver.classList.remove("hidden");
      Quirky.analytics.track("pulse_daily", { avg: avg });
    }
  });

  function hideOverlays() { overlayStart.classList.add("hidden"); overlayOver.classList.add("hidden"); game.ensureAudio(); }
  function beginEndless() { lastMode = "endless"; hideOverlays(); game.start(); }
  function beginDaily() { lastMode = "daily"; hideOverlays(); game.startDaily(dailyTargets()); }
  function beginLast() { if (lastMode === "daily") beginDaily(); else beginEndless(); }

  document.getElementById("btn-start").addEventListener("click", beginEndless);
  document.getElementById("btn-daily").addEventListener("click", beginDaily);
  document.getElementById("btn-again").addEventListener("click", beginLast);

  canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); if (game.running) game.press(); });
  overlayOver.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; beginLast(); });
  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space" && e.code !== "Enter") return;
    if (e.target && /BUTTON|INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    e.preventDefault();
    if (game.running) game.press();
    else if (!overlayStart.classList.contains("hidden") || !overlayOver.classList.contains("hidden")) beginLast();
  });
  window.addEventListener("resize", function () { game.resize(); });

  document.getElementById("btn-share-score").addEventListener("click", function () {
    if (lastMode === "daily" && lastDaily) {
      var bar = lastDaily.list.map(function (a) { return a >= 80 ? "🟩" : a >= 50 ? "🟨" : "⬛"; }).join("");
      var dn = (Quirky.daily && Quirky.daily.dayNumber) ? Quirky.daily.dayNumber() : "";
      var card = Quirky.share.makeCard({
        accent: "#facc15", emoji: "🎯", kicker: "Pulse Daily" + (dn ? " #" + dn : ""),
        title: lastDaily.avg + "% accuracy", subtitle: "Best: " + Quirky.storage.get("pulse:dailyBest", 0) + "%",
        lines: [bar], chips: ["🎯 " + lastDaily.avg + "%"], footer: undefined
      });
      Quirky.share.previewCard(card, "quirky-pulse-daily.png");
    } else {
      var score = parseInt(document.getElementById("over-score").textContent, 10) || 0;
      var card2 = Quirky.share.makeCard({
        accent: "#facc15", emoji: "⚡", kicker: "Pulse", title: score + " points",
        subtitle: "Best: " + best, lines: ["One tap. Perfect timing. How far can you go?"],
        chips: ["⚡ chain " + score], footer: undefined
      });
      Quirky.share.previewCard(card2, "quirky-pulse-" + score + ".png");
    }
  });

  document.addEventListener("quirky:languagechange", function () { renderBestChip(); renderEnd(); });
  renderBestChip();
})();
