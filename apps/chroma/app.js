/* Quirky — Chroma. A daily colour-perception run.

   One swatch in the grid is a slightly different hue. Tap it. Every round the
   grid grows and the hue gap shrinks, until the difference is below what most
   eyes can resolve. Three lives.

   Deliberately language-free in play: the grid teaches its own rule in about a
   second, and nothing in the puzzle needs transcreating into four locales.
   Only the chrome is translated. That is the whole design constraint — a new
   app now costs four dictionaries, so its CONTENT should cost none.

   Determinism: one seeded stream for the day, consumed in round order, so the
   base hue, the odd swatch's position and the direction of the shift are the
   same for everyone. Difficulty is a pure function of the round number, not of
   the RNG — two players on the same round face exactly the same gap. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui;

  // Builds the shared header/footer AND calls i18n.init(). Without it the page
  // renders but never gets a data-lang, so every string stays English.
  Quirky.ui.initChrome({ root: "../../", app: "Chroma", accent: "#f43f5e" });

  var APP_ID = "chroma";

  var MAX_ROUNDS = 20;
  var LIVES = 3;
  var SAT = 62;   // % — held constant so hue is the only cue
  var LIGHT = 56; // %

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }

  // Grid grows in steps; more swatches means more places for the odd one to
  // hide, which raises difficulty independently of the hue gap.
  function gridFor(r) {
    if (r <= 2) return 2;
    if (r <= 5) return 3;
    if (r <= 9) return 4;
    if (r <= 14) return 5;
    return 6;
  }
  // 40° at round 1 down to roughly half a degree at round 20. Below about 2°
  // most people are guessing, which is the intended ceiling.
  function deltaFor(r) { return 40 * Math.pow(0.80, r - 1); }

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("ch:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, round: 1, lives: LIVES, done: false, reached: 0 };
  }

  // One stream per day. Round n always reads the same three values from it,
  // so a refresh mid-run rebuilds an identical board.
  function boardFor(r) {
    var rng = daily.rngFor("chroma");
    var h = 0, odd = 0, dir = 1;
    for (var i = 1; i <= r; i++) {
      h = Math.floor(rng() * 360);
      odd = Math.floor(rng() * (gridFor(i) * gridFor(i)));
      dir = rng() < 0.5 ? -1 : 1;
    }
    return { hue: h, odd: odd, dir: dir, n: gridFor(r), delta: deltaFor(r) };
  }

  function swatch(h) { return "hsl(" + ((h % 360) + 360) % 360 + "," + SAT + "%," + LIGHT + "%)"; }

  function save() { Quirky.storage.set("ch:state", state); }

  function finish() {
    state.done = true;
    state.reached = state.round - 1;
    save();
    Quirky.storage.recordResult(APP_ID, state.reached >= 10, LIVES - state.lives + 1);
    Quirky.storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("chroma_done", { rounds: state.reached });
    render();
  }

  function pick(i, b) {
    if (state.done) return;
    if (i === b.odd) {
      state.round++;
      if (state.round > MAX_ROUNDS) { finish(); return; }
      save();
      render();
    } else {
      state.lives--;
      save();
      if (state.lives <= 0) { finish(); return; }
      ui.toast(t("ch.miss"));
      render();
    }
  }

  function render() {
    var head = document.getElementById("round-label");
    var grid = document.getElementById("grid");
    var end = document.getElementById("endgame");
    var hearts = document.getElementById("lives");
    grid.innerHTML = "";

    if (state.done) {
      head.textContent = "";
      hearts.textContent = "";
      grid.hidden = true;
      end.hidden = false;
      document.getElementById("end-score").textContent =
        t(state.reached >= MAX_ROUNDS ? "ch.maxed" : "ch.reached").replace("{n}", state.reached);
      document.getElementById("end-sub").textContent = t("ch.nextIn");
      // A ribbon of the hues they actually beat — the result as a picture
      // rather than a number, and it gives nothing away about the answers.
      var ribbon = document.getElementById("ribbon");
      ribbon.innerHTML = "";
      for (var r = 1; r <= state.reached; r++) {
        var b = boardFor(r);
        var seg = document.createElement("span");
        seg.className = "ch-seg";
        seg.style.background = swatch(b.hue);
        ribbon.appendChild(seg);
      }
      return;
    }

    grid.hidden = false;
    end.hidden = true;
    var board = boardFor(state.round);
    head.textContent = t("ch.round").replace("{r}", state.round);
    hearts.textContent = "❤️".repeat(state.lives) + "🖤".repeat(LIVES - state.lives);

    grid.style.gridTemplateColumns = "repeat(" + board.n + ", 1fr)";
    var total = board.n * board.n;
    for (var i = 0; i < total; i++) {
      var isOdd = i === board.odd;
      var btn = document.createElement("button");
      btn.className = "ch-cell";
      btn.style.background = swatch(board.hue + (isOdd ? board.dir * board.delta : 0));
      // Every cell reads the same to a screen reader on purpose: the puzzle is
      // the colour. The accessible name numbers the cell so it is still
      // reachable and announceable, without leaking which one differs.
      btn.setAttribute("aria-label", t("ch.cell").replace("{i}", String(i + 1)));
      (function (idx, b) {
        btn.addEventListener("click", function () { pick(idx, b); });
      })(i, board);
      grid.appendChild(btn);
    }
  }

  function shareText() {
    var rows = "";
    for (var r = 1; r <= state.reached; r++) {
      rows += "🟩";
      if (r % 5 === 0 && r !== state.reached) rows += "\n";
    }
    if (state.reached < MAX_ROUNDS) rows += "🟥";
    return "🎨 " + Quirky.config.BRAND + " Chroma #" + daily.dayNumber() +
      " — " + t("ch.reached").replace("{n}", state.reached) + "\n" + rows;
  }

  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Chroma",
      text: shareText(),
      url: Quirky.share.siteUrl("apps/chroma/index.html")
    });
    Quirky.analytics.track("ch_share");
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("ch.helpTitle"),
      body: "<p>" + t("ch.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("ch.help2") + "</li>" +
        "<li>" + t("ch.help3") + "</li>" +
        "</ul><p class='faint'>" + t("ch.helpFoot") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
})();
