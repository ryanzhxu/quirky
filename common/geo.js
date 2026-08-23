/* Quirky — great-circle math shared by Great Circle (airports) and Skyline (cities). */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var R = 6371; // km
  var MAX_KM = 20015; // half of Earth's circumference (antipode distance)
  var D2R = Math.PI / 180;

  // Haversine distance in km.
  function distanceKm(lat1, lon1, lat2, lon2) {
    var dLat = (lat2 - lat1) * D2R;
    var dLon = (lon2 - lon1) * D2R;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * D2R) * Math.cos(lat2 * D2R) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  // Initial bearing from point 1 toward point 2, degrees clockwise from north.
  function bearingDeg(lat1, lon1, lat2, lon2) {
    var y = Math.sin((lon2 - lon1) * D2R) * Math.cos(lat2 * D2R);
    var x = Math.cos(lat1 * D2R) * Math.sin(lat2 * D2R) -
            Math.sin(lat1 * D2R) * Math.cos(lat2 * D2R) * Math.cos((lon2 - lon1) * D2R);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  var ARROWS = ["⬆️", "↗️", "➡️", "↘️",
                "⬇️", "↙️", "⬅️", "↖️"];
  var DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

  function bearingToArrow(deg) { return ARROWS[Math.round(deg / 45) % 8]; }
  function bearingToDir(deg) { return DIRS[Math.round(deg / 45) % 8]; }

  // 0..100, hotter = closer.
  function proximityPct(km) {
    return Math.max(0, Math.round(100 * (1 - km / MAX_KM)));
  }

  // Spoiler-free heat square for the emoji share grid.
  function heatSquare(km) {
    if (km < 1) return "🎯";        // direct hit
    if (km < 500) return "🟩";      // green
    if (km < 2000) return "🟨";     // yellow
    if (km < 5000) return "🟧";     // orange
    return "⬛";                          // black
  }

  Quirky.geo = {
    MAX_KM: MAX_KM,
    distanceKm: distanceKm,
    bearingDeg: bearingDeg,
    bearingToArrow: bearingToArrow,
    bearingToDir: bearingToDir,
    proximityPct: proximityPct,
    heatSquare: heatSquare
  };
})();
