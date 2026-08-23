/* Pulse — game core. Deliberately dependency-free (no Quirky.* references) so
   this folder can be lifted out and submitted to HTML5 game portals standalone.

   Mechanic: a marker sweeps a ring; press as it crosses the target arc.
   Graded scoring instead of instant death:
     • BULLSEYE (inner zone) — big points, combo up, speeds up
     • GOOD     (in the arc)  — points, combo up, speeds up
     • CLOSE    (just outside) — tiny consolation point, combo breaks, -1 life
     • MISS     (far / swept past) — no points, combo breaks, -1 life
   Three lives (hearts). Run ends at zero lives. Misses never speed the game up,
   so a wobble is survivable but a habit is fatal. */
(function () {
  "use strict";

  var TAU = Math.PI * 2;

  function PulseGame(canvas, opts) {
    opts = opts || {};
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onGameOver = opts.onGameOver || function () {};
    this.onScore = opts.onScore || function () {};
    this.onDailyDone = opts.onDailyDone || function () {};
    this.reducedMotion = !!opts.reducedMotion;
    this.running = false;
    this.best = opts.best || 0;
    this.audio = null;
    this.resize();
    this.resetRun();
  }

  PulseGame.prototype.resize = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = Math.min(this.canvas.clientWidth || 340, 480);
    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;
    this.dpr = dpr;
    this.size = size;
    this.cx = size / 2;
    this.cy = size / 2;
    this.R = size * 0.36;
  };

  PulseGame.prototype.resetRun = function () {
    this.angle = -Math.PI / 2;
    this.dir = 1;
    this.speed = 1.7;             // rad/sec
    this.target = Math.PI / 4;
    this.halfWidth = 0.42;        // rad
    this.combo = 0;
    this.score = 0;
    this.lives = 3;
    this.maxLives = 3;
    this.hue = 50;                // start electric yellow
    this.particles = [];
    this.floaters = [];
    this.trail = [];
    this.shake = 0;
    this.flash = 0;               // white/hit flash on the target arc
    this.danger = 0;              // red flash on close/miss
    this.heartPop = [0, 0, 0];    // per-heart pop animation
    this.prevRem = null;
    this.mode = "endless";        // "endless" | "daily"
    this.dailyTargets = null; this.dailyRound = 0; this.accSum = 0; this.accList = [];
  };

  // ---- Audio: synthesized, no files ---------------------------------------
  PulseGame.prototype.ensureAudio = function () {
    if (this.audio || !(window.AudioContext || window.webkitAudioContext)) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    this.audio = new AC();
  };
  // A tiny synth voice. kind: perfect | good | close | miss | heart | over | milestone
  PulseGame.prototype.tone = function (kind) {
    if (!this.audio) return;
    var a = this.audio, t = a.currentTime;
    function voice(type, f0, f1, dur, gain) {
      var o = a.createOscillator(), g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.02);
      o.connect(g).connect(a.destination);
      o.start(t); o.stop(t + dur + 0.05);
    }
    var base = 320 * Math.pow(2, Math.min(this.combo, 24) / 12);
    if (kind === "perfect") { voice("triangle", base, base * 1.5, 0.11, 0.13); voice("sine", base * 2, base * 3, 0.09, 0.05); }
    else if (kind === "good") { voice("sine", base, base * 1.18, 0.12, 0.11); }
    else if (kind === "close") { voice("square", 300, 240, 0.09, 0.08); }
    else if (kind === "miss") { voice("sawtooth", 240, 120, 0.16, 0.10); }
    else if (kind === "heart") { voice("sine", 160, 70, 0.28, 0.12); }
    else if (kind === "milestone") { voice("triangle", 660, 990, 0.14, 0.10); voice("triangle", 990, 1320, 0.14, 0.07); }
    else if (kind === "over") { voice("sawtooth", 220, 48, 0.55, 0.15); voice("sine", 110, 40, 0.6, 0.08); }
  };

  // ---- Run control -----------------------------------------------------------
  PulseGame.prototype.start = function () {
    this.resetRun();
    this.running = true;
    this.last = performance.now();
    var self = this;
    if (!this._rafBound) {
      this._rafBound = function (ts) { self.frame(ts); };
      requestAnimationFrame(this._rafBound);
    }
  };

  // Daily Accuracy: a fixed sequence of targets (same for everyone today),
  // fixed speed, no lives — every tap scores 0–100 by closeness to bullseye.
  PulseGame.prototype.startDaily = function (targets) {
    this.resetRun();
    this.mode = "daily";
    this.dailyTargets = targets;
    this.dailyRound = 0;
    this.speed = 2.2;             // fixed for fairness
    this.halfWidth = 0.34;        // fixed
    this.target = targets[0];
    this.running = true;
    this.last = performance.now();
    var self = this;
    if (!this._rafBound) {
      this._rafBound = function (ts) { self.frame(ts); };
      requestAnimationFrame(this._rafBound);
    }
  };

  PulseGame.prototype.dailyPress = function () {
    var diff = Math.abs(angDelta(this.angle, this.target));
    var acc = Math.max(0, Math.round(100 * (1 - diff / (this.halfWidth * 1.6))));
    this.scoreDaily(acc);
  };

  PulseGame.prototype.scoreDaily = function (acc) {
    this.accSum += acc; this.accList.push(acc);
    this.score = Math.round(this.accSum / this.accList.length);
    var perfect = acc >= 90;
    this.hue = (this.hue + 26) % 360;
    this.flash = perfect ? 1 : 0.5;
    if (!this.reducedMotion) this.shake = perfect ? 6 : (acc < 40 ? 5 : 2);
    if (acc < 40) this.danger = 0.6;
    this.spawnBurst(perfect ? 22 : 10, acc < 40 ? "hsl(0,90%,62%)" : "hsl(" + this.hue + ",95%,70%)");
    this.floaters.push({ text: acc + "%", hue: perfect ? this.hue : (acc < 40 ? 0 : 45), y: 0, life: 1 });
    this.tone(acc >= 90 ? "perfect" : acc >= 50 ? "good" : acc > 0 ? "close" : "miss");
    if (navigator.vibrate) navigator.vibrate(perfect ? 24 : 10);
    this.dailyRound++;
    if (this.dailyRound >= this.dailyTargets.length) {
      this.running = false;
      var avg = Math.round(this.accSum / this.dailyTargets.length);
      this.onDailyDone(avg, this.accList.slice());
      return;
    }
    this.dir *= -1;
    this.target = this.dailyTargets[this.dailyRound];
    this.prevRem = null;
  };

  PulseGame.prototype.markerXY = function () {
    return [this.cx + Math.cos(this.angle) * this.R, this.cy + Math.sin(this.angle) * this.R];
  };

  PulseGame.prototype.press = function () {
    if (!this.running) return;
    this.ensureAudio();
    if (this.mode === "daily") return this.dailyPress();
    var diff = Math.abs(angDelta(this.angle, this.target));
    var perfectZone = this.halfWidth / 3;
    var closeZone = this.halfWidth * 1.7;

    if (diff <= this.halfWidth) {
      // HIT — bullseye or good.
      var perfect = diff <= perfectZone;
      this.combo++;
      var gained = (perfect ? 3 : 1) * this.combo;
      this.score += gained;
      this.speed = Math.min(this.speed * 1.045, 7.2);
      this.halfWidth = Math.max(this.halfWidth * 0.965, 0.16);
      this.hue = (this.hue + 26) % 360;
      this.flash = perfect ? 1 : 0.6;
      if (!this.reducedMotion) this.shake = perfect ? 7 : 3;
      this.spawnBurst(perfect ? 26 : 12, "hsl(" + this.hue + ",95%,70%)");
      this.floaters.push({ text: (perfect ? "BULLSEYE +" : "+") + gained, hue: this.hue, y: 0, life: 1 });
      this.tone(perfect ? "perfect" : "good");
      if (navigator.vibrate) navigator.vibrate(perfect ? 26 : 12);
      if (this.combo > 0 && this.combo % 10 === 0) { this.tone("milestone"); this.flash = 1; }
      this.advanceTarget();
      this.onScore(this.score, this.combo, perfect);
    } else {
      // MISS-ish — grade it, cost a life, keep the run alive if any hearts remain.
      var close = diff <= closeZone;
      this.loseLife(close ? "close" : "miss");
    }
  };

  PulseGame.prototype.advanceTarget = function () {
    this.dir *= -1;
    var jump = 1.2 + Math.random() * 2.6;
    this.target = norm(this.angle + this.dir * jump);
    this.prevRem = null;
  };

  PulseGame.prototype.loseLife = function (kind) {
    this.combo = 0;
    if (kind === "close") {
      this.score += 1;                   // small consolation
      this.floaters.push({ text: "CLOSE +1", hue: 45, y: 0, life: 1 });
    } else {
      this.floaters.push({ text: "MISS", hue: 0, y: 0, life: 1 });
    }
    this.lives = Math.max(0, this.lives - 1);
    this.heartPop[this.lives] = 1;       // animate the heart that just broke
    this.danger = 1;
    if (!this.reducedMotion) this.shake = 9;
    var mk = this.markerXY();
    this.spawnBurstAt(mk[0], mk[1], kind === "close" ? 12 : 20, "hsl(0,90%,62%)");
    // A red shatter over the broken heart.
    this.spawnBurstAt(this.heartX(this.lives), this.heartY(), 14, "hsl(0,95%,60%)");
    this.tone(kind);
    this.tone("heart");
    if (navigator.vibrate) navigator.vibrate(kind === "close" ? 20 : [30, 40, 30]);
    if (this.lives <= 0) { this.gameOver(); return; }
    this.advanceTarget();
  };

  PulseGame.prototype.gameOver = function () {
    this.running = false;
    this.tone("over");
    if (navigator.vibrate) navigator.vibrate(90);
    if (this.score > this.best) this.best = this.score;
    this.onGameOver(this.score, this.combo, this.best);
  };

  // ---- Frame loop ----------------------------------------------------------------
  PulseGame.prototype.frame = function (ts) {
    requestAnimationFrame(this._rafBound);
    var dt = Math.min((ts - (this.last || ts)) / 1000, 0.05);
    this.last = ts;
    if (this.running) {
      this.angle = norm(this.angle + this.dir * this.speed * dt);
      // Marker trail
      if (!this.reducedMotion) {
        var mk = this.markerXY();
        this.trail.push({ x: mk[0], y: mk[1], life: 0.35 });
        if (this.trail.length > 18) this.trail.shift();
      }
      // Missed pass: the marker swept across the target without a press.
      var rem = norm((this.target - this.angle) * this.dir);
      if (this.prevRem !== null && this.prevRem < this.halfWidth && rem > Math.PI) {
        if (this.mode === "daily") this.scoreDaily(0);   // swept past = 0% for this round
        else this.loseLife("miss");
      }
      this.prevRem = rem;
    }
    this.draw(dt);
  };

  PulseGame.prototype.spawnBurst = function (n, color) {
    var mk = this.markerXY();
    this.spawnBurstAt(mk[0], mk[1], n, color);
  };
  PulseGame.prototype.spawnBurstAt = function (px, py, n, color) {
    if (this.reducedMotion) n = Math.min(n, 5);
    for (var i = 0; i < n; i++) {
      var a = Math.random() * TAU, v = 40 + Math.random() * 180;
      this.particles.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.7 + Math.random() * 0.4, color: color });
    }
  };

  // Heart positions (top-center of the stage).
  PulseGame.prototype.heartY = function () { return this.size * 0.12; };
  PulseGame.prototype.heartX = function (i) {
    var gap = this.size * 0.075;
    return this.cx + (i - (this.maxLives - 1) / 2) * gap;
  };

  PulseGame.prototype.draw = function (dt) {
    var ctx = this.ctx, s = this.size;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    var ox = 0, oy = 0;
    if (this.shake > 0.2) {
      ox = (Math.random() - 0.5) * this.shake;
      oy = (Math.random() - 0.5) * this.shake;
      this.shake *= 0.86;
    }
    ctx.clearRect(0, 0, s, s);
    ctx.save();
    ctx.translate(ox, oy);

    var hue = this.hue;
    var glow = Math.min(this.combo / 30, 1);
    var grad = ctx.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, s * 0.7);
    grad.addColorStop(0, "hsla(" + hue + ",80%," + (12 + glow * 12) + "%,1)");
    grad.addColorStop(1, "hsla(" + ((hue + 60) % 360) + ",60%,5%,1)");
    ctx.fillStyle = grad;
    ctx.fillRect(-20, -20, s + 40, s + 40);

    // Danger vignette on close/miss
    if (this.danger > 0.02) {
      ctx.fillStyle = "rgba(255,40,40," + (this.danger * 0.28) + ")";
      ctx.fillRect(-20, -20, s + 40, s + 40);
      this.danger *= 0.9;
    }

    // Marker trail
    for (var ti = 0; ti < this.trail.length; ti++) {
      var tr = this.trail[ti];
      tr.life -= dt;
      if (tr.life <= 0) continue;
      ctx.globalAlpha = Math.max(tr.life, 0) * 0.5;
      ctx.fillStyle = "hsl(" + hue + ",95%,72%)";
      ctx.beginPath(); ctx.arc(tr.x, tr.y, 4 * (ti / this.trail.length) + 1, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Ring
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, this.R, 0, TAU);
    ctx.strokeStyle = "hsla(" + hue + ",30%,45%,0.35)";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Target arc
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, this.R, this.target - this.halfWidth, this.target + this.halfWidth);
    ctx.strokeStyle = "hsl(" + hue + ",95%,62%)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.shadowColor = "hsl(" + hue + ",95%,60%)";
    ctx.shadowBlur = 18 + this.flash * 30;
    ctx.stroke();
    // Bullseye zone
    ctx.beginPath();
    ctx.arc(this.cx, this.cy, this.R, this.target - this.halfWidth / 3, this.target + this.halfWidth / 3);
    ctx.strokeStyle = "hsl(" + hue + ",100%,85%)";
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Marker
    var mx = this.cx + Math.cos(this.angle) * this.R;
    var my = this.cy + Math.sin(this.angle) * this.R;
    ctx.beginPath();
    ctx.arc(mx, my, 11, 0, TAU);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Hearts (top) — endless only
    var hy = this.heartY();
    if (this.mode !== "daily") for (var hI = 0; hI < this.maxLives; hI++) {
      var full = hI < this.lives;
      var pop = this.heartPop[hI] || 0;
      if (pop > 0.01) this.heartPop[hI] = pop * 0.88;
      var scale = 1 + pop * 0.6;
      drawHeart(ctx, this.heartX(hI), hy, s * 0.026 * scale,
        full ? "hsl(345,90%,62%)" : "rgba(255,255,255,0.14)", full);
    }

    // Score + combo center text
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.font = "800 " + (s * 0.16) + "px system-ui, sans-serif";
    ctx.fillText(this.running ? (this.mode === "daily" ? this.score + "%" : this.score) : "", this.cx, this.cy + s * 0.05);
    if (this.running && this.mode === "daily") {
      ctx.fillStyle = "hsla(" + hue + ",90%,70%,0.95)";
      ctx.font = "700 " + (s * 0.05) + "px system-ui, sans-serif";
      ctx.fillText("round " + (this.dailyRound + 1) + " / " + this.dailyTargets.length, this.cx, this.cy + s * 0.13);
    } else if (this.running && this.combo > 1) {
      ctx.fillStyle = "hsla(" + hue + ",90%,70%,0.95)";
      ctx.font = "700 " + (s * 0.05) + "px system-ui, sans-serif";
      ctx.fillText("x" + this.combo + " combo", this.cx, this.cy + s * 0.13);
    }

    // Particles
    for (var i = this.particles.length - 1; i >= 0; i--) {
      var p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.96; p.vy *= 0.96;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color || "hsl(" + hue + ",95%,70%)";
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;

    // Floating score text
    for (var j = this.floaters.length - 1; j >= 0; j--) {
      var f = this.floaters[j];
      f.life -= dt * 1.4; f.y -= dt * 60;
      if (f.life <= 0) { this.floaters.splice(j, 1); continue; }
      ctx.globalAlpha = Math.max(f.life, 0);
      ctx.fillStyle = f.hue === 0 ? "#ff5a5a" : (f.hue === 45 ? "#ffd24a" : "#fff");
      ctx.font = "800 " + (s * 0.055) + "px system-ui, sans-serif";
      ctx.fillText(f.text, this.cx, this.cy - this.R - 18 + f.y);
    }
    ctx.globalAlpha = 1;
    this.flash *= 0.9;
    ctx.restore();
  };

  function drawHeart(ctx, x, y, r, color, glow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    ctx.beginPath();
    ctx.moveTo(0, 0.35);
    ctx.bezierCurveTo(0, 0, -0.5, -0.35, -1, 0.15);
    ctx.bezierCurveTo(-1.4, 0.55, -0.2, 1.1, 0, 1.35);
    ctx.bezierCurveTo(0.2, 1.1, 1.4, 0.55, 1, 0.15);
    ctx.bezierCurveTo(0.5, -0.35, 0, 0, 0, 0.35);
    ctx.closePath();
    ctx.fillStyle = color;
    if (glow) { ctx.shadowColor = "hsl(345,90%,60%)"; ctx.shadowBlur = 8; }
    ctx.fill();
    ctx.restore();
  }

  function norm(a) { return ((a % TAU) + TAU) % TAU; }
  function angDelta(a, b) {
    var d = norm(b - a);
    return d > Math.PI ? d - TAU : d;
  }

  window.PulseGame = PulseGame;
})();
