/* Quirky — today's Connections board, playable on the hub itself.

   Why this exists: the hub was a menu. 23 links, nothing interactive, and the
   first game sat about half a screen down. Roughly 85% of hub visits never
   opened a game at all — people were asked to commit a tap before being given
   any reason to. This puts the real board on the hub so the first interaction
   is a move rather than a navigation.

   It deliberately does NOT reuse apps/connections/app.js. That file is an IIFE
   bound to fifteen DOM ids on its own page and exports nothing. What the two
   share is what actually matters:

     - the dataset and the daily resolution (same salt, same seeded shuffle),
       so the hub shows the same board in the same tile order as the app;
     - the saved state key "cx:state", so a group solved here is already
       solved when you open the full app, and vice versa;
     - the cx.* i18n namespace, so this adds no new copy to translate.

   The full app remains the place for sharing, stats and the endgame detail.
   This is the hook, not a second copy of the game. */
(function () {
  "use strict";
  if (!window.Quirky || !Quirky.data || !Quirky.data.connections) return;

  var daily = Quirky.daily, ui = Quirky.ui;
  var MAX_MISTAKES = 4;
  var COLORS = ["#eab308", "#22c55e", "#3b82f6", "#a855f7"];

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }

  // Same resolution the app uses, so the two never disagree about "today".
  var resolved = Quirky.link
    ? Quirky.link.resolve(Quirky.data.connections, "connections")
    : { item: daily.pickDaily(Quirky.data.connections, "connections"),
        idx: Quirky.data.connections.indexOf(daily.pickDaily(Quirky.data.connections, "connections")),
        day: daily.dayNumber() };
  var puzzle = resolved.item;
  if (!puzzle) return;

  // No cross-locale fallback, deliberately. Falling back to puzzle.en would put
  // an English board in front of a Taiwanese reader; falling back to another
  // Chinese locale would show the wrong language entirely (see the i18nGaps
  // note in common/config.js). If this locale has no board, the hub simply does
  // not offer one.
  function board() { return puzzle[curLang()] || null; }

  // Tile order must match the app exactly — same pairs, same salt.
  var pairs = [];
  for (var g = 0; g < 4; g++) for (var w = 0; w < 4; w++) pairs.push([g, w]);
  var order = daily.seededShuffle(pairs, daily.hashString("cx:" + daily.todayKey()));

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("cx:state", null);
  if (!state || state.date !== todayKey || state.idx !== resolved.idx) {
    state = { date: todayKey, idx: resolved.idx, guesses: [], solved: [], mistakes: 0, done: false, won: false };
  }
  var selected = [];
  var announced = false; // one analytics event per visit, on first real move

  function wordFor(p) { return board().groups[p[0]].words[p[1]]; }
  function keyOf(p) { return p[0] + "," + p[1]; }
  function sameGuess(a, b) {
    return a.slice().sort().join("|") === b.slice().sort().join("|");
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

  function submit() {
    if (state.done || selected.length !== 4) return;
    var guess = selected.slice();
    if (state.guesses.some(function (old) { return sameGuess(old, guess); })) {
      ui.toast(t("cx.already"));
      return;
    }
    var counts = {};
    guess.forEach(function (k) { var g = k.split(",")[0]; counts[g] = (counts[g] || 0) + 1; });
    var groups = Object.keys(counts);
    state.guesses.push(guess);

    if (groups.length === 1) {
      state.solved.push(Number(groups[0]));
      selected = [];
      if (state.solved.length === 4) { state.done = true; state.won = true; }
    } else {
      state.mistakes++;
      var oneAway = groups.some(function (g) { return counts[g] === 3; });
      if (state.mistakes >= MAX_MISTAKES) {
        state.done = true; state.won = false;
        for (var g2 = 0; g2 < 4; g2++) if (state.solved.indexOf(g2) === -1) state.solved.push(g2);
        selected = [];
      } else if (oneAway) { ui.toast(t("cx.oneAway")); }
      else { ui.toast(t("cx.nope")); }
    }
    Quirky.storage.set("cx:state", state);
    render();
    if (state.done) finish();
  }

  // Mirrors the app's finish() so a game completed here counts for streaks and
  // stats exactly as one completed on the app page does. The app only calls
  // finish() from its own submit(), so arriving there with a finished board
  // re-renders without double-recording.
  function finish() {
    Quirky.storage.recordResult("connections", state.won, state.mistakes + 1);
    Quirky.storage.markDailyDone("connections");
    if (Quirky.analytics) Quirky.analytics.track("hub_cx_done", { won: state.won });
  }

  function render() {
    var zone = document.getElementById("hub-play");
    if (!zone) return;
    zone.innerHTML = "";
    // Locale with no board for this puzzle: leave the slot empty rather than
    // show the wrong language. The hub falls back to being a menu, which is
    // the honest degraded state.
    if (!board()) {
      var sub = document.querySelector(".hub-play-sub");
      if (sub) sub.hidden = true;
      return;
    }
    var subShow = document.querySelector(".hub-play-sub");
    if (subShow) subShow.hidden = false;

    zone.appendChild(el("div", { class: "hp-head" }, [
      // Same key the hub's cards use, so the board is not the one place on the
      // page still saying "Connections" while everything around it is 连连看.
      el("span", { class: "hp-title", text: "🧩 " + t("apps.connections.name") }),
      el("span", { class: "hp-no", text: t("cx.puzzleNo").replace("{n}", resolved.day) })
    ]));

    state.solved.forEach(function (g) {
      var grp = board().groups[g];
      zone.appendChild(el("div", { class: "cx-banner hp-banner", style: "--gcol:" + COLORS[g] }, [
        el("div", { class: "cx-banner-name", text: grp.name }),
        el("div", { class: "cx-banner-words", text: grp.words.join(" · ") })
      ]));
    });

    var grid = el("div", { class: "hp-grid" });
    order.forEach(function (p) {
      if (state.solved.indexOf(p[0]) !== -1) return;
      var k = keyOf(p);
      var isSel = selected.indexOf(k) !== -1;
      grid.appendChild(el("button", {
        class: "hp-tile" + (isSel ? " sel" : ""),
        "aria-pressed": String(isSel),
        text: wordFor(p),
        onclick: function () {
          if (state.done) return;
          if (!announced && Quirky.analytics) { announced = true; Quirky.analytics.track("hub_play"); }
          var i = selected.indexOf(k);
          if (i !== -1) selected.splice(i, 1);
          else if (selected.length < 4) selected.push(k);
          render();
        }
      }));
    });
    zone.appendChild(grid);

    var dots = el("span", { class: "hp-dots" });
    for (var i = 0; i < MAX_MISTAKES; i++) {
      dots.appendChild(el("span", { class: "cx-dot" + (i < MAX_MISTAKES - state.mistakes ? " on" : "") }));
    }

    var row = el("div", { class: "hp-controls" });
    if (state.done) {
      row.appendChild(el("span", {
        class: "hp-done",
        text: state.won
          ? (state.mistakes === 0 ? t("cx.perfect") : t("cx.won").replace("{n}", state.mistakes))
          : t("cx.lost")
      }));
      row.appendChild(el("a", { class: "hp-btn primary", href: "apps/connections/", text: t("cx.share") }));
    } else {
      row.appendChild(el("span", { class: "hp-lives", text: t("cx.mistakes") }));
      row.appendChild(dots);
      var sub = el("button", { class: "hp-btn primary", text: t("cx.submit"), onclick: submit });
      if (selected.length !== 4) sub.disabled = true;
      row.appendChild(sub);
      var des = el("button", {
        class: "hp-btn", text: t("cx.deselect"),
        onclick: function () { selected = []; render(); }
      });
      if (!selected.length) des.disabled = true;
      row.appendChild(des);
    }
    zone.appendChild(row);
  }

  // Registered with the hub's rotation contract (common/hubembed.js) rather
  // than self-booting: some other day the hub-play slot may belong to a
  // different game, and only common/hub-rotate.js knows which one today is.
  var mounted = false;
  function mount() { mounted = true; render(); }

  // Re-render on language switch, but only while this mini is the one on
  // screen — otherwise a switch while Pulse or Reflex is featured would wipe
  // their DOM out from under them.
  document.addEventListener("quirky:languagechange", function () {
    if (!mounted) return;
    selected = []; render();
  });

  if (Quirky.hub) Quirky.hub.registerMini("connections", { mount: mount, instrKey: "cx.instr" });
  else mount(); // hub-rotate.js unavailable (stale cache mid-deploy) — old always-on behavior.
})();
