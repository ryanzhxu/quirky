/* Reflex — compact hub embed (see common/hubembed.js for the mount contract
   common/hub-rotate.js calls into). A smaller reimplementation of the same
   5-round reaction test as apps/reflex/app.js — not imported, since that
   file is an IIFE bound to its own page's DOM ids and exports nothing (same
   reasoning hubplay.js documents for Connections). Shares the "rx:best"
   storage key, so a result set here is your best on the full page too. */
(function () {
  "use strict";
  if (!window.Quirky) return;

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  var ROUNDS = 5;

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "onclick") n.addEventListener("click", attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  function tierOf(avg) {
    return avg < 200 ? { emoji: "⚡", key: "tierLightning" }
      : avg < 250 ? { emoji: "🐆", key: "tierCheetah" }
      : avg < 300 ? { emoji: "🧠", key: "tierSharp" }
      : avg < 350 ? { emoji: "🙂", key: "tierHuman" }
      : avg < 450 ? { emoji: "🐢", key: "tierRelaxed" }
      : { emoji: "🦥", key: "tierSloth" };
  }

  var mounted = false, lastContainer = null, activeTimer = null;

  function mount(container) {
    clearTimeout(activeTimer);
    mounted = true;
    lastContainer = container;
    container.innerHTML = "";
    var announced = false;
    var phase = "idle", goAt = 0, timer = null, times = [];

    var head = el("div", { class: "hp-head" }, [
      el("span", { class: "hp-title", text: "🚦 " + t("apps.reflex.name") }),
      el("span", { class: "hp-no", text: t("rx.allTime").replace("{n}", Quirky.storage.get("rx:best", "–")) })
    ]);
    var stageText = el("div", { class: "pm-stage-text" });
    var stageSub = el("div", { class: "pm-stage-sub" });
    var stage = el("div", { class: "pm-stage idle", role: "button", tabindex: "0" }, [stageText, stageSub]);
    var foot = el("p", { class: "faint pm-rx-foot" });
    container.appendChild(head);
    container.appendChild(stage);
    container.appendChild(foot);

    function setStage(cls, text, sub) {
      stage.className = "pm-stage " + cls;
      stageText.textContent = text;
      stageSub.textContent = sub || "";
    }

    function startRound() {
      phase = "waiting";
      setStage("wait", t("rx.wait"), t("rx.waitSub"));
      foot.textContent = t("rx.round").replace("{r}", times.length + 1).replace("{n}", ROUNDS);
      timer = activeTimer = setTimeout(function () {
        phase = "go"; goAt = performance.now(); setStage("go", t("rx.go"), "");
      }, 1500 + Math.random() * 2500);
    }

    function endGame() {
      phase = "done";
      var avg = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length);
      var tier = tierOf(avg);
      var prevBest = Quirky.storage.get("rx:best", null);
      var isRecord = prevBest === null || avg < prevBest;
      if (isRecord) Quirky.storage.set("rx:best", avg);
      setStage("done", avg + " ms", tier.emoji + " " + t("rx." + tier.key) + (isRecord ? " · " + t("rx.newBest") : ""));
      foot.innerHTML = "";
      foot.appendChild(el("a", { class: "hp-btn primary", href: "apps/reflex/index.html", text: t("rx.share") }));
      if (Quirky.analytics) Quirky.analytics.track("hub_rx_done", { avg: avg });
    }

    function tap() {
      if (!announced && Quirky.analytics) { announced = true; Quirky.analytics.track("hub_play"); }
      if (phase === "idle" || phase === "done") {
        times = [];
        startRound();
      } else if (phase === "waiting") {
        clearTimeout(timer);
        phase = "between";
        setStage("false", t("rx.tooSoon"), t("rx.tooSoonSub"));
        timer = activeTimer = setTimeout(startRound, 900);
      } else if (phase === "go") {
        var ms = performance.now() - goAt;
        times.push(ms);
        if (times.length >= ROUNDS) { endGame(); return; }
        phase = "between";
        setStage("hit", Math.round(ms) + " ms", t("rx.nice"));
        timer = activeTimer = setTimeout(startRound, 800);
      }
    }

    setStage("idle", t("rx.tapToStart"), t("rx.idleSub"));
    stage.addEventListener("pointerdown", function (e) { if (e.isPrimary === false) return; tap(); });
    stage.addEventListener("keydown", function (e) {
      if (e.code !== "Space" || e.repeat) return;
      e.preventDefault(); tap();
    });
  }

  // Re-render on language switch, but only while this mini is the one on
  // screen — otherwise a switch while Connections or Pulse is featured
  // would wipe their DOM out from under them.
  document.addEventListener("quirky:languagechange", function () {
    if (mounted) mount(lastContainer);
  });

  Quirky.hub.registerMini("reflex", { mount: mount, instrKey: "rx.instr" });
})();
