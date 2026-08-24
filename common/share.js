/* Quirky — share utilities.
   - Emoji result grids for daily games (spoiler-free, Wordle-style).
   - Vertical PNG share cards drawn on <canvas> (1080x1920, story-sized).
   No third-party library needed: cards are drawn directly, so this works offline. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  // ---- Clipboard / native share --------------------------------------------
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  // Native share sheet when available, clipboard otherwise.
  function shareResult(opts) {
    var text = opts.text + (opts.url ? "\n" + opts.url : "");
    if (navigator.share) {
      return navigator.share({ title: opts.title, text: text }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        return copyText(text).then(function () { Quirky.ui.toast("Copied to clipboard 📋"); });
      });
    }
    return copyText(text).then(function () { Quirky.ui.toast("Copied to clipboard 📋"); });
  }

  function siteUrl(path) {
    var base = Quirky.config.BASE_URL;
    if (!base) return "";
    return base + "/" + (path || "");
  }

  // ---- Share-card renderer ---------------------------------------------------
  // opts: { accent, emoji, kicker, title, subtitle, lines[], chips[], footer }
  // Returns a 1080x1920 canvas ready for saveCard().
  function drawMark(ctx, cx, cy, s) {
    ctx.save();
    ctx.translate(cx - s / 2, cy - s / 2);
    var k = s / 100; ctx.scale(k, k);
    roundRect(ctx, 8, 8, 36, 36, 9); ctx.fillStyle = "#e8b04b"; ctx.fill();
    ctx.beginPath(); ctx.arc(74, 26, 18, 0, Math.PI * 2); ctx.fillStyle = "#7fd3c4"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, 56); ctx.lineTo(46, 92); ctx.lineTo(6, 92); ctx.closePath(); ctx.fillStyle = "#e0714f"; ctx.fill();
    ctx.save(); ctx.translate(74, 74); ctx.rotate(21 * Math.PI / 180); ctx.translate(-74, -74);
    roundRect(ctx, 56, 56, 36, 36, 9); ctx.fillStyle = "#a78bfa"; ctx.fill(); ctx.restore();
    ctx.restore();
  }

  function makeCard(opts) {
    var W = 1080, H = 1920;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var accent = opts.accent || "#8b5cf6";

    // Background: deep space gradient tinted by the accent.
    var bg = ctx.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, shade(accent, -0.72));
    bg.addColorStop(0.5, "#0b0d14");
    bg.addColorStop(1, shade(accent, -0.82));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Decorative orbit rings + stars.
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    [340, 520, 720].forEach(function (r, i) {
      ctx.beginPath();
      ctx.ellipse(W / 2, 330, r, r * 0.42, -0.28 + i * 0.05, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = "#ffffff";
    var rnd = Quirky.daily.mulberry32(Quirky.daily.hashString(opts.title || "quirky"));
    for (var i = 0; i < 70; i++) {
      var x = rnd() * W, y = rnd() * H, r = rnd() * 2.2 + 0.4;
      ctx.globalAlpha = 0.12 + rnd() * 0.4;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Brand mark + wordmark.
    ctx.textAlign = "center";
    drawMark(ctx, W / 2, 96, 54);
    pill(ctx, W / 2, 172, Quirky.config.BRAND.toUpperCase(), accent);

    // Emoji hero.
    if (opts.emoji) {
      ctx.font = "220px system-ui, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
      ctx.fillText(opts.emoji, W / 2, 560);
    }

    var y = 700;
    if (opts.kicker) {
      ctx.fillStyle = hexA(accent, 0.95);
      ctx.font = "700 44px system-ui, sans-serif";
      ctx.fillText(spaceOut(opts.kicker.toUpperCase()), W / 2, y);
      y += 90;
    }

    // Title (wrapped, big).
    ctx.fillStyle = "#f4f5fb";
    ctx.font = "800 96px system-ui, sans-serif";
    y = wrapText(ctx, opts.title || "", W / 2, y + 40, 920, 108);

    if (opts.subtitle) {
      ctx.fillStyle = "rgba(230,232,245,0.75)";
      ctx.font = "500 46px system-ui, sans-serif";
      y = wrapText(ctx, opts.subtitle, W / 2, y + 40, 880, 62);
    }

    // Body lines.
    if (opts.lines && opts.lines.length) {
      y += 70;
      ctx.font = "600 48px system-ui, 'Segoe UI Emoji', sans-serif";
      opts.lines.forEach(function (line) {
        ctx.fillStyle = "rgba(238,240,246,0.92)";
        y = wrapText(ctx, line, W / 2, y, 900, 66) + 26;
      });
    }

    // Chips row(s).
    if (opts.chips && opts.chips.length) {
      y += 60;
      y = chipRow(ctx, opts.chips, W / 2, y, accent);
    }

    // Footer: site link.
    ctx.fillStyle = "rgba(238,240,246,0.55)";
    ctx.font = "600 40px system-ui, sans-serif";
    var footer = opts.footer || (Quirky.config.BASE_URL ? Quirky.config.BASE_URL.replace(/^https?:\/\//, "") : "play " + Quirky.config.BRAND.toLowerCase() + " daily");
    ctx.fillText(footer, W / 2, H - 110);

    return c;
  }

  function pill(ctx, cx, cy, text, accent) {
    ctx.font = "800 42px system-ui, 'Segoe UI Emoji', sans-serif";
    var w = ctx.measureText(text).width + 90;
    ctx.fillStyle = hexA(accent, 0.16);
    ctx.strokeStyle = hexA(accent, 0.7);
    ctx.lineWidth = 3;
    roundRect(ctx, cx - w / 2, cy - 46, w, 92, 46);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f4f5fb";
    ctx.fillText(text, cx, cy + 15);
  }

  function chipRow(ctx, chips, cx, y, accent) {
    ctx.font = "700 40px system-ui, 'Segoe UI Emoji', sans-serif";
    var pad = 34, gap = 24, maxW = 960;
    var rows = [[]], w = 0;
    chips.forEach(function (chText) {
      var cw = ctx.measureText(chText).width + pad * 2;
      if (w + cw + gap > maxW && rows[rows.length - 1].length) { rows.push([]); w = 0; }
      rows[rows.length - 1].push({ t: chText, w: cw });
      w += cw + gap;
    });
    rows.forEach(function (row) {
      var total = row.reduce(function (s, r) { return s + r.w; }, 0) + gap * (row.length - 1);
      var x = cx - total / 2;
      row.forEach(function (r) {
        ctx.fillStyle = hexA(accent, 0.18);
        ctx.strokeStyle = hexA(accent, 0.55);
        ctx.lineWidth = 2.5;
        roundRect(ctx, x, y - 44, r.w, 84, 42);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#eef0f6";
        var prev = ctx.textAlign; ctx.textAlign = "center";
        ctx.fillText(r.t, x + r.w / 2, y + 12);
        ctx.textAlign = prev;
        x += r.w + gap;
      });
      y += 112;
    });
    return y;
  }

  function wrapText(ctx, text, cx, y, maxW, lineH) {
    var words = String(text).split(/\s+/);
    var line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, cx, y);
        y += lineH;
        line = words[i];
      } else line = test;
    }
    if (line) { ctx.fillText(line, cx, y); y += lineH; }
    return y;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function spaceOut(s) { return s.split("").join("  "); }

  // hex (#rrggbb) helpers
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function shade(hex, amt) { // amt -1..1 (negative = darker)
    var n = parseInt(hex.slice(1), 16);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))); }
    var r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
    return "rgb(" + r + "," + g + "," + b + ")";
  }

  // Save or share a canvas as a PNG. Native share sheet on mobile, download otherwise.
  function saveCard(canvas, filename) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) {
        if (!blob) { Quirky.ui.toast("Could not render the image"); return resolve(false); }
        var file;
        try { file = new File([blob], filename || "quirky-card.png", { type: "image/png" }); } catch (e) { file = null; }
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          navigator.share({ files: [file], title: Quirky.config.BRAND })
            .then(function () { resolve(true); })
            .catch(function () { download(blob, filename); resolve(true); });
        } else {
          download(blob, filename);
          resolve(true);
        }
      }, "image/png");
    });
  }
  function download(blob, filename) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename || "quirky-card.png";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    Quirky.ui.toast("Image saved 📸");
  }

  // Show a preview modal with the card + save button.
  function previewCard(canvas, filename) {
    var img = document.createElement("img");
    img.src = canvas.toDataURL("image/png");
    img.alt = "Share card preview";
    img.style.borderRadius = "14px";
    img.style.display = "block";
    img.style.margin = "0 auto 14px";
    img.style.maxHeight = "52svh";
    var save = Quirky.ui.el("button", {
      class: "btn btn-primary btn-block", text: "Save image / Share 📤",
      onclick: function () { saveCard(canvas, filename); }
    });
    Quirky.ui.modal({ title: "Your card", body: img, actions: [save] });
  }

  // One-call "result card" for daily games: renders the emoji grid + headline
  // into a story-sized card and opens the preview modal.
  // opts: { accent, emoji, kicker, title, subtitle, grid, chips, file }
  function resultCard(opts) {
    var canvas = makeCard({
      accent: opts.accent,
      emoji: opts.emoji,
      kicker: opts.kicker,
      title: opts.title || "",
      subtitle: opts.subtitle || "",
      lines: opts.grid ? String(opts.grid).split("\n") : [],
      chips: opts.chips || []
    });
    previewCard(canvas, (opts.file || "quirky-card") + ".png");
  }

  Quirky.share = {
    copyText: copyText,
    shareResult: shareResult,
    siteUrl: siteUrl,
    makeCard: makeCard,
    saveCard: saveCard,
    previewCard: previewCard,
    resultCard: resultCard
  };
})();
