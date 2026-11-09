/* Quirky hub — today's lineup, your games, the catalog.
   The hub's job is to express TODAY, not to dump the registry. A stranger
   should see three games to play, not a scoreboard of what they haven't done;
   a returning player should see their own games above the fold.
   Everything here derives from Quirky.apps + existing storage — no new state. */
(function () {
  "use strict";
  Quirky.ui.initChrome({ root: "./", accent: "#8b5cf6" });

  var el = Quirky.ui.el;
  var t = function (k, fb) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : fb; };

  // An app is only offered in a locale it has actually been transcreated into.
  // See the i18nGaps note in common/config.js: every possible fallback shows the
  // wrong language, so the catalogue shrinks instead.
  function availableIn(a, loc) {
    return !a.i18nGaps || a.i18nGaps.indexOf(loc) === -1;
  }
  function locale() {
    return (window.Quirky && Quirky.i18n) ? Quirky.i18n.current : "en";
  }

  var ALL_APPS = Quirky.apps || [];
  var APPS = ALL_APPS;
  var DAILIES = [];
  var byId = {};
  function recomputeCatalogue() {
    var loc = locale();
    APPS = ALL_APPS.filter(function (a) { return availableIn(a, loc); });
    DAILIES = APPS.filter(function (a) { return a.daily; });
    byId = {};
    APPS.forEach(function (a) { byId[a.id] = a; });
  }
  recomputeCatalogue();

  // The "Everything" grid is hardcoded cards in index.html, so it cannot be
  // filtered at build time. Each card is identified by its own data-i18n key
  // ("apps.<id>.name"), which means no markup change is needed here.
  function applyCatalogueVisibility() {
    var loc = locale();
    document.querySelectorAll(".app-card").forEach(function (card) {
      var keyed = card.querySelector('[data-i18n^="apps."]');
      if (!keyed) return;
      var id = (keyed.getAttribute("data-i18n") || "").split(".")[1];
      var app = null;
      ALL_APPS.forEach(function (a) { if (a.id === id) app = a; });
      if (!app) return;
      // NOT the native `hidden` property: .app-card sets its own `display`,
      // which (author CSS) beats the UA [hidden] default, so `card.hidden =
      // true` was a no-op — zh-tw visitors were seeing Vibe Check, Plot
      // Twist and Telepathy despite i18nGaps. `.hidden` carries !important.
      card.classList.toggle("hidden", !availableIn(app, loc));
    });
  }

  function nameOf(a) { return t("apps." + a.id + ".name", a.name); }
  function hookOf(a) { return t("apps." + a.id + ".hook", a.hook); }
  function hrefOf(a) { return a.dir + "index.html"; }

  var s = Quirky.storage.computeStreak();

  // ---- First visit ----------------------------------------------------------
  // A stranger has no streak to be proud of and no badges to have earned, so
  // showing them is showing a wall of zeros. Any app state at all counts as
  // history; keys written merely by loading the page (lang/uid) do not.
  var VISIT_ONLY = { theme: 1, lang: 1, uid: 1, installDismissedAt: 1, adsRemoved: 1 };
  function hasHistory() {
    if (Object.keys(Quirky.storage.getDailyLog()).length) return true;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("quirky:") === 0 && !VISIT_ONLY[k.slice(7)]) return true;
      }
    } catch (e) { /* private mode — treat as first visit */ }
    return false;
  }
  var returning = hasHistory();

  // ---- Today's lineup -------------------------------------------------------
  // Three dailies, same three for everyone on the same local date, reshuffled
  // daily. Two slots come from the PROVEN pool and one is a DISCOVERY slot, so
  // a stranger's first screen leads with games that land while the catalogue
  // still rotates through in full.
  //
  // "Proven" is seeded editorially (registry tier: 1) and is replaced by real
  // traffic once /api/popular reports sampled:true — see applyPopularity().
  // Selection stays synchronous and date-seeded so every visitor sees the same
  // lineup and nothing reshuffles under them after a fetch resolves.
  var provenIds = null;   // set by applyPopularity() when traffic is trustworthy

  function pools() {
    var proven = [], rest = [];
    DAILIES.forEach(function (a) {
      var isProven = provenIds ? provenIds.indexOf(a.id) !== -1 : a.tier === 1;
      (isProven ? proven : rest).push(a.id);
    });
    // Degrade to a single uniform pool if the split cannot fill the lineup.
    if (proven.length < 2 || rest.length < 1) {
      return { proven: DAILIES.map(function (a) { return a.id; }), rest: [] };
    }
    return { proven: proven, rest: rest };
  }

  function lineup() {
    var p = pools();
    if (!p.rest.length) {
      return Quirky.daily.pickDailyN(p.proven, "lineup", 3).map(function (id) { return byId[id]; });
    }
    var picks = Quirky.daily.pickDailyN(p.proven, "lineup-proven", 2)
      .concat(Quirky.daily.pickDailyN(p.rest, "lineup-discovery", 1));
    return picks.map(function (id) { return byId[id]; });
  }

  function appCard(a, opts) {
    opts = opts || {};
    var done = s.doneToday.indexOf(a.id) !== -1;
    var tag = done
      ? el("span", { class: "tag-daily tag-done", text: t("hb.done", "✓ Done") })
      : el("span", { class: "tag-daily", text: t("tag.daily", "DAILY") });
    return el("a", {
      class: "card app-card" + (opts.big ? " app-card-big" : ""),
      href: hrefOf(a),
      style: "--card-accent:" + a.accent,
      onclick: function () { Quirky.analytics.track(opts.track || "hub_card_click", { id: a.id }); }
    }, [
      el("span", { class: "icon", "aria-hidden": "true", text: a.emoji }),
      el("span", { class: "meta" }, [
        el("span", { class: "name" }, [el("span", { text: nameOf(a) }), tag]),
        el("p", { class: "hook", text: hookOf(a) })
      ])
    ]);
  }

  function renderToday() {
    var zone = document.getElementById("today-zone");
    if (!zone) return;
    zone.innerHTML = "";
    var picks = lineup();
    var doneCount = picks.filter(function (a) { return s.doneToday.indexOf(a.id) !== -1; }).length;

    zone.appendChild(el("div", { class: "sec-head" }, [
      el("h2", { text: t("hb.today", "Today at Quirky") }),
      el("span", { class: "faint", text: doneCount + "/" + picks.length })
    ]));
    var grid = el("div", { class: "app-grid" });
    picks.forEach(function (a) { grid.appendChild(appCard(a, { track: "hub_lineup_click" })); });
    zone.appendChild(grid);

    if (doneCount === picks.length) {
      zone.appendChild(el("p", { class: "faint center", style: "margin-top:10px",
        text: t("hb.lineupDone", "Lineup complete. The rest of the catalog is below 👇") }));
    }
  }

  // ---- Jump back in ---------------------------------------------------------
  // The games this player actually plays, most recent first. Replaces the wall
  // of 14 pills, which asked everyone to scan the whole catalog every visit.
  function recentlyPlayed() {
    var log = Quirky.storage.getDailyLog();
    var last = {};
    Object.keys(log).sort().forEach(function (day) {
      (log[day] || []).forEach(function (id) { last[id] = day; });
    });
    return Object.keys(last)
      .filter(function (id) { return byId[id]; })
      .sort(function (a, b) { return last[a] < last[b] ? 1 : -1; })
      .slice(0, 6)
      .map(function (id) { return byId[id]; });
  }

  function renderJumpBack() {
    var zone = document.getElementById("jump-zone");
    if (!zone) return;
    var recent = returning ? recentlyPlayed() : [];
    zone.innerHTML = "";
    zone.classList.toggle("hidden", recent.length === 0);
    if (!recent.length) return;
    zone.appendChild(el("div", { class: "sec-head" }, [
      el("h2", { text: t("hb.jumpBack", "Jump back in") })
    ]));
    var row = el("div", { class: "streak-dailies" });
    recent.forEach(function (a) {
      var done = s.doneToday.indexOf(a.id) !== -1;
      row.appendChild(el("a", {
        class: "daily-pill" + (done ? " done" : ""),
        href: hrefOf(a),
        "aria-label": nameOf(a) + (done ? " — done today" : ""),
        onclick: function () { Quirky.analytics.track("hub_jump_click", { id: a.id }); }
      }, [a.emoji + " " + nameOf(a) + " " + (done ? "✓" : "·")]));
    });
    zone.appendChild(row);
  }

  // ---- Genre-grouped catalog -------------------------------------------------
  // The flat "Everything" grid stopped scaling once the catalogue grew past
  // one screen of undifferentiated cards. The existing hardcoded cards (each
  // already tagged data-genre="..." in index.html) are moved, once, into
  // labeled sections; each section caps visible cards with a "Show more"
  // toggle. This is DOM restructuring only — the card elements themselves,
  // and everything else that queries them (applyCatalogueVisibility,
  // markNewCards), are untouched.
  var GENRE_ORDER = ["new", "geo", "stats", "word", "skill", "you"];
  var GENRE_LABEL = {
    new:   ["hb.genre.new",   "New"],
    geo:   ["hb.genre.geo",   "Geo & Visual"],
    stats: ["hb.genre.stats", "Data & Stats"],
    word:  ["hb.genre.word",  "Word & Deduction"],
    skill: ["hb.genre.skill", "Skill & Reflex"],
    you:   ["hb.genre.you",   "About You"]
  };
  var GENRE_CAP = 6;
  var genreExpanded = {};

  // Runs exactly once: after this, the flat grid is gone and re-running it
  // would only see the first genre's own (now much smaller) grid.
  function buildGenreSections() {
    var host = document.querySelector('section[aria-label="All games and tools"]');
    var oldGrid = host && host.querySelector(".app-grid");
    if (!oldGrid) return;
    var cards = Array.prototype.slice.call(oldGrid.querySelectorAll("a.app-card"));
    var byGenre = {};
    cards.forEach(function (card) {
      var g = card.getAttribute("data-genre") || "you";
      (byGenre[g] = byGenre[g] || []).push(card);
    });
    // Newest-added first within each section, so a just-shipped game is one
    // of the first 6 visible (GENRE_CAP) instead of sitting behind a "Show
    // more" click at the back of a 26-card "new" bucket purely because it
    // was appended last in index.html's source order.
    function cardAddedTime(card) {
      var keyed = card.querySelector('[data-i18n^="apps."]');
      var id = keyed ? (keyed.getAttribute("data-i18n") || "").split(".")[1] : null;
      var a = id && byId[id];
      return a && a.added ? new Date(a.added).getTime() : 0;
    }
    Object.keys(byGenre).forEach(function (g) {
      byGenre[g].sort(function (c1, c2) { return cardAddedTime(c2) - cardAddedTime(c1); });
    });
    var frag = document.createDocumentFragment();
    GENRE_ORDER.forEach(function (g) {
      var list = byGenre[g];
      if (!list || !list.length) return;
      var label = GENRE_LABEL[g];
      var section = el("div", { class: "genre-section", "data-genre-section": g });
      section.appendChild(el("div", { class: "sec-head" }, [
        el("h2", { text: t(label[0], label[1]) })
      ]));
      var grid = el("div", { class: "app-grid" });
      list.forEach(function (card) { grid.appendChild(card); });
      section.appendChild(grid);
      section.appendChild(el("button", { class: "btn btn-ghost btn-sm genre-more", type: "button" }));
      frag.appendChild(section);
    });
    oldGrid.remove();
    host.appendChild(frag);
  }

  // Layers the "cap at N, show the rest on request" trim on top of locale
  // availability. Locale-visibility is recomputed from `byId` each call
  // (rather than read off the current `.hidden` class) because this function
  // re-runs on its own from the "show more"/"show less" click handlers below,
  // by which point `.hidden` already reflects the PREVIOUS cap pass too —
  // reading it back in would make expansion a no-op past the first click,
  // since the very cards a click needs to reveal are the ones already
  // hidden by the last cap pass.
  function applyGenreOverflow() {
    document.querySelectorAll(".genre-section").forEach(function (section) {
      var g = section.getAttribute("data-genre-section");
      var cards = Array.prototype.slice.call(section.querySelectorAll("a.app-card"));
      var visible = cards.filter(function (c) {
        var keyed = c.querySelector('[data-i18n^="apps."]');
        var id = keyed ? (keyed.getAttribute("data-i18n") || "").split(".")[1] : null;
        return !id || !!byId[id];
      });
      var expanded = !!genreExpanded[g];
      visible.forEach(function (c, i) { c.classList.toggle("hidden", !expanded && i >= GENRE_CAP); });
      var more = section.querySelector(".genre-more");
      if (!more) return;
      var overCount = visible.length - GENRE_CAP;
      if (overCount > 0 && !expanded) {
        more.classList.remove("hidden");
        more.textContent = t("hb.showMore", "Show {n} more").replace("{n}", overCount);
        more.onclick = function () {
          genreExpanded[g] = true;
          applyGenreOverflow();
          Quirky.analytics.track("hub_genre_expand", { genre: g });
        };
      } else if (expanded && overCount > 0) {
        more.classList.remove("hidden");
        more.textContent = t("hb.showLess", "Show less");
        more.onclick = function () { genreExpanded[g] = false; applyGenreOverflow(); };
      } else {
        more.classList.add("hidden");
      }
      section.hidden = visible.length === 0;
    });
  }

  // ---- NEW chips on the static catalog --------------------------------------
  var NEW_DAYS = 21;
  function markNewCards() {
    var now = new Date();
    APPS.forEach(function (a) {
      if (!a.added) return;
      var parts = a.added.split("-");
      var added = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      if ((now - added) / 86400000 > NEW_DAYS) return;
      var card = document.querySelector('.app-grid a[href="' + hrefOf(a) + '"]');
      if (!card || card.querySelector(".tag-new")) return;
      var nameEl = card.querySelector(".name");
      if (nameEl) nameEl.appendChild(el("span", { class: "tag-new", text: t("tag.new", "NEW") }));
    });
  }

  // ---- Wrapped chip ---------------------------------------------------------
  // Wrapped has no other discovery path, so surface it in the first week of a
  // month when last month actually has enough history to be worth opening.
  // Derived only — dismissal is "you viewed it", tracked by the app itself.
  function lastMonthKey() {
    var d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }
  function renderWrappedChip() {
    var zone = document.getElementById("wrapped-zone");
    if (!zone) return;
    zone.innerHTML = "";
    zone.classList.add("hidden");
    if (!returning || new Date().getDate() > 7) return;
    var month = lastMonthKey();
    if (Quirky.storage.get("wr:seen:" + month, false)) return;
    var log = Quirky.storage.getDailyLog();
    var active = Object.keys(log).filter(function (d) { return d.indexOf(month) === 0; }).length;
    if (active < 3) return;
    zone.classList.remove("hidden");
    zone.appendChild(el("a", {
      class: "card", href: "apps/wrapped/index.html",
      style: "display:flex;align-items:center;gap:10px;padding:var(--space-3) var(--space-4);color:var(--text)",
      onclick: function () { Quirky.analytics.track("hub_wrapped_chip"); }
    }, [
      el("span", { style: "font-size:1.5rem", "aria-hidden": "true", text: "🎁" }),
      el("strong", { style: "flex:1", text: t("wr.readyChip", "Your Wrapped is ready") }),
      el("span", { class: "faint", text: "→" })
    ]));
  }

  // ---- First-run line -------------------------------------------------------
  function renderFirstRun() {
    var zone = document.getElementById("firstrun-zone");
    if (!zone) return;
    zone.innerHTML = "";
    zone.classList.toggle("hidden", returning);
    if (returning) return;
    zone.appendChild(el("p", { class: "dim center",
      text: t("hb.firstVisit", "New here? Today's lineup is 3 games, about 5 minutes.") }));
  }

  // Streak strip and badge case are for players, not strangers.
  function applyReturningVisibility() {
    var strip = document.querySelector(".streak-strip");
    if (strip) strip.classList.toggle("hidden", !returning);
  }

  // ---- Share my day ---------------------------------------------------------
  function doneCount() {
    return DAILIES.filter(function (a) { return s.doneToday.indexOf(a.id) !== -1; }).length;
  }
  function shareDay() {
    var line = DAILIES.map(function (a) {
      return a.emoji + (s.doneToday.indexOf(a.id) !== -1 ? "✅" : "·");
    }).join(" ");
    var text = "🎨 " + Quirky.config.BRAND + " Daily #" + Quirky.daily.dayNumber() +
      " — " + doneCount() + "/" + DAILIES.length + "\n" + line +
      "\n🔥 " + s.current + t("streak.unit", "-day streak");
    Quirky.share.shareResult({
      title: Quirky.config.BRAND + " Daily",
      text: text,
      url: Quirky.share.siteUrl("")
    });
    Quirky.analytics.track("hub_share_day", { done: doneCount() });
  }
  function renderShareBtn() {
    var row = document.querySelector(".streak-strip .row");
    if (!row) return;
    var old = document.getElementById("btn-share-day");
    if (old) old.remove();
    if (doneCount() < 1) return;
    row.appendChild(el("button", {
      id: "btn-share-day",
      class: "btn btn-sm btn-ghost",
      text: t("streak.shareDay", "Share my day 📤"),
      onclick: shareDay
    }));
  }

  // ---- Badge case -----------------------------------------------------------
  // Purely DERIVED from existing storage (dailyLog + per-game stats): no new
  // state is written, so badges appear retroactively and cannot corrupt saves.
  function badgeState() {
    var log = Quirky.storage.getDailyLog();
    var totalDone = 0, maxInDay = 0, playedIds = {};
    Object.keys(log).forEach(function (d) {
      totalDone += log[d].length;
      if (log[d].length > maxInDay) maxInDay = log[d].length;
      log[d].forEach(function (id) { playedIds[id] = 1; });
    });
    var anyWin = false, anyFirstTry = false;
    DAILIES.forEach(function (a) {
      var st = Quirky.storage.get("stats:" + a.id, null);
      if (st && st.wins > 0) anyWin = true;
      if (st && st.dist && st.dist[0] > 0) anyFirstTry = true;
    });
    return [
      { id: "firstWin", emoji: "🎯", on: anyWin },
      { id: "streak7", emoji: "🔥", on: s.best >= 7 },
      { id: "streak30", emoji: "🌋", on: s.best >= 30 },
      { id: "streak100", emoji: "💯", on: s.best >= 100 },
      { id: "fullHouse", emoji: "🌈", on: maxInDay >= DAILIES.length },
      { id: "allGames", emoji: "🧠", on: DAILIES.every(function (a) { return playedIds[a.id]; }) },
      { id: "fifty", emoji: "📚", on: totalDone >= 50 },
      { id: "firstTry", emoji: "⚡", on: anyFirstTry }
    ];
  }

  function renderBadges() {
    var zone = document.getElementById("badge-zone");
    if (!zone) return;
    var badges = badgeState();
    var earned = badges.filter(function (b) { return b.on; }).length;
    zone.innerHTML = "";
    zone.appendChild(el("div", { class: "row", style: "display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px" }, [
      el("strong", {}, ["🏅 ", el("span", { "data-i18n": "badge.title", text: t("badge.title", "Badges") })]),
      el("span", { class: "faint", text: earned + "/" + badges.length })
    ]));
    var grid = el("div", { class: "badge-grid" });
    badges.forEach(function (b) {
      grid.appendChild(el("span", {
        class: "badge-chip" + (b.on ? " on" : ""),
        title: t("badge." + b.id + "Hint", ""),
        "aria-label": t("badge." + b.id, b.id) + (b.on ? "" : " (locked)")
      }, [
        el("span", { class: "be", text: b.emoji }),
        el("span", { class: "bn", "data-i18n": "badge." + b.id, text: t("badge." + b.id, b.id) })
      ]));
    });
    zone.appendChild(grid);
  }

  function renderAll() {
    // Locale can change under us, and it decides which apps exist at all.
    recomputeCatalogue();
    applyCatalogueVisibility();
    applyGenreOverflow();
    document.getElementById("streak-current").textContent = s.current;
    document.getElementById("streak-best").textContent = s.best;
    renderFirstRun();
    renderWrappedChip();
    applyReturningVisibility();
    renderToday();
    renderJumpBack();
    renderShareBtn();
    renderBadges();
    markNewCards();
  }
  buildGenreSections();
  renderAll();

  // ---- PWA install prompt ---------------------------------------------------
  // Only appears when the browser says the site is installable; dismissal is
  // remembered for 14 days. (iOS has no beforeinstallprompt — nothing shows.)
  var deferredInstall = null;
  var DISMISS_MS = 14 * 86400000;

  function renderInstallCard() {
    if (document.getElementById("install-card")) return;
    var anchor = document.getElementById("today-zone");
    if (!anchor) return;
    var card = el("section", { class: "card", id: "install-card", style: "margin:0 0 var(--space-4); padding:var(--space-3) var(--space-4); display:flex; align-items:center; gap:12px; flex-wrap:wrap" }, [
      el("span", { style: "font-size:1.6rem", "aria-hidden": "true" }, ["📲"]),
      el("span", { style: "flex:1; min-width:180px" }, [
        el("strong", { "data-i18n": "pwa.title", text: t("pwa.title", "Install Quirky") }),
        el("div", { class: "dim", style: "font-size:0.85rem", "data-i18n": "pwa.body", text: t("pwa.body", "Your daily puzzles, one tap from the home screen.") })
      ]),
      el("button", {
        class: "btn btn-primary btn-sm", "data-i18n": "pwa.install", text: t("pwa.install", "Install"),
        onclick: function () {
          if (!deferredInstall) return;
          deferredInstall.prompt();
          deferredInstall.userChoice.then(function (choice) {
            Quirky.analytics.track("hub_install", { outcome: choice.outcome });
            if (choice.outcome === "accepted") card.remove();
          });
        }
      }),
      el("button", {
        class: "btn btn-ghost btn-sm", "data-i18n": "pwa.later", text: t("pwa.later", "Later"),
        onclick: function () {
          Quirky.storage.set("installDismissedAt", Date.now());
          card.remove();
        }
      })
    ]);
    anchor.parentNode.insertBefore(card, anchor);
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferredInstall = e;
    var dismissed = Quirky.storage.get("installDismissedAt", 0);
    if (Date.now() - dismissed < DISMISS_MS) return;
    renderInstallCard();
  });

  document.addEventListener("quirky:languagechange", renderAll);

  // ---- Popularity (progressive enhancement) ---------------------------------
  // Orders the catalogue by what people actually play. Deliberately additive:
  // fetch() does not exist usefully on file:// and the endpoint can fail, so
  // every failure path simply leaves the editorial order in place.
  //
  // Nothing here runs until /api/popular says its sample is big enough — with a
  // handful of visits a "most played" ordering is just noise wearing a badge.
  function reorderCatalog(ids) {
    var host = document.querySelector('section[aria-label="All games and tools"]');
    if (!host) return;
    var rank = {};
    ids.forEach(function (id, i) { rank[id] = i; });
    // Each genre section owns its own grid now, so popularity re-sorts WITHIN
    // a genre rather than across the whole catalogue — grouping stays intact.
    var grids = Array.prototype.slice.call(host.querySelectorAll(".app-grid"));
    grids.forEach(function (grid) {
      var cards = Array.prototype.slice.call(grid.querySelectorAll("a.app-card"));
      cards
        .map(function (card) {
          var m = /apps\/([a-z]+)\//.exec(card.getAttribute("href") || "");
          var id = m ? m[1] : "";
          // Unranked apps (brand new, no traffic yet) keep their editorial slot
          // at the end rather than being flung to the top by a missing score.
          return { card: card, r: id in rank ? rank[id] : Number.MAX_SAFE_INTEGER };
        })
        .sort(function (a, b) { return a.r - b.r; })
        .forEach(function (x) { grid.appendChild(x.card); });
    });
    // Reordering can change which cards fall within each section's cap.
    applyGenreOverflow();
  }

  function applyPopularity() {
    if (!window.fetch || location.protocol === "file:") return;
    fetch("/api/popular", { cache: "force-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.ok || !data.sampled || !data.ids.length) return;
        reorderCatalog(data.ids);
        // Promote the top dailies into the proven pool, then re-render the
        // lineup so tomorrow's picks follow real behaviour, not my guess.
        var topDailies = data.ids.filter(function (id) {
          return byId[id] && byId[id].daily;
        }).slice(0, 6);
        if (topDailies.length >= 2) {
          provenIds = topDailies;
          renderToday();
        }
      })
      .catch(function () { /* editorial order stands */ });
  }
  applyPopularity();
})();
