/* Quirky — Would You Rather. One dilemma a day, two options, no score.

   No recordResult() here on purpose: this app has no win condition and no
   guess count, and Wrapped sums stats:*.dist[0] across every DAILY_APPS id
   for its "first-try wins" headline — a fabricated recordResult(true, 1)
   call would inflate that the day this app is registered. markDailyDone()
   still fires, so the cross-app streak works immediately.

   No live crowd percentage: functions/track.js's own header says the
   free-tier KV write budget already caps out around 250-450 visits/day.
   Doubling writes for a vote tally is not this app's to spend, and a
   screenshot strips any "not a real stat" label anyway — so `lean` is an
   editorial hunch, never a measurement, and a real number may only appear
   attributed via {est, source} together (see data/wyr.js's header). */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "../../", app: "Would You Rather", accent: "#eab308" });

  var daily = Quirky.daily, storage = Quirky.storage, ui = Quirky.ui;
  var APP_ID = "wyr";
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

  // --- today's dilemma ------------------------------------------------------
  var LIST = Quirky.data.wyr;
  var todayKey = daily.todayKey();
  var day = daily.dayNumber();
  var entry = daily.pickDaily(LIST, "wyr");

  function optText(side) { return entry[side][loc()].text || entry[side].en.text; }
  function optCase(side) { return entry[side][loc()].case || entry[side].en.case; }
  function optEmoji(side) { return entry[side].e; }
  function otherSide(side) { return side === "a" ? "b" : "a"; }

  // --- state ------------------------------------------------------------
  var state = storage.get("wyr:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, id: entry.id, pick: null, ts: null };
  }
  function save() { storage.set("wyr:state", state); }

  function logPick(pick) {
    var log = storage.get("wyr:log", []);
    log.push({ d: day, id: entry.id, pick: pick });
    while (log.length > LOG_MAX) log.shift();
    storage.set("wyr:log", log);
    return log;
  }

  // --- friend query param (?p=<day><a|b>) --------------------------------
  var friendPick = null, friendStale = false;
  (function parseFriend() {
    var m = /^(\d+)([ab])$/.exec((location.search.match(/[?&]p=([^&]*)/) || [])[1] || "");
    if (!m) return;
    var fDay = parseInt(m[1], 10);
    if (fDay === day) friendPick = m[2];
    else friendStale = true;
  })();

  // --- choose screen ------------------------------------------------------
  var elPuzzleNo = document.getElementById("puzzle-no");
  var elFriendBanner = document.getElementById("friend-banner");
  var elStem = document.getElementById("stem");
  var elOptA = document.getElementById("opt-a");
  var elOptB = document.getElementById("opt-b");
  var elReveal = document.getElementById("reveal");

  function renderChoose() {
    elPuzzleNo.textContent = fmt(t("wy.puzzleNo", "Would You Rather #{n}"), { n: day });
    elStem.textContent = entry.stem[loc()] || entry.stem.en;

    [["a", elOptA], ["b", elOptB]].forEach(function (pair) {
      var side = pair[0], el = pair[1];
      el.textContent = optEmoji(side) + "  " + optText(side);
      el.className = "wy-opt wy-opt-" + side;
      el.disabled = false;
      el.setAttribute("aria-pressed", "false");
    });

    elFriendBanner.hidden = !(friendPick && !state.pick);
    if (!elFriendBanner.hidden) {
      elFriendBanner.textContent = t("wy.friendWaiting", "A friend already picked. Choose first — then see if you match.");
    } else if (friendStale && !state.pick) {
      Quirky.log && Quirky.log.warn("wyr", "stale friend link", { day: day });
    }
  }

  function pick(side) {
    if (state.pick) return;
    state.pick = side;
    state.ts = Date.now();
    save();
    logPick(side);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("wyr_done", { id: entry.id, pick: side });
    render();
  }

  elOptA.addEventListener("click", function () { pick("a"); });
  elOptB.addEventListener("click", function () { pick("b"); });

  // --- reveal screen --------------------------------------------------------
  function historyStat() {
    var log = storage.get("wyr:log", []);
    var byId = {};
    LIST.forEach(function (e) { byId[e.id] = e; });
    var eligible = [], matches = 0;
    log.forEach(function (row) {
      var e = byId[row.id];
      if (!e || e.lean === "split") return;
      eligible.push(row);
      if (row.pick === e.lean) matches++;
    });
    return { eligible: eligible, matches: matches, log: log, byId: byId };
  }

  function renderReveal() {
    var side = state.pick;

    [["a", elOptA], ["b", elOptB]].forEach(function (pair) {
      var s = pair[0], el = pair[1];
      el.disabled = true;
      el.setAttribute("aria-pressed", s === side ? "true" : "false");
      el.classList.remove("picked-a", "picked-b", "not-picked");
      el.classList.add(s === side ? "picked-" + s : "not-picked");
    });

    elReveal.hidden = false;
    document.getElementById("reveal-verdict").textContent =
      fmt(t("wy.picked", "You picked {opt}"), { opt: optEmoji(side) + " " + optText(side) });

    document.getElementById("case-a").textContent =
      fmt(t("wy.caseFor", "The case for {opt}"), { opt: optEmoji("a") + " " + optText("a") }) + " — " + optCase("a");
    document.getElementById("case-b").textContent =
      fmt(t("wy.caseFor", "The case for {opt}"), { opt: optEmoji("b") + " " + optText("b") }) + " — " + optCase("b");

    var leanLine = document.getElementById("lean-line");
    if (entry.lean === "split") {
      leanLine.textContent = t("wy.leanSplit", "Our hunch: this one genuinely splits the room.");
    } else {
      leanLine.textContent = fmt(t("wy.leanTo", "Our hunch: most people go {opt}."),
        { opt: optEmoji(entry.lean) + " " + optText(entry.lean) });
    }
    document.getElementById("lean-note").textContent =
      t("wy.leanNote", "That's our editorial guess, not a live vote count — Quirky doesn't tally answers.");

    var sourceLine = document.getElementById("source-line");
    if (entry.est != null && entry.source) {
      sourceLine.hidden = false;
      sourceLine.textContent = fmt(t("wy.sourceLine", "{source}: {est}% said {opt}."),
        { source: entry.source, est: entry.est, opt: optEmoji(entry.lean) + " " + optText(entry.lean) });
    } else {
      sourceLine.hidden = true;
    }

    var stat = historyStat();
    var historyBlock = document.getElementById("history-block");
    if (stat.eligible.length >= 3) {
      historyBlock.hidden = false;
      document.getElementById("history-title").textContent = t("wy.historyTitle", "Your last few sides");
      document.getElementById("history-strip").textContent = stat.log.slice(-10).map(function (row) {
        var e = stat.byId[row.id];
        return e ? e[row.pick].e : "•";
      }).join(" ");
      document.getElementById("hunch-stat").textContent = fmt(
        t("wy.hunchStat", "You've sided with our hunch {n} of your last {d}."),
        { n: stat.matches, d: stat.eligible.length });
    } else {
      historyBlock.hidden = true;
    }

    var friendResult = document.getElementById("friend-result");
    if (friendPick) {
      friendResult.hidden = false;
      friendResult.textContent = friendPick === side
        ? fmt(t("wy.friendAgree", "Your friend picked {opt} too — you two agree 🤝"), { opt: optEmoji(friendPick) + " " + optText(friendPick) })
        : fmt(t("wy.friendDisagree", "Your friend picked {opt} — you two disagree 🙃"), { opt: optEmoji(friendPick) + " " + optText(friendPick) });
    } else {
      friendResult.hidden = true;
    }
  }

  // --- share ------------------------------------------------------------
  function shareText() {
    return fmt(t("wy.shareText", "🤔 {brand} Would You Rather #{n}\n{stem}\n👉 I picked: {opt}\n\nYou?"), {
      brand: Quirky.config.BRAND,
      n: day,
      stem: entry.stem[loc()] || entry.stem.en,
      opt: optEmoji(state.pick) + " " + optText(state.pick)
    });
  }

  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Would You Rather",
      text: shareText(),
      url: Quirky.share.siteUrl("apps/wyr/index.html") + "?p=" + day + state.pick
    });
    Quirky.analytics.track("wyr_share");
  });

  document.getElementById("btn-card").addEventListener("click", function () {
    var picked = { e: optEmoji(state.pick), text: optText(state.pick) };
    var other = { e: optEmoji(otherSide(state.pick)), text: optText(otherSide(state.pick)) };
    Quirky.share.resultCard({
      accent: "#eab308",
      emoji: picked.e,
      kicker: fmt(t("wy.cardKicker", "Would You Rather #{n}"), { n: day }),
      title: entry.stem[loc()] || entry.stem.en,
      subtitle: fmt(t("wy.cardPicked", "I picked: {opt}"), { opt: picked.e + " " + picked.text }),
      chips: [picked.e + " " + picked.text, other.e + " " + other.text],
      file: "quirky-wyr-" + day
    });
    Quirky.analytics.track("wyr_card");
  });

  // --- help + tips --------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("wy.helpTitle", "How to play"),
      body: "<p>" + t("wy.help1", "One dilemma a day. Two options. Tap the one you'd actually pick.") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("wy.help2", "There is no right answer and no score — the point is the argument you start after.") + "</li>" +
        "<li>" + t("wy.help3", "Once you pick, it's locked for the day. Everyone in the world gets the same dilemma.") + "</li>" +
        "</ul><p class='faint'>" + t("wy.helpFoot", "Same question for everyone, every day.") + "</p>"
    });
  });

  function renderTips() {
    document.getElementById("tips-title").textContent = t("wy.tipsTitle", "How to argue about it");
    document.getElementById("tip-1").textContent = t("wy.tip1", "Answer with what you'd actually do, not what sounds good. The interesting splits come from honesty.");
    document.getElementById("tip-2").textContent = t("wy.tip2", "Send it before you say which side you took. Watching someone commit first is the whole game.");
    document.getElementById("tip-3").textContent = t("wy.tip3", "Quirky doesn't count votes, so the only crowd split you'll ever see is your own group chat's.");
  }

  // --- render ---------------------------------------------------------------
  function render() {
    renderChoose();
    if (state.pick) renderReveal();
    else elReveal.hidden = true;
    renderTips();
  }

  document.addEventListener("quirky:languagechange", render);
  render();
})();
