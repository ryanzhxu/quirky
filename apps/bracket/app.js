/* Quirky — Bracket. Pick a themed 8-item set, vote your way through
   Quarterfinals -> Semifinals -> Final, one round unlocking per real
   calendar day, until a champion is crowned (GAME_IDEAS.md #30).

   No crowd data, by design, not by workaround: GAME_IDEAS.md's own spec
   asks for a comparison against "the aggregate crowd vote," which
   AUTOPILOT.md's standing rule forbids (no new backend). Unlike the Tier
   List/Streakline/Runway cluster, this needed no one-time "cite something
   real instead" fix, because the actual game here never needed a crowd
   number in the first place: you vote through your OWN bracket to your OWN
   champion, and the shareable moment is that result, not a comparison to
   anyone else's pick. See data/bracket.js's header for the full reasoning
   and the "8 items / 3 rounds" scope decision.

   No common/daily.js seeding for content, same note AUTOPILOT.md gives
   Capsule: a bracket's pairing is shuffled fresh with Math.random() at
   creation (not date-seeded), since there is no puzzle-correctness
   invariant to prove and forcing determinism here would only make every
   player's bracket identical, which is not the point. daily.todayKey() is
   still used, but purely as a DST-safe local-date-string utility for the
   round-gating arithmetic, exactly the role it plays in apps/capsule.

   Round gating: state.current.roundUnlockKey is a date key. The current
   round is votable once today's date key is >= it. Locking in a round
   either sets it to TOMORROW's key (more rounds remain) or sets
   championKey (this was the Final) - so "waiting" is only ever shown for
   literally one calendar day, which is why the waiting copy can safely say
   "tomorrow" as a fixed string rather than a computed countdown.

   No markDailyDone()/recordResult() call, matching apps/capsule's own
   precedent (also true of apps/wrapped/apps/glowup/apps/quiz): this is not
   a daily puzzle and a bracket vote is not a win/loss. */
