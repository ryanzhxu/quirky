/* Reflex — the reaction-time test. Wait for green, tap fast, 5 rounds,
   get an average, a tier and a shareable card. Space bar works too. */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Reflex", accent: "#84cc16" });

  var APP_ID = "reflex";
  var ROUNDS = 5;

  var stage = document.getElementById("stage");
  var stageText = document.getElementById("stage-text");
  var stageSub = document.getElementById("stage-sub");
  var roundLabel = document.getElementById("round-label");

  // phase: idle | waiting (red) | go (green) | between | done
  var phase = "idle";
  var goAt = 0, timer = null;
  var times = [];

  function tierOf(avg) {
    return avg < 200 ? { emoji: "⚡", key: "tierLightning" }
      : avg < 250 ? { emoji: "🐆", key: "tierCheetah" }
      : avg < 300 ? { emoji: "🧠", key: "tierSharp" }
      : avg < 350 ? { emoji: "🙂", key: "tierHuman" }
      : avg < 450 ? { emoji: "🐢", key: "tierRelaxed" }
      : { emoji: "🦥", key: "tierSloth" };
  }

  function setStage(cls, text, sub) {
    stage.className = "rx-stage " + cls;
    stageText.textContent = text;
    stageSub.textContent = sub || "";
  }

  function startRound() {
    phase = "waiting";
    setStage("wait", t("rx.wait"), t("rx.waitSub"));
    roundLabel.textContent = t("rx.round").replace("{r}", times.length + 1).replace("{n}", ROUNDS);
    timer = setTimeout(function () {
      phase = "go";
      goAt = performance.now();
      setStage("go", t("rx.go"), "");
    }, 1500 + Math.random() * 2500);
  }

  function endGame() {
    phase = "done";
    var avg = Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length);
    var best = Math.min.apply(null, times);
    var tier = tierOf(avg);
    var prevBest = Quirky.storage.get("rx:best", null);
    var isRecord = prevBest === null || avg < prevBest;
    if (isRecord) Quirky.storage.set("rx:best", avg);

    setStage("done", avg + " ms", tier.emoji + " " + t("rx." + tier.key) + (isRecord ? " · " + t("rx.newBest") : ""));
    roundLabel.textContent = "";
    document.getElementById("results").classList.remove("hidden");
    var list = document.getElementById("round-times");
    list.innerHTML = "";
    times.forEach(function (ms, i) {
      list.appendChild(el("span", { class: "rx-time" + (ms === best ? " best" : ""), text: Math.round(ms) + "ms" }));
    });
    document.getElementById("best-line").textContent =
      t("rx.bestTap").replace("{n}", Math.round(best)) + " · " +
      t("rx.allTime").replace("{n}", Quirky.storage.get("rx:best", avg));
    Quirky.analytics.track("rx_done", { avg: avg, best: Math.round(best) });
    lbSubmit(avg);

    document.getElementById("btn-share").onclick = function () {
      Quirky.share.shareResult({
        title: "Reflex",
        text: "🚦 " + Quirky.config.BRAND + " Reflex — " + avg + " ms " + tier.emoji + " (" + t("rx." + tier.key) + ")\n" +
          t("rx.bestTap").replace("{n}", Math.round(best)),
        url: Quirky.share.siteUrl("apps/reflex/index.html")
      });
      Quirky.analytics.track("rx_share");
    };
    document.getElementById("btn-card").onclick = function () {
      var canvas = Quirky.share.makeCard({
        accent: "#84cc16",
        emoji: "🚦",
        kicker: "Reflex",
        title: avg + " ms",
        subtitle: tier.emoji + " " + t("rx." + tier.key),
        lines: [t("rx.bestTap").replace("{n}", Math.round(best))],
        chips: times.map(function (ms) { return Math.round(ms) + "ms"; })
      });
      Quirky.share.previewCard(canvas, "quirky-reflex.png");
      Quirky.analytics.track("rx_card");
    };
  }

  function tap() {
    if (phase === "idle" || phase === "done") {
      times = [];
      document.getElementById("results").classList.add("hidden");
      startRound();
    } else if (phase === "waiting") {
      // False start: no penalty beyond redoing the round.
      clearTimeout(timer);
      phase = "between";
      setStage("false", t("rx.tooSoon"), t("rx.tooSoonSub"));
      setTimeout(startRound, 900);
    } else if (phase === "go") {
      var ms = performance.now() - goAt;
      times.push(ms);
      if (times.length >= ROUNDS) { endGame(); return; }
      phase = "between";
      setStage("hit", Math.round(ms) + " ms", t("rx.nice"));
      setTimeout(startRound, 800);
    }
  }

  stage.addEventListener("pointerdown", tap);
  document.addEventListener("keydown", function (e) {
    if (e.code === "Space") { e.preventDefault(); tap(); }
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("rx.helpTitle"),
      body: "<p>" + t("rx.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("rx.help2") + "</li>" +
        "<li>" + t("rx.help3") + "</li>" +
        "</ul><p class='faint'>" + t("rx.helpFoot") + "</p>"
    });
  });

  function renderIdle() {
    setStage("idle", t("rx.tapToStart"), t("rx.idleSub"));
    var best = Quirky.storage.get("rx:best", null);
    roundLabel.textContent = best !== null ? t("rx.allTime").replace("{n}", best) : "";
  }
  document.addEventListener("quirky:languagechange", function () {
    if (phase === "idle") renderIdle();
  });
  renderIdle();
  Quirky.analytics.track("rx_start");

  // ---- Leaderboard --------------------------------------------------------
  // Submits the 5-round average ms to /leaderboard (validated server-side,
  // see functions/leaderboard.js — lower is better). No account: a
  // locally-stored nickname is asked for once via a modal (Quirky.ui.modal),
  // then reused silently. Every fetch degrades to a no-op on failure
  // (offline, file://, no live Functions runtime) — never throws.
  function lbFormatScore(score) { return score + " ms"; }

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
      body: JSON.stringify({ app: "reflex", nick: nick, score: score })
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
    fetch("/leaderboard?app=reflex").then(function (r) { return r.json(); }).then(function (data) {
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
