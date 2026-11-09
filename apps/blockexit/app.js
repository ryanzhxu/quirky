/* Block Exit — a daily block-rolling puzzle. Level generated deterministically
   from the calendar date (apps/blockexit/engine.js, no dataset). Tilt the
   block until it lands standing exactly on the hole. One level per day. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily, storage = Quirky.storage;
  var BE = window.BlockExit;

  Quirky.ui.initChrome({ root: "../../", app: "Block Exit", accent: "#0ea5e9" });

  var APP_ID = "blockexit";

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }
  function fmt(s, vals) {
    return Object.keys(vals || {}).reduce(function (out, key) {
      return out.split("{" + key + "}").join(String(vals[key]));
    }, s);
  }

  // ---- Level + state ------------------------------------------------------
  var level = BE.buildLevel(daily.rngFor("blockexit"));
  var floorSet = new Set(level.floor);

  function cellsAreValid(cells) {
    if (!Array.isArray(cells) || (cells.length !== 1 && cells.length !== 2)) return false;
    if (!cells.every(function (i) { return floorSet.has(i); })) return false;
    if (cells.length === 2) {
      var a = Math.floor(cells[0] / BE.COLS), ac = cells[0] % BE.COLS;
      var b = Math.floor(cells[1] / BE.COLS), bc = cells[1] % BE.COLS;
      var orthogonallyAdjacent = (a === b && Math.abs(ac - bc) === 1) || (ac === bc && Math.abs(a - b) === 1);
      if (!orthogonallyAdjacent) return false;
    }
    return true;
  }

  var todayKey = daily.todayKey();
  var state = storage.get("be:state", null);
  // A restored state is only trusted if it's still consistent with TODAY's
  // floor — not just the date. If engine.js's generation ever changes mid-day
  // (a service-worker update shipping between a player's visits, say), a
  // stale cells array could reference cells that are no longer floor at all,
  // silently bricking the rest of that day for them (no error, every tilt a
  // no-op forever). Falling through to a fresh start is always safe: moves
  // lost this way are moves that were never submitted anywhere yet.
  if (!state || state.date !== todayKey || !cellsAreValid(state.cells)) {
    state = { date: todayKey, cells: [level.start], moves: 0, done: false };
  }
  function save() { storage.set("be:state", state); }

  // ---- Actions ------------------------------------------------------------
  function move(dir) {
    if (state.done) return;
    var next = BE.tilt(state.cells, dir, floorSet);
    if (!next) return; // illegal tilt: no-op, no move counted
    state.cells = next;
    state.moves++;
    if (BE.isWin(state.cells, level.hole)) {
      finishRun();
    }
    save();
    render();
  }

  function finishRun() {
    state.done = true;
    storage.recordResult(APP_ID, true, state.moves);
    storage.markDailyDone(APP_ID);
    if (Quirky.analytics) Quirky.analytics.track("be_done", { moves: state.moves, par: level.par });
    lbSubmit(state.moves);
  }

  // ---- Rendering ------------------------------------------------------------
  function statsLine() {
    var perfect = state.moves === level.par;
    return fmt(t(perfect ? "be.perfectStat" : "be.movesStat"), { moves: state.moves, par: level.par });
  }

  function renderBoard() {
    var board = document.getElementById("board");
    board.innerHTML = "";
    var standing = state.cells.length === 1;
    for (var r = 0; r < BE.ROWS; r++) {
      for (var c = 0; c < BE.COLS; c++) {
        (function (i) {
          var cls = "be-cell";
          if (!floorSet.has(i)) cls += " void";
          else if (i === level.hole) cls += " hole";
          var onBlock = state.cells.indexOf(i) !== -1;
          if (onBlock) cls += " be-block " + (standing ? "standing" : "lying");
          var label = onBlock ? (standing ? t("be.cellStanding") : t("be.cellLying")) : (i === level.hole ? t("be.cellHole") : "");
          board.appendChild(el("div", { class: cls, "aria-hidden": label ? null : "true", "aria-label": label || null, text: onBlock ? "" : (i === level.hole ? "🕳️" : "") }));
        })(r * BE.COLS + c);
      }
    }
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.hidden = false;
    document.getElementById("end-title").textContent = t("be.solved");
    document.getElementById("end-stats").textContent = statsLine();
    document.getElementById("next-in").textContent = t("be.nextIn");
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function render() {
    document.getElementById("puzzle-no").textContent = fmt(t("be.puzzleNo"), { n: daily.dayNumber() });
    document.getElementById("be-moves").textContent = state.moves;
    renderBoard();
    if (state.done) renderEnd();
    else document.getElementById("endgame").hidden = true;
  }

  // ---- Input ------------------------------------------------------------
  document.addEventListener("keydown", function (e) {
    if (state.done) return;
    var dir = { ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left" }[e.key];
    if (!dir) return;
    e.preventDefault();
    move(dir);
  });
  document.getElementById("btn-up").addEventListener("click", function () { move("up"); });
  document.getElementById("btn-down").addEventListener("click", function () { move("down"); });
  document.getElementById("btn-left").addEventListener("click", function () { move("left"); });
  document.getElementById("btn-right").addEventListener("click", function () { move("right"); });

  // ---- Share ------------------------------------------------------------
  document.getElementById("btn-share").addEventListener("click", function () {
    Quirky.share.shareResult({
      title: "Block Exit",
      text: fmt(t("be.shareText"), { brand: Quirky.config.BRAND, n: daily.dayNumber(), stats: statsLine() }),
      url: Quirky.share.siteUrl("apps/blockexit/index.html")
    });
    if (Quirky.analytics) Quirky.analytics.track("be_share");
  });
  document.getElementById("btn-card").addEventListener("click", function () {
    Quirky.share.resultCard({
      accent: "#0ea5e9",
      emoji: "🧊",
      kicker: "Block Exit #" + daily.dayNumber(),
      title: t("be.solved"),
      subtitle: statsLine(),
      file: "quirky-blockexit-" + daily.dayNumber()
    });
    if (Quirky.analytics) Quirky.analytics.track("be_card");
  });

  // ---- Help ---------------------------------------------------------------
  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("be.helpTitle"),
      body: "<p>" + t("be.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("be.help2") + "</li>" +
        "<li>" + t("be.help3") + "</li>" +
        "</ul><p class='faint'>" + t("be.helpFoot") + "</p>"
    });
  });

  // ---- Leaderboard ------------------------------------------------------
  // Submits the run's move count to /leaderboard (validated server-side, see
  // functions/leaderboard.js). No account: a locally-stored nickname is asked
  // for once via a modal, then reused silently. Every fetch degrades to a
  // no-op on failure (offline, file://, no live Functions runtime) — never throws.
  function lbFormatScore(score) { return score + ""; }

  function lbPromptNickname(onDone) {
    var input = el("input", {
      class: "field", type: "text", maxlength: "16", autocomplete: "off",
      placeholder: t("lb.nickPlaceholder"), "aria-label": t("lb.nickPlaceholder")
    });
    var submitBtn = el("button", { class: "btn btn-primary btn-block", text: t("lb.nickSubmit") });
    var body = el("div", {}, [el("p", { class: "dim", text: t("lb.nickBody") }), input]);
    var m = ui.modal({ title: t("lb.nickTitle"), body: body, actions: [submitBtn] });
    setTimeout(function () { input.focus(); }, 30);
    function trySubmit() {
      var name = input.value.trim().slice(0, 16) || "Anonymous";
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

  document.addEventListener("quirky:languagechange", render);
  render();
  if (Quirky.analytics) Quirky.analytics.track("be_start");
})();