(function () {
  "use strict";
  var ui = Quirky.ui, daily = Quirky.daily, storage = Quirky.storage, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }
  function loc() { return (Quirky.i18n && Quirky.i18n.current) || "en"; }

  Quirky.ui.initChrome({ root: "../../", app: "Bracket", accent: "#c2410c" });

  var APP_ID = "bracket";
  var DATA = Quirky.data.bracket;
  var HISTORY_MAX = 50;
  var ROUND_KEYS = ["roundQuarter", "roundSemi", "roundFinal"];

  // ---- Date helpers (local-date-string based, DST-safe, same pattern as apps/capsule) --
  function parseKey(key) {
    var p = key.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function daysBetween(keyA, keyB) {
    return Math.round((parseKey(keyB) - parseKey(keyA)) / 86400000);
  }
  function addDaysKey(key, n) {
    var d = parseKey(key);
    d.setDate(d.getDate() + n);
    return daily.todayKey(d);
  }

  // ---- Theme/item lookups ---------------------------------------------------
  function themeById(id) {
    var found = DATA.themes.filter(function (th) { return th.id === id; });
    return found[0] || null;
  }
  function itemOf(theme, itemId) {
    var found = theme.items.filter(function (it) { return it.id === itemId; });
    return found[0] || null;
  }
  function themeLabel(theme) { return theme.label[loc()] || theme.label.en; }
  function itemLabel(theme, itemId) {
    var item = itemOf(theme, itemId);
    return item.label[loc()] || item.label.en;
  }
  function itemEmoji(theme, itemId) { return itemOf(theme, itemId).emoji; }

  function shuffle(list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  // ---- State -----------------------------------------------------------------
  var state = storage.get("br:state", { current: null, history: [] });
  function save() { storage.set("br:state", state); }

  function currentRoundIndex(cur) {
    for (var r = 0; r < cur.winners.length; r++) {
      if (cur.winners[r].indexOf(null) !== -1) return r;
    }
    return cur.winners.length;
  }
  function matchupsForRound(cur, r) {
    var source = r === 0 ? cur.order : cur.winners[r - 1];
    var pairs = [];
    for (var i = 0; i < source.length; i += 2) pairs.push([source[i], source[i + 1]]);
    return pairs;
  }

  function phase() {
    if (!state.current) return "pick";
    if (state.current.championKey) return "champion";
    return (daily.todayKey() >= state.current.roundUnlockKey) ? "voting" : "waiting";
  }

  // ---- Pick-a-theme view -------------------------------------------------------
  function renderPick() {
    var host = document.getElementById("br-themes");
    host.innerHTML = "";
    DATA.themes.forEach(function (theme) {
      host.appendChild(el("div", { class: "br-theme-card" }, [
        el("div", { class: "br-theme-emoji", "aria-hidden": "true", text: theme.emoji }),
        el("div", { class: "br-theme-name", text: themeLabel(theme) }),
        el("button", {
          class: "btn btn-primary btn-sm", type: "button",
          text: t("br.themeStart"),
          onclick: function () { startBracket(theme.id); }
        })
      ]));
    });
  }

  function startBracket(themeId) {
    var theme = themeById(themeId);
    var order = shuffle(theme.items.map(function (it) { return it.id; }));
    var today = daily.todayKey();
    state.current = {
      themeId: themeId,
      order: order,
      winners: [[null, null, null, null], [null, null], [null]],
      roundUnlockKey: today,
      createdKey: today,
      championKey: null
    };
    save();
    if (Quirky.analytics) Quirky.analytics.track("br_start", { theme: themeId });
    render();
  }
  // ---- Voting view ------------------------------------------------------------
  var roundPicks = [];
  var roundPicksFor = -1;

  function renderVoting() {
    var cur = state.current;
    var theme = themeById(cur.themeId);
    var r = currentRoundIndex(cur);
    var matchups = matchupsForRound(cur, r);

    if (roundPicksFor !== r) {
      roundPicks = matchups.map(function () { return null; });
      roundPicksFor = r;
    }

    document.getElementById("br-round-title").textContent = t("br." + ROUND_KEYS[r]);

    var host = document.getElementById("br-matchups");
    host.innerHTML = "";
    matchups.forEach(function (pair, i) {
      host.appendChild(buildMatchupRow(theme, pair, i));
    });

    document.getElementById("btn-lock-round").disabled = roundPicks.indexOf(null) !== -1;
  }

  function buildMatchupRow(theme, pair, i) {
    function optBtn(itemId, side) {
      var picked = roundPicks[i];
      var btn = el("button", {
        class: "btn br-opt br-opt-" + side + (picked ? (picked === itemId ? " picked" : " not-picked") : ""),
        type: "button",
        "aria-pressed": String(picked === itemId),
        text: itemEmoji(theme, itemId) + "  " + itemLabel(theme, itemId),
        onclick: function () {
          roundPicks[i] = itemId;
          renderVoting();
        }
      });
      return btn;
    }
    return el("div", { class: "br-matchup" }, [
      optBtn(pair[0], "a"),
      el("span", { class: "br-vs", "aria-hidden": "true", text: "VS" }),
      optBtn(pair[1], "b")
    ]);
  }

  function lockRound() {
    var cur = state.current;
    if (roundPicks.indexOf(null) !== -1) return;
    var r = currentRoundIndex(cur);
    cur.winners[r] = roundPicks.slice();
    roundPicksFor = -1;
    var today = daily.todayKey();
    var wasFinal = r === cur.winners.length - 1;
    if (wasFinal) cur.championKey = today;
    else cur.roundUnlockKey = addDaysKey(today, 1);
    save();
    if (Quirky.analytics) Quirky.analytics.track("br_round_lock", { theme: cur.themeId, round: r, final: wasFinal });
    render();
  }
  document.getElementById("btn-lock-round").addEventListener("click", lockRound);

  // ---- Progress recap (shared by waiting + champion views) --------------------
  function renderProgress(host, cur, theme, upToRound) {
    host.innerHTML = "";
    for (var r = 0; r < upToRound; r++) {
      var winners = cur.winners[r];
      var line = winners.map(function (id) { return itemEmoji(theme, id) + " " + itemLabel(theme, id); }).join(", ");
      host.appendChild(el("p", { class: "br-progress-row" }, [
        el("span", { class: "br-progress-round", text: t("br." + ROUND_KEYS[r]) + ": " }),
        el("span", { text: line })
      ]));
    }
  }

  // ---- Waiting view -------------------------------------------------------------
  function renderWaiting() {
    var cur = state.current;
    var theme = themeById(cur.themeId);
    var r = currentRoundIndex(cur);
    document.getElementById("br-waiting-msg").textContent = fmt(t("br.waitingMsg"), { round: t("br." + ROUND_KEYS[r]) });
    renderProgress(document.getElementById("br-progress"), cur, theme, r);
  }

  // ---- Champion view --------------------------------------------------------------
  function renderChampion() {
    var cur = state.current;
    var theme = themeById(cur.themeId);
    var championId = cur.winners[cur.winners.length - 1][0];
    document.getElementById("br-champion-emoji").textContent = itemEmoji(theme, championId);
    document.getElementById("br-champion-name").textContent = itemLabel(theme, championId);
    document.getElementById("br-champion-sub").textContent = fmt(t("br.championSub"), { theme: themeLabel(theme) });
    renderProgress(document.getElementById("br-recap"), cur, theme, cur.winners.length);
    ui.mountNextUp(document.getElementById("view-champion"), "../../", APP_ID);
  }

  function startNew() {
    var cur = state.current;
    if (cur && cur.championKey) {
      state.history.push({
        themeId: cur.themeId,
        championId: cur.winners[cur.winners.length - 1][0],
        createdKey: cur.createdKey,
        championKey: cur.championKey,
        days: daysBetween(cur.createdKey, cur.championKey)
      });
      while (state.history.length > HISTORY_MAX) state.history.shift();
    }
    state.current = null;
    save();
    render();
  }
  document.getElementById("btn-start-new").addEventListener("click", startNew);

  // ---- Render dispatch ------------------------------------------------------------
  function render() {
    var p = phase();
    document.getElementById("view-pick").classList.toggle("hidden", p !== "pick");
    document.getElementById("view-voting").classList.toggle("hidden", p !== "voting");
    document.getElementById("view-waiting").classList.toggle("hidden", p !== "waiting");
    document.getElementById("view-champion").classList.toggle("hidden", p !== "champion");

    if (p === "pick") renderPick();
    else if (p === "voting") renderVoting();
    else if (p === "waiting") renderWaiting();
    else if (p === "champion") renderChampion();
  }

  // ---- Help modal -----------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("br.helpTitle"),
      body: "<p>" + t("br.help1") + "</p>" +
        "<p>" + t("br.help2") + "</p>" +
        "<p>" + t("br.help3") + "</p>" +
        "<p class='faint'>" + t("br.helpFoot") + "</p>"
    });
  });

  // ---- Stats modal ----------------------------------------------------------------
  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  function allCompletedDays() {
    var list = state.history.map(function (h) { return h.days; });
    if (state.current && state.current.championKey) list.push(daysBetween(state.current.createdKey, state.current.championKey));
    return list;
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var days = allCompletedDays();
    var fastest = days.length ? Math.min.apply(null, days) : null;
    var avg = days.length ? Math.round(days.reduce(function (a, b) { return a + b; }, 0) / days.length) : null;
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(days.length, t("br.statCompleted")),
        statBox(fastest === null ? t("br.statNone") : fastest, t("br.statFastest")),
        statBox(avg === null ? t("br.statNone") : avg, t("br.statAvg"))
      ])
    ]);
    ui.modal({ title: t("br.statsTitle"), body: body });
  });

  // ---- Share ------------------------------------------------------------------------
  document.getElementById("btn-share").addEventListener("click", function () {
    var cur = state.current;
    var theme = themeById(cur.themeId);
    var championId = cur.winners[cur.winners.length - 1][0];
    Quirky.share.shareResult({
      title: "Bracket",
      text: fmt(t("br.shareText"), { champion: itemEmoji(theme, championId) + " " + itemLabel(theme, championId), theme: themeLabel(theme), brand: Quirky.config.BRAND }),
      url: Quirky.share.siteUrl("apps/bracket/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("br_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    var cur = state.current;
    var theme = themeById(cur.themeId);
    var championId = cur.winners[cur.winners.length - 1][0];
    Quirky.share.resultCard({
      accent: "#c2410c", emoji: itemEmoji(theme, championId),
      kicker: t("br.cardKicker"),
      title: fmt(t("br.cardTitle"), { champion: itemLabel(theme, championId) }),
      subtitle: fmt(t("br.cardSubtitle"), { theme: themeLabel(theme), days: daysBetween(cur.createdKey, cur.championKey) }),
      chips: [],
      file: "quirky-bracket-" + cur.championKey
    });
    if (Quirky.analytics) Quirky.analytics.track("br_card");
  });

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("br_view");
})();
