/* Quirky — Drift. One-input flight with a shareable ghost (ADDICTIVE_IDEAS.md #3).

   This is the app that pulls lever L4 — the "ghost player effect". The research
   pass found the one line that makes an MMO feeling reachable with no server:
   traces of other players give "a thrilling sense of a shared world WITHOUT
   needing concurrent matchmaking". Phantom Abyss shows you the phantoms of
   players who already failed the room you are standing in. That is the effect
   this app is after, and it costs nothing but a query parameter.

   ---- The ghost is real, and that is the entire point ------------------------

   A ghost here is a recording of a run a human actually flew. It is sampled
   from the live flight at SAMPLE_MS intervals, packed into the share URL, and
   replayed frame-accurately beside the next player, including the exact spot
   where the original pilot hit a wall.

   There is deliberately NO fallback ghost. If nobody has sent you one, you fly
   alone. Generating a plausible-looking opponent when no real run exists would
   be precisely the fabrication AUTOPILOT.md forbids — it would look like
   another player and be a lie. Absence of a ghost is an honest state and is
   left visible as one.

   A ghost only means anything against the course it was flown on, so the day
   number travels in the link and a ghost from another day is REFUSED with an
   explanation rather than replayed against the wrong walls. That refusal is not
   an edge case to tidy away later; it is what keeps the comparison truthful.

   ---- Why the course is date-seeded -----------------------------------------

   Every wall position and gap size comes from common/daily.js seeded on the
   calendar date, so all players fly an identical course each day. That is what
   makes both the score and the ghost comparable at all. It is also lever L5,
   the one Quirky already maxes out, doing double duty here.

   ---- Deliberate design decisions -------------------------------------------

   * Hold-to-rise, not tap-to-flap. Flappy's tap is an impulse; this is a
     continuous acceleration, which is the Helicopter Game's control law. It
     reads as a different game within two seconds of play, and it is if anything
     simpler to explain: holding goes up, letting go goes down.
   * Gates are pre-generated as a fixed array at load rather than streamed as
     the player advances. A restart must produce a byte-identical course or the
     ghost desynchronises, and an array that was built once cannot drift.
   * The ghost is indexed by TIME, not by distance. That is only sound because
     scroll speed is a pure function of gates passed, which is itself fixed by
     the course — so time and distance stay in lockstep for every player. If
     speed ever gains a per-player term, this must become distance-indexed.
   * No markDailyDone()/recordResult(), matching apps/pulse and apps/stack. An
     arcade score is not a puzzle win, and DAILY_APPS is a protected file.
   * No dataset file — the course is generated, not authored. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  var ACCENT = "#0284c7";
  Quirky.ui.initChrome({ root: "../../", app: "Drift", accent: ACCENT });

  var canvas = document.getElementById("stage");
  if (!canvas.getContext || !canvas.getContext("2d")) return;
  var ctx = canvas.getContext("2d");

  // ---- Field, flight and course constants ------------------------------------
  // All of these live in course.js so that test/data.test.js can load the very
  // same numbers and prove each daily course is flyable. See that file's header.
  var C = window.DriftCourse;
  var W = C.W, H = C.H, PX = C.PX, R = C.R;
  var GRAVITY = C.GRAVITY, LIFT = C.LIFT, VY_MAX = C.VY_MAX, VY_MIN = C.VY_MIN;
  var WALL_W = C.WALL_W;
  var SAMPLE_MS = 100;
  var SAMPLE_MAX = 900;         // 90 seconds of flight; longer runs stop recording
  var ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";   // 36 vertical buckets

  // ---- Today's course --------------------------------------------------------
  var dayNo = daily.dayNumber();
  var course = C.build(daily);
  function speedAt(passed) { return C.speedAt(passed); }

  // ---- Ghost codec -----------------------------------------------------------
  // "<day>.<score>.<samples>", one base-36 character per SAMPLE_MS of flight.
  // 36 vertical buckets is ~12px of resolution on a 440px field, which is finer
  // than the flier's own diameter and far finer than any gap — a ghost never
  // appears to clip a wall it actually cleared.
  function encodeGhost(day, score, ys) {
    var s = "";
    for (var i = 0; i < ys.length; i++) {
      var b = Math.round((ys[i] / H) * (ALPHABET.length - 1));
      s += ALPHABET.charAt(Math.max(0, Math.min(ALPHABET.length - 1, b)));
    }
    return day + "." + score + "." + s;
  }
  function decodeGhost(raw) {
    var m = /^(\d+)\.(\d+)\.([0-9a-z]*)$/.exec(raw || "");
    if (!m) return null;
    var ys = [];
    for (var i = 0; i < m[3].length; i++) {
      ys.push((ALPHABET.indexOf(m[3].charAt(i)) / (ALPHABET.length - 1)) * H);
    }
    if (!ys.length) return null;
    return { day: Number(m[1]), score: Number(m[2]), ys: ys };
  }
  // Ghost height at t ms, linearly interpolated. Returns null once the recording
  // runs out — that is where the original pilot crashed.
  function ghostYAt(g, ms) {
    var f = ms / SAMPLE_MS;
    var i = Math.floor(f);
    if (i >= g.ys.length - 1) return null;
    var a = g.ys[i], b = g.ys[i + 1];
    return a + (b - a) * (f - i);
  }

  var ghost = null, ghostStale = null;
  (function readGhostParam() {
    var raw = (location.search.match(/[?&]g=([^&]*)/) || [])[1];
    if (!raw) return;
    var g = decodeGhost(decodeURIComponent(raw));
    if (!g) return;
    if (g.day !== dayNo) { ghostStale = g; return; }   // wrong course; refuse it
    ghost = g;
  })();

  // ---- Canvas scaling --------------------------------------------------------
  function fitCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var box = canvas.getBoundingClientRect();
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }

  // ---- State -----------------------------------------------------------------
  var y = H / 2, vy = 0, scrolled = 0, passed = 0;
  var running = false, holding = false;
  var elapsed = 0;              // ms since take-off, drives the ghost
  var samples = [];
  var ghostDeadAt = null;       // {x, y} where the ghost's recording ended
  var lastRun = null;

  var todayKey = daily.todayKey();
  var best = storage.get("dr:best", { key: null, score: 0 });
  if (best.key !== todayKey) best = { key: todayKey, score: 0 };
  var allTime = storage.get("dr:allTime", 0);
  var history = storage.get("dr:history", []);

  function reset() {
    y = H / 2; vy = 0; scrolled = 0; passed = 0; elapsed = 0;
    samples = []; ghostDeadAt = null; holding = false;
    running = true;
  }

  function crash() {
    running = false;
    if (passed > best.score) best = { key: todayKey, score: passed };
    if (passed > allTime) { allTime = passed; storage.set("dr:allTime", allTime); }
    storage.set("dr:best", best);

    var idx = -1;
    for (var i = 0; i < history.length; i++) if (history[i].key === todayKey) idx = i;
    var entry = { key: todayKey, score: best.score };
    if (idx >= 0) history[idx] = entry; else history.push(entry);
    while (history.length > 200) history.shift();
    storage.set("dr:history", history);

    lastRun = { score: passed, ghostScore: ghost ? ghost.score : null, samples: samples.slice() };
    showOver();
    renderChips();
    if (Quirky.analytics) Quirky.analytics.track("dr_crash", { score: passed, vsGhost: !!ghost });
  }

  // ---- Physics + collision ---------------------------------------------------
  function step(dt) {
    vy += (holding ? GRAVITY - LIFT : GRAVITY) * dt;
    vy = Math.max(VY_MIN, Math.min(VY_MAX, vy));
    y += vy * dt;
    scrolled += speedAt(passed) * dt;
    elapsed += dt * 1000;

    if (samples.length < SAMPLE_MAX) {
      var want = Math.floor(elapsed / SAMPLE_MS) + 1;
      while (samples.length < want && samples.length < SAMPLE_MAX) samples.push(y);
    }

    if (y - R < 0 || y + R > H) { y = Math.max(R, Math.min(H - R, y)); crash(); return; }

    for (var i = 0; i < course.length; i++) {
      var gx = course[i].x - scrolled;
      if (gx + WALL_W < PX - R) { continue; }
      if (gx > PX + R) break;                       // gates are ordered; nothing further can hit
      var top = course[i].center - course[i].gap / 2;
      var bot = course[i].center + course[i].gap / 2;
      if (y - R < top || y + R > bot) { crash(); return; }
    }
    // Count a gate the moment its trailing edge passes the flier.
    while (passed < course.length && course[passed].x - scrolled + WALL_W < PX - R) passed++;
  }

  // ---- Drawing ---------------------------------------------------------------
  function draw() {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0a1224");
    bg.addColorStop(1, "#070912");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    for (var i = 0; i < course.length; i++) {
      var gx = course[i].x - scrolled;
      if (gx > W) break;
      if (gx + WALL_W < 0) continue;
      var top = course[i].center - course[i].gap / 2;
      var bot = course[i].center + course[i].gap / 2;
      var grad = ctx.createLinearGradient(gx, 0, gx + WALL_W, 0);
      grad.addColorStop(0, "#0e7490");
      grad.addColorStop(1, "#0369a1");
      ctx.fillStyle = grad;
      ctx.fillRect(gx, 0, WALL_W, top);
      ctx.fillRect(gx, bot, WALL_W, H - bot);
    }

    // The ghost, drawn under the player so it never hides them.
    if (ghost) {
      var gy = ghostYAt(ghost, elapsed);
      if (gy !== null) {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = "#e2e8f0";
        ctx.beginPath(); ctx.arc(PX, gy, R, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        if (!ghostDeadAt) ghostDeadAt = { y: ghost.ys[ghost.ys.length - 1], at: scrolled };
        var dx = PX - (scrolled - ghostDeadAt.at);
        if (dx > -30) {
          ctx.globalAlpha = 0.75;
          ctx.font = "18px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("💥", dx, ghostDeadAt.y + 6);
          ctx.globalAlpha = 1;
        }
      }
    }

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.arc(PX, y, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath(); ctx.arc(PX - 3, y - 3, R * 0.34, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = "700 30px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText(String(passed), W / 2, 44);
  }

  // ---- Loop ------------------------------------------------------------------
  var lastT = 0;
  function frame(now) {
    var dt = lastT ? Math.min((now - lastT) / 1000, 0.04) : 0;
    lastT = now;
    if (running && dt > 0) step(dt);
    draw();
    requestAnimationFrame(frame);
  }

  // ---- Input -----------------------------------------------------------------
  function press() {
    if (!running) { startRun(); return; }
    holding = true;
  }
  function release() { holding = false; }

  canvas.addEventListener("pointerdown", function (e) { e.preventDefault(); press(); });
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  document.addEventListener("keydown", function (e) {
    if (e.key !== " " && e.key !== "ArrowUp") return;
    if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
    e.preventDefault();
    if (!e.repeat) press(); else holding = running;
  });
  document.addEventListener("keyup", function (e) {
    if (e.key === " " || e.key === "ArrowUp") release();
  });
  // Losing the tab mid-hold would otherwise leave the flier climbing forever.
  document.addEventListener("visibilitychange", function () { if (document.hidden) release(); });

  // ---- Chrome ----------------------------------------------------------------
  var overlayStart = document.getElementById("overlay-start");
  var overlayOver = document.getElementById("overlay-over");

  function renderChips() {
    document.getElementById("dr-day").textContent = fmt(t("dr.courseN"), { n: dayNo });
    document.getElementById("dr-best").textContent = fmt(t("dr.bestToday"), { n: best.score });
  }

  function renderGhostBanner() {
    var b = document.getElementById("dr-ghost-banner");
    b.classList.remove("stale");
    if (ghost) {
      b.textContent = fmt(t("dr.ghostRacing"), { n: ghost.score });
      b.classList.remove("hidden");
    } else if (ghostStale) {
      b.textContent = fmt(t("dr.ghostStale"), { theirs: ghostStale.day, today: dayNo });
      b.classList.add("stale");
      b.classList.remove("hidden");
    } else {
      b.classList.add("hidden");
    }
  }

  function showOver() {
    document.getElementById("over-kicker").textContent = t("dr.down");
    document.getElementById("over-score").textContent = String(lastRun.score);
    var detail;
    if (lastRun.ghostScore === null) {
      detail = lastRun.score >= best.score && lastRun.score > 0
        ? t("dr.newBest") : fmt(t("dr.gatesPassed"), { n: lastRun.score });
    } else if (lastRun.score > lastRun.ghostScore) {
      detail = fmt(t("dr.beatGhost"), { n: lastRun.ghostScore });
    } else if (lastRun.score === lastRun.ghostScore) {
      detail = fmt(t("dr.tiedGhost"), { n: lastRun.ghostScore });
    } else {
      detail = fmt(t("dr.lostGhost"), { n: lastRun.ghostScore });
    }
    document.getElementById("over-detail").textContent = detail;
    overlayOver.classList.remove("hidden");
  }

  function startRun() {
    overlayStart.classList.add("hidden");
    overlayOver.classList.add("hidden");
    reset();
    renderChips();
    if (Quirky.analytics) Quirky.analytics.track("dr_start", { day: dayNo, vsGhost: !!ghost });
  }

  document.getElementById("btn-start").addEventListener("click", startRun);
  document.getElementById("btn-again").addEventListener("click", startRun);
  overlayOver.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button")) return;
    e.preventDefault();
    startRun();
  });

  document.getElementById("btn-ghost").addEventListener("click", function () {
    if (!lastRun || !lastRun.samples.length) return;
    var url = Quirky.share.siteUrl("apps/drift/index.html") +
      "?g=" + encodeGhost(dayNo, lastRun.score, lastRun.samples);
    Quirky.share.shareResult({
      title: "Drift",
      text: fmt(t("dr.shareText"), { brand: Quirky.config.BRAND, day: dayNo, n: lastRun.score }),
      url: url
    });
    if (Quirky.analytics) Quirky.analytics.track("dr_ghost_share", { score: lastRun.score });
  });

  // ---- Modals ----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("dr.helpTitle"),
      body: "<p>" + t("dr.help1") + "</p>" +
        "<p>" + t("dr.help2") + "</p>" +
        "<p>" + t("dr.help3") + "</p>" +
        "<p class='faint'>" + t("dr.helpFoot") + "</p>"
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
    ui.modal({
      title: t("dr.statsTitle"),
      body: el("div", {}, [
        el("div", { class: "stat-row stats-grid" }, [
          statBox(best.score, t("dr.statToday")),
          statBox(allTime, t("dr.statAllTime")),
          statBox(played, t("dr.statDays"))
        ]),
        el("div", { class: "stat-row stats-grid" }, [
          statBox(played ? Math.round(sum / played) : 0, t("dr.statAvg"))
        ])
      ])
    });
  });

  // ---- Boot ------------------------------------------------------------------
  document.addEventListener("quirky:languagechange", function () {
    renderChips();
    renderGhostBanner();
    if (lastRun && !running) showOver();
  });
  window.addEventListener("resize", fitCanvas);

  fitCanvas();
  renderChips();
  renderGhostBanner();
  requestAnimationFrame(frame);
})();
