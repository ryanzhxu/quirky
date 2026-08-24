/* Fair Split — tip calculator + bill splitter. All math on-device, instant. */
(function () {
  "use strict";
  var ui = Quirky.ui;
  var t = function (k) { return (window.Quirky && Quirky.i18n) ? Quirky.i18n.t(k) : k; };

  Quirky.ui.initChrome({ root: "../../", app: "Fair Split", accent: "#a3e635" });

  var billEl = document.getElementById("bill");
  var customEl = document.getElementById("tip-custom");
  var peopleEl = document.getElementById("people");
  var peopleOut = document.getElementById("people-out");
  var roundEl = document.getElementById("round-up");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".sp-chip"));
  var tracked = false;

  var tipPct = Quirky.storage.get("sp:tip", 15);
  var people = Quirky.storage.get("sp:people", 2);
  peopleEl.value = people; peopleOut.textContent = people;

  function markChips() {
    var matched = false;
    chips.forEach(function (c) {
      var on = parseInt(c.getAttribute("data-tip"), 10) === tipPct;
      c.classList.toggle("active", on);
      if (on) matched = true;
    });
    if (!matched) customEl.value = tipPct; else customEl.value = "";
  }
  markChips();

  function money(v) {
    return v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function render() {
    var bill = parseFloat(billEl.value) || 0;
    var tip = bill * tipPct / 100;
    var total = bill + tip;
    var each = people > 0 ? total / people : 0;
    var overOut = document.getElementById("over-out");
    var rounded = each;
    if (roundEl.checked && each > 0) {
      rounded = Math.ceil(each);
      var over = rounded * people - total;
      overOut.textContent = t("sp.over").replace("{v}", money(over));
      overOut.classList.toggle("hidden", over < 0.005);
    } else {
      overOut.classList.add("hidden");
    }
    document.getElementById("each").textContent = money(rounded);
    document.getElementById("tip-out").textContent = t("sp.tipOut").replace("{p}", tipPct).replace("{v}", money(tip));
    document.getElementById("total-out").textContent = t("sp.totalOut").replace("{v}", money(total));
    if (bill > 0 && !tracked) { tracked = true; Quirky.analytics.track("split_calc"); }
  }

  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      tipPct = parseInt(c.getAttribute("data-tip"), 10);
      Quirky.storage.set("sp:tip", tipPct);
      markChips(); render();
    });
  });
  customEl.addEventListener("input", function () {
    var v = parseFloat(customEl.value);
    if (!isNaN(v) && v >= 0 && v <= 100) {
      tipPct = v;
      Quirky.storage.set("sp:tip", tipPct);
      chips.forEach(function (c) { c.classList.remove("active"); });
      render();
    }
  });
  function setPeople(v) {
    people = Math.min(30, Math.max(1, v));
    peopleEl.value = people; peopleOut.textContent = people;
    Quirky.storage.set("sp:people", people);
    render();
  }
  peopleEl.addEventListener("input", function () { setPeople(parseInt(peopleEl.value, 10) || 1); });
  document.getElementById("p-minus").addEventListener("click", function () { setPeople(people - 1); });
  document.getElementById("p-plus").addEventListener("click", function () { setPeople(people + 1); });
  billEl.addEventListener("input", render);
  roundEl.addEventListener("change", render);

  document.getElementById("btn-copy").addEventListener("click", function () {
    var bill = parseFloat(billEl.value) || 0;
    if (bill <= 0) { ui.toast(t("sp.noBill")); return; }
    Quirky.analytics.track("split_copy");
    var text = t("sp.copyText")
      .replace("{bill}", money(bill))
      .replace("{p}", tipPct)
      .replace("{total}", money(bill * (1 + tipPct / 100)))
      .replace("{n}", people)
      .replace("{each}", document.getElementById("each").textContent);
    Quirky.share.shareResult({ title: "Fair Split", text: text, url: Quirky.share.siteUrl("apps/split/") });
  });

  document.addEventListener("quirky:languagechange", render);
  render();
})();
