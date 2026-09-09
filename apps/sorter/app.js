/* Quirky — Sorter. A daily speed-classification game.

   One simple rule hides behind 12 items; sort each one into the correct bin
   as fast as you can. A wrong tap does not block progress — it adds a time
   penalty and moves on — so both speed and accuracy count toward the final
   score, which is exactly the "speed layered on classification" gap
   GAME_IDEAS.md called out (nothing else in the registry combines the two).

   Zero localized CONTENT, same design philosophy as apps/chroma,
   apps/sequence, apps/codebreak and apps/latinsquare: every item and rule is
   computed from the calendar date, never authored. The three rule types are
   all colourblind-safe because none of them depends on hue — number parity,
   a numeric threshold, and a shape's side count are all legible without
   colour, so only the chrome (labels, help text) needs translating.

   Determinism: puzzleFor() reads a fixed, ordered sequence of values from one
   seeded daily stream (rule pick, then 12 item draws, then one shuffle), so
   it always rebuilds the identical puzzle for the same local date. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, el = Quirky.ui.el, storage = Quirky.storage;

  Quirky.ui.initChrome({ root: "../../", app: "Sorter", accent: "#65a30d" });

  var APP_ID = "sorter";
  var ITEM_COUNT = 12;
  var MISTAKE_PENALTY_MS = 1500;
  var NEXT_DELAY_OK = 140, NEXT_DELAY_BAD = 420;
  var RULES = ["parity", "threshold", "sides"];
  var ODD_SIDES = [3, 5, 7], EVEN_SIDES = [4, 6, 8];

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  // ---- Daily determinism -------------------------------------------------
  function drawDistinct(rng, min, max, n, pred) {
    var seen = {}, out = [], guard = 0;
    while (out.length < n && guard < 2000) {
      guard++;
      var v = min + Math.floor(rng() * (max - min + 1));
      if (pred(v) && !seen[v]) { seen[v] = true; out.push(v); }
    }
    return out;
  }

  function numberItems(ruleType, rng) {
    var min = 1, max = ruleType === "parity" ? 98 : 99;
    var predA = ruleType === "parity"
      ? function (v) { return v % 2 === 0; }
      : function (v) { return v < 50; };
    var a = drawDistinct(rng, min, max, ITEM_COUNT / 2, predA);
    var b = drawDistinct(rng, min, max, ITEM_COUNT / 2, function (v) { return !predA(v); });
    return a.map(function (v) { return { kind: "number", value: v, bin: "a" }; })
      .concat(b.map(function (v) { return { kind: "number", value: v, bin: "b" }; }));
  }

  function sidesItems(rng) {
    var a = [], b = [];
    for (var i = 0; i < ITEM_COUNT / 2; i++) a.push(ODD_SIDES[Math.floor(rng() * ODD_SIDES.length)]);
    for (i = 0; i < ITEM_COUNT / 2; i++) b.push(EVEN_SIDES[Math.floor(rng() * EVEN_SIDES.length)]);
    return a.map(function (v) { return { kind: "shape", value: v, bin: "a" }; })
      .concat(b.map(function (v) { return { kind: "shape", value: v, bin: "b" }; }));
  }

  function shuffle(rng, list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function puzzleFor() {
    var rng = daily.rngFor("sorter");
    var ruleType = RULES[Math.floor(rng() * RULES.length)];
    var items = ruleType === "sides" ? sidesItems(rng) : numberItems(ruleType, rng);
    return { ruleType: ruleType, items: shuffle(rng, items) };
  }
  var puzzle = puzzleFor();

  function ruleInstr(ruleType) {
    return t(ruleType === "parity" ? "so.ruleParity" : ruleType === "threshold" ? "so.ruleThreshold" : "so.ruleSides");
  }
  function binLabels(ruleType) {
    if (ruleType === "parity") return { a: t("so.binEven"), b: t("so.binOdd"), aAria: t("so.binEven"), bAria: t("so.binOdd") };
    if (ruleType === "threshold") return { a: t("so.binLow"), b: t("so.binHigh"), aAria: t("so.binLowAria"), bAria: t("so.binHighAria") };
    return { a: t("so.binOddSides"), b: t("so.binEvenSides"), aAria: t("so.binOddSides"), bAria: t("so.binEvenSides") };
  }

  function tierOf(avgMs) {
    return avgMs < 700 ? { emoji: "⚡", key: "tierLightning" }
      : avgMs < 1000 ? { emoji: "🐆", key: "tierQuick" }
      : avgMs < 1400 ? { emoji: "🧠", key: "tierSharp" }
      : avgMs < 1900 ? { emoji: "🙂", key: "tierSteady" }
      : avgMs < 2600 ? { emoji: "🐢", key: "tierCareful" }
      : { emoji: "🦥", key: "tierSlow" };
  }

  // ---- State --------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("sr:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, done: false, mistakes: 0, totalMs: 0 };
  }
  function save() { storage.set("sr:state", state); }

  var phase = state.done ? "done" : "idle"; // idle | playing | done
  var idx = 0, mistakes = 0, times = [], shownAt = 0, answering = false;

  function startRun() {
    idx = 0; mistakes = 0; times = [];
    phase = "playing";
    render();
    showItem();
  }

  function showItem() {
    answering = true;
    shownAt = performance.now();
    render();
  }

  function flashStage(cls) {
    var stage = document.getElementById("item-stage");
    stage.classList.add(cls);
    setTimeout(function () { stage.classList.remove(cls); }, cls === "good" ? NEXT_DELAY_OK : NEXT_DELAY_BAD);
  }

  function answer(bin) {
    if (phase !== "playing" || !answering) return;
    answering = false;
    var elapsed = performance.now() - shownAt;
    var item = puzzle.items[idx];
    var correct = bin === item.bin;
    times.push(elapsed);
    if (!correct) mistakes++;
    flashStage(correct ? "good" : "bad");
    document.getElementById("bin-a").disabled = true;
    document.getElementById("bin-b").disabled = true;
    setTimeout(function () {
      idx++;
      if (idx >= puzzle.items.length) finish();
      else showItem();
    }, correct ? NEXT_DELAY_OK : NEXT_DELAY_BAD);
  }

  function finish() {
    phase = "done";
    var rawMs = Math.round(times.reduce(function (a, b) { return a + b; }, 0));
    state.totalMs = rawMs + mistakes * MISTAKE_PENALTY_MS;
    state.mistakes = mistakes;
    state.done = true;
    save();
    var prevBest = storage.get("sr:best", null);
    if (prevBest === null || state.totalMs < prevBest) storage.set("sr:best", state.totalMs);
    storage.recordResult(APP_ID, mistakes === 0, Math.min(mistakes + 1, 6));
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("sr_done", { totalMs: state.totalMs, mistakes: mistakes });
    render();
  }

  // ---- Rendering ------------------------------------------------------------
  function shapeSvg(sides) {
    var size = 140, cx = size / 2, cy = size / 2, r = size / 2 - 12;
    var pts = [];
    for (var i = 0; i < sides; i++) {
      var ang = -Math.PI / 2 + i * (2 * Math.PI / sides);
      pts.push((cx + r * Math.cos(ang)).toFixed(1) + "," + (cy + r * Math.sin(ang)).toFixed(1));
    }
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.setAttribute("width", size); svg.setAttribute("height", size);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", fmt(t("so.shapeAria"), { n: sides }));
    var poly = document.createElementNS(ns, "polygon");
    poly.setAttribute("points", pts.join(" "));
    poly.setAttribute("class", "sr-shape");
    svg.appendChild(poly);
    return svg;
  }

  function renderItem(item) {
    var stage = document.getElementById("item-stage");
    stage.innerHTML = "";
    stage.className = "sr-item-stage";
    if (item.kind === "number") {
      stage.appendChild(el("div", {
        class: "sr-number", text: String(item.value),
        "aria-label": fmt(t("so.numberAria"), { n: item.value })
      }));
    } else {
      stage.appendChild(shapeSvg(item.value));
    }
  }

  function renderEnd() {
    var tier = tierOf(state.totalMs / ITEM_COUNT);
    document.getElementById("end-emoji").textContent = tier.emoji;
    document.getElementById("end-title").textContent = fmt(t("so.resultTitle"), { ms: state.totalMs });
    document.getElementById("end-sub").textContent =
      t("so." + tier.key) + " · " + fmt(t("so.mistakesLine"), { n: state.mistakes });
    document.getElementById("end-best").textContent =
      fmt(t("so.bestLine"), { n: storage.get("sr:best", state.totalMs) });
    Quirky.ui.mountNextUp(document.getElementById("endgame"), "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("so.puzzleNo"), { n: daily.dayNumber() });
    document.getElementById("rule-text").textContent = ruleInstr(puzzle.ruleType);

    var labels = binLabels(puzzle.ruleType);
    var binA = document.getElementById("bin-a"), binB = document.getElementById("bin-b");
    binA.textContent = labels.a; binA.setAttribute("aria-label", labels.aAria);
    binB.textContent = labels.b; binB.setAttribute("aria-label", labels.bAria);

    document.getElementById("idle-panel").hidden = phase !== "idle";
    document.getElementById("play-panel").hidden = phase !== "playing";
    document.getElementById("endgame").hidden = phase !== "done";

    if (phase === "playing") {
      document.getElementById("progress-label").textContent =
        fmt(t("so.progress"), { i: idx + 1, n: puzzle.items.length });
      renderItem(puzzle.items[idx]);
      binA.disabled = !answering;
      binB.disabled = !answering;
    }
    if (phase === "done") renderEnd();
  }

  // ---- Wiring ---------------------------------------------------------------
  document.getElementById("btn-start").addEventListener("click", startRun);
  document.getElementById("bin-a").addEventListener("click", function () { answer("a"); });
  document.getElementById("bin-b").addEventListener("click", function () { answer("b"); });
  document.addEventListener("keydown", function (e) {
    if (phase !== "playing" || !answering) return;
    if (e.key === "ArrowLeft") answer("a");
    else if (e.key === "ArrowRight") answer("b");
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("so.helpTitle"),
      body: "<p>" + t("so.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("so.help2") + "</li>" +
        "<li>" + t("so.help3") + "</li>" +
        "</ul><p class='faint'>" + t("so.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = storage.loadStats(APP_ID);
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("so.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("so.flawlessRate")),
        statBox(s.streak, t("so.streak")),
        statBox(s.bestStreak, t("so.best"))
      ])
    ]);
    ui.modal({ title: t("so.statsTitle"), body: body });
  });

  // ---- Share ----------------------------------------------------------------
  function shareText() {
    var tier = tierOf(state.totalMs / ITEM_COUNT);
    return fmt(t("so.shareText"), {
      brand: Quirky.config.BRAND, n: daily.dayNumber(),
      ms: state.totalMs, mistakes: state.mistakes, emoji: tier.emoji
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Sorter", text: shareText(), url: Quirky.share.siteUrl("apps/sorter/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("sr_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    var tier = tierOf(state.totalMs / ITEM_COUNT);
    Quirky.share.resultCard({
      accent: "#65a30d", emoji: "🗂️",
      kicker: fmt(t("so.puzzleNo"), { n: daily.dayNumber() }),
      title: fmt(t("so.resultTitle"), { ms: state.totalMs }),
      subtitle: tier.emoji + " " + t("so." + tier.key),
      chips: [fmt(t("so.mistakesChip"), { n: state.mistakes })],
      file: "quirky-sorter-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("sr_card");
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("sr_start");
})();
