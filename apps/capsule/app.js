/* Quirky — Capsule. Write a short note to your future self, sealed until a
   date you pick, and come back later to read it (GAME_IDEAS.md #29).

   The one idea in this campaign that deliberately does NOT resolve same-day
   and does NOT use common/daily.js seeding for its content — content is
   entirely user-written, so there is nothing to seed. daily.todayKey() is
   still used, but only as a DST-safe local-date-string utility (the same
   role it plays in apps/wrapped's date-string arithmetic), never as a
   content seed.

   Sealing uses one of four presets (1 week / 1 month / 3 months / next New
   Year's Day), computed with plain Date.setMonth()/setDate() arithmetic from
   "now" — a calendar calculation, not a puzzle to prove correct (the 1-month
   and 3-month presets inherit JS's normal end-of-month rollover behaviour,
   e.g. Jan 31 + 1 month lands on Mar 3; accepted as-is, not "fixed", since
   there is no puzzle correctness invariant at stake here). Checking "is it
   ready yet" is a plain string compare on YYYY-MM-DD keys (today >=
   unsealKey), which works because todayKey()'s zero-padded format sorts the
   same way lexicographically as it does chronologically.

   Only one capsule seals at a time, matching the doc's own "long-horizon
   return trigger" framing rather than a list-management feature:
   state.current holds the active capsule through write -> waiting -> ready
   -> opened. Writing a new one after opening archives the old one's dates
   (not its text, to keep storage lean — it has already been read) into a
   capped state.history for the stats modal.

   No markDailyDone()/recordResult() call, same reasoning as apps/wrapped,
   apps/glowup and apps/quiz (all daily:false, none call either): this is
   not a daily puzzle and there is no win/loss to record.

   "The app notifies you it's ready when you return" (per the doc) is
   implemented as an immediate ready state the moment the page renders —
   there is no OS-level push notification here, since a pure static site has
   no server to send one from. Deliberate scope decision, not an oversight. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  Quirky.ui.initChrome({ root: "../../", app: "Capsule", accent: "#991b1b" });

  var APP_ID = "capsule";
  var HISTORY_MAX = 50;
  var MAX_LEN = 280;
  var PRESETS = ["week", "month", "quarter", "newyear"];
  var DEFAULT_PRESET = "week";

  // ---- Date helpers (local-date-string based, DST-safe) --------------------
  function parseKey(key) {
    var p = key.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function daysBetween(keyA, keyB) {
    return Math.round((parseKey(keyB) - parseKey(keyA)) / 86400000);
  }
  function presetUnsealDate(presetKey, fromDate) {
    var d = new Date(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
    if (presetKey === "week") d.setDate(d.getDate() + 7);
    else if (presetKey === "month") d.setMonth(d.getMonth() + 1);
    else if (presetKey === "quarter") d.setMonth(d.getMonth() + 3);
    else if (presetKey === "newyear") d = new Date(d.getFullYear() + 1, 0, 1);
    return d;
  }
  function formatDate(key) {
    var d = parseKey(key);
    var lang = document.documentElement.lang || undefined;
    return d.toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" });
  }
  function daysLabel(n) { return n === 1 ? t("cs.dayOne") : fmt(t("cs.dayMany"), { n: n }); }

  // ---- State -----------------------------------------------------------------
  var state = storage.get("cs:state", { current: null, history: [] });
  function save() { storage.set("cs:state", state); }

  function phase() {
    if (!state.current) return "write";
    if (state.current.opened) return "opened";
    return (daily.todayKey() >= state.current.unsealKey) ? "ready" : "waiting";
  }

  // ---- Write view --------------------------------------------------------------
  var selectedPreset = DEFAULT_PRESET;
  var textEl = document.getElementById("cs-text");
  var charCountEl = document.getElementById("cs-charcount");
  var sealBtn = document.getElementById("btn-seal");

  function renderPresets() {
    PRESETS.forEach(function (p) {
      document.getElementById("preset-" + p).setAttribute("aria-pressed", String(p === selectedPreset));
    });
  }
  function renderCharCount() {
    charCountEl.textContent = fmt(t("cs.charCount"), { n: textEl.value.length, max: MAX_LEN });
    sealBtn.disabled = textEl.value.trim().length === 0;
  }

  document.getElementById("cs-presets").addEventListener("click", function (e) {
    var btn = e.target.closest(".cs-preset");
    if (!btn) return;
    selectedPreset = btn.getAttribute("data-preset");
    renderPresets();
  });
  textEl.addEventListener("input", renderCharCount);

  function seal() {
    var text = textEl.value.trim();
    if (!text) { ui.toast(t("cs.errEmpty")); return; }
    var now = new Date();
    var unsealDate = presetUnsealDate(selectedPreset, now);
    state.current = {
      text: text,
      createdKey: daily.todayKey(now),
      unsealKey: daily.todayKey(unsealDate),
      presetKey: selectedPreset,
      opened: false,
      openedKey: null
    };
    save();
    if (Quirky.analytics) Quirky.analytics.track("cs_seal", { preset: selectedPreset });
    render();
  }
  sealBtn.addEventListener("click", seal);

  // ---- Waiting / ready view ------------------------------------------------------
  function renderWaiting() {
    var cur = state.current;
    document.getElementById("cs-sealed-on").textContent = fmt(t("cs.sealedOn"), { date: formatDate(cur.createdKey) });
    document.getElementById("cs-opens-on").textContent = fmt(t("cs.opensOn"), { date: formatDate(cur.unsealKey) });

    var today = daily.todayKey();
    var ready = today >= cur.unsealKey;
    var countdownEl = document.getElementById("cs-countdown");
    var openBtn = document.getElementById("btn-open");
    countdownEl.classList.toggle("ready", ready);
    if (ready) {
      countdownEl.textContent = t("cs.readyBadge");
      openBtn.disabled = false;
    } else {
      countdownEl.textContent = fmt(t("cs.daysLeft"), { days: daysLabel(daysBetween(today, cur.unsealKey)) });
      openBtn.disabled = true;
    }
  }

  function openCapsule() {
    var cur = state.current;
    if (!cur || cur.opened) return;
    var today = daily.todayKey();
    if (today < cur.unsealKey) return;
    cur.opened = true;
    cur.openedKey = today;
    save();
    if (Quirky.analytics) Quirky.analytics.track("cs_open");
    render();
  }
  document.getElementById("btn-open").addEventListener("click", openCapsule);

  // ---- Opened view -----------------------------------------------------------------
  function renderOpened() {
    var cur = state.current;
    document.getElementById("cs-quote").textContent = cur.text;
    var n = daysBetween(cur.createdKey, cur.openedKey);
    document.getElementById("cs-opened-meta").textContent = n <= 0
      ? t("cs.openedToday")
      : fmt(t("cs.openedMeta"), { days: daysLabel(n), date: formatDate(cur.createdKey) });
    ui.mountNextUp(document.getElementById("view-open"), "../../", APP_ID);
  }

  function writeNew() {
    var cur = state.current;
    if (cur && cur.opened) {
      state.history.push({
        createdKey: cur.createdKey, unsealKey: cur.unsealKey, openedKey: cur.openedKey,
        waitDays: daysBetween(cur.createdKey, cur.openedKey)
      });
      while (state.history.length > HISTORY_MAX) state.history.shift();
    }
    state.current = null;
    save();
    textEl.value = "";
    selectedPreset = DEFAULT_PRESET;
    render();
  }
  document.getElementById("btn-write-new").addEventListener("click", writeNew);

  // ---- Render dispatch ------------------------------------------------------------
  function render() {
    var p = phase();
    document.getElementById("view-write").classList.toggle("hidden", p !== "write");
    document.getElementById("view-waiting").classList.toggle("hidden", p !== "waiting" && p !== "ready");
    document.getElementById("view-open").classList.toggle("hidden", p !== "opened");

    if (p === "write") { renderPresets(); renderCharCount(); }
    else if (p === "waiting" || p === "ready") renderWaiting();
    else if (p === "opened") renderOpened();
  }

  // ---- Help modal -----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("cs.helpTitle"),
      body: "<p>" + t("cs.help1") + "</p>" +
        "<p>" + t("cs.help2") + "</p>" +
        "<p>" + t("cs.help3") + "</p>" +
        "<p class='faint'>" + t("cs.helpFoot") + "</p>"
    });
  });

  // ---- Stats modal ----------------------------------------------------------------
  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  function allOpenedWaits() {
    var list = state.history.map(function (h) { return h.waitDays; });
    if (state.current && state.current.opened) list.push(daysBetween(state.current.createdKey, state.current.openedKey));
    return list;
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var waits = allOpenedWaits();
    var longest = waits.length ? Math.max.apply(null, waits) : null;
    var avg = waits.length ? Math.round(waits.reduce(function (a, b) { return a + b; }, 0) / waits.length) : null;
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(waits.length, t("cs.statOpened")),
        statBox(longest === null ? t("cs.statNone") : longest, t("cs.statLongestWait")),
        statBox(avg === null ? t("cs.statNone") : avg, t("cs.statAvgWait"))
      ])
    ]);
    ui.modal({ title: t("cs.statsTitle"), body: body });
  });

  // ---- Share ------------------------------------------------------------------------
  document.getElementById("btn-share").addEventListener("click", function () {
    var cur = state.current;
    var n = daysBetween(cur.createdKey, cur.openedKey);
    Quirky.share.shareResult({
      title: "Capsule",
      text: fmt(t("cs.shareText"), { brand: Quirky.config.BRAND, n: n }),
      url: Quirky.share.siteUrl("apps/capsule/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("cs_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    var cur = state.current;
    var n = daysBetween(cur.createdKey, cur.openedKey);
    Quirky.share.resultCard({
      accent: "#991b1b", emoji: "💌",
      kicker: t("cs.cardKicker"),
      title: t("cs.cardTitle"),
      subtitle: fmt(t("cs.cardSubtitle"), { n: n }),
      chips: [],
      file: "quirky-capsule-" + cur.openedKey
    });
    if (Quirky.analytics) Quirky.analytics.track("cs_card");
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("cs_start");
})();
