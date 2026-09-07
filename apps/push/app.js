/* Push — a daily push-your-luck card game. 15-card deck, procedurally generated
   from the calendar date (no dataset). Flip for value, bank to lock it in,
   skulls wipe the pot but the run continues. The table closes after card 15 —
   any unbanked pot is lost. One run per day. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily, storage = Quirky.storage;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Push", accent: "#dc2626" });

  var APP_ID = "push";
  var TOTAL_CARDS = 15;
  var TOTAL_SKULLS = 3;
  var MAX_BANKS = 3;

  // ---- Deterministic deck generation ----------------------------------------
  // One rng stream, consumed in a fixed order: 12 values first, then skull
  // placement. Every client on the same calendar date builds the identical deck.
  function buildDeck() {
    var rng = daily.rngFor("push");
    var values = [];
    for (var i = 0; i < 12; i++) {
      values.push(10 * (2 + Math.floor(rng() * 9))); // 20..100, step 10
    }
    var skulls = pickSkullPositions(rng);
    var deck = [];
    var vi = 0;
    for (var p = 0; p < TOTAL_CARDS; p++) {
      if (skulls.indexOf(p) !== -1) deck.push({ type: "skull" });
      else { deck.push({ type: "value", value: values[vi] }); vi++; }
    }
    // Late-game bait: positions 11-15 (1-indexed) = index 10-14 pay 1.5x, rounded to nearest 10.
    for (var q = 10; q < TOTAL_CARDS; q++) {
      if (deck[q].type === "value") {
        deck[q].value = Math.round((deck[q].value * 1.5) / 10) * 10;
      }
    }
    return deck;
  }

  // Rejection-sample 3 distinct 0-indexed positions in [0,14] such that:
  // never index 0 or 1 (never card 1 or 2), at most one in index 2-6 (card 3-7),
  // never two adjacent. Bounded, deterministic given the rng stream.
  function pickSkullPositions(rng) {
    for (var attempt = 0; attempt < 200; attempt++) {
      var positions = [];
      var guard = 0;
      while (positions.length < 3 && guard < 60) {
        guard++;
        var p = Math.floor(rng() * TOTAL_CARDS);
        if (positions.indexOf(p) === -1) positions.push(p);
      }
      if (positions.length < 3) continue;
      positions.sort(function (a, b) { return a - b; });
      if (validSkullPositions(positions)) return positions;
    }
    return [3, 7, 11]; // deterministic fallback; satisfies all constraints
  }

  function validSkullPositions(pos) {
    if (pos[0] < 2) return false; // never card 1 or 2
    var mid = 0;
    for (var i = 0; i < pos.length; i++) { if (pos[i] >= 2 && pos[i] <= 6) mid++; } // card 3-7
    if (mid > 1) return false;
    for (var j = 1; j < pos.length; j++) { if (pos[j] - pos[j - 1] === 1) return false; }
    return true;
  }

  var deck = buildDeck();

  // ---- State ------------------------------------------------------------
  var todayKey = daily.todayKey();
  var state = storage.get("ph:state", null);
  function save() { storage.set("ph:state", state); }

  if (!state || state.date !== todayKey) {
    state = { date: todayKey, idx: 0, pot: 0, vault: 0, banksLeft: MAX_BANKS, trail: [], done: false };
    save(); // persist the discard immediately, so a stale/rolled-over entry never lingers
  }

  // ---- Reveal / counterfactual stats -----------------------------------
  // lostToSkulls: total pot value wiped across every skull hit this run.
  // leftOnTable: the pot value that was still unbanked when the table closed.
  // nearMiss: true if any bank was immediately followed by a skull flip.
  function computeReveal() {
    var runningPot = 0, lostToSkulls = 0, skullsHit = 0;
    state.trail.forEach(function (ev) {
      if (ev.t === "v") runningPot += ev.v;
      else if (ev.t === "s") { lostToSkulls += runningPot; runningPot = 0; skullsHit++; }
      else if (ev.t === "b") { runningPot = 0; }
    });
    var nearMiss = false;
    for (var i = 0; i < state.trail.length - 1; i++) {
      if (state.trail[i].t === "b" && state.trail[i + 1].t === "s") { nearMiss = true; break; }
    }
    return { leftOnTable: state.pot, lostToSkulls: lostToSkulls, nearMiss: nearMiss, skullsHit: skullsHit };
  }

  // ---- Custom lifetime stats (ph:stats) ----------------------------------
  function loadPushStats() {
    return storage.get("ph:stats", { played: 0, best: 0, totalVault: 0, skullsHit: 0, nearMisses: 0, leftOnTableLifetime: 0, lostToGreedLifetime: 0 });
  }
  function updatePushStats(reveal) {
    var s = loadPushStats();
    s.played++;
    s.totalVault += state.vault;
    if (state.vault > s.best) s.best = state.vault;
    s.skullsHit += reveal.skullsHit;
    if (reveal.nearMiss) s.nearMisses++;
    s.leftOnTableLifetime += reveal.leftOnTable;
    s.lostToGreedLifetime += reveal.lostToSkulls;
    storage.set("ph:stats", s);
    return s;
  }

  // ---- Actions ------------------------------------------------------------
  function flip() {
    if (state.done || state.idx >= TOTAL_CARDS) return;
    var card = deck[state.idx];
    var flippedIdx = state.idx;
    state.idx++;
    var isSkull = card.type === "skull";
    if (card.type === "value") {
      state.pot += card.value;
      state.trail.push({ t: "v", v: card.value });
    } else {
      state.pot = 0;
      state.trail.push({ t: "s" });
      try { navigator.vibrate && navigator.vibrate(180); } catch (e) { /* ignore */ }
    }
    if (state.idx >= TOTAL_CARDS) finishRun();
    save();
    render();
    var justFlipped = document.querySelector('.ph-card[data-idx="' + flippedIdx + '"]');
    if (justFlipped) {
      justFlipped.classList.add("ph-flip-in");
      if (isSkull) justFlipped.classList.add("ph-shake");
    }
  }

  function bank() {
    if (state.done) return;
    if (state.pot === 0 || state.banksLeft === 0) return;
    state.trail.push({ t: "b", amt: state.pot });
    state.vault += state.pot;
    state.pot = 0;
    state.banksLeft--;
    save();
    render();
  }

  function finishRun() {
    state.done = true;
    var reveal = computeReveal();
    state.reveal = reveal;
    state.verdictPick = daily.hashString(JSON.stringify(state.trail)) % 2;
    storage.recordResult(APP_ID, state.vault > 0, 1);
    storage.markDailyDone(APP_ID);
    updatePushStats(reveal);
    Quirky.analytics.track("ph_done", {
      vault: state.vault, banksUsed: MAX_BANKS - state.banksLeft,
      leftOnTable: reveal.leftOnTable, lostToSkulls: reveal.lostToSkulls,
      nearMiss: reveal.nearMiss, skullsHit: reveal.skullsHit
    });
    lbSubmit(state.vault);
  }

  // ---- Verdict quips ------------------------------------------------------
  function verdictInfo() {
    var r = state.reveal;
    if (!r) return null;
    if (r.nearMiss) return { cat: "nearMiss", keys: ["ph.verdictNearMiss1", "ph.verdictNearMiss2"], n: 0 };
    if (r.lostToSkulls > 150) return { cat: "skulls", keys: ["ph.verdictSkulls1", "ph.verdictSkulls2"], n: r.lostToSkulls };
    if (r.leftOnTable > 150) return { cat: "table", keys: ["ph.verdictTable1", "ph.verdictTable2"], n: r.leftOnTable };
    return { cat: "clean", keys: ["ph.verdictClean1", "ph.verdictClean2"], n: 0 };
  }
  function verdictText() {
    var info = verdictInfo();
    if (!info) return "";
    var key = info.keys[state.verdictPick] || info.keys[0];
    return t(key).replace("{n}", String(info.n));
  }

  // ---- Number tween (pot/vault ticking up) ---------------------------------
  function tweenNumber(elNode, from, to) {
    if (!elNode) return;
    if (from === to) { elNode.textContent = String(to); return; }
    var start = null, dur = 260;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var v = Math.round(from + (to - from) * p);
      elNode.textContent = String(v);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ---- Rendering ------------------------------------------------------------
  var lastPot = state.pot, lastVault = state.vault;

  function bankMarkersByIndex() {
    var markers = {};
    var flipCount = 0;
    state.trail.forEach(function (ev) {
      if (ev.t === "b") { markers[flipCount] = true; }
      else { flipCount++; }
    });
    return markers;
  }

  function renderDeck() {
    var wrap = document.getElementById("deck");
    wrap.innerHTML = "";
    var markers = bankMarkersByIndex();
    for (var p = 0; p < TOTAL_CARDS; p++) {
      if (markers[p]) wrap.appendChild(el("span", { class: "ph-marker", "aria-hidden": "true", text: "🏦" }));
      var flipped = p < state.idx;
      var isCurrent = p === state.idx && !state.done;
      if (flipped) {
        var card = deck[p];
        if (card.type === "skull") {
          wrap.appendChild(el("div", { class: "ph-card revealed skull", "data-idx": String(p) }, [
            el("span", { class: "ph-card-face", text: "💀" })
          ]));
        } else {
          wrap.appendChild(el("div", { class: "ph-card revealed value", "data-idx": String(p) }, [
            el("span", { class: "ph-card-face", text: String(card.value) })
          ]));
        }
      } else if (isCurrent) {
        wrap.appendChild(el("button", {
          class: "ph-card current", "data-idx": String(p),
          "aria-label": t("ph.flipAria").replace("{n}", String(p + 1)),
          onclick: flip
        }, [el("span", { class: "ph-card-face", text: "?" })]));
      } else {
        wrap.appendChild(el("div", { class: "ph-card back", "data-idx": String(p) }, [
          el("span", { class: "ph-card-face", text: "?" })
        ]));
      }
    }
  }

  function render() {
    document.getElementById("puzzle-no").textContent = t("ph.puzzleNo").replace("{n}", daily.dayNumber());

    tweenNumber(document.getElementById("pot-val"), lastPot, state.pot);
    tweenNumber(document.getElementById("vault-val"), lastVault, state.vault);
    lastPot = state.pot; lastVault = state.vault;
    document.getElementById("banks-val").textContent = String(state.banksLeft);

    renderDeck();

    var noBanks = state.banksLeft === 0 && !state.done && state.idx < TOTAL_CARDS;
    document.getElementById("no-banks-msg").classList.toggle("hidden", !noBanks);

    var bankBtn = document.getElementById("btn-bank");
    bankBtn.disabled = state.done || state.pot === 0 || state.banksLeft === 0;
    bankBtn.textContent = state.pot > 0
      ? t("ph.bankLabel").replace("{amt}", String(state.pot)).replace("{left}", String(state.banksLeft))
      : t("ph.bank");

    if (state.done) renderEnd();
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.reveal && state.reveal.nearMiss ? "🧠" : (state.vault > 0 ? "🃏" : "🌌");
    document.getElementById("end-title").textContent = t("ph.finalVault").replace("{n}", String(state.vault));
    document.getElementById("end-verdict").textContent = verdictText();
    document.getElementById("reveal-left").textContent = String(state.reveal ? state.reveal.leftOnTable : 0);
    document.getElementById("reveal-lost").textContent = String(state.reveal ? state.reveal.lostToSkulls : 0);
    document.getElementById("next-in").textContent = t("ph.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    return state.trail.map(function (ev) {
      if (ev.t === "v") return "💰";
      if (ev.t === "s") return "💀";
      return "🏦";
    }).join("");
  }

  function shareCard() {
    Quirky.share.resultCard({
      accent: "#dc2626",
      emoji: "🃏",
      kicker: "Push",
      title: String(state.vault),
      subtitle: "Push #" + daily.dayNumber(),
      grid: shareGrid(),
      chips: [verdictText()],
      file: "quirky-push"
    });
    Quirky.analytics.track("ph_card");
  }

  function share() {
    var head = "🃏 " + Quirky.config.BRAND + " Push #" + daily.dayNumber() + " — " + state.vault + " " + t("ph.banked");
    Quirky.share.shareResult({
      title: "Push",
      text: head + "\n" + shareGrid() + "\n" + verdictText(),
      url: Quirky.share.siteUrl("apps/push/index.html")
    });
    Quirky.analytics.track("ph_share");
  }

  // ---- Modals ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("ph.helpTitle"),
      body: "<p>" + t("ph.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("ph.help2") + "</li>" +
        "<li>" + t("ph.help3") + "</li>" +
        "<li>" + t("ph.help4") + "</li>" +
        "<li>" + t("ph.help5") + "</li>" +
        "</ul><p class='faint'>" + t("ph.helpFoot") + "</p>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = loadPushStats();
    var total = s.leftOnTableLifetime + s.lostToGreedLifetime;
    var pct = total > 0 ? Math.round(100 * s.lostToGreedLifetime / total) : 50;
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(s.played, t("ph.played")),
        statBox(s.best, t("ph.best")),
        statBox(s.totalVault, t("ph.totalBanked"))
      ]),
      el("div", { class: "ph-greed-wrap" }, [
        el("div", { class: "ph-greed-head" }, [
          el("span", { text: t("ph.chicken") }),
          el("span", { text: t("ph.greedTitle") }),
          el("span", { text: t("ph.gambler") })
        ]),
        el("div", { class: "ph-greed-bar" }, [
          el("div", { class: "ph-greed-marker", style: "left:" + pct + "%" })
        ])
      ])
    ]);
    ui.modal({ title: t("ph.statsTitle"), body: body });
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }

  // ---- Keyboard shortcuts: F = flip, B = bank --------------------------------
  document.addEventListener("keydown", function (e) {
    if (state.done) return;
    var k = e.key.toLowerCase();
    if (k === "f") flip();
    else if (k === "b") bank();
  });

  document.getElementById("btn-bank").addEventListener("click", bank);

  document.addEventListener("quirky:languagechange", function () { render(); });
  render();
  Quirky.analytics.track("ph_start");

  // ---- Leaderboard --------------------------------------------------------
  // Submits the run's final vault to /leaderboard (validated server-side, see
  // functions/leaderboard.js). No account: a locally-stored nickname is asked
  // for once via a modal (Quirky.ui.modal), then reused silently. Every fetch
  // degrades to a no-op on failure (offline, file://, no live Functions
  // runtime) — never throws.
  function lbFormatScore(score) { return String(score); }

  function lbPromptNickname(onDone) {
    var input = el("input", {
      class: "field", type: "text", maxlength: "16", autocomplete: "off",
      placeholder: t("lb.nickPlaceholder"), "aria-label": t("lb.nickPlaceholder")
    });
    var err = el("p", { class: "faint", style: "color:var(--bad);min-height:1.2em;margin:6px 0 0" });
    var submitBtn = el("button", { class: "btn btn-primary btn-block", text: t("lb.nickSubmit") });
    var body = el("div", {}, [el("p", { class: "dim", text: t("lb.nickBody") }), input, err]);
    var m = ui.modal({ title: t("lb.nickTitle"), body: body, actions: [submitBtn] });
    setTimeout(function () { input.focus(); }, 30);
    function trySubmit() {
      var name = input.value.trim().slice(0, 16);
      if (!name) { err.textContent = t("lb.nickError"); return; }
      Quirky.storage.set("nickname", name);
      m.close();
      onDone(name);
    }
    submitBtn.addEventListener("click", trySubmit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") trySubmit(); });
  }

  function lbSend(nick, score) {
    fetch("/leaderboard", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ app: APP_ID, nick: nick, score: score })
    }).then(function (r) { return r.json(); }).then(function (data) {
      Quirky.ui.toast(data && data.ok ? t("lb.submitOk") : t("lb.submitErr"));
    }).catch(function () { /* offline / file:// / Functions not running */ });
  }

  function lbSubmit(score) {
    if (Quirky.storage && Quirky.storage.get("qa", false)) return; // testing traffic, never counted
    var nick = Quirky.storage.get("nickname", null);
    if (nick) lbSend(nick, score);
    else lbPromptNickname(function (name) { lbSend(name, score); });
  }

  function lbRenderList(container, list) {
    container.innerHTML = "";
    if (!list || !list.length) { container.appendChild(el("p", { class: "faint", text: t("lb.empty") })); return; }
    list.forEach(function (row, i) {
      container.appendChild(el("div", {
        style: "display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid var(--border)"
      }, [
        el("span", { style: "min-width:22px;color:var(--text-faint);font-weight:700", text: "#" + (i + 1) }),
        el("span", { style: "flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", text: row.nick }),
        el("span", { class: "dim", style: "font-size:.8rem", text: row.region || "" }),
        el("span", { style: "font-weight:800", text: lbFormatScore(row.score) })
      ]));
    });
  }

  function lbOpen() {
    var todayWrap = el("div", {}, [el("p", { class: "faint", text: "…" })]);
    var allWrap = el("div", {}, [el("p", { class: "faint", text: "…" })]);
    var body = el("div", {}, [
      el("h3", { style: "margin:0 0 6px;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text-dim)", text: t("lb.today") }),
      todayWrap,
      el("h3", { style: "margin:18px 0 6px;font-size:.85rem;letter-spacing:.04em;text-transform:uppercase;color:var(--text-dim)", text: t("lb.allTime") }),
      allWrap
    ]);
    ui.modal({ title: t("lb.title"), body: body });
    fetch("/leaderboard?app=" + APP_ID).then(function (r) { return r.json(); }).then(function (data) {
      if (!data || !data.ok) throw new Error("bad response");
      lbRenderList(todayWrap, data.today);
      lbRenderList(allWrap, data.allTime);
    }).catch(function () {
      todayWrap.innerHTML = ""; allWrap.innerHTML = "";
      todayWrap.appendChild(el("p", { class: "faint", text: t("lb.loadError") }));
      allWrap.appendChild(el("p", { class: "faint", text: t("lb.loadError") }));
    });
  }

  var headBtns = document.querySelector(".head-btns");
  if (headBtns) {
    headBtns.appendChild(el("button", {
      class: "btn btn-ghost icon-btn", "aria-label": t("lb.viewBtn"), text: "🏆", onclick: lbOpen
    }));
  }
})();
