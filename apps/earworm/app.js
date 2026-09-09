/* Earworm — guess the melody. A short synthesized snippet of a real,
   public-domain tune plays; 6 guesses, each wrong one unlocks more of it
   (Heardle-style progressive reveal, same "6 tries, reveal more" shape as
   apps/babel and apps/rewind). Audio is plain Web Audio oscillator tones —
   the same synthesized-tone technique apps/sequence uses — never a licensed
   recording, so there is zero content-licensing risk (see data/earworm.js). */
(function () {
  "use strict";
  var ui = Quirky.ui, el = Quirky.ui.el, daily = Quirky.daily;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Earworm", accent: "#a3e635" });

  var APP_ID = "earworm";
  var MAX_GUESSES = 6;
  var NOTE_UNIT_MS = 260;

  var PIECES = Quirky.data.earworm;
  var byId = {};
  PIECES.forEach(function (p) { byId[p.id] = p; });

  function curLang() { return document.documentElement.getAttribute("data-lang") || "en"; }
  function L(obj) { return (obj && (obj[curLang()] || obj.en)) || ""; }
  var GENRE_KEY = { classical: "ew.genreClassical", folk: "ew.genreFolk", holiday: "ew.genreHoliday" };
  function genreLabel(g) { return t(GENRE_KEY[g]); }

  var target = daily.pickDaily(PIECES, "earworm");

  var todayKey = daily.todayKey();
  var state = Quirky.storage.get("ew:state", null);
  if (!state || state.date !== todayKey) {
    state = { date: todayKey, guesses: [], done: false, won: false };
  }

  function misses() { return state.guesses.length; }

  // ---- Reveal ladder: notes unlocked BEFORE guess (step+1) is made ---------
  // Grows monotonically from a short opening fragment to the full phrase by
  // the final guess — never reveals fewer notes than a previous step, even
  // for a very short melody (row-boat has only 5 notes total).
  var REVEAL_FRACS = [0.25, 0.4, 0.55, 0.7, 0.85, 1];
  function revealLen(total, step) {
    step = Math.max(1, Math.min(step, REVEAL_FRACS.length));
    return Math.max(2, Math.min(total, Math.round(total * REVEAL_FRACS[step - 1])));
  }
  function currentRevealLen() {
    return revealLen(target.notes.length, Math.min(misses() + 1, MAX_GUESSES));
  }

  // ---- Audio: synthesised, unlocked on first user gesture only -----------
  var muted = Quirky.storage.get("ew:muted", false);
  var audioCtx = null;
  function ensureAudio() {
    if (audioCtx || muted) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
  }
  // Equal-temperament frequency from a note name like "F#3" (A4 = 440Hz).
  function freqFor(note) {
    var m = /^([A-G])(#?)(\d)$/.exec(note);
    if (!m) return 440;
    var semitone = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
    var midi = (parseInt(m[3], 10) + 1) * 12 + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function tone(freq, ms) {
    if (!audioCtx || muted) return;
    var t0 = audioCtx.currentTime;
    var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + ms / 1000 + 0.03);
  }

  var timers = [];
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  var playing = false, playedThisReveal = false;
  function playMelody(notes) {
    clearTimers();
    playing = true;
    playedThisReveal = true;
    setPlayBtnEnabled(false);
    renderNotePips(0, notes.length);
    var tAcc = 120;
    notes.forEach(function (note, i) {
      var ms = note.d * NOTE_UNIT_MS;
      at(tAcc, function () { tone(freqFor(note.n), ms * 0.88); renderNotePips(i + 1, notes.length); });
      tAcc += ms;
    });
    at(tAcc + 200, function () { playing = false; setPlayBtnEnabled(true); updatePlayBtnLabel(); });
  }
  function setPlayBtnEnabled(enabled) {
    document.getElementById("btn-play").disabled = !enabled;
  }
  function updatePlayBtnLabel() {
    var btn = document.getElementById("btn-play");
    btn.textContent = playedThisReveal ? "🔁 " + t("ew.replay") : "▶ " + t("ew.play");
  }
  function renderNotePips(filled, total) {
    var wrap = document.getElementById("note-pips");
    if (wrap.childElementCount !== total) {
      wrap.innerHTML = "";
      for (var i = 0; i < total; i++) wrap.appendChild(el("span", { class: "ew-pip" }));
    }
    var pips = wrap.querySelectorAll(".ew-pip");
    pips.forEach(function (p, i) { p.classList.toggle("on", i < filled); });
  }

  // Background tabs throttle setTimeout to >=1s, which would scramble the
  // note cadence — pause instead of playing back a corrupted rhythm (same
  // guard apps/sequence uses for its flash cadence).
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && playing) {
      clearTimers();
      playing = false;
      setPlayBtnEnabled(true);
      updatePlayBtnLabel();
    }
  });

  // ---- Autocomplete ---------------------------------------------------------
  var input = document.getElementById("guess-input");
  Quirky.ui.autocomplete(input, function (q) {
    var lq = q.toLowerCase();
    var out = [];
    PIECES.forEach(function (p) {
      if (state.guesses.indexOf(p.id) !== -1) return;
      var hay = (p.title.en + " " + p.title["zh-tw"] + " " + p.title["zh-hk"] + " " + p.title["zh-cn"]).toLowerCase();
      if (hay.indexOf(lq) !== -1) {
        out.push({ label: L(p.title), sub: curLang() === "en" ? "" : p.title.en, value: p.id });
      }
    });
    return out;
  }, function (item) {
    input.value = "";
    makeGuess(item.value);
  });

  function makeGuess(id) {
    if (state.done || state.guesses.indexOf(id) !== -1) return;
    state.guesses.push(id);
    if (id === target.id) { state.done = true; state.won = true; }
    else if (state.guesses.length >= MAX_GUESSES) { state.done = true; }
    Quirky.storage.set("ew:state", state);
    render();
    if (state.done) finish();
  }

  function finish() {
    clearTimers();
    Quirky.storage.recordResult(APP_ID, state.won, state.guesses.length);
    Quirky.storage.markDailyDone(APP_ID);
    Quirky.analytics.track("ew_done", { won: state.won, guesses: state.guesses.length });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    document.getElementById("puzzle-no").textContent = t("ew.puzzleNo").replace("{n}", String(daily.dayNumber()));
    document.getElementById("guesses-left").textContent = MAX_GUESSES - state.guesses.length;
    input.disabled = state.done;
    playedThisReveal = state.done; // "Replay the answer" once solved/failed, "Play" otherwise
    setPlayBtnEnabled(!playing);
    updatePlayBtnLabel();
    // Pip count reflects only the CURRENTLY unlocked snippet length, never the
    // full piece — showing the true total up front would leak how long the
    // whole melody is (a short bar all but names row-boat, a long one Ode to
    // Joy) before a single guess is made. Once solved/failed, show the real
    // length alongside the reveal.
    renderNotePips(0, state.done ? target.notes.length : currentRevealLen());

    var hints = document.getElementById("hints");
    hints.innerHTML = "";
    function hint(text) { hints.appendChild(el("span", { class: "ew-hint", text: text })); }
    if (state.done || misses() >= 2) hint("🎼 " + genreLabel(target.genre));
    if (state.done || misses() >= 4) hint("✍️ " + L(target.composer));
    if (!state.done && misses() < 2) {
      hints.appendChild(el("span", { class: "ew-hint faint", text: t("ew.hintsSoon") }));
    }

    var list = document.getElementById("guess-list");
    list.innerHTML = "";
    state.guesses.forEach(function (id) {
      var p = byId[id];
      var hit = id === target.id;
      list.appendChild(el("div", { class: "guess-row" + (hit ? " win" : "") }, [
        el("span", { class: "who", text: L(p.title) }),
        el("span", { text: hit ? "🎯" : "✗" })
      ]));
    });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) {
      list.appendChild(el("div", { class: "gc-empty", text: t("ew.guess") + " " + (i + 1) }));
    }

    if (state.done) renderEnd(); else document.getElementById("endgame").classList.add("hidden");
  }

  function renderEnd() {
    var end = document.getElementById("endgame");
    end.classList.remove("hidden");
    document.getElementById("end-emoji").textContent = state.won ? "🎵" : "🎧";
    document.getElementById("end-title").textContent = state.won
      ? t("ew.won").replace("{n}", String(state.guesses.length))
      : t("ew.wasIt");
    document.getElementById("end-answer").textContent = L(target.title) +
      (curLang() === "en" ? "" : " · " + target.title.en) + " — " + L(target.composer);
    document.getElementById("next-in").textContent = t("ew.nextIn");
    document.getElementById("btn-share").onclick = share;
    document.getElementById("btn-card").onclick = shareCard;
    Quirky.ui.mountNextUp(end, "../../", APP_ID);
  }

  function shareGrid() {
    var out = "";
    state.guesses.forEach(function (id) { out += id === target.id ? "🟩" : "⬛"; });
    for (var i = state.guesses.length; i < MAX_GUESSES; i++) out += "⬜";
    return out;
  }
  function share() {
    var head = "🎵 " + Quirky.config.BRAND + " Earworm #" + daily.dayNumber() + " " +
      (state.won ? state.guesses.length : "X") + "/" + MAX_GUESSES;
    Quirky.share.shareResult({
      title: "Earworm", text: head + "\n" + shareGrid(),
      url: Quirky.share.siteUrl("apps/earworm/index.html")
    });
    Quirky.analytics.track("ew_share");
  }
  function shareCard() {
    Quirky.share.resultCard({
      accent: "#a3e635", emoji: "🎵", kicker: "Earworm",
      title: document.getElementById("end-title").textContent,
      subtitle: t("ew.puzzleNo").replace("{n}", String(daily.dayNumber())),
      grid: shareGrid(),
      file: "quirky-earworm"
    });
    Quirky.analytics.track("ew_card");
  }

  // ---- Wiring ---------------------------------------------------------------
  document.getElementById("btn-play").addEventListener("click", function () {
    ensureAudio();
    playMelody(target.notes.slice(0, state.done ? target.notes.length : currentRevealLen()));
  });

  function updateSoundBtn() {
    var btn = document.getElementById("btn-sound");
    btn.textContent = muted ? "🔇" : "🔊";
    btn.setAttribute("aria-label", t(muted ? "ew.soundOff" : "ew.soundOn"));
  }
  document.getElementById("btn-sound").addEventListener("click", function () {
    muted = !muted;
    Quirky.storage.set("ew:muted", muted);
    updateSoundBtn();
  });

  function statBox(num, label) {
    return el("span", { class: "stat" }, [
      el("div", { class: "num", text: String(num) }),
      el("div", { class: "lab", text: label })
    ]);
  }
  document.getElementById("btn-stats").addEventListener("click", function () {
    var s = Quirky.storage.loadStats(APP_ID);
    ui.modal({
      title: t("ew.statsTitle"),
      body: el("div", {}, [
        el("div", { class: "stat-row stats-grid" }, [
          statBox(s.played, t("ew.played")),
          statBox(s.played ? Math.round(100 * s.wins / s.played) + "%" : "–", t("ew.winRate")),
          statBox(s.streak, t("ew.streak")),
          statBox(s.bestStreak, t("ew.best"))
        ])
      ])
    });
  });

  document.getElementById("btn-help").addEventListener("click", function () {
    ui.modal({
      title: t("ew.helpTitle"),
      body: "<p>" + t("ew.help1") + "</p>" +
        "<ul class='dim'>" +
        "<li>" + t("ew.help2") + "</li>" +
        "<li>" + t("ew.help3") + "</li>" +
        "</ul><p class='faint'>" + t("ew.helpFoot") + "</p>"
    });
  });

  updateSoundBtn();
  document.addEventListener("quirky:languagechange", render);
  render();
  Quirky.analytics.track("ew_start");
})();
