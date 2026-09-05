/* Pulse — compact hub embed (see common/hubembed.js for the mount contract
   common/hub-rotate.js calls into). Reuses PulseGame (game.js) directly — it
   is dependency-free and already "portal-ready" — so only this thin wrapper
   is new. Plays the same 12-round Daily accuracy sequence as the full app
   and reads/writes the same "pulse:dailyBest" key, so a run started here
   still counts if you continue on the full page, and vice versa. */
(function () {
  "use strict";
  if (!window.Quirky || !window.PulseGame) return;

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }

  // Same deterministic sequence apps/pulse/app.js builds — duplicated rather
  // than imported, same reasoning hubplay.js documents for Connections: the
  // full app's file is an IIFE that exports nothing, and this is ten lines.
  function dailyTargets() {
    var seed = ((Quirky.daily.dayNumber ? Quirky.daily.dayNumber() : 1) * 2654435761) >>> 0;
    function rng() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    var arr = [], a = -Math.PI / 2;
    for (var i = 0; i < 12; i++) { a += 1.5 + rng() * 2.7; arr.push(a); }
    return arr;
  }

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

  function mount(container) {
    container.innerHTML = "";
    var announced = false;
    var dayN = Quirky.daily.dayNumber ? Quirky.daily.dayNumber() : "";
    var best = Quirky.storage.get("pulse:dailyBest", 0);

    var head = el("div", { class: "hp-head" }, [
      el("span", { class: "hp-title", text: "⚡ " + t("apps.pulse.name") }),
      el("span", { class: "hp-no", text: (dayN ? "#" + dayN + " · " : "") + t("pu.dailyKicker") })
    ]);
    var canvas = el("canvas", { class: "pm-canvas", "aria-label": t("pu.canvasLabel") });
    var start = el("div", { class: "pm-start" }, [
      el("span", { class: "pm-start-txt", text: t("pu.instr") }),
      el("button", { class: "hp-btn primary", text: t("pu.btnDaily") })
    ]);
    var done = el("div", { class: "pm-done hidden" });
    var wrap = el("div", { class: "pm-wrap" }, [canvas, start, done]);
    container.appendChild(head);
    container.appendChild(wrap);

    var game = new PulseGame(canvas, {
      best: best,
      onDailyDone: function (avg, list) {
        var isBest = avg > best;
        if (isBest) { best = avg; Quirky.storage.set("pulse:dailyBest", best); }
        var bar = list.map(function (a) { return a >= 80 ? "🟩" : a >= 50 ? "🟨" : "⬛"; }).join("");
        done.innerHTML = "";
        done.appendChild(el("span", { class: "hp-done", text: avg + "% " + (isBest ? "🏆" : "") }));
        done.appendChild(el("span", { class: "pm-bar", text: bar }));
        done.appendChild(el("a", { class: "hp-btn primary", href: "apps/pulse/index.html", text: t("pu.btnShare") }));
        done.classList.remove("hidden");
        if (Quirky.analytics) Quirky.analytics.track("hub_pulse_done", { avg: avg });
      }
    });

    function begin() {
      if (!announced && Quirky.analytics) { announced = true; Quirky.analytics.track("hub_play"); }
      start.classList.add("hidden");
      done.classList.add("hidden");
      game.ensureAudio();
      game.startDaily(dailyTargets());
    }
    start.querySelector("button").addEventListener("click", begin);
    // Primary pointer only — see apps/pulse/app.js's known multi-touch issue;
    // not fixed here, this mini just avoids adding a second copy of it.
    canvas.addEventListener("pointerdown", function (e) {
      if (!e.isPrimary) return;
      e.preventDefault();
      if (game.running) game.press();
    });
    window.addEventListener("resize", function () { game.resize(); });
  }

  Quirky.hub.registerMini("pulse", { mount: mount, instrKey: "pu.instr" });
})();
