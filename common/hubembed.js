/* Quirky — generic contract for games embedded in the hub's #hub-play slot.
   A game registers a mini once (registerMini); common/hub-rotate.js decides
   which registered id to show today and calls mountMini. Keeps the rotation
   logic ignorant of any single game's markup or state. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var minis = {};

  Quirky.hub = {
    registerMini: function (id, def) { minis[id] = def; },
    hasMini: function (id) { return !!minis[id]; },
    mountMini: function (id, container) {
      var def = minis[id];
      if (!def || typeof def.mount !== "function") return false;
      def.mount(container);
      return true;
    },
    miniInstrKey: function (id) {
      var def = minis[id];
      return def && def.instrKey;
    }
  };
})();
