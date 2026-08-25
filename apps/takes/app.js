/* Takes — daily tier list, no correct answer. Eight items, five tiers
   (S / A / B / C / 💀), a share card, and a friend challenge link.
   Requires: link.js (Quirky.tierChallenge), data/takes.js (Quirky.data.takes). */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily, tc = Quirky.tierChallenge;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Takes", accent: "#ec4899" });

  var APP_ID = "takes";
  var TIER_NAMES = ["S", "A", "B", "C", "💀"];
  var TIER_COLORS = ["#f87171", "#fb923c", "#facc15", "#38bdf8", "#94a3b8"];
  var LIST = Quirky.data.takes;

  function curLang() {
    var l = document.documentElement.getAttribute("data-lang");
    return (Quirky.i18n && Quirky.i18n.SUPPORTED.indexOf(l) !== -1) ? l : "en";
  }

  function arraysEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  var todayKey = daily.todayKey();
  var todayDayNumber = daily.dayNumber();

  var state = Quirky.storage.get("tk:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, tiers: null, locked: false, challenge: null, compared: null };
  }
  var stats = Quirky.storage.get("tk:stats", {
    played: 0, challengesSent: 0, challengesReceived: 0, bestMatch: null, worstMatch: null
  });

  function saveState() { Quirky.storage.set("tk:state", state); }
  function saveStats() { Quirky.storage.set("tk:stats", stats); }

  // ---- board resolution -----------------------------------------------------
  // A v2 link carries the board's index, so resolution never depends on the
  // pool's length: that is the whole point of v2 (see link.js). Only fall
  // back to the day-based pick for a v1 link or for our own daily.
  function boardForDay(day, idx) {
    if (idx !== null && idx !== undefined && LIST[idx]) return LIST[idx];
    if (day === todayDayNumber) return daily.pickDaily(LIST, "takes");
    return daily.pickDaily(LIST, "takes", tc.dateForDay(day));
  }
  // Index of today's own board, so a link we build can carry it.
  var todayIdx = LIST.indexOf(daily.pickDaily(LIST, "takes"));

  // ---- process an incoming challenge link, if any ---------------------------
  // Must run before ctx/board are resolved below, since it can change both.
  (function processChallengeParam() {
    var raw = tc.fromLocation();
    if (raw === null) return;
    tc.clearFromLocation();
    var decoded = tc.decode(raw);
    if (!decoded) { ui.toast(t("tk.badLink")); return; }

    var priorChallenge = state.challenge;
    var priorDay = priorChallenge ? priorChallenge.day : todayDayNumber;
    var priorLocale = priorChallenge ? priorChallenge.locale : curLang();

    // Opening a link that is byte-for-byte the board you already locked
    // yourself (same day, same locale, same tiers) — just show your own
    // board, don't turn it into a "challenge" to compare against yourself.
    if (state.locked && state.tiers && priorDay === decoded.day && priorLocale === decoded.locale &&
        arraysEqual(state.tiers, decoded.tiers)) {
      ui.toast(t("tk.ownLink"));
      return;
    }

    var sameContext = (priorDay === decoded.day && priorLocale === decoded.locale);
    state.challenge = { code: raw, day: decoded.day, idx: decoded.idx, locale: decoded.locale };
    state.compared = null;
    if (!sameContext) {
      // Different board than whatever you had — must rank it blind.
      state.tiers = null;
      state.locked = false;
    }
    // else: you already locked THIS exact board organically — leave your
    // tiers/locked as-is, the reveal happens immediately once rendered.
    saveState();
    stats.challengesReceived++;
    saveStats();
  })();

  // ---- effective board context for this session ------------------------------
  // state.challenge.idx is undefined for a session saved before v2.
  var ctx = state.challenge
    ? { day: state.challenge.day,
        idx: state.challenge.idx === undefined ? null : state.challenge.idx,
        locale: state.challenge.locale }
    : { day: todayDayNumber, idx: todayIdx, locale: curLang() };
  var board = boardForDay(ctx.day, ctx.idx);
  // Normalize: a v1 challenge resolves by day and carries no index, but any
  // link WE build must carry a real one, never a null.
  if (ctx.idx === null || !LIST[ctx.idx]) ctx.idx = LIST.indexOf(board);
  var entry = board[ctx.locale] || board.en;
  var ITEMS = entry.items; // canonical order — index is the challenge-link identity

  if (state.tiers === null) {
    state.tiers = [];
    for (var _i = 0; _i < ITEMS.length; _i++) state.tiers.push(null);
    saveState();
  }

  // Visual tray/board order only — never touches the canonical indices above.
  var displayOrder = daily.seededShuffle(
    ITEMS.map(function (_, i) { return i; }),
    daily.hashString("tk:" + todayKey)
  );

  var selected = null; // selected item index, or null

  // ---- rendering --------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("tk.puzzleNo").replace("{n}", String(ctx.day));
    document.getElementById("tk-prompt").textContent = entry.prompt;

    var noteEl = document.getElementById("locale-note");
    if (state.challenge && ctx.locale !== curLang()) {
      var nativeName = (Quirky.i18n && Quirky.i18n.NATIVE[ctx.locale]) || ctx.locale;
      noteEl.textContent = t("tk.localeNote").replace("{locale}", nativeName);
      noteEl.classList.remove("hidden");
    } else {
      noteEl.classList.add("hidden");
    }

    document.querySelectorAll(".tk-tier-chips").forEach(function (row) { row.innerHTML = ""; });
    displayOrder.forEach(function (idx) {
      var tier = state.tiers[idx];
      if (tier === null) return;
      var row = document.querySelector('.tk-tier-chips[data-tier="' + tier + '"]');
      if (row) row.appendChild(chipEl(idx));
    });

    var trayChips = document.getElementById("tk-tray-chips");
    trayChips.innerHTML = "";
    var trayIdx = displayOrder.filter(function (idx) { return state.tiers[idx] === null; });
    trayIdx.forEach(function (idx) { trayChips.appendChild(chipEl(idx)); });

    document.getElementById("tk-tray-hint").classList.toggle("hidden", state.locked);
    document.getElementById("tk-tray").classList.toggle("hidden", state.locked);

    var lockBtn = document.getElementById("btn-lock");
    lockBtn.disabled = state.locked || trayIdx.length > 0;
    lockBtn.classList.toggle("hidden", state.locked);

    if (state.locked) renderEnd();
    else document.getElementById("endgame").classList.add("hidden");
  }

  function chipEl(idx) {
    var it = ITEMS[idx];
    return el("div", {
      class: "tk-chip" + (selected === idx ? " sel" : ""),
      "data-idx": String(idx),
      draggable: "true",
      role: "button",
      tabindex: state.locked ? "-1" : "0",
      "aria-label": it.l
    }, [
      el("span", { class: "tk-chip-e", text: it.e, "aria-hidden": "true" }),
      el("span", { class: "tk-chip-l", text: it.l })
    ]);
  }

  // ---- interaction: tap-to-select-then-tap-a-tier, plus HTML5 drag ------------
  var boardEl = document.getElementById("tk-board");
  var trayEl = document.getElementById("tk-tray");

  function placeChip(idx, tier) { // tier: 0-4, or null for "back to tray"
    if (state.locked) return;
    state.tiers[idx] = tier;
    saveState();
    render();
  }

  // Tap resolution, in priority order. A tier fills up with chips as you rank,
  // so a tap aimed at the row usually LANDS on a chip — placing the held chip
  // must win over re-selecting, or the game gets harder to use the more you
  // play it. Tapping the held chip itself still deselects.
  boardEl.addEventListener("click", function (e) {
    if (state.locked) return;
    var chipNode = e.target.closest(".tk-chip");
    var chipIdx = chipNode ? parseInt(chipNode.getAttribute("data-idx"), 10) : null;
    if (chipIdx !== null && chipIdx === selected) { selected = null; render(); return; }

    var tierNode = e.target.closest(".tk-tier");
    if (tierNode && selected !== null) {
      var tier = parseInt(tierNode.getAttribute("data-tier"), 10);
      var moving = selected;
      selected = null;
      placeChip(moving, tier);
      return;
    }
    if (chipIdx !== null) { selected = chipIdx; render(); }
  });

  trayEl.addEventListener("click", function (e) {
    if (state.locked) return;
    var chipNode = e.target.closest(".tk-chip");
    var chipIdx = chipNode ? parseInt(chipNode.getAttribute("data-idx"), 10) : null;
    if (chipIdx !== null && chipIdx === selected) { selected = null; render(); return; }

    // Returning a ranked chip to the tray beats re-selecting; but if the held
    // chip is already in the tray, tapping another tray chip just switches.
    if (selected !== null && state.tiers[selected] !== null) {
      var back = selected;
      selected = null;
      placeChip(back, null);
      return;
    }
    if (chipIdx !== null) { selected = chipIdx; render(); }
  });

  // Keyboard: Enter/Space on a focused chip acts like a tap on it.
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var focused = document.activeElement;
    var chipNode = focused && focused.closest && focused.closest(".tk-chip");
    if (chipNode) { e.preventDefault(); chipNode.click(); }
  });

  function onDragStart(e) {
    if (state.locked) return;
    var chipNode = e.target.closest(".tk-chip");
    if (!chipNode) return;
    e.dataTransfer.setData("text/plain", chipNode.getAttribute("data-idx"));
    e.dataTransfer.effectAllowed = "move";
  }
  function onDragOver(e) { e.preventDefault(); }
  function dropAt(e, tier) {
    e.preventDefault();
    if (state.locked) return;
    var idxStr = e.dataTransfer.getData("text/plain");
    if (idxStr === "") return;
    selected = null;
    placeChip(parseInt(idxStr, 10), tier);
  }
  boardEl.addEventListener("dragstart", onDragStart);
  boardEl.addEventListener("dragover", onDragOver);
  boardEl.addEventListener("drop", function (e) {
    var tierNode = e.target.closest(".tk-tier");
    if (tierNode) dropAt(e, parseInt(tierNode.getAttribute("data-tier"), 10));
  });
  trayEl.addEventListener("dragstart", onDragStart);
  trayEl.addEventListener("dragover", onDragOver);
  trayEl.addEventListener("drop", function (e) { dropAt(e, null); });

  // ---- lock -------------------------------------------------------------------
  document.getElementById("btn-lock").addEventListener("click", function () {
    if (state.locked || state.tiers.indexOf(null) !== -1) return;
    state.locked = true;
    selected = null;
    saveState();
    Quirky.storage.recordResult(APP_ID, true, 1);
    Quirky.storage.markDailyDone(APP_ID);
    stats.played++;
    saveStats();
    Quirky.analytics.track("tk_done", { day: ctx.day, locale: ctx.locale, hasChallenge: !!state.challenge });
    render();
  });

  // ---- comparison ---------------------------------------------------------------
  function computeComparison(yourTiers, theirTiers) {
    var diffs = yourTiers.map(function (y, i) { return Math.abs(y - theirTiers[i]); });
    var sum = diffs.reduce(function (a, b) { return a + b; }, 0);
    var pct = Math.round(100 * (1 - sum / 32));
    var maxDiff = Math.max.apply(null, diffs);
    var beefIdx = -1;
    diffs.forEach(function (d, i) {
      if (d !== maxDiff) return;
      // Ties break toward whichever the challenger (their board) ranked nearer S.
      if (beefIdx === -1 || theirTiers[i] < theirTiers[beefIdx]) beefIdx = i;
    });
    return { pct: pct, beefIdx: beefIdx, diffs: diffs };
  }

  function verdictKey(pct) {
    if (pct >= 90) return "tk.verdictSoulmates";
    if (pct >= 70) return "tk.verdictSolid";
    if (pct >= 50) return "tk.verdictWorkable";
    return "tk.verdictBad";
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-sub").textContent = entry.prompt;

    var compareEl = document.getElementById("tk-compare");
    var challengeBtn = document.getElementById("btn-challenge");

    if (state.challenge) {
      var decodedChallenge = tc.decode(state.challenge.code);
      var theirTiers = decodedChallenge ? decodedChallenge.tiers : null;
      if (theirTiers) {
        if (!state.compared) {
          var comp = computeComparison(state.tiers, theirTiers);
          state.compared = comp;
          saveState();
          Quirky.analytics.track("tk_compare", { pct: comp.pct, day: ctx.day, locale: ctx.locale });
          if (stats.bestMatch === null || comp.pct > stats.bestMatch) stats.bestMatch = comp.pct;
          if (stats.worstMatch === null || comp.pct < stats.worstMatch) stats.worstMatch = comp.pct;
          saveStats();
        }
        renderCompare(compareEl, state.tiers, theirTiers, state.compared);
        compareEl.classList.remove("hidden");
        challengeBtn.classList.add("hidden");
      }
    } else {
      compareEl.classList.add("hidden");
      challengeBtn.classList.remove("hidden");
    }
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function miniBoard(tiers, label) {
    var wrap = el("div", { class: "tk-mini" }, [el("div", { class: "tk-mini-label", text: label })]);
    TIER_NAMES.forEach(function (name, tier) {
      var row = el("div", { class: "tk-mini-row", style: "--tier-color:" + TIER_COLORS[tier] }, [
        el("span", { class: "tk-mini-tier", text: name })
      ]);
      var chips = el("span", { class: "tk-mini-chips" });
      ITEMS.forEach(function (it, idx) { if (tiers[idx] === tier) chips.appendChild(el("span", { text: it.e })); });
      row.appendChild(chips);
      wrap.appendChild(row);
    });
    return wrap;
  }

  function renderCompare(host, yourTiers, theirTiers, comp) {
    host.innerHTML = "";
    host.appendChild(el("div", { class: "tk-compare-pct", text: comp.pct + t("tk.pctMatch") }));
    host.appendChild(el("div", { class: "tk-compare-verdict", text: t(verdictKey(comp.pct)) }));
    host.appendChild(el("div", { class: "tk-compare-boards" }, [
      miniBoard(yourTiers, t("tk.you")),
      miniBoard(theirTiers, t("tk.them"))
    ]));
    var beef = ITEMS[comp.beefIdx];
    var beefLine = t("tk.beefLine")
      .replace("{emoji}", beef.e)
      .replace("{yourTier}", TIER_NAMES[yourTiers[comp.beefIdx]])
      .replace("{theirTier}", TIER_NAMES[theirTiers[comp.beefIdx]]);
    host.appendChild(el("div", { class: "tk-compare-beef", text: beefLine }));
  }

  // ---- share --------------------------------------------------------------------
  function buildChallengeUrl() {
    var base = Quirky.share.siteUrl("apps/takes/index.html");
    return tc.encodeUrl(base, { day: ctx.day, idx: ctx.idx, locale: ctx.locale, tiers: state.tiers });
  }

  function share() {
    var url = buildChallengeUrl();
    var text;
    if (state.compared) {
      text = t("tk.shareCompareText")
        .replace("{pct}", String(state.compared.pct))
        .replace("{n}", String(ctx.day))
        .replace("{emoji}", ITEMS[state.compared.beefIdx].e);
    } else {
      var sList = ITEMS.filter(function (_, i) { return state.tiers[i] === 0; }).map(function (it) { return it.e; }).join("");
      var dList = ITEMS.filter(function (_, i) { return state.tiers[i] === 4; }).map(function (it) { return it.e; }).join("");
      text = t("tk.shareSoloText")
        .replace("{n}", String(ctx.day))
        .replace("{prompt}", entry.prompt)
        .replace("{s}", sList || "—")
        .replace("{d}", dList || "—");
    }
    Quirky.share.shareResult({ title: "Takes", text: text, url: url });
    Quirky.analytics.track("tk_share", { compared: !!state.compared });
  }
  document.getElementById("btn-share").addEventListener("click", share);

  document.getElementById("btn-challenge").addEventListener("click", function () {
    share();
    stats.challengesSent++;
    saveStats();
  });

  // ---- share card — the tier board IS the poster, drawn from scratch --------------
  // (Deliberately does not use Quirky.share.makeCard's generic grid layout.)
  function shareCard() {
    var canvas = makeTakesCard();
    Quirky.share.previewCard(canvas, "quirky-takes.png");
    Quirky.analytics.track("tk_card");
  }
  document.getElementById("btn-card").addEventListener("click", shareCard);

  function roundRect(ctx2, x, y, w, h, r) {
    ctx2.beginPath();
    ctx2.moveTo(x + r, y);
    ctx2.arcTo(x + w, y, x + w, y + h, r);
    ctx2.arcTo(x + w, y + h, x, y + h, r);
    ctx2.arcTo(x, y + h, x, y, r);
    ctx2.arcTo(x, y, x + w, y, r);
    ctx2.closePath();
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function shade(hex, amt) { // amt -1..1, negative darkens
    var n = parseInt(hex.slice(1), 16);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))); }
    return "rgb(" + ch((n >> 16) & 255) + "," + ch((n >> 8) & 255) + "," + ch(n & 255) + ")";
  }
  function wrapLines(ctx2, text, maxW, maxLines) {
    var words = String(text).split(/\s+/);
    var lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx2.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
      if (lines.length >= maxLines) break;
    }
    if (line && lines.length < maxLines) lines.push(line);
    return lines;
  }
  // Centers a row of emoji within maxW, wrapping onto more lines as needed —
  // handles the "all 8 chips in one tier" case gracefully.
  function drawEmojiRow(ctx2, items, x0, y0, maxW, rowH) {
    if (!items.length) return;
    var fontSize = items.length <= 4 ? 78 : (items.length <= 6 ? 64 : 54);
    ctx2.font = fontSize + "px system-ui, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
    var gap = 18;
    var lines = [[]];
    var w = 0;
    items.forEach(function (it) {
      var ew = ctx2.measureText(it.e).width;
      if (w + ew + gap > maxW && lines[lines.length - 1].length) { lines.push([]); w = 0; }
      lines[lines.length - 1].push({ e: it.e, w: ew });
      w += ew + gap;
    });
    var lineH = fontSize + 16;
    var totalH = lines.length * lineH;
    var startY = y0 + Math.max(0, (rowH - totalH) / 2) + fontSize * 0.72;
    var prevAlign = ctx2.textAlign;
    ctx2.textAlign = "left";
    lines.forEach(function (line, li) {
      var lineW = line.reduce(function (s, c) { return s + c.w; }, 0) + gap * (line.length - 1);
      var cx = x0 + Math.max(0, (maxW - lineW) / 2);
      var ly = startY + li * lineH;
      line.forEach(function (c) { ctx2.fillText(c.e, cx, ly); cx += c.w + gap; });
    });
    ctx2.textAlign = prevAlign;
  }

  function makeTakesCard() {
    var W = 1080, H = 1920;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx2 = c.getContext("2d");
    var accent = "#ec4899";

    var bg = ctx2.createLinearGradient(0, 0, W * 0.4, H);
    bg.addColorStop(0, shade(accent, -0.72));
    bg.addColorStop(0.5, "#0b0d14");
    bg.addColorStop(1, shade(accent, -0.82));
    ctx2.fillStyle = bg;
    ctx2.fillRect(0, 0, W, H);
    ctx2.textAlign = "center";

    // Brand pill.
    ctx2.font = "800 42px system-ui, 'Segoe UI Emoji', sans-serif";
    var brandText = Quirky.config.BRAND.toUpperCase();
    var pw = ctx2.measureText(brandText).width + 90;
    ctx2.fillStyle = hexA(accent, 0.16);
    ctx2.strokeStyle = hexA(accent, 0.7);
    ctx2.lineWidth = 3;
    roundRect(ctx2, W / 2 - pw / 2, 74, pw, 92, 46);
    ctx2.fill(); ctx2.stroke();
    ctx2.fillStyle = "#f4f5fb";
    ctx2.fillText(brandText, W / 2, 135);

    // Kicker.
    ctx2.fillStyle = hexA(accent, 0.95);
    ctx2.font = "700 44px system-ui, sans-serif";
    ctx2.fillText("TAKES #" + ctx.day, W / 2, 232);

    // Prompt, wrapped up to 2 lines.
    ctx2.fillStyle = "#f4f5fb";
    ctx2.font = "800 58px system-ui, sans-serif";
    var promptLines = wrapLines(ctx2, entry.prompt, 940, 2);
    var py = 322;
    promptLines.forEach(function (line) { ctx2.fillText(line, W / 2, py); py += 72; });

    // Five tier rows.
    var rowsTop = py + 36;
    var footerTop = H - 130;
    var rowGap = 14;
    var rowH = (footerTop - rowsTop - rowGap * 4) / 5;
    TIER_NAMES.forEach(function (name, tier) {
      var ry = rowsTop + tier * (rowH + rowGap);
      var color = TIER_COLORS[tier];

      ctx2.fillStyle = "rgba(255,255,255,0.035)";
      roundRect(ctx2, 60, ry, W - 120, rowH, 20);
      ctx2.fill();

      var labelW = 140;
      ctx2.fillStyle = color;
      roundRect(ctx2, 60, ry, labelW, rowH, 20);
      ctx2.fill();
      ctx2.fillStyle = "#0b0d14";
      ctx2.font = "800 60px system-ui, 'Segoe UI Emoji', sans-serif";
      ctx2.fillText(name, 60 + labelW / 2, ry + rowH / 2 + 20);

      var tierItems = [];
      ITEMS.forEach(function (it, idx) { if (state.tiers[idx] === tier) tierItems.push(it); });
      var startX = 60 + labelW + 30;
      drawEmojiRow(ctx2, tierItems, startX, ry, (W - 60 - 20) - startX, rowH);
    });

    // Footer.
    ctx2.fillStyle = "rgba(238,240,246,0.55)";
    ctx2.font = "600 40px system-ui, sans-serif";
    var footer = (Quirky.config.BASE_URL || "quirky.gg").replace(/^https?:\/\//, "");
    ctx2.fillText(footer, W / 2, H - 60);

    return c;
  }

  // ---- modals -------------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("tk.helpTitle"),
      body: "<p>" + t("tk.help1") + "</p><ul class='dim'><li>" + t("tk.help2") + "</li><li>" + t("tk.help3") + "</li></ul>"
    });
  });

  document.getElementById("btn-stats").addEventListener("click", function () {
    var body = el("div", {}, [
      el("div", { class: "stat-row stats-grid" }, [
        statBox(stats.played, t("tk.played")),
        statBox(stats.challengesSent, t("tk.sent")),
        statBox(stats.challengesReceived, t("tk.received")),
        statBox(stats.bestMatch === null ? "–" : stats.bestMatch + "%", t("tk.best"))
      ])
    ]);
    ui.modal({ title: t("tk.statsTitle"), body: body });
  });
  function statBox(num, label) {
    return el("span", { class: "stat" }, [el("div", { class: "num", text: String(num) }), el("div", { class: "lab", text: label })]);
  }

  document.addEventListener("quirky:languagechange", function () { render(); });

  render();
  Quirky.analytics.track("tk_start", { day: ctx.day, locale: ctx.locale, challenge: !!state.challenge });
})();
