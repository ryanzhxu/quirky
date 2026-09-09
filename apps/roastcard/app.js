/* Roast Card — satirical, on-device photo-vibe roast.
   Reads real pixel statistics (brightness, saturation, warm/cool balance,
   contrast) straight from a <canvas>, then maps them to comedic copy about
   the PHOTO's lighting/colour choices — never about the person in it. The
   photo is decoded from a same-origin blob URL and never leaves the device;
   unlike apps/glowup this needs no model download, so it works fully offline.

   Scope, deliberately narrowed from GAME_IDEAS.md's "screenshot of a text
   conversation OR a selfie": a text-conversation read would need real OCR+NLU
   to avoid confidently-wrong "analysis" of someone's actual conversation, and
   a face-landmark selfie roast (glowup's own pipeline, mean-spirited instead
   of kind) risks reading as real appearance-shaming even inside AUTOPILOT's
   "kind/comedic" instruction. Roasting the photo's own pixels sidesteps both:
   every number is genuinely computed, and the joke never touches the person. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Roast Card", accent: "#e11d48" });

  var views = ["intro", "analyzing", "result", "error"];
  function show(name) {
    views.forEach(function (v) {
      document.getElementById("view-" + v).classList.toggle("hidden", v !== name);
    });
    window.scrollTo({ top: 0 });
  }

  // ---- Upload -----------------------------------------------------------------
  function handleFile(file) {
    if (!file || !file.type || file.type.indexOf("image/") !== 0) {
      showError("rc.errorBadImageTitle", "rc.errorBadImageMsg");
      return;
    }
    var img = new Image();
    img.onload = function () {
      var scale = Math.min(1, 480 / Math.max(img.width, img.height));
      var c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.width * scale));
      c.height = Math.max(1, Math.round(img.height * scale));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      analyze(c);
    };
    img.onerror = function () { showError("rc.errorBadImageTitle", "rc.errorBadImageMsg"); };
    img.src = URL.createObjectURL(file);
  }

  var lastErrorKeys = null;
  function showError(titleKey, msgKey) {
    lastErrorKeys = { title: titleKey, msg: msgKey };
    document.getElementById("error-title").textContent = t(titleKey);
    document.getElementById("error-msg").textContent = t(msgKey);
    show("error");
  }

  // ---- Analysis pipeline (fake delay is purely comedic pacing; the actual
  // pixel math below is near-instant, so we hold on a short timer instead of
  // real async work — the same "let the reveal breathe" trick apps/glowup
  // uses while its model runs, just without a model to wait on). ------------
  function analyze(canvas) {
    show("analyzing");
    var bar = document.getElementById("analyze-bar");
    var msg = document.getElementById("analyzing-msg");
    var msgs = [t("rc.analyzing1"), t("rc.analyzing2"), t("rc.analyzing3"), t("rc.analyzing4")];
    var step = 0;
    bar.style.width = "15%";
    var tick = setInterval(function () {
      step++;
      msg.textContent = msgs[Math.min(step, msgs.length - 1)];
      bar.style.width = Math.min(88, 15 + step * 22) + "%";
    }, 380);

    setTimeout(function () {
      clearInterval(tick);
      bar.style.width = "100%";
      var metrics = computeMetrics(canvas);
      setTimeout(function () { renderResult(metrics); }, 300);
      Quirky.analytics.track("roastcard_result", { score: metrics.overall });
    }, 1500);
  }

  // ---- Metrics from pixels -----------------------------------------------------
  // Every value below is a genuine statistic read from the image (never a
  // fabricated number): mean luma, mean HSL saturation, red-vs-blue balance,
  // and luma standard deviation. Only the COMEDIC LABELS attached to each
  // bucket are invented — the numbers underneath are real.
  function computeMetrics(canvas) {
    var w = canvas.width, h = canvas.height;
    var data = canvas.getContext("2d").getImageData(0, 0, w, h).data;
    var total = w * h;
    var stride = Math.max(1, Math.floor(total / 20000)) * 4;
    var sumR = 0, sumB = 0, sumLuma = 0, sumSat = 0, n = 0;
    var lumas = [];
    for (var i = 0; i < data.length; i += stride) {
      var r = data[i], g = data[i + 1], b = data[i + 2];
      var luma = 0.299 * r + 0.587 * g + 0.114 * b;
      var max = Math.max(r, g, b), min = Math.min(r, g, b);
      var sat = max === 0 ? 0 : (max - min) / max;
      sumR += r; sumB += b; sumLuma += luma; sumSat += sat;
      lumas.push(luma);
      n++;
    }
    var avgLuma = sumLuma / n;
    var avgSat = sumSat / n;
    var warm = (sumR - sumB) / n; // -255..255, positive = warm
    var variance = 0;
    lumas.forEach(function (l) { variance += (l - avgLuma) * (l - avgLuma); });
    var contrast = Math.sqrt(variance / n); // ~0..90 typical

    var brightNorm = clamp01(avgLuma / 255);
    var satNorm = clamp01(avgSat);
    var warmNorm = clamp01(Math.abs(warm) / 140);
    var contrastNorm = clamp01(contrast / 70);
    var brightExtreme = brightNorm >= 0.72 || brightNorm <= 0.22 ? 1 : 0;

    var areas = [
      { id: "light", name: "Lighting", tag: "💡", extreme: brightExtreme },
      { id: "color", name: "Colour", tag: "🎨", extreme: satNorm >= 0.35 ? 1 : 0 },
      { id: "tone", name: "Tone", tag: "🌡️", extreme: warmNorm >= 0.28 ? 1 : 0 },
      { id: "drama", name: "Drama", tag: "🎭", extreme: contrastNorm >= 0.55 ? 1 : 0 }
    ];
    var extremeCount = areas.reduce(function (s, a) { return s + a.extreme; }, 0);
    var overall = Math.round(clamp01(
      brightExtreme * 0.22 + satNorm * 0.28 + warmNorm * 0.25 + contrastNorm * 0.25
    ) * 99) + 1;
    return { areas: areas, overall: overall, extremeCount: extremeCount };
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  // ---- Copy: roast lines, always about the photo's aesthetics, never the
  // person in it (per GAME_IDEAS.md's own flag that roast humour must be
  // transcreated per locale, not translated) ------------------------------------
  var AREA_COPY_L = {
    en: {
      light: { high: "Lighting so dramatic it's auditioning for a soap opera plot twist.", mid: "Lighting so balanced it turned in its homework a week early." },
      color: { high: "Saturation cranked up like a theme park at closing time.", mid: "Colour palette so muted it's basically a mood board for oatmeal." },
      tone: { high: "Colour temperature picked a lane and floored it, no signalling.", mid: "White balance so neutral it orders a plain bagel and means it." },
      drama: { high: "Contrast turned up like the final scene of a telenovela.", mid: "Contrast so flat it could double as a yoga mat." }
    },
    "zh-tw": {
      light: { high: "打光誇張到像連續劇拍到第兩百集還在搶收視率。", mid: "打光四平八穩到像段考模範生，穩是穩，但沒人會多看一眼。" },
      color: { high: "顏色鮮豔到像夜市招牌在比賽誰先閃瞎路人。", mid: "顏色清淡到像沒加料的白粥，健康，但老實說有點無聊。" },
      tone: { high: "色溫選好一邊站，比麻辣鍋要辣不辣的堅持還堅定。", mid: "色溫中立到像每次都點鴛鴦鍋的那種人，誰都不想得罪。" },
      drama: { high: "對比拉滿，像鄉土劇吵架那一幕的運鏡。", mid: "對比平到像超商的日光燈，均勻，但一點戲都沒有。" }
    },
    "zh-hk": {
      light: { high: "打燈戲劇化到好似套劇拍到二百集都仲要爭收視。", mid: "打燈四平八穩到好似測驗成日攞滿分嗰個，穩陣，但冇人會多望一眼。" },
      color: { high: "顏色鮮艷到好似廟街招牌鬥住閃到路人瞇埋眼。", mid: "顏色淡到好似冇料嘅白粥，健康係健康，但老實講幾悶。" },
      tone: { high: "色溫揀咗一邊就衝到尾，好似食麻辣鍋揀咗辣嗰邊咁堅持。", mid: "色溫中立到好似每次都叫鴛鴦鍋嗰個人，邊個都唔想得罪。" },
      drama: { high: "對比開到盡，好似TVB劇嗌交嗰幕嘅運鏡。", mid: "對比平到好似便利店嘅光管，均勻但一啲戲都冇。" }
    },
    "zh-cn": {
      light: { high: "打光戏剧化到像电视剧拍到两百集还在抢收视率。", mid: "打光四平八稳到像考试常年三好学生，稳是稳，但没人会多看一眼。" },
      color: { high: "颜色鲜艳到像夜市招牌在比谁先闪瞎路人。", mid: "颜色清淡到像没放料的白粥，健康，但老实说有点无聊。" },
      tone: { high: "色温选好一边站，比吃火锅纠结辣不辣还坚定。", mid: "色温中立到像每次都点鸳鸯锅的那种人，谁都不想得罪。" },
      drama: { high: "对比拉满，像家庭伦理剧吵架那一幕的运镜。", mid: "对比平到像便利店的日光灯，均匀，但一点戏都没有。" }
    }
  };

  var AREA_NAME_KEYS = { light: "rc.areaLighting", color: "rc.areaColor", tone: "rc.areaTone", drama: "rc.areaDrama" };

  var TITLE_TIERS = [
    [75, "rc.titleHigh"],
    [50, "rc.titleMidHigh"],
    [25, "rc.titleMidLow"],
    [0, "rc.titleLow"]
  ];

  // ---- Render ---------------------------------------------------------------------
  var lastResult = null;

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }

  function renderResult(m) {
    lastResult = m;
    document.getElementById("roast-score").textContent = m.overall;
    var tier = TITLE_TIERS.find(function (r) { return m.overall >= r[0]; });
    document.getElementById("roast-title").textContent = t(tier[1]);

    var copy = AREA_COPY_L[curLang()] || AREA_COPY_L.en;
    var list = document.getElementById("area-list");
    list.innerHTML = "";
    m.areas.forEach(function (a) {
      var line = a.extreme ? copy[a.id].high : copy[a.id].mid;
      list.appendChild(el("div", { class: "area" }, [
        el("div", { class: "head" }, [
          el("span", { text: a.tag + " " + t(AREA_NAME_KEYS[a.id]) }),
          el("span", { class: "tag", text: a.extreme ? "🔥" : "😴" })
        ]),
        el("div", { class: "line", text: line })
      ]));
    });
    show("result");
  }

  function shareRoastCard() {
    if (!lastResult) return;
    var m = lastResult;
    var tier = TITLE_TIERS.find(function (r) { return m.overall >= r[0]; });
    var canvas = Quirky.share.makeCard({
      accent: "#e11d48",
      emoji: "🔥",
      kicker: "Roast Card",
      title: m.overall + "/100",
      subtitle: t(tier[1]),
      lines: [],
      chips: m.areas.map(function (a) { return (a.extreme ? "🔥 " : "😴 ") + t(AREA_NAME_KEYS[a.id]); }),
      footer: undefined
    });
    Quirky.share.previewCard(canvas, "quirky-roastcard.png");
    Quirky.analytics.track("roastcard_share", { score: m.overall });
  }

  // ---- Wire up -----------------------------------------------------------------------
  document.getElementById("btn-upload").addEventListener("click", function () {
    document.getElementById("file-input").click();
  });
  document.getElementById("file-input").addEventListener("change", function (e) {
    handleFile(e.target.files && e.target.files[0]);
    e.target.value = "";
  });
  document.getElementById("btn-again").addEventListener("click", function () { show("intro"); });
  document.getElementById("btn-retry").addEventListener("click", function () { show("intro"); });
  document.getElementById("btn-share-roast").addEventListener("click", shareRoastCard);

  document.addEventListener("quirky:languagechange", function () {
    if (lastResult) renderResult(lastResult);
    if (lastErrorKeys && !document.getElementById("view-error").classList.contains("hidden")) {
      document.getElementById("error-title").textContent = t(lastErrorKeys.title);
      document.getElementById("error-msg").textContent = t(lastErrorKeys.msg);
    }
  });
})();
