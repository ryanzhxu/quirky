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
      lbSubmit(avg); // Daily mode only — same puzzle for everyone, so scores are comparable.
    }
  });

  function hideOverlays() { overlayStart.classList.add("hidden"); overlayOver.classList.add("hidden"); game.ensureAudio(); }
  function beginEndless() { lastMode = "endless"; hideOverlays(); game.start(); }
  function beginDaily() { lastMode = "daily"; hideOverlays(); game.startDaily(dailyTargets()); }
  function beginLast() { if (lastMode === "daily") beginDaily(); else beginEndless(); }

  document.getElementById("btn-start").addEventListener("click", beginEndless);
  document.getElementById("btn-daily").addEventListener("click", beginDaily);
  document.getElementById("btn-again").addEventListener("click", beginLast);

  canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); if (!e.isPrimary) return; if (game.running) game.press(); });
  overlayOver.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; beginLast(); });
  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space" && e.code !== "Enter") return;
    if (e.target && /BUTTON|INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    e.preventDefault();
    if (e.repeat) return;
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

  // ---- Leaderboard ------------------------------------------------------
  // Submits the Daily-mode accuracy % to /leaderboard (validated server-side,
  // see functions/leaderboard.js). No account: a locally-stored nickname is
  // asked for once via a modal (Quirky.ui.modal), then reused silently.
  // Every fetch degrades to a no-op on failure (offline, file://, no live
  // Functions runtime) — never throws, never blocks the game.
  var LB_APP = "pulse";
  function lbFormatScore(score) { return score + "%"; }

  function lbPromptNickname(onDone) {
    var input = Quirky.ui.el("input", {
      class: "field", type: "text", maxlength: "16", autocomplete: "off",
      placeholder: t("lb.nickPlaceholder"), "aria-label": t("lb.nickPlaceholder")
    });
    var err = Quirky.ui.el("p", { class: "faint", style: "color:var(--bad);min-height:1.2em;margin:6px 0 0" });
    var submitBtn = Quirky.ui.el("button", { class: "btn btn-primary btn-block", text: t("lb.nickSubmit") });
    var body = Quirky.ui.el("div", {}, [
      Quirky.ui.el("p", { class: "dim", text: t("lb.nickBody") }),
      input, err
    ]);
    var m = Quirky.ui.modal({ title: t("lb.nickTitle"), body: body, actions: [submitBtn] });
    setTimeout(function () { input.focus(); }, 30);
    function trySubmit() {
      var name = input.value.trim().slice(0, 16);
      if (!name) { err.textContent = t("lb.nickError"); return; }
      Quirky.storage.set("nickname", name);
      m.close();
      onDone(name);
    }
    submitBtn.addEventListener("click", trySubmit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") trySubmit(); });
  }

  function lbSend(nick, score) {
    fetch("/leaderboard", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ app: LB_APP, nick: nick, score: score })
    }).then(function (r) { return r.json(); }).then(function (data) {
      Quirky.ui.toast(data && data.ok ? t("lb.submitOk") : t("lb.submitErr"));
    }).catch(function () { /* offline / file:// / Functions not running */ });
  }

  function lbSubmit(score) {
    if (Quirky.storage && Quirky.storage.get("qa", false)) return; // testing traffic, never counted
    var nick = Quirky.storage.get("nickname", null);
    if (nick) lbSend(nick, score);
    else lbPromptNickname(function (name) { lbSend(name, score); });
  }

  function lbRenderList(container, list) {
    container.innerHTML = "";
    if (!list || !list.length) {
      container.appendChild(Quirky.ui.el("p", { class: "faint", text: t("lb.empty") }));
      return;
    }
    list.forEach(function (row, i) {
      container.appendChild(Quirky.ui.el("div", {
        style: "display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--border)"
      }, [
        Quirky.ui.el("span", { style: "min-width:22px;color:var(--text-faint);font-weight:700", text: "#" + (i + 1) }),
        Quirky.ui.el("span", { style: "flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", text: row.nick }),
        Quirky.ui.el("span", { class: "dim", style: "font-size:.8rem", text: row.region || "" }),
        Quirky.ui.el("span", { style: "font-weight:800", text: lbFormatScore(row.score) })
      ]));
    });
  }

  function lbOpen() {
    var todayWrap = Quirky.ui.el("div", {}, [Quirky.ui.el("p", { class: "faint", text: "…" })]);
    var allWrap = Quirky.ui.el("div", {}, [Quirky.ui.el("p", { class: "faint", text: "…" })]);
    var body = Quirky.ui.el("div", {}, [
      Quirky.ui.el("h3", { style: "margin:0 0 6px;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text-dim)", text: t("lb.today") }),
      todayWrap,
      Quirky.ui.el("h3", { style: "margin:18px 0 6px;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text-dim)", text: t("lb.allTime") }),
      allWrap
    ]);
    Quirky.ui.modal({ title: t("lb.title"), body: body });
    fetch("/leaderboard?app=" + LB_APP).then(function (r) { return r.json(); }).then(function (data) {
      if (!data || !data.ok) throw new Error("bad response");
      lbRenderList(todayWrap, data.today);
      lbRenderList(allWrap, data.allTime);
    }).catch(function () {
      todayWrap.innerHTML = ""; allWrap.innerHTML = "";
      todayWrap.appendChild(Quirky.ui.el("p", { class: "faint", text: t("lb.loadError") }));
      allWrap.appendChild(Quirky.ui.el("p", { class: "faint", text: t("lb.loadError") }));
    });
  }

  var pulseTop = document.querySelector(".pulse-top");
  if (pulseTop) {
    pulseTop.appendChild(Quirky.ui.el("button", {
      class: "btn btn-ghost icon-btn", "aria-label": t("lb.viewBtn"), text: "🏆", onclick: lbOpen
    }));
  }

  document.addEventListener("quirky:languagechange", function () { renderBestChip(); renderEnd(); });
  renderBestChip();
})();
