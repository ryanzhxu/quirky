/* Quirky — decides which registered mini plays in the hub's #hub-play slot
   today, and keeps the instructions line under it in sync. See
   common/hubembed.js for the contract each mini registers against. Must
   load after every mini's own script (hubplay.js, apps/pulse/mini.js,
   apps/reflex/mini.js) so they have already registered by the time boot()
   runs. */
(function () {
  "use strict";
  if (!window.Quirky || !Quirky.hub || !Quirky.daily) return;

  // Same rotation for everyone today; cycles through the whole list once
  // before repeating (Quirky.daily.pickDaily), same primitive the hub's
  // "Today" card lineup already uses.
  var CANDIDATES = ["connections", "pulse", "reflex"];

  function t(k) { return Quirky.i18n ? Quirky.i18n.t(k) : k; }

  function pick() {
    var available = CANDIDATES.filter(function (id) { return Quirky.hub.hasMini(id); });
    if (!available.length) return null;
    return Quirky.daily.pickDaily(available, "hub-feature");
  }

  function setInstr(id) {
    var key = Quirky.hub.miniInstrKey(id);
    var span = document.getElementById("hub-instr-text");
    if (span && key) span.textContent = t(key);
  }

  function boot() {
    var zone = document.getElementById("hub-play");
    var id = pick();
    if (!zone || !id) return;
    Quirky.hub.mountMini(id, zone);
    setInstr(id);
    document.addEventListener("quirky:languagechange", function () { setInstr(id); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
