/* Quirky — Sequence. A daily Simon-style growing pattern recall.

   Four tiles flash a pattern; play it back. Pattern grows by one tile every
   round, up to 15. Three lives — a miss replays the SAME round rather than
   ending the run, since a slip at round 12 after 90s of watching with no
   recourse is a rage-quit, not a daily habit.

   Zero localized CONTENT: position, colour, glyph and tone are the whole
   puzzle, and none of that is language — only the chrome (labels, help text)
   needs translating. Same design philosophy as apps/chroma.

   Determinism: sequenceFor(r) re-derives round r from round 1 every time it
   is called (never mutates a cached array), consuming the SAME seeded daily
   stream in order — so sequenceFor(r) is always a strict prefix of
   sequenceFor(r+1), and a mid-run refresh rebuilds an identical pattern from
   nothing but the local date. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, el = Quirky.ui.el;

  Quirky.ui.initChrome({ root: "../../", app: "Sequence", accent: "#6366f1" });

  var APP_ID = "sequence";

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }

  // ---- Tunables (matches the plan) ------------------------------------------
  var TILES = 4, MAX_ROUNDS = 15, WIN_AT = 8, LIVES = 3;
  var PRE_ROLL_MS = 700, ON_RATIO = 0.62, POST_ROLL_MS = 380, MISS_MS = 900, CLEAR_MS = 600;
  function stepMs(r) { return Math.max(340, 640 - 22 * (r - 1)); }

  // Position encodes tile identity; colour, glyph and tone are three
  // redundant reinforcements on top, deliberately not colour-alone (green vs
  // red is the classic deutan/protan confusion pair).
  var TONE_FREQ = [220.00, 277.18, 329.63, 440.00]; // A3, C#4, E4, A4

  // ---- Daily determinism ------------------------------------------------
  function sequenceFor(r) {
    var rng = daily.rngFor("sequence");
    var seq = [];
    for (var i = 1; i <= r; i++) {
      var pick = Math.floor(rng() * TILES);
      // Reject a THIRD identical tile in a row (ambiguous to count). Redrawing
      // pulls from the SAME stream, so this stays deterministic.
      var guard = 0;
      while (guard < 8 && seq.length >= 2 &&
             seq[seq.length - 1] === pick && seq[seq.length - 2] === pick) {
        pick = Math.floor(rng() * TILES);
        guard++;
      }
      seq.push(pick);
    }
    return seq;
  }

  // ---- State ------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("sq:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, round: 1, lives: LIVES, done: false, reached: 0, clean: true };
  }

  function save() { Quirky.storage.set("sq:state", state); }

  // ---- Audio: synthesised, unlocked on first user gesture only -----------
  var muted = Quirky.storage.get("sq:muted", false);
  var audioCtx = null;
  function ensureAudio() {
    if (audioCtx || muted) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
  }
  function tone(i, ms) {
    if (!audioCtx || muted) return;
    var freq = TONE_FREQ[i], t0 = audioCtx.currentTime;
    var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + ms / 1000 + 0.03);
  }

  // ---- Timer helper (JS-timed flashes, never CSS animation — see style.css) -
  var timers = [];
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  // ---- DOM refs -----------------------------------------------------------
  function tileEl(i) { return document.querySelector('.sq-tile[data-i="' + i + '"]'); }
  function litOn(i) { var e = tileEl(i); if (e) e.classList.add("lit"); }
  function litOff(i) { var e = tileEl(i); if (e) e.classList.remove("lit"); }
  function flashAllWrong() {
    for (var i = 0; i < TILES; i++) {
      (function (idx) {
        var e = tileEl(idx);
        if (!e) return;
        e.classList.add("wrong");
        setTimeout(function () { e.classList.remove("wrong"); }, 420);
      })(i);
    }
  }
  function setTilesEnabled(enabled) {
    for (var i = 0; i < TILES; i++) {
      var e = tileEl(i);
      if (e) e.disabled = !enabled;
    }
  }
  function labelTiles() {
    for (var i = 0; i < TILES; i++) {
      var e = tileEl(i);
      if (e) e.setAttribute("aria-label", t("sq.tile").replace("{i}", String(i + 1)));
    }
  }

  var phase = "idle"; // idle | watch | input | good | miss | done
  var curSeq = [], inputIdx = 0;

  function setPhase(p, text, sub) {
    phase = p;
    var stage = document.getElementById("stage");
    stage.className = "sq-stage " + p;
    document.getElementById("stage-text").textContent = text || "";
    document.getElementById("stage-sub").textContent = sub || "";
    document.getElementById("btn-start").hidden = (p !== "idle");
    document.getElementById("sq-progress").hidden = (p !== "input");
  }

  function renderProgressPips(total) {
    var wrap = document.getElementById("sq-progress");
    wrap.innerHTML = "";
    for (var i = 0; i < total; i++) wrap.appendChild(el("span", { class: "pip" }));
  }
  function updateProgressPips(filled) {
    var pips = document.querySelectorAll("#sq-progress .pip");
    pips.forEach(function (p, i) { p.classList.toggle("on", i < filled); });
  }

  function renderIdle() {
    var resuming = state.round > 1 || state.lives < LIVES;
    if (resuming) {
      setPhase("idle", t("sq.paused"), t("sq.pausedSub"));
    } else {
      setPhase("idle", t("sq.tapToStart"),
        t("sq.idleSub").replace("{r}", state.round).replace("{n}", state.round));
    }
    setTilesEnabled(false);
  }

  function beginWatch(r) {
    clearTimers();
    setPhase("watch", t("sq.watch"), t("sq.watchSub"));
    setTilesEnabled(false);
    playSequence(sequenceFor(r), r);
  }

  function playSequence(seq, r) {
    var step = stepMs(r), on = Math.round(step * ON_RATIO), tAcc = PRE_ROLL_MS;
    seq.forEach(function (tile) {
      at(tAcc, function () { litOn(tile); tone(tile, on); });
      at(tAcc + on, function () { litOff(tile); });
      tAcc += step;
    });
    at(tAcc + POST_ROLL_MS, function () { beginInput(seq); });
  }

  function beginInput(seq) {
    curSeq = seq;
    inputIdx = 0;
    setPhase("input", t("sq.yourTurn"), t("sq.yourTurnSub").replace("{n}", String(seq.length)));
    renderProgressPips(seq.length);
    setTilesEnabled(true);
  }

  function tapTile(i) {
    if (phase !== "input") return;
    tone(i, 170);
    litOn(i);
    setTimeout(function () { litOff(i); }, 170);
    if (curSeq[inputIdx] === i) {
      inputIdx++;
      updateProgressPips(inputIdx);
      if (inputIdx === curSeq.length) goodRound();
    } else {
      missRound();
    }
  }

  function goodRound() {
    setTilesEnabled(false);
    setPhase("good", t("sq.nice"), t("sq.niceSub").replace("{r}", String(state.round)));
    state.round++;
    save();
    at(CLEAR_MS, function () {
      if (state.round > MAX_ROUNDS) finish();
      else beginWatch(state.round);
    });
  }

  function missRound() {
    setTilesEnabled(false);
    state.lives--;
    state.clean = false;
    save();
    setPhase("miss", t("sq.miss"), t("sq.missSub").replace("{n}", String(state.lives)));
    flashAllWrong();
    at(MISS_MS, function () {
      if (state.lives <= 0) finish();
      else beginWatch(state.round);
    });
  }

  function finish() {
    clearTimers();
    state.done = true;
    state.reached = state.round - 1;
    save();
    var guessCount = LIVES - state.lives + 1;
    Quirky.storage.recordResult(APP_ID, state.reached >= WIN_AT, guessCount);
    Quirky.storage.markDailyDone(APP_ID);
    var stats = Quirky.storage.get("sq:stats", { played: 0, totalReached: 0, bestSpan: 0, perfect: 0 });
    stats.played++;
    stats.totalReached += state.reached;
    var isNewBest = state.reached > stats.bestSpan;
    if (isNewBest) stats.bestSpan = state.reached;
    if (state.clean && state.reached >= MAX_ROUNDS) stats.perfect++;
    Quirky.storage.set("sq:stats", stats);
    Quirky.analytics.track("sq_done", { reached: state.reached, clean: state.clean });
    setPhase("done", "", "");
    renderEnd(isNewBest, stats.bestSpan);
  }

  function renderMeter() {
    var meter = document.getElementById("sq-meter");
    meter.innerHTML = "";
    for (var i = 1; i <= MAX_ROUNDS; i++) {
      meter.appendChild(el("span", { class: "sq-pip" + (i <= state.reached ? " on" : "") }));
    }
  }

  function renderEnd(isNewBest, best) {
    document.getElementById("stage").hidden = true;
    var end = document.getElementById("endgame");
    end.hidden = false;
    var headline = state.reached >= MAX_ROUNDS ? t("sq.maxed") : t("sq.reached").replace("{n}", String(state.reached));
    document.getElementById("end-score").textContent = headline;
    renderMeter();
    var subParts = [];
    if (isNewBest) subParts.push(t("sq.newBest"));
    else subParts.push(t("sq.best").replace("{n}", String(best)));
    if (state.clean && state.reached >= MAX_ROUNDS) subParts.push(t("sq.flawless"));
    subParts.push(t("sq.nextIn"));
    document.getElementById("end-sub").textContent = subParts.join(" · ");
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = t("sq.puzzleNo").replace("{n}", String(daily.dayNumber()));
    labelTiles();
    updateSoundBtn();
    if (state.done) {
      var stats = Quirky.storage.get("sq:stats", { played: 0, totalReached: 0, bestSpan: 0, perfect: 0 });
      renderEnd(false, stats.bestSpan);
    } else {
      document.getElementById("endgame").hidden = true;
      document.getElementById("stage").hidden = false;
      renderIdle();
    }
  }

  // ---- Tab-visibility guard: background tabs throttle setTimeout to >=1s,
  // which would scramble the flash cadence. Pause instead of corrupting it. --
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && phase === "watch") {
      clearTimers();
      renderIdle();
    }
  });

  // ---- Wiring ---------------------------------------------------------------
  for (var ti = 0; ti < TILES; ti++) {
    (function (idx) {
      tileEl(idx).addEventListener("click", function () { tapTile(idx); });
    })(ti);
  }

  document.getElementById("btn-start").addEventListener("click", function () {
    ensureAudio();
    beginWatch(state.round);
  });

  function updateSoundBtn() {
    var btn = document.getElementById("btn-sound");
    btn.textContent = muted ? "🔇" : "🔊";
    btn.setAttribute("aria-label", t(muted ? "sq.soundOff" : "sq.soundOn"));
  }
  document.getElementById("btn-sound").addEventListener("click", function () {
    muted = !muted;
    Quirky.storage.set("sq:muted", muted);
    updateSoundBtn();
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.get("sq:stats", { played: 0, totalReached: 0, bestSpan: 0, perfect: 0 });
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("sq.played")),
        statBox(s.bestSpan, t("sq.bestSpan")),
        statBox(s.played ? (s.totalReached / s.played).toFixed(1) : "–", t("sq.avgSpan")),
        statBox(s.perfect, t("sq.perfect"))
      ])
    ]);
    ui.modal({ title: t("sq.statsTitle"), body: body });
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("sq.helpTitle"),
      body: "<p>" + t("sq.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("sq.help2") + "</li>" +
        "<li>" + t("sq.help3") + "</li>" +
        "</ul><p class='faint'>" + t("sq.helpFoot") + "</p>"
    });
  });

  function shareGrid() {
    var rows = "";
    for (var r = 1; r <= state.reached; r++) {
      rows += "🟦";
      if (r % 5 === 0 && r !== state.reached) rows += "\n";
    }
    if (state.reached < MAX_ROUNDS) rows += "🟥";
    return rows;
  }
  function shareHeadline() {
    return (state.reached >= MAX_ROUNDS ? t("sq.maxed") : t("sq.reached").replace("{n}", String(state.reached))) +
      (state.clean ? " 🎯" : "");
  }
  function shareText() {
    return "🔁 " + Quirky.config.BRAND + " Sequence #" + daily.dayNumber() +
      " — " + shareHeadline() + "\n" + shareGrid();
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Sequence", text: shareText(), url: Quirky.share.siteUrl("apps/sequence/index.html") });
    Quirky.analytics.track("sq_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#6366f1", emoji: "🔁", kicker: "Sequence",
      title: state.reached + "/" + MAX_ROUNDS,
      subtitle: "Sequence #" + daily.dayNumber(),
      grid: shareGrid(),
      file: "quirky-sequence"
    });
    Quirky.analytics.track("sq_card");
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  Quirky.analytics.track("sq_start");
})();
