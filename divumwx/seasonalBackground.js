/*
##############################################################################################
# seasonalBackground.js version 1.1.0
#  Picks the page body background photo for the current season at the
#  station's location, swapping seasons for the southern hemisphere, or
#  leaves the plain theme colour when the installer's "Page background" answer
#  was 'solid'. Seasons are meteorological (whole months: Dec-Feb winter,
#  Mar-May spring...) or, with the installer's "Seasons" answer
#  'astronomical' ([DivumWXCards] season_type, meta.season_type), run from
#  equinox to solstice: spring from the March equinox, summer from the June
#  solstice, autumn from the September equinox, winter from the December
#  solstice, changing at the moment of each.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
#
#  Sets <html data-bg-season="winter|spring|summer|autumn">; header.css maps each
#  value to img/seasons/<season>.jpg. With 'solid' the attribute is removed.
#
#  Station latitude, the background choice and the season type come from the
#  "meta" block of jsondata/archive.json (latitude from weewx.conf's [Station],
#  page_background and season_type from [DivumWXCards]). Both are cached in localStorage so the right background
#  is shown at once on later page loads. Until the first successful read, a
#  seasonal photo for the northern hemisphere is assumed. The season follows
#  the date at the station (meta.timezone), not on the viewer's device, so it
#  changes at the station's midnight wherever the page is viewed; without a
#  timezone the device's date is used. Re-checked every 10 minutes and
#  whenever the tab becomes visible, so a page left open (e.g. a kiosk)
#  changes over on its own.
#
#  A page shown inside another (a dashboard modal's iframe) keeps its plain
#  theme colour: the photo belongs to the page behind it, not to every chart
#  window opened over it.
*/
(function () {
  'use strict';

  var LAT_CACHE_KEY = 'divumwxStationLatitude';
  var TZ_CACHE_KEY = 'divumwxStationTimezone';
  var MODE_CACHE_KEY = 'divumwxPageBackground';
  var TYPE_CACHE_KEY = 'divumwxSeasonType';
  var RECHECK_MS = 10 * 60 * 1000;
  var NORTHERN_SEASON_BY_MONTH = [
    'winter', 'winter', 'spring', 'spring', 'spring', 'summer',
    'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'
  ];
  var SOUTHERN_SWAP = { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' };

  // Resolve paths against this script's own location so pages in any folder work.
  var scriptSrc = (document.currentScript && document.currentScript.src) || window.location.href;
  var archiveUrl = new URL('jsondata/archive.json', scriptSrc).href;

  function readCache(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function writeCache(key, value) {
    try { localStorage.setItem(key, String(value)); } catch (e) { /* storage unavailable */ }
  }

  var cachedLat = parseFloat(readCache(LAT_CACHE_KEY));
  var stationLat = isFinite(cachedLat) ? cachedLat : null;
  var mode = readCache(MODE_CACHE_KEY) === 'solid' ? 'solid' : 'seasonal';
  var stationTZ = readCache(TZ_CACHE_KEY) || null;
  var seasonType = readCache(TYPE_CACHE_KEY) === 'astronomical' ? 'astronomical' : 'meteorological';

  // Month (0-11) at the station; the device's month if the station's time
  // zone isn't known (or the browser doesn't recognise it).
  function stationMonth(date) {
    if (stationTZ && window.Intl && Intl.DateTimeFormat) {
      try {
        var m = new Intl.DateTimeFormat('en-GB', { timeZone: stationTZ, month: 'numeric' }).format(date);
        var n = parseInt(m, 10);
        if (n >= 1 && n <= 12) return n - 1;
      } catch (e) { /* unknown time zone */ }
    }
    return date.getMonth();
  }

  // ---- astronomical seasons: Meeus, Astronomical Algorithms ch. 27 ----
  // The moments of the equinoxes and solstices (years 1000-3000), within a
  // minute or so of the published times.
  var EQ_MEAN = [  // JDE0 = a + bY + cY^2 + dY^3 + eY^4, Y = (year - 2000) / 1000
    [2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057],  // March equinox
    [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.00030],   // June solstice
    [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078],   // September equinox
    [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032]   // December solstice
  ];
  var EQ_TERMS = [  // A, B (deg), C (deg per Julian century)
    [485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112],
    [156, 73.14, 45036.886], [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906],
    [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226],
    [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417], [18, 155.12, 67555.328],
    [17, 288.79, 4562.452], [16, 198.04, 62894.029], [14, 199.76, 31436.921], [12, 95.39, 14577.848],
    [12, 287.11, 31931.756], [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074]
  ];
  // Unix ms of the year's March equinox (k=0), June solstice (1),
  // September equinox (2) or December solstice (3).
  function equinoxSolstice(year, k) {
    var c = EQ_MEAN[k], Y = (year - 2000) / 1000, d2r = Math.PI / 180;
    var jde0 = c[0] + Y * (c[1] + Y * (c[2] + Y * (c[3] + Y * c[4])));
    var T = (jde0 - 2451545.0) / 36525, W = (35999.373 * T - 2.47) * d2r;
    var dl = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W), S = 0;
    for (var i = 0; i < EQ_TERMS.length; i++) {
      S += EQ_TERMS[i][0] * Math.cos((EQ_TERMS[i][1] + EQ_TERMS[i][2] * T) * d2r);
    }
    return (jde0 + 0.00001 * S / dl - 2440587.5) * 86400000 - 69000;  // TT -> UTC
  }
  var NORTHERN_SEASON_FROM = ['spring', 'summer', 'autumn', 'winter'];
  function astronomicalNorthern(date) {
    var t = date.getTime(), y = date.getUTCFullYear(), season = 'winter';
    for (var k = 0; k < 4; k++) {
      if (t >= equinoxSolstice(y, k)) season = NORTHERN_SEASON_FROM[k];
    }
    return season;
  }

  function seasonFor(date, lat) {
    var northern = seasonType === 'astronomical'
      ? astronomicalNorthern(date)
      : NORTHERN_SEASON_BY_MONTH[stationMonth(date)];
    return (lat == null || lat >= 0) ? northern : SOUTHERN_SWAP[northern];
  }

  var inFrame = (function () {
    try { return window.self !== window.top; } catch (e) { return true; }
  })();

  function apply() {
    var root = document.documentElement;
    if (mode === 'solid' || inFrame) {
      root.removeAttribute('data-bg-season');
      return;
    }
    var season = seasonFor(new Date(), stationLat);
    if (root.getAttribute('data-bg-season') !== season) {
      root.setAttribute('data-bg-season', season);
    }
  }

  function refreshSettings() {
    if (!window.fetch) return;
    fetch(archiveUrl, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        var meta = (data && data.meta) || {};
        var lat = parseFloat(meta.latitude);
        if (isFinite(lat)) {
          stationLat = lat;
          writeCache(LAT_CACHE_KEY, lat);
        }
        if (typeof meta.timezone === 'string' && meta.timezone) {
          stationTZ = meta.timezone;
          writeCache(TZ_CACHE_KEY, stationTZ);
        }
        if (meta.page_background === 'solid' || meta.page_background === 'seasonal') {
          mode = meta.page_background;
          writeCache(MODE_CACHE_KEY, mode);
        }
        if (meta.season_type === 'astronomical' || meta.season_type === 'meteorological') {
          seasonType = meta.season_type;
          writeCache(TYPE_CACHE_KEY, seasonType);
        }
        apply();
      })
      .catch(function (e) {
        console.warn('seasonalBackground: could not read jsondata/archive.json —', e.message);
      });
  }

  apply();
  if (inFrame) return;
  refreshSettings();
  setInterval(apply, RECHECK_MS);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) apply();
  });
})();
