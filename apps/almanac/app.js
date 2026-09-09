/* Almanac — one real historical moment, revealed once a day. No score, no
   guess-and-lose: this is a shareable content card, not a puzzle (per
   GAME_IDEAS.md #17). markDailyDone() fires on reveal so the cross-app
   streak works once this app is registered, but recordResult() is never
   called — same reasoning as wyr/compatibility's own headers: reading a
   fact has no win condition, and a fabricated result would corrupt
   Wrapped's "first-try wins" stat.

   Honesty note (this is the one real design risk here): the date on each
   card is the event's OWN real calendar date, verified against
   well-established historical record — it is never claimed to match the
   viewer's actual today. The UI says so explicitly (al.dateNote, always
   visible once a card is revealed), so this never becomes a false "on this
   day" claim even though the pilot pool (10 entries) is far smaller than
   the 365 days a true date-matched almanac would need. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage;
  var t = function (k, fb) {
    var v = (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k;
    return (v === k && fb !== undefined) ? fb : v;
  };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  Quirky.ui.initChrome({ root: "../../", app: "Almanac", accent: "#b45309" });

  var APP_ID = "almanac";
  var LOG_MAX = 90;
  var CAT_ICON = { exploration: "🧭", history: "🏛️", invention: "💡", science: "🔬", everyday: "🍞" };

  function loc() { return (Quirky.i18n && Quirky.i18n.current) || "en"; }
  function L(obj) { return (obj && (obj[loc()] || obj.en)) || ""; }

  var DATA = Quirky.data.almanac;
  var CATS = DATA.categories;
  var day = daily.dayNumber();
  var todayKey = daily.todayKey();
  var entry = daily.pickDaily(DATA.list, "almanac");

  function catText() { return CAT_ICON[entry.category] + " " + L(CATS[entry.category]); }
  function fmtDate() {
    var d = new Date(entry.date.y, entry.date.m - 1, entry.date.d);
    var lang = document.documentElement.lang || undefined;
    return d.toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" });
  }

  var state = storage.get("al:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, id: entry.id, revealed: false };
  }
  function save() { storage.set("al:state", state); }

  function logRead() {
    var log = storage.get("al:log", []);
    log.push({ d: day, id: entry.id });
    while (log.length > LOG_MAX) log.shift();
    storage.set("al:log", log);
    return log;
  }

  var elCardNo = document.getElementById("card-no");
  var elTeaser = document.getElementById("teaser");
  var elReveal = document.getElementById("reveal");

  function reveal() {
    if (state.revealed) return;
    state.revealed = true;
    save();
    logRead();
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("almanac_done", { id: entry.id });
    render();
  }

  function renderTeaser() {
    document.getElementById("teaser-cat").textContent = catText();
    document.getElementById("teaser-text").textContent = t("al.teaserText", "A true moment from history is waiting. Tap to reveal today's card.");
    document.getElementById("btn-reveal").textContent = t("al.revealBtn", "Reveal today's card");
  }

  function renderReveal() {
    document.getElementById("reveal-cat").textContent = catText();
    document.getElementById("reveal-date").textContent = fmtDate();
    document.getElementById("reveal-headline").textContent = L(entry.headline);
    document.getElementById("reveal-detail").textContent = L(entry.detail);
    document.getElementById("date-note").textContent = t("al.dateNote", "This is the event's own real date in history — not necessarily today's date.");

    var log = storage.get("al:log", []);
    var elReadCount = document.getElementById("read-count");
    if (log.length >= 3) {
      elReadCount.hidden = false;
      elReadCount.textContent = fmt(t("al.readCount", "You've read {n} cards from history."), { n: log.length });
    } else {
      elReadCount.hidden = true;
    }
  }

  document.getElementById("btn-reveal").addEventListener("click", reveal);

  function shareText() {
    return fmt(t("al.shareText", "📅 {brand} Almanac\n{date} — {headline}\n\n{url}"), {
      brand: Quirky.config.BRAND,
      date: fmtDate(),
      headline: L(entry.headline),
      url: Quirky.share.siteUrl("apps/almanac/index.html")
    });
  }

  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({ title: "Almanac", text: shareText() });
    Quirky.analytics.track("almanac_share");
  });

  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#b45309",
      emoji: CAT_ICON[entry.category],
      kicker: t("al.cardKicker", "Almanac"),
      title: fmtDate(),
      subtitle: L(entry.headline),
      chips: [catText()],
      file: "quirky-almanac-" + day
    });
    Quirky.analytics.track("almanac_card");
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("al.helpTitle", "How Almanac works"),
      body: "<p>" + t("al.help1", "One real historical moment, revealed once a day. No score, no guessing — just something true to read.") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("al.help2", "The date on the card is the event's own date in history, not necessarily today's actual calendar date.") + "</li>" +
        "<li>" + t("al.help3", "Everyone in the world gets the same card on the same day.") + "</li>" +
        "</ul><p class='faint'>" + t("al.helpFoot", "A different true moment, every day.") + "</p>"
    });
  });

  function renderTips() {
    document.getElementById("tips-title").textContent = t("al.tipsTitle", "Why these cards");
    document.getElementById("tip-1").textContent = t("al.tip1", "Every card is a real, independently verifiable historical event — nothing here is invented.");
    document.getElementById("tip-2").textContent = t("al.tip2", "The date shown is the event's own real date, not necessarily today's calendar date.");
    document.getElementById("tip-3").textContent = t("al.tip3", "Read it, share it, and come back tomorrow for a different one.");
  }

  function render() {
    elCardNo.textContent = fmt(t("al.cardNo", "Almanac card #{n}"), { n: day });
    if (state.revealed) {
      elTeaser.hidden = true;
      elReveal.hidden = false;
      renderReveal();
    } else {
      elTeaser.hidden = false;
      elReveal.hidden = true;
      renderTeaser();
    }
    renderTips();
  }

  document.addEventListener("quirky:languagechange", render);
  render();
})();
