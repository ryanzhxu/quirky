/* Claw Rush — a daily claw-grab arcade game. Mine generated deterministically
   from the calendar date (apps/clawrush/mine.js, no dataset). Six swings,
   same mine for everyone. Heavier items retract slower. One run per day. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily, storage = Quirky.storage;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  var ACCENT = "#a16207";
  Quirky.ui.initChrome({ root: "../../", app: "Claw Rush", accent: ACCENT });

  var APP_ID = "clawrush";
  var CR = window.ClawRush;

  var canvas = document.getElementById("game");
  if (!canvas.getContext || !canvas.getContext("2d")) return;
  var ctx = canvas.getContext("2d");

  // ---- Game constants ------------------------------------
  // PIVOT and MAX_R come from mine.js (CR), not a local copy: MAX_R has to
  // stay consistent with the reachability guarantee test/clawrush.test.js
  // checks against mine.js's own FIELD bounds, so there is exactly one
  // place that number can drift.
  var PIVOT = CR.PIVOT;
  var ANGLE_MIN = 20 * Math.PI / 180;
  var ANGLE_MAX = 160 * Math.PI / 180;
  var ANGLE_SPEED = 60 * Math.PI / 180; // rad/sec — slowed from 90: full sweep in ~2.3s instead of ~1.6s
  var MAX_R = CR.MAX_R;
  var EXTEND_SPEED = 1.4; // normalized units/sec — slowed from 2.0 so the travel/retract is easier to follow
  var GRAB_TOLERANCE = 0.02;
  var CLAW_HEAD_RADIUS = 0.018;
  var IDLE_ARM_R = 0.15; // rendering only: how far the arm is drawn while swinging, so the player can see the aim angle

  var TYPE_COLOR = { rock: "#8a8a93", silver: "#d9d9e0", gold: "#eab308", gem: "#38bdf8", diamond: "#ffffff" };
  var TYPE_GLYPH = { rock: "🪨", silver: "⚪", gold: "🟡", gem: "💎", diamond: "💠" };

  // The stage is a square normalized [0,1]x[0,1] field. MAX_R=0.95 from the
  // pivot would carry the head outside that square at most angles in
  // [20°,160°] (e.g. at 20°, cos(20°)=0.94 alone already pushes x past 1).
  // boundaryMaxR clamps the reach for a given angle to wherever the straight
  // line from the pivot actually leaves the field, so the claw never
  // visually leaves the stage.
  function boundaryMaxR(ang) {
    var cosA = Math.cos(ang), sinA = Math.sin(ang);
    var rx = cosA > 1e-6 ? (1 - PIVOT.x) / cosA : (cosA < -1e-6 ? (0 - PIVOT.x) / cosA : Infinity);
    var ry = sinA > 1e-6 ? (1 - PIVOT.y) / sinA : (sinA < -1e-6 ? (0 - PIVOT.y) / sinA : Infinity);
    return Math.max(0, Math.min(rx, ry) - CLAW_HEAD_RADIUS);
  }

  // ---- State ------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("cw:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, swingsUsed: 0, score: 0, grabbedLog: [], done: false };
  }
  function save() { storage.set("cw:state", state); }

  // fullMine never mutates after generation — buildMine(rng) with the same
  // date-seeded rng always returns items in the same order, so an item's
  // array index is a stable identity across page loads. grabbedIndices
  // tracks which of those stable indices have been removed from play,
  // seeded from state.grabbedLog on resume so a reload can't duplicate or
  // lose progress (unlike pruning by type-count, which could remove the
  // wrong same-type item if more than one of a type was ever on the field).
  var fullMine = CR.buildMine(daily.rngFor("clawrush"));
  var grabbedIndices = {};
  state.grabbedLog.forEach(function (g) { if (g.idx !== undefined && g.idx !== null) grabbedIndices[g.idx] = true; });

  function liveItems() {
    var out = [];
    for (var i = 0; i < fullMine.length; i++) if (!grabbedIndices[i]) out.push({ item: fullMine[i], idx: i });
    return out;
  }

  // ---- Swing / claw state machine ---------------------------------------
  var angle = ANGLE_MIN;
  var angleDir = 1;
  var claw = { phase: "swinging", r: 0, carrying: null, carryingIdx: null }; // phase: swinging | extending | retracting

  function tickSwingAngle(dtSec) {
    if (claw.phase !== "swinging") return;
    angle += angleDir * ANGLE_SPEED * dtSec;
    if (angle >= ANGLE_MAX) { angle = ANGLE_MAX; angleDir = -1; }
    else if (angle <= ANGLE_MIN) { angle = ANGLE_MIN; angleDir = 1; }
  }

  function clawHeadPos() {
    return { x: PIVOT.x + claw.r * Math.cos(angle), y: PIVOT.y + claw.r * Math.sin(angle) };
  }

  // The RENDERED head position, as opposed to clawHeadPos()'s physics
  // position. While swinging, claw.r is genuinely 0 (that's where extension
  // starts from), so clawHeadPos() sits exactly on the pivot with nothing to
  // draw — the player had no way to see which way they were about to drop
  // the claw. This draws the arm at a fixed visible length during the swing
  // without touching claw.r itself, so extend/retract/grab math is untouched.
  function renderHeadPos() {
    if (claw.phase !== "swinging") return clawHeadPos();
    var r = Math.min(IDLE_ARM_R, boundaryMaxR(angle));
    return { x: PIVOT.x + r * Math.cos(angle), y: PIVOT.y + r * Math.sin(angle) };
  }

  // Shortest distance from point p to the segment a-b. Used so a grab can't
  // tunnel through an item between two animation frames at a low frame rate
  // (checking only the post-step point missed items the segment clearly
  // crossed — verified to differ from frame rate to frame rate in review).
  function distToSegment(p, a, b) {
    var abx = b.x - a.x, aby = b.y - a.y;
    var lenSq = abx * abx + aby * aby;
    var tt = lenSq > 1e-12 ? ((p.x - a.x) * abx + (p.y - a.y) * aby) / lenSq : 0;
    tt = Math.max(0, Math.min(1, tt));
    var cx = a.x + tt * abx, cy = a.y + tt * aby;
    return Math.hypot(p.x - cx, p.y - cy);
  }

  function tickClaw(dtSec) {
    if (state.done) return;
    if (claw.phase === "extending") {
      var effectiveMaxR = Math.min(MAX_R, boundaryMaxR(angle));
      var headBefore = clawHeadPos();
      claw.r = Math.min(claw.r + EXTEND_SPEED * dtSec, effectiveMaxR);
      var headAfter = clawHeadPos();
      var hit = null, hitIdx = null;
      var live = liveItems();
      for (var i = 0; i < live.length; i++) {
        var it = live[i].item;
        var d = distToSegment(it, headBefore, headAfter);
        if (d <= it.radius + GRAB_TOLERANCE) { hit = it; hitIdx = live[i].idx; break; }
      }
      if (hit) {
        claw.carrying = hit;
        claw.carryingIdx = hitIdx;
        claw.phase = "retracting";
      } else if (claw.r >= effectiveMaxR) {
        claw.carrying = null;
        claw.phase = "retracting";
      }
    } else if (claw.phase === "retracting") {
      var speed = claw.carrying ? EXTEND_SPEED / claw.carrying.weight : EXTEND_SPEED;
      claw.r -= speed * dtSec;
      if (claw.r <= 0) {
        claw.r = 0;
        resolveSwing();
      }
    }
  }

  // The swing is committed (swingsUsed incremented, a placeholder "miss"
  // logged, saved to storage) the moment it STARTS in handleInput(), not
  // when it resolves. If resolveSwing were the only place that persisted
  // progress, reloading mid-extend/retract would silently discard an
  // in-flight swing — state.swingsUsed never saved, the attempt free to
  // retry forever. Committing at start closes that: a reload mid-swing
  // just finds its placeholder already recorded as a miss, exactly as if
  // the player had let it play out and whiffed.
  function resolveSwing() {
    var grabbed = claw.carrying;
    if (grabbed) {
      state.score += grabbed.value;
      grabbedIndices[claw.carryingIdx] = true;
      state.grabbedLog[state.grabbedLog.length - 1] = { idx: claw.carryingIdx, type: grabbed.type, value: grabbed.value };
    }
    claw.carrying = null;
    claw.carryingIdx = null;
    claw.phase = "swinging";
    save();
    renderHud();
    if (state.swingsUsed >= CR.SWINGS_TOTAL) finishRun();
  }

  function handleInput() {
    if (state.done) return;
    if (state.swingsUsed >= CR.SWINGS_TOTAL) return; // a reload between the last swing's commit and its resolution must not allow a 7th
    if (claw.phase !== "swinging") return;
    claw.phase = "extending";
    state.swingsUsed++;
    state.grabbedLog.push({ idx: null, type: null, value: 0 }); // placeholder; resolveSwing overwrites it on a grab
    save();
    renderHud();
  }

  // ---- Rendering ----------------------------------------------------------
  function resize() {
    var rect = canvas.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function toPx(nx, ny) {
    var rect = canvas.getBoundingClientRect();
    return { x: nx * rect.width, y: ny * rect.height };
  }

  function draw() {
    var rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "#0a0a12";
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Skip drawing the carried item at its rest position — it travels with
    // the claw head below instead. Without this, a grabbed item stayed
    // drawn in place for the whole retract (nothing visually moved with
    // the claw), which read as "the claw isn't actually catching anything."
    liveItems().forEach(function (entry) {
      if (entry.idx === claw.carryingIdx) return;
      var it = entry.item;
      var p = toPx(it.x, it.y);
      var r = it.radius * rect.width;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = TYPE_COLOR[it.type] || "#999";
      ctx.fill();
    });

    var pivotPx = toPx(PIVOT.x, PIVOT.y);
    var headPos = renderHeadPos();
    var headPx = toPx(headPos.x, headPos.y);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pivotPx.x, pivotPx.y);
    ctx.lineTo(headPx.x, headPx.y);
    ctx.stroke();

    if (claw.carrying) {
      // The carried item, drawn at its own size riding along with the claw
      // head, so it visibly travels back during retraction.
      ctx.beginPath();
      ctx.arc(headPx.x, headPx.y, claw.carrying.radius * rect.width, 0, Math.PI * 2);
      ctx.fillStyle = TYPE_COLOR[claw.carrying.type] || "#fff";
      ctx.fill();
      ctx.strokeStyle = "#0a0a12";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(headPx.x, headPx.y, CLAW_HEAD_RADIUS * rect.width, 0, Math.PI * 2);
    ctx.fillStyle = "#e2e8f0";
    ctx.fill();
    ctx.strokeStyle = "#0a0a12";
    ctx.stroke();
  }

  function renderHud() {
    document.getElementById("swings-chip").textContent = t("cw.swingsLeft") + ": " + (CR.SWINGS_TOTAL - state.swingsUsed);
    document.getElementById("score-chip").textContent = t("cw.score") + ": " + state.score;
  }

  // ---- Main loop ------------------------------------------------------------
  var lastTs = null;
  function loop(ts) {
    if (lastTs === null) lastTs = ts;
    var dtSec = Math.min((ts - lastTs) / 1000, 0.05); // clamp to avoid huge jumps after a tab was backgrounded
    lastTs = ts;
    if (!state.done) {
      tickSwingAngle(dtSec);
      tickClaw(dtSec);
    }
    draw();
    requestAnimationFrame(loop);
  }

  // ---- Start / end flow -----------------------------------------------------
  var overlayStart = document.getElementById("overlay-start");
  var overlayOver = document.getElementById("overlay-over");

  function beginRun() {
    overlayStart.classList.add("hidden");
    if (state.done) { showEnd(); return; }
    overlayOver.classList.add("hidden");
  }

  function finishRun() {
    state.done = true;
    save();
    storage.recordResult(APP_ID, state.score > 0, 1);
    storage.markDailyDone(APP_ID);
    Quirky.analytics.track("cw_done", { score: state.score });
    showEnd();
    lbSubmit(state.score);
  }

  function showEnd() {
    document.getElementById("over-kicker").textContent = t("cw.runOver");
    document.getElementById("over-score").textContent = String(state.score);
    document.getElementById("over-detail").textContent = t("cw.finalScore").replace("{n}", String(state.score));
    overlayOver.classList.remove("hidden");
  }

  document.getElementById("btn-start").addEventListener("click", beginRun);
  overlayStart.addEventListener("pointerdown", function (e) { if (!e.target.closest("button")) return; });

  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    if (!e.isPrimary) return;
    if (overlayStart.classList.contains("hidden") && overlayOver.classList.contains("hidden")) handleInput();
  });
  document.addEventListener("keydown", function (e) {
    if (e.code !== "Space" && e.code !== "Enter") return;
    if (e.target && /BUTTON|INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (!overlayStart.classList.contains("hidden")) { beginRun(); return; }
    if (overlayOver.classList.contains("hidden")) handleInput();
  });
  window.addEventListener("resize", resize);

  // ---- Share ------------------------------------------------------------
  function shareGrid() {
    return state.grabbedLog.map(function (g) {
      return g.type ? TYPE_GLYPH[g.type] : "⬛";
    }).join("");
  }

  document.getElementById("btn-share-score").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: ACCENT,
      emoji: "⛏️",
      kicker: t("cw.shareKicker") + " #" + daily.dayNumber(),
      title: String(state.score),
      subtitle: t("cw.shareSubtitle"),
      grid: shareGrid(),
      chips: [],
      file: "quirky-clawrush"
    });
    Quirky.analytics.track("cw_card");
  });

  // ---- Leaderboard ------------------------------------------------------
  // Submits today's score to /leaderboard (validated server-side, see
  // functions/leaderboard.js). No account: a locally-stored nickname is asked
  // for once via a modal, then reused silently. Every fetch degrades to a
  // no-op on failure (offline, file://, no live Functions runtime) — never throws.
  function lbFormatScore(score) { return String(score); }

  function lbPromptNickname(onDone) {
    var input = el("input", {
      class: "field", type: "text", maxlength: "16", autocomplete: "off",
      placeholder: t("lb.nickPlaceholder"), "aria-label": t("lb.nickPlaceholder")
    });
    var submitBtn = el("button", { class: "btn btn-primary btn-block", text: t("lb.nickSubmit") });
    var body = el("div", {}, [el("p", { class: "dim", text: t("lb.nickBody") }), input]);
    var m = ui.modal({ title: t("lb.nickTitle"), body: body, actions: [submitBtn] });
    setTimeout(function () { input.focus(); }, 30);
    function trySubmit() {
      var name = input.value.trim().slice(0, 16) || "Anonymous";
      Quirky.storage.set("nickname", name);
      m.close();
      onDone(name);
    }
    submitBtn.addEventListener("click", trySubmit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") trySubmit(); });
  }

  function lbSend(nick, score) {
    fetch("/leaderboard", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ app: APP_ID, nick: nick, score: score })
    }).then(function (r) { return r.json(); }).then(function (data) {
      Quirky.ui.toast(data && data.ok ? t("lb.submitOk") : t("lb.submitErr"));
    }).catch(function () { /* offline / file:// / Functions not running */ });
  }

  function lbSubmit(score) {
    if (Quirky.storage && Quirky.storage.get("qa", false)) return; // testing traffic, never counted
    var nick = Quirky.storage.get("nickname", null);
    if (nick) lbSend(nick, score);
    else lbPromptNickname(function (name) { lbSend(name, score); });
  }

  function lbRenderList(container, list) {
    container.innerHTML = "";
    if (!list || !list.length) { container.appendChild(el("p", { class: "faint", text: t("lb.empty") })); return; }
    list.forEach(function (row, i) {
      container.appendChild(el("div", {
        style: "display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--border)"
      }, [
        el("span", { style: "min-width:22px;color:var(--text-faint);font-weight:700", text: "#" + (i + 1) }),
        el("span", { style: "flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", text: row.nick }),
        el("span", { class: "dim", style: "font-size:.8rem", text: row.region || "" }),
        el("span", { style: "font-weight:800", text: lbFormatScore(row.score) })
      ]));
    });
  }

  function lbOpen() {
    var todayWrap = el("div", {}, [el("p", { class: "faint", text: "…" })]);
    var allWrap = el("div", {}, [el("p", { class: "faint", text: "…" })]);
    var body = el("div", {}, [
      el("h3", { style: "margin:0 0 6px;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text-dim)", text: t("lb.today") }),
      todayWrap,
      el("h3", { style: "margin:18px 0 6px;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text-dim)", text: t("lb.allTime") }),
      allWrap
    ]);
    ui.modal({ title: t("lb.title"), body: body });
    fetch("/leaderboard?app=" + APP_ID).then(function (r) { return r.json(); }).then(function (data) {
      if (!data || !data.ok) throw new Error("bad response");
      lbRenderList(todayWrap, data.today);
      lbRenderList(allWrap, data.allTime);
    }).catch(function () {
      todayWrap.innerHTML = ""; allWrap.innerHTML = "";
      todayWrap.appendChild(el("p", { class: "faint", text: t("lb.loadError") }));
      allWrap.appendChild(el("p", { class: "faint", text: t("lb.loadError") }));
    });
  }

  var cwTop = document.querySelector(".cw-top");
  if (cwTop) {
    cwTop.appendChild(el("button", {
      class: "btn btn-ghost icon-btn", "aria-label": t("lb.viewBtn"), text: "🏆", onclick: lbOpen
    }));
  }

  // ---- Init ---------------------------------------------------------------
  // A reload right after the last swing's commit (handleInput) but before it
  // resolved never reaches finishRun() on its own again — the claw state
  // that would have driven resolveSwing is gone, only the committed count
  // survives in storage. Catch that here instead of leaving the run stuck.
  if (!state.done && state.swingsUsed >= CR.SWINGS_TOTAL) finishRun();
  resize();
  renderHud();
  if (state.done) { overlayStart.classList.add("hidden"); showEnd(); }
  document.addEventListener("quirky:languagechange", function () { renderHud(); if (state.done) showEnd(); });
  requestAnimationFrame(loop);
  Quirky.analytics.track("cw_start");
})();
