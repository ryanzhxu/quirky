/* Quirky — Price Check. One real-world item a day, guess its real U.S. price.

   No recordResult() here on purpose, same reasoning as wyr: this app has no
   "tries to win" shape recordResult expects (guessCount), and a fabricated
   call would corrupt Wrapped's cross-app "first-try wins" stat. markDailyDone()
   still fires, so the cross-app streak works immediately.

   Every price in data/pricecheck.js carries a real source + asOf date — see
   that file's header. The game's own copy (pc.disclaimer) says plainly that
   this is a sourced snapshot, not a live quote, so nothing here claims to be
   more current or precise than it actually is. */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "../../", app: "Price Check", accent: "#10b981" });

  var daily = Quirky.daily, storage = Quirky.storage, ui = Quirky.ui;
  var APP_ID = "pricecheck";
  var LOG_MAX = 90;

  function t(k, fb) {
    var v = Quirky.i18n ? Quirky.i18n.t(k) : k;
    return (v === k && fb !== undefined) ? fb : v;
  }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }
  function loc() { return (Quirky.i18n && Quirky.i18n.current) || "en"; }

  function money(v) {
    var n = Number(v);
    var s = (Math.round(n * 100) % 100 === 0) ? n.toFixed(0) : n.toFixed(2);
    return "$" + s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  // --- today's item -----------------------------------------------------
  var POOL = Quirky.data.pricecheck;
  var todayKey = daily.todayKey();
  var day = daily.dayNumber();
  var item = daily.pickDaily(POOL, "pricecheck");

  function itemName() { return item.name[loc()] || item.name.en; }
  function itemDetail() { return item.detail[loc()] || item.detail.en; }

  // --- state --------------------------------------------------------------
  var state = storage.get("pc:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, id: item.id, guess: null, ts: null };
  }
  function save() { storage.set("pc:state", state); }

  function pctOff(guess, price) { return Math.abs(guess - price) / price; }
  function tierFor(pct) {
    if (pct <= 0.05) return "nailed";
    if (pct <= 0.15) return "close";
    if (pct <= 0.35) return "notBad";
    return "off";
  }
  var TIER_EMOJI = { nailed: "🎯", close: "👍", notBad: "🤔", off: "📉" };
  var TIER_KEY = { nailed: "pc.tierNailed", close: "pc.tierClose", notBad: "pc.tierNotBad", off: "pc.tierOff" };

  function logGuess(pct, tier) {
    var log = storage.get("pc:log", []);
    log.push({ d: day, id: item.id, pct: pct, tier: tier });
    while (log.length > LOG_MAX) log.shift();
    storage.set("pc:log", log);
    return log;
  }

  // --- elements -------------------------------------------------------------
  var elPuzzleNo = document.getElementById("puzzle-no");
  var elEmoji = document.getElementById("item-emoji");
  var elName = document.getElementById("item-name");
  var elDetail = document.getElementById("item-detail");
  var elGuessForm = document.getElementById("guess-form");
  var elGuessInput = document.getElementById("guess-input");
  var elReveal = document.getElementById("reveal");

  function renderItem() {
    elPuzzleNo.textContent = fmt(t("pc.puzzleNo", "Price Check #{n}"), { n: day });
    elEmoji.textContent = item.emoji;
    elName.textContent = itemName();
    elDetail.textContent = itemDetail();
  }

  function submitGuess() {
    if (state.guess !== null) return;
    var v = parseFloat(elGuessInput.value);
    if (!isFinite(v) || v <= 0) { ui.toast(t("pc.guessInvalid", "Enter a guess greater than $0.")); return; }
    state.guess = v;
    state.ts = Date.now();
    save();
    var pct = pctOff(v, item.price);
    var tier = tierFor(pct);
    logGuess(Math.round(pct * 100), tier);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("pc_done", { id: item.id, pct: Math.round(pct * 100), tier: tier });
    render();
  }

  elGuessInput.addEventListener("keydown", function (e) { if (e.key === "Enter") submitGuess(); });
  document.getElementById("btn-guess").addEventListener("click", submitGuess);

  // --- reveal ---------------------------------------------------------------
  function historyStat() {
    var log = storage.get("pc:log", []);
    var recent = log.slice(-10);
    var avg = recent.length ? Math.round(recent.reduce(function (s, r) { return s + r.pct; }, 0) / recent.length) : 0;
    return { recent: recent, avg: avg };
  }

  function renderReveal() {
    var pct = pctOff(state.guess, item.price);
    var pctRound = Math.round(pct * 100);
    var tier = tierFor(pct);

    elGuessForm.classList.add("hidden");
    elReveal.classList.remove("hidden");

    document.getElementById("reveal-guess").textContent = money(state.guess);
    document.getElementById("reveal-actual").textContent = money(item.price);

    var tierEl = document.getElementById("reveal-tier");
    tierEl.textContent = t(TIER_KEY[tier]) + " " + TIER_EMOJI[tier];
    tierEl.className = "pc-tier pc-tier-" + tier;

    var diffEl = document.getElementById("reveal-diff");
    if (pctRound === 0) {
      diffEl.textContent = t("pc.exact", "Exact! 🎯");
    } else {
      var dirKey = state.guess > item.price ? "pc.overBy" : "pc.underBy";
      diffEl.textContent = fmt(t(dirKey), { pct: pctRound });
    }

    document.getElementById("source-line").textContent =
      fmt(t("pc.sourceLine", "{source} · reference price as of {asOf}"), { source: item.source, asOf: item.asOf });

    var stat = historyStat();
    var historyBlock = document.getElementById("history-block");
    if (stat.recent.length >= 3) {
      historyBlock.classList.remove("hidden");
      document.getElementById("history-title").textContent = t("pc.historyTitle", "Your last few guesses");
      document.getElementById("history-strip").textContent = stat.recent.map(function (r) { return TIER_EMOJI[r.tier]; }).join(" ");
      document.getElementById("history-stat").textContent =
        fmt(t("pc.historyStat", "Average miss: {pct}% across your last {d}."), { pct: stat.avg, d: stat.recent.length });
    } else {
      historyBlock.classList.add("hidden");
    }

    document.getElementById("next-in").textContent = t("pc.nextIn", "A new price to guess at midnight (your time) 🏷️");
  }

  // --- share ------------------------------------------------------------
  function shareText() {
    var pct = Math.round(pctOff(state.guess, item.price) * 100);
    var tier = tierFor(pctOff(state.guess, item.price));
    return fmt(t("pc.shareText", "🏷️ {brand} Price Check #{n}\n{item}\nMy guess: {guess}\nActual: {price} ({tier})\n\nYou?"), {
      brand: Quirky.config.BRAND,
      n: day,
      item: itemName(),
      guess: money(state.guess),
      price: money(item.price),
      tier: t(TIER_KEY[tier]) + " " + Math.abs(pct) + "%"
    });
  }

  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Price Check",
      text: shareText(),
      url: Quirky.share.siteUrl("apps/pricecheck/index.html")
    });
    Quirky.analytics.track("pc_share");
  });

  document.getElementById("btn-card").addEventListener("click", function () {
    var pct = Math.round(pctOff(state.guess, item.price) * 100);
    var tier = tierFor(pctOff(state.guess, item.price));
    Quirky.share.resultCard({
      accent: "#10b981",
      emoji: item.emoji,
      kicker: fmt(t("pc.cardKicker", "Price Check #{n}"), { n: day }),
      title: itemName(),
      subtitle: fmt(t("pc.cardSubtitle", "Guessed {guess} · Actual {price}"), { guess: money(state.guess), price: money(item.price) }),
      chips: [t(TIER_KEY[tier]) + " " + TIER_EMOJI[tier], pct + "%"],
      file: "quirky-pricecheck-" + day
    });
    Quirky.analytics.track("pc_card");
  });

  // --- help + tips --------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("pc.helpTitle", "How to play"),
      body: "<p>" + t("pc.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("pc.help2") + "</li>" +
        "<li>" + t("pc.help3") + "</li>" +
        "</ul><p class='faint'>" + t("pc.helpFoot") + "</p>"
    });
  });

  function renderTips() {
    document.getElementById("tips-title").textContent = t("pc.tipsTitle", "Tips for guessing");
    document.getElementById("tip-1").textContent = t("pc.tip1");
    document.getElementById("tip-2").textContent = t("pc.tip2");
    document.getElementById("tip-3").textContent = t("pc.tip3");
  }

  // --- render ---------------------------------------------------------------
  function render() {
    renderItem();
    if (state.guess !== null) renderReveal();
    else { elGuessForm.classList.remove("hidden"); elReveal.classList.add("hidden"); }
    renderTips();
  }

  document.addEventListener("quirky:languagechange", render);
  render();
})();
