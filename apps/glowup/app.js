/* Glow-Up Studio — encouraging, on-device face analysis.
   Uses MediaPipe FaceLandmarker (Tasks Vision) loaded from its official CDN.
   The photo is analyzed in the browser and NEVER uploaded anywhere.
   This is the only Quirky feature that needs internet (to fetch the model once). */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Glow-Up Studio", accent: "#fb7185" });

  var CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
  var MODEL_URL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

  var views = ["intro", "camera", "analyzing", "result", "error"];
  function show(name) {
    views.forEach(function (v) {
      document.getElementById("view-" + v).classList.toggle("hidden", v !== name);
    });
    window.scrollTo({ top: 0 });
  }

  var landmarkerPromise = null;
  var stream = null;

  // ---- Model loading (lazy, cached) ------------------------------------------
  function loadLandmarker() {
    if (landmarkerPromise) return landmarkerPromise;
    landmarkerPromise = import(CDN + "/vision_bundle.mjs").then(function (vision) {
      return vision.FilesetResolver.forVisionTasks(CDN + "/wasm").then(function (files) {
        return vision.FaceLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MODEL_URL },
          runningMode: "IMAGE",
          numFaces: 1
        });
      });
    });
    landmarkerPromise.catch(function () { landmarkerPromise = null; });
    return landmarkerPromise;
  }

  // ---- Camera -----------------------------------------------------------------
  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      ui.toast(t("gu.toastCameraUnavailable"));
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 960 } }, audio: false })
      .then(function (s) {
        stream = s;
        document.getElementById("cam-video").srcObject = s;
        show("camera");
      })
      .catch(function () {
        ui.toast(t("gu.toastCameraDenied"));
      });
  }
  function stopCamera() {
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
  }
  function snap() {
    var video = document.getElementById("cam-video");
    if (!video.videoWidth) return;
    var c = document.createElement("canvas");
    var scale = Math.min(1, 720 / video.videoWidth);
    c.width = Math.round(video.videoWidth * scale);
    c.height = Math.round(video.videoHeight * scale);
    var ctx = c.getContext("2d");
    // Mirror so the capture matches the on-screen preview.
    ctx.translate(c.width, 0); ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, c.width, c.height);
    stopCamera();
    analyze(c);
  }

  // ---- Upload -------------------------------------------------------------------
  function handleFile(file) {
    if (!file || !file.type || file.type.indexOf("image/") !== 0) return;
    var img = new Image();
    img.onload = function () {
      var scale = Math.min(1, 900 / Math.max(img.width, img.height));
      var c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      analyze(c);
    };
    img.onerror = function () { ui.toast(t("gu.toastBadImage")); };
    img.src = URL.createObjectURL(file);
  }

  // ---- Analysis pipeline ----------------------------------------------------------
  function analyzeMsgs() {
    return [t("gu.analyzing1"), t("gu.analyzing2"), t("gu.analyzing3"), t("gu.analyzing4")];
  }

  function analyze(canvas) {
    show("analyzing");
    var bar = document.getElementById("analyze-bar");
    var msg = document.getElementById("analyzing-msg");
    var step = 0;
    bar.style.width = "15%";
    var tick = setInterval(function () {
      step++;
      var msgs = analyzeMsgs();
      msg.textContent = msgs[Math.min(step, msgs.length - 1)];
      bar.style.width = Math.min(88, 15 + step * 22) + "%";
    }, 700);

    loadLandmarker().then(function (landmarker) {
      var result = landmarker.detect(canvas);
      clearInterval(tick);
      bar.style.width = "100%";
      if (!result || !result.faceLandmarks || !result.faceLandmarks.length) {
        showError("gu.errorNoFaceTitle", "gu.errorNoFaceMsg");
        return;
      }
      var metrics = computeMetrics(result.faceLandmarks[0], canvas.width, canvas.height);
      setTimeout(function () { renderResult(metrics); }, 350);
      Quirky.analytics.track("glowup_result", { score: metrics.overall });
    }).catch(function () {
      clearInterval(tick);
      showError("gu.errorModelTitle", "gu.errorModelMsg");
    });
  }

  var lastErrorKeys = null;
  function showError(titleKey, msgKey) {
    lastErrorKeys = { title: titleKey, msg: msgKey };
    document.getElementById("error-title").textContent = t(titleKey);
    document.getElementById("error-msg").textContent = t(msgKey);
    show("error");
  }

  // ---- Metrics from landmarks --------------------------------------------------
  // MediaPipe FaceMesh indices (normalized coords):
  // eyes: 33/133 (left outer/inner), 362/263 (right inner/outer)
  // mouth corners: 61/291 · lips center: 13/14 · chin: 152 · forehead top: 10
  // glabella: 9 · nose base: 2 · face sides: 234/454 · jaw angles: 58/288
  function d(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

  function computeMetrics(lm, w, h) {
    var faceW = d(lm[234], lm[454]);

    // Symmetry: paired left/right distances from the vertical midline.
    var midX = (lm[168].x + lm[152].x + lm[9].x) / 3;
    var pairs = [[33, 263], [133, 362], [61, 291], [234, 454], [58, 288]];
    var asym = 0;
    pairs.forEach(function (p) {
      var dl = Math.abs(lm[p[0]].x - midX), dr = Math.abs(lm[p[1]].x - midX);
      asym += Math.abs(dl - dr) / faceW;
    });
    asym /= pairs.length;
    var symmetryQ = clamp01(1 - asym * 6);

    // Facial thirds: forehead→brow, brow→nose base, nose base→chin.
    var t1 = Math.abs(lm[9].y - lm[10].y);
    var t2 = Math.abs(lm[2].y - lm[9].y);
    var t3 = Math.abs(lm[152].y - lm[2].y);
    var mean = (t1 + t2 + t3) / 3;
    var dev = (Math.abs(t1 - mean) + Math.abs(t2 - mean) + Math.abs(t3 - mean)) / (3 * mean);
    var thirdsQ = clamp01(1 - dev * 1.8);

    // Eye spacing: interocular gap vs average eye width (classic ideal ≈ 1 eye apart).
    var eyeL = d(lm[33], lm[133]), eyeR = d(lm[362], lm[263]);
    var gap = d(lm[133], lm[362]);
    var ratio = gap / ((eyeL + eyeR) / 2);
    var eyesQ = clamp01(1 - Math.abs(ratio - 1.0) * 1.2);

    // Jawline: jaw-to-face width ratio, sweet zone around 0.72–0.9.
    var jawRatio = d(lm[58], lm[288]) / faceW;
    var jawQ = clamp01(1 - Math.abs(jawRatio - 0.8) * 3);

    // Smile: corner lift vs lip center + mouth width.
    var lipCenterY = (lm[13].y + lm[14].y) / 2;
    var cornerY = (lm[61].y + lm[291].y) / 2;
    var lift = (lipCenterY - cornerY) / faceW; // positive = corners above center
    var mouthW = d(lm[61], lm[291]) / faceW;
    var smileQ = clamp01(0.35 + lift * 10 + (mouthW - 0.35) * 1.4);

    // Kind mapping: every area lands in 72–97.
    function kind(q) { return Math.round(72 + q * 25); }
    var areas = [
      { id: "symmetry", name: "Symmetry", emoji: "🦋", score: kind(symmetryQ) },
      { id: "balance", name: "Facial balance", emoji: "⚖️", score: kind(thirdsQ) },
      { id: "eyes", name: "Eyes", emoji: "👁️", score: kind(eyesQ) },
      { id: "jawline", name: "Jawline", emoji: "💎", score: kind(jawQ) },
      { id: "smile", name: "Smile", emoji: "😊", score: kind(smileQ) }
    ];
    var overall = Math.round(areas.reduce(function (s, a) { return s + a.score; }, 0) / areas.length);
    overall = Math.max(70, Math.min(95, overall));
    return { areas: areas, overall: overall };
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  // ---- Copy: strengths + softmaxxing tips (always positive) ---------------------
  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  var AREA_COPY_L = {
    en: {
      symmetry: { high: "Beautifully balanced features — the camera loves you from both sides.", mid: "A face with character — perfect symmetry is a myth, and yours is working.", tips: ["Sleep on your back when you can — it's kinder to your face over time.", "Even, diffused light (face a window) flatters everyone instantly.", "Find 'your side' for photos and own it — every pro does this."] },
      balance: { high: "Your facial proportions are classically harmonious. Sculptors would approve.", mid: "Distinctive proportions read as memorable — that's a feature, not a bug.", tips: ["A brow tidy-up (even just brushing them up) sharpens your whole face.", "Hairstyles change perceived proportions more than anything else — experiment.", "Hydration genuinely plumps skin within days. Boring advice, real results."] },
      eyes: { high: "Great eye spacing — your gaze is naturally striking.", mid: "Your eyes give character and warmth — lean into them.", tips: ["7–9 hours of sleep de-puffs better than any product.", "A cold spoon or compress in the morning wakes up the eye area fast.", "Look slightly above the lens in photos — instant bright-eye effect."] },
      jawline: { high: "Defined jawline detected. The side profile is dangerous.", mid: "A softer jaw reads warm and approachable — a genuinely great look.", tips: ["Posture is the free jawline hack: chin level, neck long, shoulders back.", "Reduce late-night salt and drink water — morning definition improves.", "In photos, push your chin slightly forward and down. Photographers swear by it."] },
      smile: { high: "Your smile is doing heavy lifting — it's your best accessory.", mid: "There's a great smile in there — let it out more, it changes everything.", tips: ["A real smile starts in the eyes — think of something funny right before a photo.", "Lip balm + hydration make every smile look healthier.", "Smiling more literally trains the muscles — the 'resting glow' is real."] }
    },
    "zh-hk": {
      symmetry: { high: "五官生得又勻稱又靚，無論影邊面鏡頭都咁鍾意你。", mid: "一張好有個性嘅臉——完美對稱根本冇可能，你呢張啱啱好有味道。", tips: ["得閒就仰住瞓——長遠嚟講對張臉溫柔啲。", "均勻柔和嘅光（對住個窗）邊個都即刻靚三分。", "搵到自己最上鏡嗰邊，然後大大方方咁用——啲專業嘅都係咁做。"] },
      balance: { high: "你嘅面部比例古典又和諧，連雕刻家都會點頭。", mid: "有辨識度嘅比例＝令人記得住——呢個係特色，唔係缺點。", tips: ["修一修眉（就算淨係向上刷一刷）成張臉都精神晒。", "髮型改變臉部比例嘅效果比乜都大——多試幾款啦。", "多飲水，幾日內真係令皮膚更加飽滿。老土建議，但真係有效。"] },
      eyes: { high: "眼距生得好靚——你個眼神天生有戲。", mid: "你對眼有個性又有溫度——好好發揮啦。", tips: ["瞓夠 7 至 9 個鐘，消腫好過任何眼霜。", "朝早用凍匙羹或者冰敷一下，眼周即刻醒晒。", "影相時望鏡頭上少少——對眼即刻更加明亮。"] },
      jawline: { high: "下顎線好 sharp 喎，你個側面真係殺死人。", mid: "柔和啲嘅下顎線顯得親切好易埋身——真係好好嘅樣。", tips: ["姿勢係免費嘅下顎線神器：下巴放平、條頸伸長、膊頭向後。", "少啲夜晚食鹹嘢、多飲水——朝早輪廓會清晰啲。", "影相時下巴微微向前向下——啲攝影師都係靠呢招。"] },
      smile: { high: "你個笑容功不可沒——係你最好嘅配件。", mid: "你有個好靚嘅笑容——多啲放出嚟，一切都會唔同晒。", tips: ["真正嘅笑係由對眼開始——影相之前諗一件好笑嘅嘢。", "潤唇膏加補水，每個笑容都健康啲。", "多啲笑其實係喺度練肌肉——所謂「自帶氣色」係真㗎。"] }
    },
    "zh-cn": {
      symmetry: { high: "五官匀称好看——无论哪一面，镜头都爱你。", mid: "有个性的脸——完美对称本就不存在，你这张正好有味道。", tips: ["尽量仰睡——长期对脸更温柔。", "均匀柔和的光（面向窗户）任何人都立刻好看三分。", "找到自己最上镜的一边，大方用它——专业的人都这么做。"] },
      balance: { high: "面部比例古典和谐，连雕塑家都会点头。", mid: "有辨识度的比例＝让人记得住——这是特色，不是缺点。", tips: ["修一修眉（哪怕只是向上刷一刷）整张脸都更精神。", "发型改变脸部比例的效果比什么都大——多试几款。", "多喝水，几天内真的让皮肤更饱满。老套建议，真实效果。"] },
      eyes: { high: "眼距很好——你的眼神天生有戏。", mid: "你的眼睛有个性又有温度——好好发挥。", tips: ["睡够 7 到 9 小时，消肿胜过任何眼霜。", "早上用冰勺子或冷敷，眼周很快醒神。", "拍照时看向镜头稍微上方——眼睛立刻更明亮。"] },
      jawline: { high: "下颌线分明。这侧脸杀伤力十足。", mid: "柔和的下颌线显得亲切好接近——是真的很好的长相。", tips: ["姿势是免费的下颌线神器：下巴放平、脖子拉长、肩膀向后。", "少吃夜宵的盐、多喝水——早上轮廓会更清晰。", "拍照时下巴微微向前向下——摄影师都靠这一招。"] },
      smile: { high: "你的笑容功不可没——是你最好的配饰。", mid: "你有个很好的笑容——多放出来，一切都会不一样。", tips: ["真正的笑从眼睛开始——拍照前想一件好笑的事。", "润唇膏加补水，每个笑容都更健康。", "多笑其实在训练肌肉——所谓「自带气色」是真的。"] }
    }
  };

  var AREA_NAME_KEYS = {
    symmetry: "gu.areaSymmetry",
    balance: "gu.areaBalance",
    eyes: "gu.areaEyes",
    jawline: "gu.areaJawline",
    smile: "gu.areaSmile"
  };

  var GLOW_TITLES = [
    [90, "Certified Glow ✨", "gu.titleCertified"],
    [84, "Radiant Era 🌅", "gu.titleRadiant"],
    [78, "Glow Rising 🌱", "gu.titleRising"],
    [0, "Glow Loading 💫", "gu.titleLoading"]
  ];

  var DAILY_TIPS_L = {
    en: ["Drink a glass of water first thing — hydration is the cheapest glow-up there is.", "Golden hour (just after sunrise, before sunset) makes every photo 30% better. Free.", "SPF every morning is the single best long-term glow investment.", "Stand tall for 10 seconds before a photo — posture changes your whole presence.", "A 10-minute walk outside gives skin a real, measurable flush of life.", "Wash your pillowcase this week — your skin will quietly thank you.", "Green tea instead of one coffee today. Antioxidants are teammates.", "Screens down 30 minutes before bed = deeper sleep = brighter eyes tomorrow.", "Gentle face massage while cleansing boosts circulation — spa results, zero cost.", "Compliment someone today. Confidence is contagious, and it starts loops."],
    "zh-hk": ["起身第一時間飲返杯水——補水係最平又最抵嘅變靚方法嚟㗎。", "黃金時段（日出後、日落前）令每張相靚多三成。免費㗎。", "每朝搽防曬，係長遠氣色最抵嘅投資。", "影相前企直十秒——姿勢改變你成個氣場。", "出去行十分鐘，皮膚真係會泛返血色。", "今個禮拜洗一洗個枕頭袋——你嘅皮膚會靜靜哋多謝你。", "今日用一杯綠茶代替咖啡。抗氧化物係你隊友嚟。", "瞓前 30 分鐘放低部機＝瞓得深啲＝聽日對眼光啲。", "洗面嗰陣輕輕按摩促進循環——spa 效果，零成本。", "今日讚下人。自信會傳染，仲會開始一個正循環。"],
    "zh-cn": ["起床先喝一杯水——补水是最便宜的变美方法。", "黄金时段（日出后、日落前）让每张照片好看三成。免费。", "每天早上防晒，是长期气色最好的投资。", "拍照前挺直站十秒——姿势改变你整个气场。", "出去散步十分钟，皮肤真的会泛起血色。", "这周洗一洗枕套——你的皮肤会默默感激你。", "今天用一杯绿茶代替咖啡。抗氧化物是你的队友。", "睡前 30 分钟放下手机＝睡得更深＝明天眼睛更亮。", "洗脸时轻轻按摩促进循环——spa 效果，零成本。", "今天赞美一个人。自信会传染，还会形成正循环。"]
  };

  // ---- Render ---------------------------------------------------------------------
  var lastResult = null;

  function renderResult(m) {
    lastResult = m;
    document.getElementById("glow-score").textContent = m.overall;
    var titleRow = GLOW_TITLES.find(function (r) { return m.overall >= r[0]; });
    document.getElementById("glow-title").textContent = t(titleRow[2]);

    var list = document.getElementById("area-list");
    list.innerHTML = "";
    m.areas.forEach(function (a) {
      var copy = (AREA_COPY_L[curLang()] || AREA_COPY_L.en)[a.id];
      var tipsList = el("ul", {}, copy.tips.map(function (tip) { return el("li", { text: tip }); }));
      list.appendChild(el("div", { class: "area" }, [
        el("div", { class: "head" }, [
          el("span", { text: a.emoji + " " + t(AREA_NAME_KEYS[a.id]) }),
          el("span", { class: "pct", text: a.score + "%" })
        ]),
        el("div", { class: "strength", text: a.score >= 85 ? copy.high : copy.mid }),
        el("details", {}, [el("summary", { text: t("gu.tipsSummary") }), tipsList])
      ]));
    });

    document.getElementById("tip-of-day").textContent = Quirky.daily.pickFrom(DAILY_TIPS_L[curLang()] || DAILY_TIPS_L.en, "glowup-tip");
    show("result");
  }

  function shareGlowCard() {
    if (!lastResult) return;
    var m = lastResult;
    var titleRow = GLOW_TITLES.find(function (r) { return m.overall >= r[0]; });
    var title = t(titleRow[2]);
    var top = m.areas.slice().sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
    var canvas = Quirky.share.makeCard({
      accent: "#fb7185",
      emoji: "🪞",
      kicker: "Glow-Up Studio",
      title: t("gu.shareCardScore") + m.overall,
      subtitle: title,
      lines: [t("gu.shareCardTopStrengths")],
      chips: top.map(function (a) { return a.emoji + " " + t(AREA_NAME_KEYS[a.id]) + " " + a.score + "%"; }),
      footer: undefined
    });
    Quirky.share.previewCard(canvas, "quirky-glowup-card.png");
    Quirky.analytics.track("glowup_share", { score: m.overall });
  }

  // ---- Wire up -----------------------------------------------------------------------
  document.getElementById("btn-camera").addEventListener("click", startCamera);
  document.getElementById("btn-upload").addEventListener("click", function () {
    document.getElementById("file-input").click();
  });
  document.getElementById("file-input").addEventListener("change", function (e) {
    handleFile(e.target.files && e.target.files[0]);
    e.target.value = "";
  });
  document.getElementById("btn-snap").addEventListener("click", snap);
  document.getElementById("btn-cancel-cam").addEventListener("click", function () { stopCamera(); show("intro"); });
  document.getElementById("btn-again").addEventListener("click", function () { show("intro"); });
  document.getElementById("btn-retry").addEventListener("click", function () { show("intro"); });
  document.getElementById("btn-share-glow").addEventListener("click", shareGlowCard);

  // Re-render whatever's currently on screen when the language changes.
  // Static chrome (buttons, headings) is handled by Quirky.i18n itself via
  // [data-i18n]; here we only need to re-apply the JS-rendered result/error
  // views, since their text was written once as plain strings.
  document.addEventListener("quirky:languagechange", function () {
    if (lastResult) renderResult(lastResult);
    if (lastErrorKeys && !document.getElementById("view-error").classList.contains("hidden")) {
      document.getElementById("error-title").textContent = t(lastErrorKeys.title);
      document.getElementById("error-msg").textContent = t(lastErrorKeys.msg);
    }
  });

  // Warm the model in the background so the first analysis feels fast.
  if (navigator.onLine) setTimeout(function () { loadLandmarker().catch(function () {}); }, 1200);
})();
