/* Freehand — draw a shape from memory with your finger, get graded 0-100.
   Round 1-2: two countries (main-ring outline from data/countries.js).
   Round 3: a wildcard shape from data/freehand.js.
   Scoring lives in score.js (pure, unit-tested). This file is DOM + game flow. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Freehand", accent: "#14b8a6" });

  var APP_ID = "freehand";
  var fs = Quirky.freehandScore;

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(nObj) { return (nObj && (nObj[curLang()] || nObj.en)) || ""; }
  function nameOf(c) { return c.n[curLang()] || c.n.en; }
  function accentColor() { return (getComputedStyle(document.body).getPropertyValue("--accent") || "").trim() || "#14b8a6"; }

  // ---- Country name -> flag emoji (small hand-authored map; ISO 3166-1
  // alpha-2 -> regional-indicator flag, since that is far less error-prone
  // than hand-typing 167 flag glyphs). Falls back to 🗺️ when unmapped. ----
  var FLAG_ISO = {
    "Afghanistan": "AF", "Albania": "AL", "Algeria": "DZ", "Angola": "AO", "Argentina": "AR",
    "Armenia": "AM", "Australia": "AU", "Austria": "AT", "Azerbaijan": "AZ", "Bahamas": "BS",
    "Bangladesh": "BD", "Belarus": "BY", "Belgium": "BE", "Belize": "BZ", "Benin": "BJ",
    "Bhutan": "BT", "Bolivia": "BO", "Bosnia and Herzegovina": "BA", "Botswana": "BW", "Brazil": "BR",
    "Brunei": "BN", "Bulgaria": "BG", "Burkina Faso": "BF", "Burundi": "BI", "Cambodia": "KH",
    "Cameroon": "CM", "Canada": "CA", "Central African Republic": "CF", "Chad": "TD", "Chile": "CL",
    "China": "CN", "Colombia": "CO", "Costa Rica": "CR", "Côte d'Ivoire (Ivory Coast)": "CI", "Croatia": "HR",
    "Cuba": "CU", "Cyprus": "CY", "Czechia": "CZ", "Denmark": "DK", "Djibouti": "DJ",
    "Dominican Republic": "DO", "DR Congo": "CD", "Ecuador": "EC", "Egypt": "EG", "El Salvador": "SV",
    "Equatorial Guinea": "GQ", "Eritrea": "ER", "Estonia": "EE", "Eswatini": "SZ", "Ethiopia": "ET",
    "Fiji": "FJ", "Finland": "FI", "France": "FR", "Gabon": "GA", "Gambia": "GM",
    "Georgia": "GE", "Germany": "DE", "Ghana": "GH", "Greece": "GR", "Greenland": "GL",
    "Guatemala": "GT", "Guinea": "GN", "Guinea-Bissau": "GW", "Guyana": "GY", "Haiti": "HT",
    "Honduras": "HN", "Hungary": "HU", "Iceland": "IS", "India": "IN", "Indonesia": "ID",
    "Iran": "IR", "Iraq": "IQ", "Ireland": "IE", "Israel": "IL", "Italy": "IT",
    "Jamaica": "JM", "Japan": "JP", "Jordan": "JO", "Kazakhstan": "KZ", "Kenya": "KE",
    "Kuwait": "KW", "Kyrgyzstan": "KG", "Laos": "LA", "Latvia": "LV", "Lebanon": "LB",
    "Lesotho": "LS", "Liberia": "LR", "Libya": "LY", "Lithuania": "LT", "Luxembourg": "LU",
    "Madagascar": "MG", "Malawi": "MW", "Malaysia": "MY", "Mali": "ML", "Mauritania": "MR",
    "Mexico": "MX", "Moldova": "MD", "Mongolia": "MN", "Montenegro": "ME", "Morocco": "MA",
    "Mozambique": "MZ", "Myanmar": "MM", "Namibia": "NA", "Nepal": "NP", "Netherlands": "NL",
    "New Zealand": "NZ", "Nicaragua": "NI", "Niger": "NE", "Nigeria": "NG", "North Korea": "KP",
    "North Macedonia": "MK", "Norway": "NO", "Oman": "OM", "Pakistan": "PK", "Panama": "PA",
    "Papua New Guinea": "PG", "Paraguay": "PY", "Peru": "PE", "Philippines": "PH", "Poland": "PL",
    "Portugal": "PT", "Qatar": "QA", "Republic of the Congo": "CG", "Romania": "RO", "Russia": "RU",
    "Rwanda": "RW", "Saudi Arabia": "SA", "Senegal": "SN", "Serbia": "RS", "Sierra Leone": "SL",
    "Slovakia": "SK", "Slovenia": "SI", "Solomon Islands": "SB", "Somalia": "SO", "South Africa": "ZA",
    "South Korea": "KR", "South Sudan": "SS", "Spain": "ES", "Sri Lanka": "LK", "Sudan": "SD",
    "Suriname": "SR", "Sweden": "SE", "Switzerland": "CH", "Syria": "SY", "Taiwan": "TW",
    "Tajikistan": "TJ", "Tanzania": "TZ", "Thailand": "TH", "Timor-Leste": "TL", "Togo": "TG",
    "Trinidad and Tobago": "TT", "Tunisia": "TN", "Turkey": "TR", "Turkmenistan": "TM", "Uganda": "UG",
    "Ukraine": "UA", "United Arab Emirates": "AE", "United Kingdom": "GB", "United States": "US", "Uruguay": "UY",
    "Uzbekistan": "UZ", "Vanuatu": "VU", "Venezuela": "VE", "Vietnam": "VN", "Yemen": "YE",
    "Zambia": "ZM", "Zimbabwe": "ZW"
  };
  function flagFromISO2(code) {
    return String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1));
  }
  function flagFor(englishName) {
    var code = FLAG_ISO[englishName];
    return code ? flagFromISO2(code) : "🗺️";
  }

  // ---- Daily targets ---------------------------------------------------------
  var COUNTRIES = Quirky.data.countries;
  function ringLen(c) { return c.r && c.r[0] ? c.r[0].length : 0; }
  var eligible = COUNTRIES.filter(function (c) { return ringLen(c) >= 20; });
  var targetA = daily.pickDaily(eligible, "freehand-a");
  var targetB = daily.pickDaily(eligible, "freehand-b");
  if (targetB === targetA) {
    var idxA = eligible.indexOf(targetA);
    targetB = eligible[(idxA + 1) % eligible.length];
  }
  var targetW = daily.pickDaily(Quirky.data.freehand, "freehand-w");

  var ROUNDS = [
    { kind: "country", data: targetA },
    { kind: "country", data: targetB },
    { kind: "wildcard", data: targetW }
  ];
  var MAX_SCORE = ROUNDS.length * 100;

  function targetPts(round) { return round.kind === "country" ? round.data.r[0] : round.data.pts; }
  function roundLabel(round) {
    if (round.kind === "wildcard") return { emoji: round.data.emoji, primary: L(round.data.n), english: round.data.n.en };
    return { emoji: flagFor(round.data.n.en), primary: nameOf(round.data), english: round.data.n.en };
  }

  // ---- State -------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("fh:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, round: 0, scores: [], strokes: [], done: false };
  }

  // ---- Canvas + drawing input --------------------------------------------
  var canvas = document.getElementById("fh-canvas");
  var canvasWrap = document.getElementById("fh-canvas-wrap");
  var canvasSize = 0, dpr = 1;
  var phase = "draw";           // "draw" | "attemptDone" | "scored"
  var drawing = false;
  var strokePts = [];           // in-progress stroke, canvas CSS-px space
  var lastValidStroke = null;   // last completed valid attempt, canvas CSS-px space
  var attemptsUsed = 0;
  var currentRound = 0;
  var lastRevealResult = null;  // {playerNorm, targetNorm, score, closed} for redraw-on-resize

  function clearCanvasBg() {
    var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvasSize, canvasSize);
  }

  function drawPath(ctx, pts, color, width, alpha, closeIt) {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
    if (closeIt) ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // Fit two normalized point sets into a size x size square at (x0,y0), sharing
  // one scale/offset so their relative alignment is preserved.
  function mapNormToRect(pointArrays, x0, y0, size, padFrac) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    pointArrays.forEach(function (arr) {
      arr.forEach(function (p) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      });
    });
    var w = Math.max(maxX - minX, 1e-6), h = Math.max(maxY - minY, 1e-6);
    var pad = size * (padFrac == null ? 0.12 : padFrac);
    var scale = Math.min((size - 2 * pad) / w, (size - 2 * pad) / h);
    var midx = (minX + maxX) / 2, midy = (minY + maxY) / 2;
    var cx = x0 + size / 2, cy = y0 + size / 2;
    return function (p) { return [cx + (p[0] - midx) * scale, cy + (p[1] - midy) * scale]; };
  }

  function paintOverlay(ctx, x0, y0, size, playerNorm, targetNorm, accent, playerAlpha, targetAlpha, pWidth, tWidth) {
    var map = mapNormToRect([playerNorm, targetNorm], x0, y0, size, 0.12);
    drawPath(ctx, playerNorm.map(map), "#ffffff", pWidth || Math.max(2, size * 0.01), playerAlpha, false);
    drawPath(ctx, targetNorm.map(map), accent, tWidth || Math.max(1.5, size * 0.007), targetAlpha, true);
  }

  function overlayFor(playerRaw, targetRaw) { return fs.scoreStroke(playerRaw, targetRaw); }

  function layoutCanvas() {
    var size = Math.min(canvasWrap.clientWidth || 340, 440);
    dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    canvasSize = size;
    redrawCurrentPhase();
  }

  function redrawCurrentPhase() {
    clearCanvasBg();
    var ctx = canvas.getContext("2d");
    if (phase === "draw") {
      // blank, nothing to draw
    } else if (phase === "attemptDone" && lastValidStroke) {
      drawPath(ctx, lastValidStroke, "#ffffff", 3, 1, false);
    } else if (phase === "scored" && lastRevealResult) {
      paintOverlay(ctx, 0, 0, canvasSize, lastRevealResult.playerNorm, lastRevealResult.targetNorm, accentColor(), 1, 1, 3, 2);
    }
  }

  function pointFromEvent(e) {
    var rect = canvas.getBoundingClientRect();
    var x = Math.max(0, Math.min(canvasSize, e.clientX - rect.left));
    var y = Math.max(0, Math.min(canvasSize, e.clientY - rect.top));
    return [x, y];
  }

  function drawLiveStroke() {
    clearCanvasBg();
    drawPath(canvas.getContext("2d"), strokePts, "#ffffff", 3, 1, false);
  }

  canvas.addEventListener("pointerdown", function (e) {
    if (phase !== "draw") return;
    e.preventDefault();
    drawing = true;
    strokePts = [pointFromEvent(e)];
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not critical */ }
    drawLiveStroke();
  });

  canvas.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    e.preventDefault();
    var p = pointFromEvent(e); // already clamped, so a pointer that left the canvas still tracks
    var last = strokePts[strokePts.length - 1];
    var dx = p[0] - last[0], dy = p[1] - last[1];
    if (Math.sqrt(dx * dx + dy * dy) >= 3) {
      strokePts.push(p);
      drawLiveStroke();
    }
  });

  function endStroke(e) {
    if (!drawing) return;
    drawing = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* not critical */ }
    finalizeAttempt();
  }
  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", function () {
    if (!drawing) return;
    drawing = false;
    strokePts = [];
    clearCanvasBg();
  });

  function finalizeAttempt() {
    if (strokePts.length < 15) {
      ui.toast(t("fh.tooShort"));
      strokePts = [];
      clearCanvasBg();
      return; // stays in "draw" phase, redo NOT consumed
    }
    attemptsUsed++;
    lastValidStroke = strokePts.slice();
    strokePts = [];
    phase = "attemptDone";
    updateControls();
  }

  // ---- Controls ------------------------------------------------------------
  var btnRedo = document.getElementById("btn-redo");
  var btnScore = document.getElementById("btn-score");
  var btnNext = document.getElementById("btn-next");

  function updateControls() {
    if (phase === "draw") {
      btnRedo.hidden = true; btnScore.hidden = true; btnNext.hidden = true;
    } else if (phase === "attemptDone") {
      btnRedo.hidden = attemptsUsed >= 2;
      btnScore.hidden = false;
      btnNext.hidden = true;
    } else if (phase === "scored") {
      btnRedo.hidden = true; btnScore.hidden = true; btnNext.hidden = false;
      var key = (currentRound === ROUNDS.length - 1) ? "fh.seeResults" : "fh.nextRound";
      btnNext.setAttribute("data-i18n", key);
      btnNext.textContent = t(key);
    }
  }

  btnRedo.addEventListener("click", function () {
    lastValidStroke = null;
    clearCanvasBg();
    phase = "draw";
    updateControls();
  });

  btnScore.addEventListener("click", function () { runScoring(); });

  btnNext.addEventListener("click", function () {
    if (state.done) { renderEnd(); return; }
    goToRound(state.round);
  });

  function runScoring() {
    var round = ROUNDS[currentRound];
    var target = targetPts(round);
    var result = fs.scoreStroke(lastValidStroke, target);
    state.scores[currentRound] = result.score;
    state.strokes[currentRound] = fs.resample(lastValidStroke, 64);
    state.round = currentRound + 1;
    if (state.round >= ROUNDS.length) state.done = true;
    Quirky.storage.set("fh:state", state);

    lastRevealResult = result;
    phase = "scored";
    updateControls();
    if (!result.closed) ui.toast(t("fh.closeLoop"));
    animateReveal(result);

    if (state.done) finish();
  }

  function animateReveal(result) {
    var scorePop = document.getElementById("fh-score-pop");
    var scoreNum = document.getElementById("fh-score-num");
    scorePop.classList.remove("hidden");
    var start = null;
    var duration = 450;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      clearCanvasBg();
      var ctx = canvas.getContext("2d");
      paintOverlay(ctx, 0, 0, canvasSize, result.playerNorm, result.targetNorm, accentColor(), 1, p, 3, 2);
      scoreNum.textContent = String(Math.round(result.score * p));
      if (p < 1) requestAnimationFrame(frame);
      else scoreNum.textContent = String(result.score);
    }
    requestAnimationFrame(frame);
  }

  function goToRound(idx) {
    currentRound = idx;
    attemptsUsed = 0;
    lastValidStroke = null;
    strokePts = [];
    lastRevealResult = null;
    phase = "draw";
    document.getElementById("fh-score-pop").classList.add("hidden");
    clearCanvasBg();
    renderTargetLabel();
    renderRoundPips();
    updateControls();
  }

  function renderTargetLabel() {
    var wrap = document.getElementById("fh-target");
    wrap.innerHTML = "";
    var lbl = roundLabel(ROUNDS[currentRound]);
    wrap.appendChild(el("div", { class: "fh-target-emoji", text: lbl.emoji }));
    wrap.appendChild(el("div", { class: "fh-target-name", text: lbl.primary }));
    if (curLang() !== "en" && lbl.english !== lbl.primary) {
      wrap.appendChild(el("div", { class: "fh-target-sub", text: lbl.english }));
    }
  }

  function renderRoundPips() {
    var wrap = document.getElementById("round-pips");
    wrap.innerHTML = "";
    if (state.done) return;
    wrap.appendChild(el("span", {
      class: "fh-round-of",
      text: t("fh.roundOf").replace("{n}", String(currentRound + 1)).replace("{total}", String(ROUNDS.length))
    }));
    for (var i = 0; i < currentRound; i++) {
      var lbl = roundLabel(ROUNDS[i]);
      wrap.appendChild(el("span", { class: "fh-pip", text: lbl.emoji + " " + state.scores[i] }));
    }
  }

  // ---- Finish / stats --------------------------------------------------------
  function total() { return state.scores.reduce(function (a, b) { return a + b; }, 0); }

  function finish() {
    var tot = total();
    Quirky.storage.recordResult(APP_ID, tot >= 150, 1);
    Quirky.storage.markDailyDone(APP_ID);
    updateFhStats(tot, state.scores);
    Quirky.analytics.track("fh_done", { total: tot, scores: state.scores.slice() });
  }

  function updateFhStats(tot, scores) {
    var s = Quirky.storage.get("fh:stats", { played: 0, best: 0, avg: 0, hundreds: 0 });
    var played = s.played + 1;
    var avg = Math.round((s.avg * s.played + tot) / played);
    var best = Math.max(s.best, tot);
    var hundreds = s.hundreds + scores.filter(function (sc) { return sc >= 95; }).length;
    Quirky.storage.set("fh:stats", { played: played, best: best, avg: avg, hundreds: hundreds });
  }

  var TIERS = [
    { min: 270, key: "tier1", emoji: "🗺️" },
    { min: 230, key: "tier2", emoji: "✍️" },
    { min: 180, key: "tier3", emoji: "👍" },
    { min: 120, key: "tier4", emoji: "🎨" },
    { min: 60, key: "tier5", emoji: "🌀" },
    { min: 0, key: "tier6", emoji: "💀" }
  ];
  function tierFor(tot) {
    for (var i = 0; i < TIERS.length; i++) if (tot >= TIERS[i].min) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }

  // ---- Endgame ---------------------------------------------------------------
  function renderEnd() {
    document.getElementById("game-card").classList.add("hidden");
    document.getElementById("round-pips").classList.add("hidden");
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    var tot = total();
    var tier = tierFor(tot);
    document.getElementById("end-emoji").textContent = tier.emoji;
    document.getElementById("end-title").textContent = t("fh." + tier.key);
    document.getElementById("end-total").textContent = t("fh.totalLabel").replace("{n}", String(tot)).replace("{max}", String(MAX_SCORE));
    renderEndTiles();
    document.getElementById("next-in").textContent = t("fh.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function renderEndTiles() {
    var wrap = document.getElementById("end-tiles");
    wrap.innerHTML = "";
    var accent = accentColor();
    ROUNDS.forEach(function (round, i) {
      var tile = el("div", { class: "fh-tile" });
      var cvs = document.createElement("canvas");
      var tileSize = 96;
      var d2 = window.devicePixelRatio || 1;
      cvs.width = tileSize * d2; cvs.height = tileSize * d2;
      cvs.style.width = tileSize + "px"; cvs.style.height = tileSize + "px";
      cvs.className = "fh-tile-canvas";
      var ctx2 = cvs.getContext("2d");
      ctx2.setTransform(d2, 0, 0, d2, 0, 0);
      var playerRaw = state.strokes[i];
      if (playerRaw && playerRaw.length >= 2) {
        var res = overlayFor(playerRaw, targetPts(round));
        paintOverlay(ctx2, 0, 0, tileSize, res.playerNorm, res.targetNorm, accent, 1, 1, 2.4, 1.6);
      }
      var lbl = roundLabel(round);
      tile.appendChild(cvs);
      tile.appendChild(el("div", { class: "fh-tile-label", text: lbl.emoji + " " + lbl.primary }));
      tile.appendChild(el("div", { class: "fh-tile-score", text: String(state.scores[i] == null ? "–" : state.scores[i]) }));
      wrap.appendChild(tile);
    });
  }

  function shareGrid() {
    var parts = ROUNDS.map(function (round, i) {
      var lbl = roundLabel(round);
      return lbl.emoji + " " + state.scores[i];
    });
    return parts.join("  ") + " — " + total() + "/" + MAX_SCORE;
  }

  function share() {
    var head = "✏️ " + Quirky.config.BRAND + " Freehand #" + daily.dayNumber();
    Quirky.share.shareResult({
      title: "Freehand",
      text: head + "\n" + shareGrid(),
      url: Quirky.share.siteUrl("apps/freehand/index.html")
    });
    Quirky.analytics.track("fh_share");
  }

  // ---- Share card (custom 1080x1920 canvas; makeCard() can't take images) ----
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))); }
    return "rgb(" + ch((n >> 16) & 255) + "," + ch((n >> 8) & 255) + "," + ch(n & 255) + ")";
  }
  function pillText(ctx, cx, cy, text, accent) {
    ctx.font = "800 42px system-ui, 'Segoe UI Emoji', sans-serif";
    var w = ctx.measureText(text).width + 90;
    ctx.fillStyle = hexA(accent, 0.16);
    ctx.strokeStyle = hexA(accent, 0.7);
    ctx.lineWidth = 3;
    roundRectPath(ctx, cx - w / 2, cy - 46, w, 92, 46);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f4f5fb";
    ctx.fillText(text, cx, cy + 15);
  }

  function buildShareCanvas() {
    var W = 1080, H = 1920;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var accent = accentColor();

    var bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, shade(accent, -0.72));
    bg.addColorStop(0.5, "#0b0d14");
    bg.addColorStop(1, shade(accent, -0.82));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Decorative rings: one cluster up top, one lower down, so the card
    // doesn't read as top-heavy with a dead lower half.
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.14;
    [340, 520, 720].forEach(function (r, i) {
      ctx.beginPath();
      ctx.ellipse(W / 2, 260, r, r * 0.38, -0.25 + i * 0.05, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.09;
    [300, 460, 640].forEach(function (r, i) {
      ctx.beginPath();
      ctx.ellipse(W / 2, 1560, r, r * 0.42, 0.3 - i * 0.05, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // Huge faint pencil watermark filling the otherwise-empty lower half.
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.font = "620px system-ui, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.translate(W / 2, 1500);
    ctx.rotate(-0.18);
    ctx.fillText("✏️", 0, 0);
    ctx.restore();

    ctx.textAlign = "center";
    pillText(ctx, W / 2, 108, Quirky.config.BRAND.toUpperCase(), accent);

    ctx.fillStyle = "#f4f5fb";
    ctx.font = "800 68px system-ui, 'Segoe UI Emoji', sans-serif";
    ctx.fillText("✏️ Freehand #" + daily.dayNumber(), W / 2, 232);

    var tot = total();
    var tier = tierFor(tot);
    ctx.fillStyle = hexA(accent, 0.95);
    ctx.font = "700 42px system-ui, sans-serif";
    ctx.fillText(t("fh." + tier.key), W / 2, 296);

    var tileSize = 322, gap = 38;
    var totalW = tileSize * 3 + gap * 2;
    var startX = (W - totalW) / 2;
    var tileY = 400;
    ROUNDS.forEach(function (round, i) {
      var x = startX + i * (tileSize + gap);
      roundRectPath(ctx, x, tileY, tileSize, tileSize, 26);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      roundRectPath(ctx, x + 2, tileY + 2, tileSize - 4, tileSize - 4, 24);
      ctx.clip();
      var playerRaw = state.strokes[i];
      if (playerRaw && playerRaw.length >= 2) {
        var res = overlayFor(playerRaw, targetPts(round));
        paintOverlay(ctx, x, tileY, tileSize, res.playerNorm, res.targetNorm, accent, 1, 1, 5.2, 3.6);
      }
      ctx.restore();

      ctx.fillStyle = "#f4f5fb";
      ctx.font = "800 62px system-ui, sans-serif";
      ctx.fillText(String(state.scores[i]), x + tileSize / 2, tileY + tileSize + 68);

      var lbl = roundLabel(round);
      ctx.font = "500 36px system-ui, 'Segoe UI Emoji', sans-serif";
      ctx.fillStyle = "rgba(230,232,245,0.8)";
      ctx.fillText(lbl.emoji, x + tileSize / 2, tileY + tileSize + 112);
    });

    var afterTilesY = tileY + tileSize + 112;
    ctx.fillStyle = "#f4f5fb";
    ctx.font = "800 118px system-ui, sans-serif";
    ctx.fillText(tot + " / " + MAX_SCORE, W / 2, afterTilesY + 150);

    ctx.fillStyle = "rgba(238,240,246,0.8)";
    ctx.font = "600 44px system-ui, sans-serif";
    ctx.fillText(t("fh.cardTagline"), W / 2, afterTilesY + 240);

    ctx.fillStyle = "rgba(238,240,246,0.55)";
    ctx.font = "600 40px system-ui, sans-serif";
    var footer = (Quirky.config.BASE_URL || "quirky.gg").replace(/^https?:\/\//, "");
    ctx.fillText(footer, W / 2, H - 110);

    return c;
  }

  function shareCard() {
    var canvas2 = buildShareCanvas();
    Quirky.share.previewCard(canvas2, "quirky-freehand.png");
    Quirky.analytics.track("fh_share_card");
  }

  // ---- Modals ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("fh.helpTitle"),
      body: "<p>" + t("fh.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("fh.help2") + "</li>" +
        "<li>" + t("fh.help3") + "</li>" +
        "<li>" + t("fh.help4") + "</li>" +
        "</ul><p class='faint'>" + t("fh.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.get("fh:stats", { played: 0, best: 0, avg: 0, hundreds: 0 });
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("fh.played")),
        statBox(s.best + "/" + MAX_SCORE, t("fh.best")),
        statBox(s.avg, t("fh.avg")),
        statBox(s.hundreds, t("fh.hundreds"))
      ])
    ]);
    ui.modal({ title: t("fh.statsTitle"), body: body });
  });
  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  // ---- Boot -------------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("fh.puzzleNo").replace("{n}", String(daily.dayNumber()));
    if (state.done) { renderEnd(); return; }
    renderTargetLabel();
    renderRoundPips();
    updateControls();
  }

  window.addEventListener("resize", function () {
    if (drawing) { drawing = false; strokePts = []; } // rotation mid-draw: void, don't consume redo
    layoutCanvas();
  });
  document.addEventListener("quirky:languagechange", render);

  layoutCanvas();
  document.getElementById("puzzle-no").textContent = t("fh.puzzleNo").replace("{n}", String(daily.dayNumber()));
  if (state.done) {
    document.getElementById("game-card").classList.add("hidden");
    document.getElementById("round-pips").classList.add("hidden");
    renderEnd();
  } else {
    goToRound(state.round);
  }
  Quirky.analytics.track("fh_start");
})();
