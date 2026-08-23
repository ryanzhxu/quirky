/* Skyline — silhouette renderer.
   Draws a stylized city skyline to canvas from compact shape specs, plus
   seeded generic filler buildings so every city feels like a real skyline.
   Shape spec: [type, xFrac, hFrac, wFrac?] — x across the canvas, h/w relative
   to the skyline box. All silhouettes are dark shapes on a dusk-gradient sky. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  function draw(canvas, shapes, seedStr, opts) {
    opts = opts || {};
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = canvas.clientWidth || 640, H = opts.height || 300;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var groundY = H * 0.88;
    var maxH = H * 0.72;

    // Dusk sky
    var sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, "#171338");
    sky.addColorStop(0.55, "#3b1d5e");
    sky.addColorStop(0.85, "#b3486b");
    sky.addColorStop(1, "#f0925a");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Stars + moon
    var rnd = Quirky.daily.mulberry32(Quirky.daily.hashString("sky:" + seedStr));
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (var i = 0; i < 40; i++) {
      var sx = rnd() * W, sy = rnd() * groundY * 0.55, sr = rnd() * 1.4 + 0.3;
      ctx.globalAlpha = 0.25 + rnd() * 0.6;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(W * 0.85, H * 0.16, 16, 0, 7);
    ctx.fillStyle = "rgba(255,244,214,0.9)";
    ctx.fill();

    var SIL = "#0d0b1a";
    ctx.fillStyle = SIL;
    ctx.strokeStyle = SIL;

    // Background filler buildings (seeded, behind the landmarks)
    var brnd = Quirky.daily.mulberry32(Quirky.daily.hashString("bld:" + seedStr));
    ctx.save();
    ctx.globalAlpha = 0.5;
    var bx = -10;
    while (bx < W) {
      var bw = 18 + brnd() * 40;
      var bh = maxH * (0.1 + brnd() * 0.3);
      ctx.fillRect(bx, groundY - bh, bw, bh);
      bx += bw + brnd() * 14;
    }
    ctx.restore();

    // Landmark shapes
    (shapes || []).forEach(function (s) {
      var type = s[0], x = s[1] * W, h = s[2] * maxH, w = (s[3] || 0.08) * W;
      DRAW[type] && DRAW[type](ctx, x, groundY, h, w);
    });

    // Ground
    ctx.fillStyle = SIL;
    ctx.fillRect(0, groundY, W, H - groundY);
  }

  // Each drawer gets (ctx, centerX, groundY, height, width). Fill style is set.
  var DRAW = {
    box: function (c, x, g, h, w) { c.fillRect(x - w / 2, g - h, w, h); },
    capsule: function (c, x, g, h, w) {
      c.beginPath();
      c.moveTo(x - w / 2, g);
      c.lineTo(x - w / 2, g - h + w / 2);
      c.arc(x, g - h + w / 2, w / 2, Math.PI, 0);
      c.lineTo(x + w / 2, g);
      c.closePath(); c.fill();
    },
    spire: function (c, x, g, h, w) {
      var body = h * 0.72;
      c.fillRect(x - w / 2, g - body, w, body);
      c.beginPath();
      c.moveTo(x - w / 2, g - body);
      c.lineTo(x, g - h);
      c.lineTo(x + w / 2, g - body);
      c.closePath(); c.fill();
    },
    pyramid: function (c, x, g, h, w) {
      c.beginPath();
      c.moveTo(x - w / 2, g); c.lineTo(x, g - h); c.lineTo(x + w / 2, g);
      c.closePath(); c.fill();
    },
    dome: function (c, x, g, h, w) {
      var base = h * 0.35;
      c.fillRect(x - w / 2, g - base, w, base);
      c.beginPath();
      c.ellipse(x, g - base, w / 2, h - base, 0, Math.PI, 0);
      c.fill();
      c.fillRect(x - 1.5, g - h - 6, 3, 8); // finial
    },
    tower: function (c, x, g, h, w) { // needle with an observation pod
      var shaft = Math.max(w * 0.22, 4);
      c.beginPath();
      c.moveTo(x - w * 0.5, g);
      c.lineTo(x - shaft / 2, g - h * 0.62);
      c.lineTo(x - shaft / 2, g - h * 0.92);
      c.lineTo(x + shaft / 2, g - h * 0.92);
      c.lineTo(x + shaft / 2, g - h * 0.62);
      c.lineTo(x + w * 0.5, g);
      c.closePath(); c.fill();
      c.beginPath();
      c.ellipse(x, g - h * 0.72, w * 0.62, h * 0.055, 0, 0, 7);
      c.fill();
      c.fillRect(x - 1.5, g - h, 3, h * 0.1);
    },
    arch: function (c, x, g, h, w) { // arch bridge (or monument arch): stroked arc + deck
      var lw = Math.max(4, h * 0.1);
      c.lineWidth = lw;
      c.beginPath();
      c.ellipse(x, g - lw / 2, w / 2 - lw / 2, h - lw, 0, Math.PI, 0);
      c.stroke();
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x - w / 2, g - h * 0.28);
      c.lineTo(x + w / 2, g - h * 0.28);
      c.stroke();
      c.fillRect(x - w / 2 - 3, g - h * 0.42, 7, h * 0.42);
      c.fillRect(x + w / 2 - 4, g - h * 0.42, 7, h * 0.42);
    },
    bridge: function (c, x, g, h, w) { // suspension span with two towers
      var t = h, half = w / 2, deckY = g - h * 0.3;
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - half, deckY); c.lineTo(x + half, deckY); c.stroke();
      [x - w * 0.25, x + w * 0.25].forEach(function (tx) {
        c.fillRect(tx - 3, g - t, 6, t);
      });
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x - half, deckY);
      c.quadraticCurveTo(x - w * 0.375, g - t * 1.05, x - w * 0.25, g - t);
      c.quadraticCurveTo(x, deckY + 4, x + w * 0.25, g - t);
      c.quadraticCurveTo(x + w * 0.375, g - t * 1.05, x + half, deckY);
      c.stroke();
    },
    sails: function (c, x, g, h, w) { // opera-house shells
      var n = 3;
      for (var i = 0; i < n; i++) {
        var sx = x - w / 2 + (i * w) / n;
        var sh = h * (1 - i * 0.18);
        c.beginPath();
        c.moveTo(sx, g);
        c.quadraticCurveTo(sx + w * 0.05, g - sh * 1.15, sx + w / n + w * 0.06, g - sh * 0.25);
        c.lineTo(sx + w / n, g);
        c.closePath(); c.fill();
      }
    },
    wheel: function (c, x, g, h, w) {
      var r = h * 0.44, cy = g - h * 0.5;
      c.lineWidth = 3;
      c.beginPath(); c.arc(x, cy, r, 0, 7); c.stroke();
      c.lineWidth = 1.5;
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2;
        c.beginPath(); c.moveTo(x, cy); c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); c.stroke();
      }
      c.beginPath(); c.moveTo(x - r * 0.5, g); c.lineTo(x, cy); c.lineTo(x + r * 0.5, g); c.stroke();
    },
    eiffel: function (c, x, g, h, w) { // curved lattice tower
      c.beginPath();
      c.moveTo(x - w / 2, g);
      c.quadraticCurveTo(x - w * 0.12, g - h * 0.38, x - w * 0.055, g - h * 0.72);
      c.lineTo(x - w * 0.03, g - h);
      c.lineTo(x + w * 0.03, g - h);
      c.lineTo(x + w * 0.055, g - h * 0.72);
      c.quadraticCurveTo(x + w * 0.12, g - h * 0.38, x + w / 2, g);
      c.closePath(); c.fill();
      c.fillRect(x - w * 0.28, g - h * 0.38, w * 0.56, 4);
      c.fillRect(x - w * 0.14, g - h * 0.62, w * 0.28, 3);
      c.fillRect(x - 1.5, g - h - 8, 3, 10);
    },
    pagoda: function (c, x, g, h, w) { // stacked eaves
      var tiers = 5, tierH = h / (tiers + 0.6);
      for (var i = 0; i < tiers; i++) {
        var tw = w * (1 - i * 0.16);
        var y = g - tierH * (i + 1);
        c.beginPath();
        c.moveTo(x - tw / 2, y + tierH * 0.35);
        c.lineTo(x - tw * 0.32, y);
        c.lineTo(x + tw * 0.32, y);
        c.lineTo(x + tw / 2, y + tierH * 0.35);
        c.closePath(); c.fill();
        c.fillRect(x - tw * 0.3, y, tw * 0.6, tierH * 0.7);
      }
      c.fillRect(x - 1.5, g - h - 8, 3, 10);
    },
    fin: function (c, x, g, h, w) { // sail-shaped tower
      c.beginPath();
      c.moveTo(x - w / 2, g);
      c.lineTo(x - w / 2, g - h * 0.85);
      c.quadraticCurveTo(x - w * 0.2, g - h * 1.12, x + w / 2, g - h * 0.2);
      c.lineTo(x + w / 2, g);
      c.closePath(); c.fill();
    },
    deck: function (c, x, g, h, w) { // horizontal slab at height h (skybridge, MBS deck)
      c.fillRect(x - w / 2, g - h, w, Math.max(6, h * 0.06));
    },
    mesa: function (c, x, g, h, w) { // flat-topped mountain
      c.beginPath();
      c.moveTo(x - w / 2, g);
      c.lineTo(x - w * 0.28, g - h);
      c.lineTo(x + w * 0.28, g - h);
      c.lineTo(x + w / 2, g);
      c.closePath(); c.fill();
    },
    temple: function (c, x, g, h, w) { // colonnade with pediment
      c.beginPath();
      c.moveTo(x - w / 2, g - h * 0.62);
      c.lineTo(x, g - h);
      c.lineTo(x + w / 2, g - h * 0.62);
      c.closePath(); c.fill();
      var cols = 6, cw = w / (cols * 1.8);
      for (var i = 0; i < cols; i++) {
        var cx = x - w / 2 + cw * 0.5 + (i * (w - cw)) / (cols - 1);
        c.fillRect(cx - cw / 2, g - h * 0.6, cw, h * 0.6);
      }
      c.fillRect(x - w / 2, g - h * 0.66, w, h * 0.07);
    }
  };

  Quirky.silhouette = { draw: draw };
})();
