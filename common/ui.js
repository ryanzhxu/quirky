/* Quirky — shared UI: header/footer chrome, theme toggle, modals, toasts,
   autocomplete, tiny DOM helpers. Requires config.js, storage.js. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  // ---- Tiny DOM helper ----------------------------------------------------
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (attrs[k] === null || attrs[k] === undefined) return; // omit, don't coerce to the string "null"/"undefined"
        if (k === "class") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else if (k.indexOf("on") === 0) node.addEventListener(k.slice(2), attrs[k]);
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  // ---- i18n helper (safe to call before i18n.js loads) --------------------
  function T(k) { return (Quirky.i18n && Quirky.i18n.t) ? Quirky.i18n.t(k) : k; }

  // ---- Theme ---------------------------------------------------------------
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    Quirky.storage.set("theme", theme);
    var btn = document.querySelector(".theme-toggle");
    if (btn) btn.textContent = theme === "light" ? "🌙" : "☀️";
  }
  function initTheme() {
    var saved = Quirky.storage.get("theme", "dark"); // dark-mode-first
    document.documentElement.setAttribute("data-theme", saved);
  }
  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(cur === "light" ? "dark" : "light");
  }

  // ---- Toast ---------------------------------------------------------------
  function toast(msg, ms) {
    var zone = document.querySelector(".toast-zone");
    if (!zone) { zone = el("div", { class: "toast-zone", role: "status", "aria-live": "polite" }); document.body.appendChild(zone); }
    var t = el("div", { class: "toast", text: msg });
    zone.appendChild(t);
    setTimeout(function () { t.style.opacity = "0"; t.style.transition = "opacity 300ms"; }, (ms || 2200) - 300);
    setTimeout(function () { t.remove(); }, ms || 2200);
  }

  // ---- Modal ---------------------------------------------------------------
  function modal(opts) {
    var prevFocus = document.activeElement;
    var closeBtn = el("button", { class: "btn btn-sm btn-ghost icon-btn", "aria-label": "Close", text: "✕", onclick: close });
    var title = el("h2", {}, [el("span", { text: opts.title || "" }), closeBtn]);
    var box = el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-label": opts.title || "Dialog" }, [title]);
    if (typeof opts.body === "string") box.appendChild(el("div", { html: opts.body }));
    else if (opts.body) box.appendChild(opts.body);
    (opts.actions || []).forEach(function (a) { box.appendChild(a); });
    var backdrop = el("div", { class: "modal-backdrop" }, [box]);
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    function close() {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      if (prevFocus && prevFocus.focus) prevFocus.focus();
      if (opts.onclose) opts.onclose();
    }
    document.body.appendChild(backdrop);
    closeBtn.focus();
    return { close: close, box: box };
  }

  // ---- Header / footer chrome ----------------------------------------------
  // root: relative path to the site root ("./" on the hub, "../../" in apps).
  function initChrome(opts) {
    opts = opts || {};
    var root = opts.root || "./";
    var cfg = Quirky.config;
    initTheme();
    if (opts.accent) document.body.style.setProperty("--accent", opts.accent);

    // Unlock "remove ads" once the /unlock Pages Function has verified the Stripe
    // payment server-side (it redirects back with ?unlocked=1 and sets quirky_ads=1).
    try {
      var q = new URLSearchParams(location.search);
      var cookieOk = /(?:^|;\s*)quirky_ads=1/.test(document.cookie);
      if (q.get("unlocked") === "1" || cookieOk) {
        Quirky.storage.set("adsRemoved", true);
        if (q.has("unlocked")) {
          history.replaceState(null, "", location.pathname);
          setTimeout(function () { toast(T("toast.adsThanks")); }, 500);
        }
      } else if (q.get("unlocked") === "0") {
        history.replaceState(null, "", location.pathname);
        setTimeout(function () { toast(T("toast.notVerified")); }, 500);
      }
    } catch (e) { /* ignore */ }

    var header = document.getElementById("site-header");
    if (header) {
      header.className = "site-header";
      header.appendChild(el("a", { class: "brand", href: root + "index.html" }, [
        el("span", { class: "orb", "aria-hidden": "true" }), cfg.BRAND,
        el("span", { class: "brand-cn", "data-i18n": "chrome.brandSuffix" })
      ]));
      if (opts.app) header.appendChild(el("span", { class: "header-app", text: opts.app }));
      var actions = el("div", { class: "header-actions" });
      if (Quirky.i18n) {
        var langWrap = el("div", { class: "lang-switch", role: "group", "aria-label": T("switcher.label") });
        Quirky.i18n.SUPPORTED.forEach(function (lc) {
          langWrap.appendChild(el("button", {
            class: "lang-btn", "data-set-lang": lc, text: Quirky.i18n.NATIVE[lc],
            onclick: function () { Quirky.i18n.apply(lc); }
          }));
        });
        actions.appendChild(langWrap);
      }
      actions.appendChild(el("button", {
        class: "btn btn-ghost icon-btn theme-toggle",
        "aria-label": "Toggle light or dark theme",
        text: (Quirky.storage.get("theme", "dark") === "light" ? "🌙" : "☀️"),
        onclick: toggleTheme
      }));
      header.appendChild(actions);
    }

    var footer = document.getElementById("site-footer");
    if (footer) {
      footer.className = "site-footer";
      var links = el("div", { class: "foot-links" });
      links.appendChild(el("button", { class: "linklike", "data-i18n": "chrome.about", text: T("chrome.about"), onclick: function () { showAbout(root); } }));
      links.appendChild(el("a", { class: "linklike", href: root + "privacy/index.html", "data-i18n": "chrome.privacy", text: T("chrome.privacy") }));
      links.appendChild(el("a", { class: "linklike", href: root + "terms/index.html", "data-i18n": "chrome.terms", text: T("chrome.terms") }));
      links.appendChild(el("a", { class: "linklike", href: root + "refunds/index.html", "data-i18n": "chrome.refunds", text: T("chrome.refunds") }));
      links.appendChild(el("a", { class: "linklike", href: root + "contact/index.html", "data-i18n": "chrome.contact", text: T("chrome.contact") }));
      if (cfg.BUYMEACOFFEE_URL) {
        links.appendChild(el("a", { href: cfg.BUYMEACOFFEE_URL, target: "_blank", rel: "noopener", "data-i18n": "chrome.coffee", text: T("chrome.coffee") }));
      }
      if (cfg.REMOVE_ADS_PAYMENT_LINK && !Quirky.storage.get("adsRemoved", false)) {
        links.appendChild(el("a", {
          href: cfg.REMOVE_ADS_PAYMENT_LINK, target: "_blank", rel: "noopener",
          class: "linklike", "data-i18n": "chrome.removeAdsPaid", text: T("chrome.removeAdsPaid")
        }));
      }
      if (cfg.FLAGS.REMOVE_ADS_TOGGLE) {
        var removed = Quirky.storage.get("adsRemoved", false);
        links.appendChild(el("button", {
          class: "linklike",
          "data-i18n": removed ? "chrome.showAds" : "chrome.removeAds",
          text: removed ? T("chrome.showAds") : T("chrome.removeAds"),
          onclick: function (e) {
            var now = !Quirky.storage.get("adsRemoved", false);
            Quirky.storage.set("adsRemoved", now);
            e.target.setAttribute("data-i18n", now ? "chrome.showAds" : "chrome.removeAds");
            e.target.textContent = now ? T("chrome.showAds") : T("chrome.removeAds");
            if (Quirky.ads) Quirky.ads.refresh();
            toast(now ? T("toast.adsHidden") : T("toast.adsRestored"));
          }
        }));
      }
      footer.appendChild(links);
      footer.appendChild(el("div", {}, [
        "© " + new Date().getFullYear() + " " + cfg.BRAND + " · ",
        el("span", { "data-i18n": "chrome.madeWith", text: T("chrome.madeWith") })
      ]));
    }

    if (Quirky.i18n) Quirky.i18n.init();
    if (Quirky.ads) Quirky.ads.init();
    if (Quirky.analytics) Quirky.analytics.pageview();
    registerSW(root);
  }

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }

  function showAbout(root) {
    modal({
      title: T("about.title"),
      body: "<p>" + esc(T("about.p1")) + "</p>" +
            "<p class='dim'>" + esc(T("about.p2")) + "</p>" +
            "<p><a href='" + root + "index.html'>" + esc(T("about.browse")) + "</a></p>"
    });
  }

  function registerSW(root) {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;
    navigator.serviceWorker.register(root + "sw.js").catch(function () { /* non-fatal */ });
  }

  // ---- Autocomplete ---------------------------------------------------------
  // input: an <input>; search(query) -> array of {label, sub, value};
  // onPick(item) fires when the player picks an entry.
  function autocomplete(input, search, onPick) {
    var wrap = input.parentElement;
    wrap.classList.add("ac-wrap");
    var list = el("ul", { class: "ac-list hidden", role: "listbox" });
    wrap.appendChild(list);
    var items = [], sel = -1;

    function render() {
      list.innerHTML = "";
      items.forEach(function (it, i) {
        var li = el("li", { role: "option", "aria-selected": String(i === sel) }, [
          el("span", { text: it.label }), el("span", { class: "sub", text: it.sub || "" })
        ]);
        li.addEventListener("mousedown", function (e) { e.preventDefault(); pick(i); });
        list.appendChild(li);
      });
      list.classList.toggle("hidden", items.length === 0);
    }
    function pick(i) {
      var it = items[i];
      if (!it) return;
      items = []; sel = -1; render();
      onPick(it);
    }
    input.addEventListener("input", function () {
      var q = input.value.trim();
      items = q.length >= 1 ? search(q).slice(0, 8) : [];
      sel = items.length ? 0 : -1;
      render();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { sel = Math.min(sel + 1, items.length - 1); render(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); render(); e.preventDefault(); }
      else if (e.key === "Enter") { if (sel >= 0) { pick(sel); e.preventDefault(); } }
      else if (e.key === "Escape") { items = []; render(); }
    });
    input.addEventListener("blur", function () { setTimeout(function () { items = []; render(); }, 120); });
    return { clear: function () { items = []; render(); } };
  }

  // ---- Cross-app "play the rest" panel + unified daily streak --------------
  // Drop into a daily game's end screen: shows the streak, X/N progress, and
  // links to the daily games not yet played today. root: path to site root.
  function nextUp(root, currentAppId) {
    var s = Quirky.storage.computeStreak();
    var done = s.doneToday || [];
    var dailyApps = (Quirky.apps || []).filter(function (a) { return a.daily; });
    var doneCount = dailyApps.filter(function (a) { return done.indexOf(a.id) !== -1; }).length;

    var dots = el("div", { class: "nextup-dots" });
    dailyApps.forEach(function (a) {
      dots.appendChild(el("span", {
        class: "nd" + (done.indexOf(a.id) !== -1 ? " on" : ""),
        title: a.name, text: a.emoji
      }));
    });

    var wrap = el("div", { class: "nextup" }, [
      el("div", { class: "nextup-head" }, [
        el("span", { class: "nextup-streak", text: "🔥 " + s.current + "-day streak" }),
        el("span", { class: "nextup-progress", text: doneCount + "/" + dailyApps.length + " today" })
      ]),
      dots
    ]);

    // Suggest at most three, lineup games first. Listing every remaining daily
    // turned a 14-game catalog into a homework list; three reads as an
    // invitation. Lineup order keeps the hub and the end screen telling the
    // same story about what "today" is.
    var undone = dailyApps.filter(function (a) { return a.id !== currentAppId && done.indexOf(a.id) === -1; });
    var lineupIds = Quirky.daily.pickDailyN(dailyApps.map(function (a) { return a.id; }), "lineup", 3);
    var remaining = undone.filter(function (a) { return lineupIds.indexOf(a.id) !== -1; })
      .concat(undone.filter(function (a) { return lineupIds.indexOf(a.id) === -1; }))
      .slice(0, 3);

    if (remaining.length) {
      wrap.appendChild(el("div", { class: "nextup-label", text: T("nextup.try") }));
      var row = el("div", { class: "nextup-games" });
      remaining.forEach(function (a) {
        row.appendChild(el("a", {
          class: "nextup-game", href: root + a.dir + "index.html",
          style: "--card-accent:" + a.accent
        }, [
          el("span", { class: "ng-emoji", text: a.emoji }),
          el("span", { class: "ng-name", text: a.name }),
          el("span", { class: "ng-go", text: "Play →" })
        ]));
      });
      wrap.appendChild(row);
    } else {
      wrap.appendChild(el("div", { class: "nextup-label", text: "🎉 All daily games done today — come back tomorrow!" }));
    }
    wrap.appendChild(el("a", { class: "nextup-all", href: root + "index.html", text: "See all games →" }));
    return wrap;
  }

  // Replace any existing panel in `host` and append a fresh one.
  function mountNextUp(host, root, currentAppId) {
    if (!host) return;
    var old = host.querySelector(".nextup");
    if (old) old.remove();
    host.appendChild(nextUp(root, currentAppId));
  }

  Quirky.ui = {
    el: el,
    toast: toast,
    modal: modal,
    initChrome: initChrome,
    toggleTheme: toggleTheme,
    autocomplete: autocomplete,
    nextUp: nextUp,
    mountNextUp: mountNextUp
  };
})();
