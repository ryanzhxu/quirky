/* Quirky i18n — runtime, no-build. Ported from the portfolio-site i18n report.
   Locales: en, zh-hk (Traditional, Hong Kong vocabulary), zh-cn (Simplified).
   Simplified and Traditional are SEPARATE hand-written dictionaries — never
   machine-converted (they are different vocabularies, not just glyphs).

   Usage in HTML:  <h1 data-i18n="hero.title">English text</h1>
                   <input data-i18n-attr="placeholder:search.ph">
   Ship real English inside elements so the page reads if JS fails. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var STORAGE_KEY = "lang";
  // Order here is switcher order. zh-tw and zh-hk are BOTH Traditional but are
  // different languages in practice: zh-hk is Cantonese 口語, zh-tw is Taiwan
  // Mandarin. They are never fallbacks for each other.
  var SUPPORTED = ["en", "zh-tw", "zh-hk", "zh-cn"];
  var DEFAULT = "en";
  // BCP-47 tag for <html lang> and Intl. Keep correct even though codes are short.
  var HTML_LANG = { "en": "en", "zh-tw": "zh-Hant-TW", "zh-hk": "zh-Hant-HK", "zh-cn": "zh-Hans" };
  // Labelled by place, not script: with two Traditional locales "繁體" stopped
  // being a unique label.
  var NATIVE = { "en": "EN", "zh-tw": "台灣", "zh-hk": "香港", "zh-cn": "简体" };

  var dicts = {};
  var current = DEFAULT;

  function register(locale, dict) { dicts[locale] = dict; }

  function lookup(dict, key) {
    if (!dict) return undefined;
    return key.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, dict);
  }

  var missWarned = {};
  function t(key, locale) {
    var loc = locale || current;
    var v = lookup(dicts[loc], key);
    if (v == null) v = lookup(dicts[DEFAULT], key);
    if (v == null) {
      if (Quirky.log && !missWarned[key]) { missWarned[key] = 1; Quirky.log.warn("i18n", "missing key", key, "(locale " + loc + ")"); }
      return key;
    }
    return v;
  }

  function apply(locale) {
    if (SUPPORTED.indexOf(locale) === -1) locale = DEFAULT;
    current = locale;
    document.documentElement.lang = HTML_LANG[locale] || locale;
    document.documentElement.setAttribute("data-lang", locale);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.getAttribute("data-i18n"), locale);
      if (typeof v === "string") el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(",").forEach(function (pair) {
        var bits = pair.split(":");
        var v = t(bits[1].trim(), locale);
        if (typeof v === "string") el.setAttribute(bits[0].trim(), v);
      });
    });
    // Reflect the active state on any switcher buttons.
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === locale));
    });
    try { localStorage.setItem("quirky:" + STORAGE_KEY, JSON.stringify(locale)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("quirky:languagechange", { detail: locale }));
  }

  function detect() {
    try {
      var raw = localStorage.getItem("quirky:" + STORAGE_KEY);
      var saved = raw && JSON.parse(raw);
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    var langs = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < langs.length; i++) {
      var tag = (langs[i] || "").toLowerCase();
      if (tag.indexOf("zh") !== 0) continue;
      // REGION BEFORE SCRIPT. The previous order tested "hant" first and sent
      // every Traditional tag to zh-hk, so a zh-TW browser was served Cantonese
      // — traditional characters, but not the reader's language.
      if (/-tw\b/.test(tag)) return "zh-tw";
      if (/-(hk|mo)\b/.test(tag)) return "zh-hk";
      if (tag.indexOf("hans") !== -1) return "zh-cn";
      // Bare "zh-Hant" carries no region. Taiwan is roughly four times the
      // Hong Kong audience, so it is the better default for the ambiguous case.
      if (tag.indexOf("hant") !== -1) return "zh-tw";
      return "zh-cn";
    }
    return DEFAULT;
  }

  function init() { apply(detect()); }
  function htmlLang() { return HTML_LANG[current] || current; }

  Quirky.i18n = {
    register: register, apply: apply, t: t, init: init, detect: detect,
    htmlLang: htmlLang, SUPPORTED: SUPPORTED, NATIVE: NATIVE,
    get current() { return current; }
  };
})();
