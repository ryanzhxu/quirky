/* Quirky — Pathfinder. A daily procedural maze: the same maze for everyone
   on a given date, solve it in the fewest moves and the least time.

   Genuinely new hook among the apps built this campaign: every other daily
   game here scores accuracy on a guess (right/wrong, closer/further);
   Pathfinder is the first to score raw execution speed on a multi-step
   puzzle, not a single reaction (Pulse/Reflex time one tap, not a route).

   Zero localized CONTENT, same design philosophy as apps/chroma,
   apps/sequence, apps/codebreak and apps/latinsquare: the maze is drawn
   from a seeded PRNG, not curated facts, so only the chrome needs
   translating.

   Generation + guaranteed solvability: buildMaze() runs an iterative
   randomized depth-first walk (the standard "recursive backtracker" maze
   algorithm) over the whole COLS x ROWS grid, starting at cell 0. Every
   carved passage removes exactly one wall between the current cell and an
   unvisited neighbour, and the walk only backs off a cell once none of its
   neighbours are unvisited. Because the walk starts at one cell and only
   ever extends into cells adjacent to already-reached ones, and every cell
   in a grid graph is reachable from every other cell by adjacent steps, the
   walk necessarily visits all COLS*ROWS cells before its stack empties — so
   the goal is always reachable from the start, by construction, not by
   chance. The carved passages also form a spanning tree (one new wall
   removed per newly-visited cell, never a cycle), so there is exactly one
   path between any two cells: no maze this generates can have an ambiguous
   "shorter route someone else found" claim.

   Time is genuinely elapsed wall-clock time: state.startedAt is set once,
   the first time today's maze loads, and keeps counting even across a
   reload the same day — there is no pause/resume concept, matching every
   other daily game here having no mid-puzzle session boundary either. Move
   count includes every step, forward or back, same "every placement counts"
   rule apps/latinsquare uses for its erase-and-retry. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, el = Quirky.ui.el, storage = Quirky.storage;

  Quirky.ui.initChrome({ root: "../../", app: "Pathfinder", accent: "#22c55e" });

  var APP_ID = "pathfinder";
  var COLS = 8, ROWS = 10;
  var START = 0;
  var END = ROWS * COLS - 1;

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  function idx(r, c) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return -1;
    return r * COLS + c;
  }

  // ---- Daily maze generation ------------------------------------------------
  function buildMaze() {
    var rng = daily.rngFor("pathfinder");
    var n = COLS * ROWS;
    var walls = [];
    for (var i = 0; i < n; i++) walls.push({ N: true, E: true, S: true, W: true });
    var visited = new Array(n).fill(false);

    function neighborsOf(i) {
      var r = Math.floor(i / COLS), c = i % COLS;
      var out = [];
      if (r > 0) out.push({ dir: "N", opp: "S", i: idx(r - 1, c) });
      if (c < COLS - 1) out.push({ dir: "E", opp: "W", i: idx(r, c + 1) });
      if (r < ROWS - 1) out.push({ dir: "S", opp: "N", i: idx(r + 1, c) });
      if (c > 0) out.push({ dir: "W", opp: "E", i: idx(r, c - 1) });
      return out;
    }

    visited[START] = true;
    var stack = [START];
    while (stack.length) {
      var cur = stack[stack.length - 1];
      var open = neighborsOf(cur).filter(function (nb) { return !visited[nb.i]; });
      if (!open.length) { stack.pop(); continue; }
      var pick = open[Math.floor(rng() * open.length)];
      walls[cur][pick.dir] = false;
      walls[pick.i][pick.opp] = false;
      visited[pick.i] = true;
      stack.push(pick.i);
    }
    return walls;
  }
  var maze = buildMaze();

  function openNeighbors(i) {
    var r = Math.floor(i / COLS), c = i % COLS;
    var w = maze[i];
    var out = [];
    if (!w.N) out.push(idx(r - 1, c));
    if (!w.E) out.push(idx(r, c + 1));
    if (!w.S) out.push(idx(r + 1, c));
    if (!w.W) out.push(idx(r, c - 1));
    return out;
  }

  // Shortest path length, for the "how close to optimal" stat. The maze is a
  // spanning tree so this is also the ONLY path length, but BFS is the
  // honest way to compute it rather than assuming.
  function shortestPathLength() {
    var dist = new Array(COLS * ROWS).fill(-1);
    dist[START] = 0;
    var queue = [START];
    while (queue.length) {
      var cur = queue.shift();
      if (cur === END) return dist[cur];
      openNeighbors(cur).forEach(function (nb) {
        if (dist[nb] === -1) { dist[nb] = dist[cur] + 1; queue.push(nb); }
      });
    }
    return -1; // unreachable — cannot happen, see the file header proof
  }
  var OPTIMAL = shortestPathLength();

  // ---- State -----------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("pf:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, pos: START, moves: 0, done: false, startedAt: Date.now(), finishedAt: null };
  }
  function save() { storage.set("pf:state", state); }

  // ---- Actions ----------------------------------------------------------------
  function move(target) {
    if (state.done) return;
    if (openNeighbors(state.pos).indexOf(target) === -1) return;
    state.pos = target;
    state.moves++;
    if (target === END) {
      state.done = true;
      state.finishedAt = Date.now();
      finish();
    }
    save();
    render();
  }

  function finish() {
    storage.recordResult(APP_ID, true, state.moves);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("pf_done", { moves: state.moves, ms: state.finishedAt - state.startedAt });
  }

  document.addEventListener("keydown", function (e) {
    if (state.done) return;
    var dir = { ArrowUp: "N", ArrowRight: "E", ArrowDown: "S", ArrowLeft: "W" }[e.key];
    if (!dir) return;
    var r = Math.floor(state.pos / COLS), c = state.pos % COLS;
    var target = dir === "N" ? idx(r - 1, c) : dir === "S" ? idx(r + 1, c) : dir === "E" ? idx(r, c + 1) : idx(r, c - 1);
    if (target === -1) return;
    e.preventDefault();
    move(target);
  });

  // ---- Rendering --------------------------------------------------------------
  function formatTime(ms) {
    var totalSec = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(totalSec / 60), s = totalSec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function elapsedMs() {
    return (state.done ? state.finishedAt : Date.now()) - state.startedAt;
  }

  function statsLine(time) {
    var perfect = state.moves === OPTIMAL;
    return fmt(t(perfect ? "pf.perfectStat" : "pf.movesStat"), { time: time, moves: state.moves, min: OPTIMAL });
  }

  function renderBoard() {
    var board = document.getElementById("board");
    board.innerHTML = "";
    var reachable = state.done ? [] : openNeighbors(state.pos);
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        (function (i, row, col) {
          var w = maze[i];
          var cls = "pf-cell";
          if (w.N) cls += " wall-top";
          if (w.E) cls += " wall-right";
          if (w.S) cls += " wall-bottom";
          if (w.W) cls += " wall-left";
          var isCurrent = i === state.pos;
          var isGoal = i === END;
          var canMove = reachable.indexOf(i) !== -1;
          if (isCurrent) cls += " current";
          if (canMove) cls += " movable";
          var label = isCurrent
            ? fmt(t("pf.cellCurrent"), { r: row + 1, c: col + 1 })
            : isGoal
              ? fmt(t("pf.cellGoal"), { r: row + 1, c: col + 1 })
              : canMove
                ? fmt(t("pf.cellMove"), { r: row + 1, c: col + 1 })
                : fmt(t("pf.cellPath"), { r: row + 1, c: col + 1 });
          var btn = el("button", {
            class: cls,
            "aria-label": label,
            text: isCurrent ? "🔵" : isGoal ? "🏁" : ""
          });
          btn.disabled = !canMove;
          btn.addEventListener("click", function () { move(i); });
          board.appendChild(btn);
        })(r * COLS + c, r, c);
      }
    }
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.hidden = false;
    document.getElementById("end-title").textContent = t("pf.solved");
    document.getElementById("end-stats").textContent = statsLine(formatTime(elapsedMs()));
    document.getElementById("next-in").textContent = t("pf.nextIn");
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("pf.puzzleNo"), { n: daily.dayNumber() });
    document.getElementById("pf-time").textContent = formatTime(elapsedMs());
    document.getElementById("pf-moves").textContent = state.moves;
    renderBoard();
    if (state.done) renderEnd();
    else document.getElementById("endgame").hidden = true;
  }

  var timerHandle = setInterval(function () {
    if (state.done) { clearInterval(timerHandle); return; }
    var elTime = document.getElementById("pf-time");
    if (elTime) elTime.textContent = formatTime(elapsedMs());
  }, 500);

  // ---- Share ------------------------------------------------------------------
  function shareText() {
    return fmt(t("pf.shareText"), {
      brand: Quirky.config.BRAND, n: daily.dayNumber(), stats: statsLine(formatTime(elapsedMs()))
    });
  }
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Pathfinder", text: shareText(), url: Quirky.share.siteUrl("apps/pathfinder/index.html") });
    if (Quirky.analytics) Quirky.analytics.track("pf_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#22c55e",
      emoji: "🧭",
      kicker: fmt(t("pf.puzzleNo"), { n: daily.dayNumber() }),
      title: t("pf.solved"),
      subtitle: statsLine(formatTime(elapsedMs())),
      file: "quirky-pathfinder-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("pf_card");
  });

  // ---- Help ---------------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("pf.helpTitle"),
      body: "<p>" + t("pf.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("pf.help2") + "</li>" +
        "<li>" + t("pf.help3") + "</li>" +
        "<li>" + t("pf.help4") + "</li>" +
        "</ul><p class='faint'>" + t("pf.helpFoot") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("pf_start");
})();
