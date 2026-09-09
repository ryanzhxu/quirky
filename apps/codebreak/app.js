/* Quirky — Codebreak. A daily Mastermind-shaped deduction puzzle.

   One secret 4-peg code, drawn from 6 colours (repeats allowed), the same
   for everyone on a given day. Build a guess from the palette, submit it,
   and read the feedback: a black peg means right colour in the right spot,
   a white peg means right colour in the wrong spot. 8 tries to crack it.

   Zero localized CONTENT, same design philosophy as apps/chroma and
   apps/sequence: colour + position + a redundant glyph are the whole
   puzzle, and none of that is language — only the chrome needs translating.
   Colours are announced to assistive tech as "Colour N" (never a hue name)
   so no locale has to invent a translation for an arbitrary shade.

   Determinism: secretFor() reads exactly CODE_LEN values from one seeded
   daily stream, so the code never changes across a reload on the same
   local date. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, el = Quirky.ui.el, storage = Quirky.storage;

  Quirky.ui.initChrome({ root: "../../", app: "Codebreak", accent: "#2dd4bf" });

  var APP_ID = "codebreak";
  var CODE_LEN = 4;
  var MAX_GUESSES = 8;

  // Colour + glyph are redundant on purpose (colourblind-safe), same pattern
  // as Sequence's four tiles.
  var PEGS = [
    { hex: "#ef4444", glyph: "▲" },
    { hex: "#3b82f6", glyph: "●" },
    { hex: "#22c55e", glyph: "■" },
    { hex: "#eab308", glyph: "★" },
    { hex: "#a855f7", glyph: "◆" },
    { hex: "#f97316", glyph: "✚" }
  ];

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  // ---- Daily determinism -------------------------------------------------
  function secretFor() {
    var rng = daily.rngFor("codebreak");
    var code = [];
    for (var i = 0; i < CODE_LEN; i++) code.push(Math.floor(rng() * PEGS.length));
    return code;
  }
  var secret = secretFor();

  function feedback(guess) {
    var black = 0, white = 0;
    var usedGuess = [], usedSecret = [];
    for (var i = 0; i < CODE_LEN; i++) {
      if (guess[i] === secret[i]) { black++; usedGuess[i] = true; usedSecret[i] = true; }
    }
    for (i = 0; i < CODE_LEN; i++) {
      if (usedGuess[i]) continue;
      for (var j = 0; j < CODE_LEN; j++) {
        if (usedSecret[j] || guess[i] !== secret[j]) continue;
        white++; usedSecret[j] = true; break;
      }
    }
    return { black: black, white: white };
  }

  // ---- State --------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("cb:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, guesses: [], done: false, won: false };
  }
  function save() { storage.set("cb:state", state); }

  var current = []; // in-progress guess, not persisted

  // ---- Actions --------------------------------------------------------------
  function pickColor(i) {
    if (state.done || current.length >= CODE_LEN) return;
    current.push(i);
    render();
  }
  function undo() {
    if (state.done || !current.length) return;
    current.pop();
    render();
  }
  function clear() {
    if (state.done || !current.length) return;
    current = [];
    render();
  }
  function submit() {
    if (state.done) return;
    if (current.length !== CODE_LEN) { ui.toast(t("cb.guessIncomplete")); return; }
    state.guesses.push(current);
    current = [];
    var fb = feedback(state.guesses[state.guesses.length - 1]);
    if (fb.black === CODE_LEN) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; state.won = false; }
    save();
    render();
    if (state.done) finish();
  }

  function finish() {
    storage.recordResult(APP_ID, state.won, state.guesses.length);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("cb_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ------------------------------------------------------------
  function pegEl(colorIdx, size) {
    var p = PEGS[colorIdx];
    return el("span", {
      class: "cb-peg" + (size ? " cb-peg-" + size : ""),
      style: "background:" + p.hex,
      "aria-label": fmt(t("cb.pegAria"), { n: colorIdx + 1 }),
      text: p.glyph
    });
  }

  function renderPalette() {
    var wrap = document.getElementById("palette");
    wrap.innerHTML = "";
    var disabled = state.done || current.length >= CODE_LEN;
    PEGS.forEach(function (p, i) {
      var btn = el("button", {
        class: "cb-swatch",
        style: "background:" + p.hex,
        "aria-label": fmt(t("cb.pegAria"), { n: i + 1 }),
        text: p.glyph
      });
      btn.disabled = disabled;
      btn.addEventListener("click", function () { pickColor(i); });
      wrap.appendChild(btn);
    });
  }

  function renderCurrent() {
    var wrap = document.getElementById("current-slots");
    wrap.innerHTML = "";
    for (var i = 0; i < CODE_LEN; i++) {
      if (i < current.length) wrap.appendChild(pegEl(current[i]));
      else wrap.appendChild(el("span", { class: "cb-peg cb-peg-empty", "aria-label": fmt(t("cb.slotAria"), { n: i + 1 }) }));
    }
    document.getElementById("btn-undo").disabled = state.done || !current.length;
    document.getElementById("btn-clear").disabled = state.done || !current.length;
    document.getElementById("btn-submit").disabled = state.done || current.length !== CODE_LEN;
  }

  function renderFeedback(fb) {
    var dots = [];
    for (var i = 0; i < fb.black; i++) dots.push("black");
    for (i = 0; i < fb.white; i++) dots.push("white");
    while (dots.length < CODE_LEN) dots.push("none");
    return el("span", {
      class: "cb-fb",
      "aria-label": fmt(t("cb.feedbackAria"), { black: fb.black, white: fb.white })
    }, dots.map(function (d) { return el("span", { class: "cb-fb-peg cb-fb-" + d }); }));
  }

  function renderHistory() {
    var list = document.getElementById("history");
    list.innerHTML = "";
    state.guesses.forEach(function (g, idx) {
      var fb = feedback(g);
      var row = el("div", { class: "cb-row" }, [
        el("span", { class: "cb-row-n", text: String(idx + 1) }),
        el("span", { class: "cb-row-pegs" }, g.map(function (c) { return pegEl(c); })),
        renderFeedback(fb)
      ]);
      list.appendChild(row);
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "cb-row cb-row-empty" }, [
        el("span", { class: "cb-row-n", text: String(i + 1) })
      ]));
    }
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.hidden = false;
    document.getElementById("end-emoji").textContent = state.won ? "🔓" : "🔒";
    document.getElementById("end-title").textContent = state.won
      ? fmt(t("cb.won"), { n: state.guesses.length })
      : t("cb.lost");
    var secretWrap = document.getElementById("end-secret");
    secretWrap.innerHTML = "";
    secretWrap.appendChild(el("span", { class: "faint", text: t("cb.secretLabel") }));
    secret.forEach(function (c) { secretWrap.appendChild(pegEl(c)); });
    document.getElementById("next-in").textContent = t("cb.nextIn");
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("cb.puzzleNo"), { n: daily.dayNumber() });
    document.getElementById("guesses-left").textContent =
      fmt(t("cb.guessesLeft"), { n: MAX_GUESSES - state.guesses.length });
    renderPalette();
    renderCurrent();
    renderHistory();
    document.getElementById("build-row").hidden = state.done;
    if (state.done) renderEnd();
    else document.getElementById("endgame").hidden = true;
  }

  document.getElementById("btn-undo").addEventListener("click", undo);
  document.getElementById("btn-clear").addEventListener("click", clear);
  document.getElementById("btn-submit").addEventListener("click", submit);

  // ---- Share ----------------------------------------------------------------
  function shareGrid() {
    return state.guesses.map(function (g) {
      var fb = feedback(g);
      var syms = [];
      for (var i = 0; i < fb.black; i++) syms.push("🟩");
      for (i = 0; i < fb.white; i++) syms.push("🟨");
      while (syms.length < CODE_LEN) syms.push("⬜");
      return syms.join("");
    }).join("\n");
  }
  function shareText() {
    var result = state.won ? fmt(t("cb.won"), { n: state.guesses.length }) : t("cb.lost");
    return fmt(t("cb.shareText"), {
      brand: Quirky.config.BRAND, n: daily.dayNumber(), result: result, grid: shareGrid()
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Codebreak", text: shareText(), url: Quirky.share.siteUrl("apps/codebreak/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("cb_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#2dd4bf",
      emoji: "🔐",
      kicker: fmt(t("cb.cardKicker"), { n: daily.dayNumber() }),
      title: state.won ? fmt(t("cb.won"), { n: state.guesses.length }) : t("cb.lost"),
      subtitle: fmt(t("cb.puzzleNo"), { n: daily.dayNumber() }),
      grid: shareGrid(),
      file: "quirky-codebreak-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("cb_card");
  });

  // ---- Help & stats -----------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("cb.helpTitle"),
      body: "<p>" + t("cb.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("cb.help2") + "</li>" +
        "<li>" + t("cb.help3") + "</li>" +
        "<li>" + t("cb.help4") + "</li>" +
        "</ul><p class='faint'>" + t("cb.helpFoot") + "</p>"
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
        statBox(s.played, t("cb.played")),
        statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("cb.winRate")),
        statBox(s.streak, t("cb.streak")),
        statBox(s.bestStreak, t("cb.best"))
      ])
    ]);
    var maxD = Math.max.apply(null, s.dist.concat([1]));
    s.dist.forEach(function (n, i) {
      body.appendChild(el("div", { class: "dist-row" }, [
        el("span", { class: "n", text: String(i + 1) }),
        el("span", { class: "bar", style: "width:" + Math.max(8, 100 * n / maxD) + "%", text: String(n) })
      ]));
    });
    ui.modal({ title: t("cb.statsTitle"), body: body });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("cb_start");
})();
