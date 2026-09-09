/* Snap Caption — a daily meme-caption photo toy (GAME_IDEAS.md #15).
   Each day everyone gets the same witty caption from data/snapcaption.js,
   picked via Quirky.daily.pickDaily (the same "cycle the whole pool
   before repeat" mechanism data/wyr.js uses for its single daily
   dilemma). Upload a photo and the caption is drawn straight onto it,
   classic meme-style (bold white text, black outline, top + bottom
   banner), entirely with <canvas> in the browser — same on-device-only
   privacy posture as apps/roastcard and apps/glowup: the photo is
   decoded from a same-origin blob URL and never leaves the device, and
   (unlike glowup) needs no model download, so it works fully offline.
   GAME_IDEAS.md #15 flags this shape specifically because the PHOTO is
   user-supplied, sidestepping any licensing/asset-generation problem —
   only the caption text needs authoring per locale, and (being original
   comedic copy, never a real-world claim) it carries zero
   factual-accuracy risk, unlike most datasets in this repo. */
(function () {
  "use strict";
  var daily = Quirky.daily, ui = Quirky.ui, storage = Quirky.storage;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  Quirky.ui.initChrome({ root: "../../", app: "Snap Caption", accent: "#f9a8d4" });

  var APP_ID = "snapcaption";
  var caption = daily.pickDaily(Quirky.data.snapcaption, "snapcaption");

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function captionText(field) { return caption[field][curLang()] || caption[field].en; }

  var todayKey = daily.todayKey();
  var state = storage.get("sc:state", null);
  if (!state || state.date !== todayKey) state = { date: todayKey, done: false };
  function save() { storage.set("sc:state", state); }

  var views = ["intro", "result", "error"];
  function show(name) {
    views.forEach(function (v) {
      document.getElementById("view-" + v).classList.toggle("hidden", v !== name);
    });
    window.scrollTo({ top: 0 });
  }

  // ---- Meme text wrapping: tokenize into either one CJK character or a run
  // of non-CJK, non-space characters, so a Latin "word" never splits mid-word
  // while CJK text (which has no spaces) can still wrap character by
  // character. ---------------------------------------------------------------
  var CJK_RANGE = "　-鿿＀-￯";
  function tokenize(text) {
    return text.match(new RegExp("[" + CJK_RANGE + "]|[^\\s" + CJK_RANGE + "]+", "g")) || [];
  }
  function isCJK(ch) { return new RegExp("[" + CJK_RANGE + "]").test(ch); }
  function wrapMemeText(ctx, text, maxW) {
    var tokens = tokenize(text);
    var lines = [], line = "";
    tokens.forEach(function (tok) {
      var sep = (line && !isCJK(tok) && !isCJK(line[line.length - 1])) ? " " : "";
      var test = line + sep + tok;
      if (line && ctx.measureText(test).width > maxW) {
        lines.push(line);
        line = tok;
      } else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawMemeLine(ctx, text, w, h, pos) {
    if (!text) return;
    var fontSize = Math.max(20, Math.min(64, Math.round(w * 0.09)));
    ctx.font = "900 " + fontSize + "px Impact, 'Arial Black', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.miterLimit = 2;
    ctx.lineWidth = Math.max(3, fontSize * 0.09);
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = "#ffffff";
    var lines = wrapMemeText(ctx, text.toUpperCase(), w * 0.9);
    var lineH = fontSize * 1.15;
    var pad = Math.max(14, fontSize * 0.35);
    ctx.textBaseline = pos === "top" ? "top" : "bottom";
    var ordered = pos === "top" ? lines : lines.slice().reverse();
    ordered.forEach(function (line, i) {
      var y = pos === "top" ? pad + i * lineH : h - pad - i * lineH;
      ctx.strokeText(line, w / 2, y);
      ctx.fillText(line, w / 2, y);
    });
  }

  // ---- Render the captioned photo onto the on-page canvas, which is also
  // exactly what gets shared/saved (no separate share-card render needed). --
  function renderCaptioned(img) {
    var maxDim = 1080;
    var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    var w = Math.max(1, Math.round(img.width * scale));
    var h = Math.max(1, Math.round(img.height * scale));
    var canvas = document.getElementById("sc-canvas");
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    drawMemeLine(ctx, captionText("top"), w, h, "top");
    drawMemeLine(ctx, captionText("bottom"), w, h, "bottom");
    canvas.setAttribute("aria-label", captionText("top") + " " + captionText("bottom"));
    return canvas;
  }

  // ---- Upload -----------------------------------------------------------------
  var lastImg = null;
  function handleFile(file) {
    if (!file || !file.type || file.type.indexOf("image/") !== 0) {
      showError("sc.errorBadImageTitle", "sc.errorBadImageMsg");
      return;
    }
    var img = new Image();
    img.onload = function () {
      lastImg = img;
      renderCaptioned(img);
      URL.revokeObjectURL(img.src);
      document.getElementById("next-in").textContent = t("sc.nextIn");
      show("result");
      if (!state.done) {
        state.done = true;
        save();
        storage.markDailyDone(APP_ID);
      }
      if (Quirky.analytics) Quirky.analytics.track("sc_result");
    };
    img.onerror = function () { showError("sc.errorBadImageTitle", "sc.errorBadImageMsg"); };
    img.src = URL.createObjectURL(file);
  }

  var lastErrorKeys = null;
  function showError(titleKey, msgKey) {
    lastErrorKeys = { title: titleKey, msg: msgKey };
    document.getElementById("error-title").textContent = t(titleKey);
    document.getElementById("error-msg").textContent = t(msgKey);
    show("error");
  }

  // ---- Chrome / preview -------------------------------------------------------
  function renderIntro() {
    document.getElementById("puzzle-no").textContent = fmt(t("sc.puzzleNo"), { n: daily.dayNumber() });
    document.getElementById("preview-top").textContent = captionText("top");
    document.getElementById("preview-bottom").textContent = captionText("bottom");
  }

  function shareCaptioned() {
    var canvas = document.getElementById("sc-canvas");
    if (!canvas.width) return;
    Quirky.share.previewCard(canvas, "quirky-snapcaption-" + daily.dayNumber() + ".png");
    if (Quirky.analytics) Quirky.analytics.track("sc_share");
  }

  // ---- Wire up -----------------------------------------------------------------
  document.getElementById("btn-upload").addEventListener("click", function () {
    document.getElementById("file-input").click();
  });
  document.getElementById("file-input").addEventListener("change", function (e) {
    handleFile(e.target.files && e.target.files[0]);
    e.target.value = "";
  });
  document.getElementById("btn-again").addEventListener("click", function () { show("intro"); });
  document.getElementById("btn-retry").addEventListener("click", function () { show("intro"); });
  document.getElementById("btn-share-sc").addEventListener("click", shareCaptioned);

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("sc.helpTitle"),
      body: "<p>" + t("sc.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("sc.help2") + "</li>" +
        "<li>" + t("sc.help3") + "</li>" +
        "</ul><p class='faint'>" + t("sc.helpFoot") + "</p>"
    });
  });

  document.addEventListener("quirky:languagechange", function () {
    renderIntro();
    if (lastImg) renderCaptioned(lastImg);
    if (!document.getElementById("view-result").classList.contains("hidden")) {
      document.getElementById("next-in").textContent = t("sc.nextIn");
    }
    if (lastErrorKeys && !document.getElementById("view-error").classList.contains("hidden")) {
      document.getElementById("error-title").textContent = t(lastErrorKeys.title);
      document.getElementById("error-msg").textContent = t(lastErrorKeys.msg);
    }
  });

  renderIntro();
  show("intro");
  if (Quirky.analytics) Quirky.analytics.track("sc_start");
})();
