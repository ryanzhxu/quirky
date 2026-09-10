/* Quirky — Stack. One-tap tower (ADDICTIVE_IDEAS.md #2).

   The Flappy Bird slot. The research pass behind this campaign found that
   Flappy's addictiveness was never the flying — it was the ABSENCE OF A MENU
   BETWEEN DEATHS. "One tap to restart means the frustration cycle kicks in
   immediately." So the single most important line in this file is the one that
   lets a tap on the game-over overlay start the next run, with no confirm, no
   summary screen to dismiss, and no animation to sit through.

   The mechanic is the arcade Stacker, unchanged because it does not need
   changing: a block slides left and right above the tower, you drop it, and
   only the part that overlaps the block below survives. Every miss makes the
   next block narrower, so a run is self-limiting and the failure is always
   visibly your own fault.

   ---- What makes this Quirky's and not a clone --------------------------------

   THE TOWER IS THE SAME FOR EVERYONE TODAY. Starting width, sliding speed and
   the acceleration per row are all drawn from common/daily.js's seeded PRNG on
   the calendar date, along with the opening direction and the colour ramp. No
   arcade stacker does this, and it is what turns an isolated high score into a
   comparable one: when two players post a height for day N they were genuinely
   fighting the same tower. That is lever L5 (shared ritual) bolted onto lever
   L3 (zero-friction retry), and it costs one seeded RNG call.

   Attempts are unlimited and the best of the day is what counts. That is
   deliberate: capping attempts would protect the score's meaning at the cost of
   the retry loop, and the retry loop is the entire reason this app exists.

   ---- Deliberate design decisions ---------------------------------------------

   * PERFECT_TOL is in logical pixels, and logical pixels are fixed regardless of
     the canvas's rendered size (see the DPR scaling in fitCanvas). A tolerance
     in CSS pixels would make the game measurably easier on a large screen and
     harder on a small one, which would quietly break the "same tower for
     everyone" claim above.
   * Five perfects in a row hand back a little width. Without it a long run is
     a one-way ratchet toward a sliver and every session ends the same way; with
     it, a skilled player can hold a width and the ceiling becomes their
     attention rather than the arithmetic.
   * No markDailyDone()/recordResult(). Matches apps/pulse, which is the closest
     existing app: an arcade score is not a puzzle win, there is no guess count
     to record, and common/storage.js's DAILY_APPS is a protected file this
     campaign never edits.
   * No dataset file. The tower is generated, not authored — the same
     zero-content-cost posture as chroma / sequence / boba. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var ACCENT = "#7c3aed";
  Quirky.ui.initChrome({ root: "../../", app: "Stack", accent: ACCENT });

  var canvas = document.getElementById("stage");
  if (!canvas.getContext || !canvas.getContext("2d")) return;
  var ctx = canvas.getContext("2d");

  // ---- Logical play field ----------------------------------------------------
  // Everything below is in these units; fitCanvas maps them to device pixels.
  var W = 320, H = 428;
  var BLOCK_H = 22;
  var PERFECT_TOL = 4;          // logical px; see header
  var PERFECT_RUN = 5;          // perfects in a row before width is handed back
  var PERFECT_REWARD = 14;      // logical px handed back
  var VISIBLE_ROWS = 12;        // rows the field shows before the view starts rising
  var SPEED_MAX = 420;

  // ---- Today's tower, seeded from the date -----------------------------------
  var rng = daily.rngFor("stack");
  var TOWER = {
    startW: 150 + Math.floor(rng() * 60),     // 150..209
    speed0: 92 + rng() * 48,                  // 92..140 logical px/sec
    accel: 3 + rng() * 3,                     // added per placed row
    dir0: rng() < 0.5 ? -1 : 1,
    hue0: Math.floor(rng() * 360)
  };

  // ---- Canvas scaling --------------------------------------------------------
  function fitCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var box = canvas.getBoundingClientRect();
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    // One transform maps the fixed logical field onto whatever size the CSS
    // gave us, so gameplay constants never depend on the viewport.
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }

  // ---- State -----------------------------------------------------------------
  var rows = [];        // placed blocks, bottom first: { x, w, hue }
  var cur = null;       // the sliding block: { x, w, dir, hue }
  var slices = [];      // sliced-off pieces falling away: { x, y, w, vy, hue }
  var running = false;
  var perfectRun = 0;
  var perfects = 0;
  // The view stays put until the tower has filled the field, then rises to keep
  // the active row at a fixed height. Scrolling from the very first row instead
  // (the obvious implementation) pins the action to the bottom ~15% of the
  // canvas and throws the rest away — you never see the tower you have built.
  // camera chases cameraTo rather than snapping, so each drop visibly settles.
  var camera = 0;
  var cameraTo = 0;
  function cameraTarget() { return Math.max(0, BLOCK_H * (rows.length - VISIBLE_ROWS)); }

  var todayKey = daily.todayKey();
  var best = storage.get("st:best", { key: null, score: 0, perfects: 0 });
  if (best.key !== todayKey) best = { key: todayKey, score: 0, perfects: 0 };
  var allTime = storage.get("st:allTime", 0);
  var history = storage.get("st:history", []);   // { key, score, perfects }

  function speedFor(n) { return Math.min(SPEED_MAX, TOWER.speed0 + n * TOWER.accel); }
  function hueFor(n) { return (TOWER.hue0 + n * 9) % 360; }

  function reset() {
    rows = [{ x: (W - TOWER.startW) / 2, w: TOWER.startW, hue: hueFor(0) }];
    slices = [];
    perfectRun = 0;
    perfects = 0;
    camera = 0;
    cameraTo = 0;
    spawn();
    running = true;
  }

  function spawn() {
    var prev = rows[rows.length - 1];
    var dir = TOWER.dir0 * (rows.length % 2 === 1 ? 1 : -1);
    cur = { x: dir > 0 ? 0 : W - prev.w, w: prev.w, dir: dir, hue: hueFor(rows.length) };
  }

  // ---- Drop ------------------------------------------------------------------
  function drop() {
    if (!running || !cur) return;
    var prev = rows[rows.length - 1];
    var delta = cur.x - prev.x;
    var overlap = prev.w - Math.abs(delta);

    if (overlap <= 0) {
      // Nothing to stand on. The whole block falls and the run ends.
      slices.push({ x: cur.x, y: rowY(rows.length), w: cur.w, vy: 0, hue: cur.hue });
      cur = null;
      gameOver();
      return;
    }

    var placed;
    if (Math.abs(delta) <= PERFECT_TOL) {
      placed = { x: prev.x, w: prev.w, hue: cur.hue };   // snap: nothing lost
      perfectRun++;
      perfects++;
      if (perfectRun > 0 && perfectRun % PERFECT_RUN === 0) {
        placed.w = Math.min(TOWER.startW, placed.w + PERFECT_REWARD);
        placed.x = Math.max(0, Math.min(W - placed.w, placed.x - PERFECT_REWARD / 2));
      }
    } else {
      perfectRun = 0;
      var nx = delta > 0 ? cur.x : prev.x;
      placed = { x: nx, w: overlap, hue: cur.hue };
      slices.push({
        x: delta > 0 ? prev.x + prev.w : cur.x,
        y: rowY(rows.length),
        w: Math.abs(delta),
        vy: 0,
        hue: cur.hue
      });
    }

    rows.push(placed);
    cameraTo = cameraTarget();
    spawn();
    renderChips();
  }

  function gameOver() {
    running = false;
    var score = rows.length - 1;            // the base block is not a placement
    if (score > best.score) best = { key: todayKey, score: score, perfects: perfects };
    if (score > allTime) { allTime = score; storage.set("st:allTime", allTime); }
    storage.set("st:best", best);

    var idx = -1;
    for (var i = 0; i < history.length; i++) if (history[i].key === todayKey) idx = i;
    var entry = { key: todayKey, score: best.score, perfects: best.perfects };
    if (idx >= 0) history[idx] = entry; else history.push(entry);
    while (history.length > 200) history.shift();
    storage.set("st:history", history);

    lastRun = { score: score, perfects: perfects, isBest: score >= best.score && score > 0 };
    showOver();
    renderChips();
    if (Quirky.analytics) Quirky.analytics.track("st_over", { score: score, perfects: perfects });
  }

  // ---- Drawing ---------------------------------------------------------------
  // Row n's top edge, in logical px, before the camera is applied.
  function rowY(n) { return H - BLOCK_H * (n + 1) - 34; }

  function block(x, y, w, hue, alpha) {
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    var g = ctx.createLinearGradient(x, y, x + w, y + BLOCK_H);
    g.addColorStop(0, "hsl(" + hue + ", 72%, 62%)");
    g.addColorStop(1, "hsl(" + ((hue + 26) % 360) + ", 68%, 46%)");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, BLOCK_H - 2);
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Backdrop: a subtle vertical wash so the tower reads against it.
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0d1020");
    bg.addColorStop(1, "#080a12");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    var lift = camera;
    ctx.save();
    ctx.translate(0, lift);

    for (var i = 0; i < rows.length; i++) {
      var y = rowY(i);
      if (y + lift > H + BLOCK_H || y + lift < -BLOCK_H * 2) continue;   // off-screen
      block(rows[i].x, y, rows[i].w, rows[i].hue);
    }
    if (cur) block(cur.x, rowY(rows.length), cur.w, cur.hue, 0.96);
    for (var j = 0; j < slices.length; j++) {
      block(slices[j].x, slices[j].y, slices[j].w, slices[j].hue, 0.55);
    }
    ctx.restore();

    // Height, drawn on the canvas so it is readable mid-run without eye travel.
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "700 30px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(String(Math.max(0, rows.length - 1)), W / 2, 42);
    if (perfectRun >= 2) {
      ctx.fillStyle = "hsl(45, 95%, 62%)";
      ctx.font = "700 13px ui-monospace, monospace";
      ctx.fillText("PERFECT ×" + perfectRun, W / 2, 62);
    }
  }

  // ---- Loop ------------------------------------------------------------------
  var lastT = 0;
  function frame(now) {
    var dt = lastT ? Math.min((now - lastT) / 1000, 0.05) : 0;
    lastT = now;

    if (running && cur) {
      var sp = speedFor(rows.length);
      cur.x += cur.dir * sp * dt;
      if (cur.x <= 0) { cur.x = 0; cur.dir = 1; }
      if (cur.x + cur.w >= W) { cur.x = W - cur.w; cur.dir = -1; }
    }
    camera += (cameraTo - camera) * Math.min(1, dt * 12);
    for (var i = slices.length - 1; i >= 0; i--) {
      slices[i].vy += 900 * dt;
      slices[i].y += slices[i].vy * dt;
      if (slices[i].y > H + 80) slices.splice(i, 1);
    }
    draw();
    requestAnimationFrame(frame);
  }

  // ---- Chrome ----------------------------------------------------------------
  var lastRun = null;
  var overlayStart = document.getElementById("overlay-start");
  var overlayOver = document.getElementById("overlay-over");
  var dropBtn = document.getElementById("btn-drop");

  function renderChips() {
    document.getElementById("st-day").textContent = fmt(t("st.towerN"), { n: daily.dayNumber() });
    document.getElementById("st-best").textContent = fmt(t("st.bestToday"), { n: best.score });
  }

  function showOver() {
    document.getElementById("over-kicker").textContent = t("st.toppled");
    document.getElementById("over-score").textContent = String(lastRun.score);
    document.getElementById("over-detail").textContent =
      (lastRun.isBest && lastRun.score > 0 ? t("st.newBest") + " " : "") +
      fmt(t("st.perfectCount"), { n: lastRun.perfects });
    overlayOver.classList.remove("hidden");
    dropBtn.disabled = true;
  }

  function startRun() {
    overlayStart.classList.add("hidden");
    overlayOver.classList.add("hidden");
    dropBtn.disabled = false;
    reset();
    renderChips();
    if (Quirky.analytics) Quirky.analytics.track("st_start", { day: daily.dayNumber() });
  }

  // The whole point of the genre: a tap on the game-over screen starts the next
  // run. No confirm, no summary to dismiss. See the header.
  function primaryAction() {
    if (!running) startRun();
    else drop();
  }

  canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); primaryAction(); });
  dropBtn.addEventListener("click", drop);
  document.getElementById("btn-start").addEventListener("click", startRun);
  document.getElementById("btn-again").addEventListener("click", startRun);
  overlayOver.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button")) return;    // let the real buttons work
    e.preventDefault();
    startRun();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== " " && e.key !== "Enter") return;
    // Space on a focused button is that button's own job, not the game's.
    if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
    e.preventDefault();
    primaryAction();
  });

  // ---- Modals ----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("st.helpTitle"),
      body: "<p>" + t("st.help1") + "</p>" +
        "<p>" + t("st.help2") + "</p>" +
        "<p>" + t("st.help3") + "</p>" +
        "<p class='faint'>" + t("st.helpFoot") + "</p>"
    });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var played = history.length;
    var sum = history.reduce(function (a, h) { return a + h.score; }, 0);
    var avg = played ? Math.round(sum / played) : 0;
    ui.modal({
      title: t("st.statsTitle"),
      body: el("div", {}, [
        el("div", { class: "stat-row stats-grid" }, [
          statBox(best.score, t("st.statToday")),
          statBox(allTime, t("st.statAllTime")),
          statBox(played, t("st.statDays"))
        ]),
        el("div", { class: "stat-row stats-grid" }, [
          statBox(best.perfects, t("st.statPerfects")),
          statBox(avg, t("st.statAvg"))
        ])
      ])
    });
  });

  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Stack",
      text: fmt(t("st.shareText"), {
        brand: Quirky.config.BRAND,
        day: daily.dayNumber(),
        n: best.score,
        p: best.perfects
      }),
      url: Quirky.share.siteUrl("apps/stack/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("st_share");
  });

  // ---- Boot ------------------------------------------------------------------
  document.addEventListener("quirky:languagechange", function () {
    renderChips();
    if (lastRun && !running) showOver();
  });
  window.addEventListener("resize", fitCanvas);

  fitCanvas();
  rows = [{ x: (W - TOWER.startW) / 2, w: TOWER.startW, hue: hueFor(0) }];
  renderChips();
  requestAnimationFrame(frame);
})();
