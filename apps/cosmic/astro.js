/* Cosmic — compact astronomy for natal basics.
   Sun sign is exact. Moon and Rising use standard low-precision algorithms
   (Meeus-style truncated series): Moon good to ~0.5°, Rising to a few degrees
   given an approximate birth time/timezone. The UI is honest about this. */
(function () {
  "use strict";
  window.Quirky = window.Quirky || {};

  var D2R = Math.PI / 180;
  function norm360(x) { return ((x % 360) + 360) % 360; }
  function sinD(x) { return Math.sin(x * D2R); }
  function cosD(x) { return Math.cos(x * D2R); }
  function tanD(x) { return Math.tan(x * D2R); }

  // Julian Day from a UTC calendar date + decimal hours.
  function julianDay(y, m, d, hoursUTC) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) +
           d + B - 1524.5 + hoursUTC / 24;
  }

  // Apparent-ish solar ecliptic longitude (degrees). Accuracy ≪ 1°.
  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525;
    var L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    var M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M) +
            (0.019993 - 0.000101 * T) * sinD(2 * M) +
            0.000289 * sinD(3 * M);
    return norm360(L0 + C);
  }

  // Lunar ecliptic longitude (degrees), truncated ELP series (~0.3° accuracy).
  function moonLongitude(jd) {
    var T = (jd - 2451545.0) / 36525;
    var Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
    var D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
    var M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
    var Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
    var F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T);
    var dL =
      6.288774 * sinD(Mp) +
      1.274027 * sinD(2 * D - Mp) +
      0.658314 * sinD(2 * D) +
      0.213618 * sinD(2 * Mp) -
      0.185116 * sinD(M) -
      0.114332 * sinD(2 * F) +
      0.058793 * sinD(2 * D - 2 * Mp) +
      0.057066 * sinD(2 * D - M - Mp) +
      0.053322 * sinD(2 * D + Mp) +
      0.045758 * sinD(2 * D - M) -
      0.040923 * sinD(M - Mp) -
      0.034720 * sinD(D) -
      0.030383 * sinD(M + Mp);
    return norm360(Lp + dL);
  }

  // Mean obliquity of the ecliptic (degrees).
  function obliquity(jd) {
    var T = (jd - 2451545.0) / 36525;
    return 23.4392911 - 0.0130042 * T;
  }

  // Local sidereal time in degrees.
  function siderealDeg(jd, lonDeg) {
    var gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0);
    return norm360(gmst + lonDeg);
  }

  // Ecliptic longitude of the Ascendant (degrees).
  function ascendant(jd, latDeg, lonDeg) {
    var ramc = siderealDeg(jd, lonDeg);
    var e = obliquity(jd);
    var asc = Math.atan2(cosD(ramc), -(sinD(ramc) * cosD(e) + tanD(latDeg) * sinD(e))) / D2R;
    asc = norm360(asc);
    // atan2 form above yields the descendant half in some quadrants; the
    // ascendant must lie in the half-sky "rising" east of the meridian:
    // enforce Asc within 180° after RAMC's culminating point.
    var mc = Math.atan2(sinD(ramc), cosD(ramc) * cosD(e)) / D2R;
    mc = norm360(mc);
    if (norm360(asc - mc) > 180) asc = norm360(asc + 180);
    return asc;
  }

  // 0=Aries … 11=Pisces from an ecliptic longitude.
  function signIndex(lon) { return Math.floor(norm360(lon) / 30); }
  function degInSign(lon) { return norm360(lon) % 30; }

  Quirky.astro = {
    julianDay: julianDay,
    sunLongitude: sunLongitude,
    moonLongitude: moonLongitude,
    obliquity: obliquity,
    siderealDeg: siderealDeg,
    ascendant: ascendant,
    signIndex: signIndex,
    degInSign: degInSign
  };
})();
