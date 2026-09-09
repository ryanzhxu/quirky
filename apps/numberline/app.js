/* Quirky — Numberline. Four numbers, three moves, make 24.
   No parser, no precedence, no eval(). The player builds a binary expression
   tree by construction: tap a number, tap an operator, tap a second number —
   the two are replaced by the result immediately. There is no expression
   string to build or parse, so operator precedence and parentheses simply do
   not exist as concepts here; nesting is expressed by which tile you combine
   next. apply() in puzzle.js is the ONLY arithmetic in the app, and the same
   function proves solvability (successors()) and drives every tap, so the
   space the solver proves reachable is exactly the space the player can tap.

   Values are exact rationals ({n,d}, gcd-reduced) — never floats — so a wrong
   answer can never be a precision bug. Every daily puzzle was proven solvable
   by exhaustive search in puzzle.js before it was ever shown here. */
(function () {
  "use strict";
  var daily = Quirky.daily, storage = Quirky.storage, ui = Quirky.ui, el = Quirky.ui.el;
  var N = Quirky.numberline;

  Quirky.ui.initChrome({ root: "../../", app: "Numberline", accent: "#3b82f6" });

  var APP_ID = "numberline";

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }

  var OP_GLYPH = { "+": "+", "-": "−", "x": "×", "/": "÷" };
  var OP_EMOJI = { "+": "➕", "-": "➖", "x": "✖️", "/": "➗" };
  var OP_LABEL_KEY = { "+": "nl.opPlus", "-": "nl.opMinus", "x": "nl.opTimes", "/": "nl.opDivide" };

  // ---- State --------------------------------------------------------------
  var todayKey = daily.todayKey();
  var puzzle = N.dailyPuzzle();

  function cloneTiles(tiles) { return tiles.map(function (v) { return { n: v.n, d: v.d }; }); }

  var state = storage.get("nl:state", null);
  if (!state || state.date !== todayKey) {
    state = {
      date: todayKey, phase: "solving",
      tiles: puzzle.numbers.map(function (n) { return N.fromInt(n); }),
      history: [], steps: [], attempts: 0, ms: 0, t0: Date.now(),
      sel: null, op: null
    };
    save(); // persist the discard immediately, so a stale/rolled-over entry never lingers
  } else {
    state.t0 = Date.now(); // resume the clock fresh on reload; state.ms already accumulated
  }

  function save() { storage.set("nl:state", state); }
  function touchMs() {
    state.ms += Math.min(Date.now() - state.t0, 60000); // per-gap cap: a backgrounded tab can't inflate this
    state.t0 = Date.now();
  }

  // ---- Actions --------------------------------------------------------------
  function onTileTap(idx) {
    if (state.phase !== "solving") return;
    if (state.sel === idx) { state.sel = null; state.op = null; render(); return; }
    if (state.sel === null || state.op === null) { state.sel = idx; render(); return; }
    doMove(state.sel, idx, state.op);
  }

  function onOpTap(op) {
    if (state.phase !== "solving") return;
    if (state.sel === null) { ui.toast(t("nl.pickFirst")); return; }
    state.op = state.op === op ? null : op;
    render();
  }

  // Applies ONE move via puzzle.js's apply(); the result takes the min(i,j)
  // slot, matching successors()'s insertion rule exactly, so the UI's move
  // space is identical to the space the solver proved reachable.
  function doMove(i, j, op) {
    touchMs();
    var a = state.tiles[i], b = state.tiles[j];
    var v = N.apply(op, a, b);
    if (v === null) { ui.toast(t("nl.divZero")); state.sel = null; state.op = null; render(); return; }
    state.history.push(cloneTiles(state.tiles));
    var next = [];
    for (var m = 0; m < state.tiles.length; m++) if (m !== i && m !== j) next.push(state.tiles[m]);
    next.splice(Math.min(i, j), 0, v);
    state.steps.push({ a: a, op: op, b: b, value: v });
    state.tiles = next;
    state.sel = null; state.op = null;
    if (state.tiles.length === 1) completeAttempt(state.tiles[0]);
    else { save(); render(); }
  }

  function completeAttempt(finalTile) {
    state.attempts++;
    if (N.isTarget(finalTile)) { finishWin(); return; }
    save();
    render();
    var tileEl = document.querySelector(".nl-tile");
    if (tileEl) tileEl.classList.add("nl-shake");
    ui.toast(t("nl.notTarget").replace("{v}", N.fmt(finalTile)));
    setTimeout(function () { undo(); }, 700);
  }

  function finishWin() {
    touchMs();
    state.phase = "won";
    save();
    storage.recordResult(APP_ID, true, state.attempts);
    storage.markDailyDone(APP_ID);
    Quirky.analytics.track("nl_done", { tries: state.attempts, ms: state.ms, tier: puzzle.tier, gaveUp: false });
    render();
  }

  function giveUp() {
    if (state.phase !== "solving") return;
    touchMs();
    state.phase = "revealed";
    save();
    storage.recordResult(APP_ID, false, 0);
    storage.markDailyDone(APP_ID);
    Quirky.analytics.track("nl_done", { tries: state.attempts, ms: state.ms, tier: puzzle.tier, gaveUp: true });
    render();
  }

  function undo() {
    if (!state.history.length) return;
    touchMs();
    state.tiles = state.history.pop();
    state.steps.pop();
    state.sel = null; state.op = null;
    save(); render();
  }

  function reset() {
    if (!state.history.length) return;
    touchMs();
    state.tiles = puzzle.numbers.map(function (n) { return N.fromInt(n); });
    state.history = [];
    state.steps = [];
    state.sel = null; state.op = null;
    save(); render();
  }

  // ---- Rendering --------------------------------------------------------------
  function renderTiles() {
    var wrap = document.getElementById("tiles");
    wrap.innerHTML = "";
    state.tiles.forEach(function (v, i) {
      var isSel = state.sel === i && state.phase === "solving";
      var attrs = {
        class: "nl-tile" + (isSel ? " sel" : ""),
        "aria-label": t("nl.tileAria").replace("{v}", N.fmt(v)),
        "aria-pressed": String(isSel),
        onclick: function () { onTileTap(i); }
      };
      if (state.phase !== "solving") attrs.disabled = "disabled";
      wrap.appendChild(el("button", attrs, [el("span", { text: N.fmt(v) })]));
    });
  }

  function renderOps() {
    var wrap = document.getElementById("ops");
    wrap.innerHTML = "";
    N.OPS.forEach(function (op) {
      var isArmed = state.op === op && state.phase === "solving";
      var attrs = {
        class: "nl-op" + (isArmed ? " armed" : ""),
        "aria-label": t(OP_LABEL_KEY[op]),
        "aria-pressed": String(isArmed),
        onclick: function () { onOpTap(op); }
      };
      if (state.phase !== "solving") attrs.disabled = "disabled";
      wrap.appendChild(el("button", attrs, [el("span", { "aria-hidden": "true", text: OP_GLYPH[op] })]));
    });
  }

  function render() {
    document.getElementById("puzzle-no").textContent = t("nl.puzzleNo").replace("{n}", String(puzzle.day));
    renderTiles();
    renderOps();
    document.getElementById("btn-undo").disabled = state.phase !== "solving" || state.history.length === 0;
    document.getElementById("btn-reset").disabled = state.phase !== "solving" || state.history.length === 0;
    var attemptsEl = document.getElementById("nl-attempts");
    attemptsEl.classList.toggle("hidden", state.attempts === 0);
    attemptsEl.textContent = String(state.attempts);
    document.getElementById("btn-reveal").classList.toggle("hidden", state.phase !== "solving");
    if (state.phase === "won" || state.phase === "revealed") renderEnd();
    else document.getElementById("endgame").classList.add("hidden");
  }

  function shareGrid() { return state.steps.map(function (s) { return OP_EMOJI[s.op]; }).join(" "); }

  function shareHeadline() {
    if (state.phase === "won") {
      return state.attempts === 1 ? t("nl.solvedFirst") : t("nl.solvedIn").replace("{n}", String(state.attempts));
    }
    return t("nl.gaveUp");
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-title").textContent = state.phase === "won" ? shareHeadline() : t("nl.gaveUpTitle");

    var stepsWrap = document.getElementById("end-steps");
    stepsWrap.innerHTML = "";
    var stepsToShow = state.phase === "won" ? state.steps : (puzzle.reference || []);
    stepsToShow.forEach(function (s) {
      stepsWrap.appendChild(el("div", { class: "nl-step" }, [
        el("span", { text: N.fmt(s.a) + " " + OP_GLYPH[s.op] + " " + N.fmt(s.b) + " = " + N.fmt(s.value) })
      ]));
    });

    document.getElementById("end-seconds").textContent = t("nl.seconds").replace("{n}", String(Math.round(state.ms / 1000)));
    document.getElementById("next-in").textContent = t("nl.nextIn");

    document.getElementById("btn-share").onclick = share;
    var cardBtn = document.getElementById("btn-card");
    cardBtn.classList.toggle("hidden", state.phase !== "won");
    cardBtn.onclick = shareCard;
    var solBtn = document.getElementById("btn-solution");
    solBtn.classList.toggle("hidden", state.phase !== "won");
    solBtn.onclick = copySolution;

    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function share() {
    var text = "🔢 " + Quirky.config.BRAND + " Numberline #" + daily.dayNumber() + " — " + shareHeadline() +
      (state.phase === "won" ? "\n" + shareGrid() : "");
    Quirky.share.shareResult({ title: "Numberline", text: text, url: Quirky.share.siteUrl("apps/numberline/index.html") });
    Quirky.analytics.track("nl_share");
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#3b82f6", emoji: "🔢", kicker: "Numberline",
      title: "24", subtitle: "Numberline #" + daily.dayNumber(),
      grid: shareGrid(),
      chips: [shareHeadline(), t("nl.seconds").replace("{n}", String(Math.round(state.ms / 1000)))],
      file: "quirky-numberline"
    });
    Quirky.analytics.track("nl_card");
  }

  function copySolution() {
    var lines = state.steps.map(function (s) {
      return N.fmt(s.a) + " " + OP_GLYPH[s.op] + " " + N.fmt(s.b) + " = " + N.fmt(s.value);
    });
    var text = "🔢 " + Quirky.config.BRAND + " Numberline #" + daily.dayNumber() + " — " + shareHeadline() + "\n" + lines.join("\n");
    Quirky.share.copyText(text).then(function () { ui.toast(t("nl.copied")); });
    Quirky.analytics.track("nl_solution_copy");
  }

  // ---- Help modal + keyboard shortcuts ----------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("nl.helpTitle"),
      body: "<p>" + t("nl.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("nl.help2") + "</li>" +
        "<li>" + t("nl.help3") + "</li>" +
        "<li>" + t("nl.help4") + "</li>" +
        "</ul><p class='faint'>" + t("nl.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-undo").addEventListener("click", undo);
  document.getElementById("btn-reset").addEventListener("click", reset);
  document.getElementById("btn-reveal").addEventListener("click", giveUp);

  document.addEventListener("keydown", function (e) {
    if (state.phase !== "solving") return;
    var k = e.key;
    if (k >= "1" && k <= "4") {
      var idx = parseInt(k, 10) - 1;
      if (idx < state.tiles.length) onTileTap(idx);
    } else if (k === "+") onOpTap("+");
    else if (k === "-") onOpTap("-");
    else if (k === "*" || k === "x" || k === "X") onOpTap("x");
    else if (k === "/") onOpTap("/");
    else if (k.toLowerCase() === "u") undo();
    else if (k.toLowerCase() === "r") reset();
    else if (k === "Escape") { state.sel = null; state.op = null; render(); }
  });

  document.addEventListener("quirky:languagechange", render);
  render();
})();
