/*
##############################################################################################
# cardsBundleNew.js version 2.8.1
#  2.8.1: Solar Energy Flow: coloured tracers, tidier gauges (1.2.1).
#  2.8.0: the rest of the cards in Brass and Enamel (4.1.0): Earth Daylight
#         (1.2.0), Analemma (cardGeocentric 2.1.0), Moon Phase (1.2.0),
#         Lightning (1.3.0), Boltek Lightning (1.3.0), Pollen (1.3.0),
#         Greenhouse Gas (1.4.0), Air Quality (1.6.0), VPD (1.4.0),
#         Evapotranspiration (1.5.0), Solar Energy (1.2.0), Solar Energy Flow
#         (1.2.0) and Soil (1.5.0), drawn by brassInstruments.js 1.5.0.
#  2.7.0: Earthquake card: a brass seismometer dial (cardEarthquake.js 2.0.0).
#  2.6.1: Soil card: a WH52's temperature as weewx-ecowittGateway names it
#         (soilmTemp<n>) is found, not only WeeWX's soilTemp<n>.
#  2.6.0: battery card: brass battery outlines and positive terminals.
#  2.5.2: String.slice in place of the deprecated substr (same result).
#  2.5.1: a MeteoAlarm warning with no level shows the yellow icon
#         (meteoalarm_<symbol>_2.svg; the level-less copies are gone).
#  2.5.0: the weather fact cards are in their own file, cardFacts.js, shared
#         with DivumWX Classic.
#  2.4.0: no card expands across the dashboard any more: a click opens the
#         modal, as before DivumWX-3.
#  2.3.1: the Sun & Moon countdown finds the next event in the evening too.
#  2.3.0: cardSolarDial.js 2.2.0: the Sun & Moon card counts down to the next
#         sunset, sunrise, moonset or moonrise, second by second.
#  2.2.1: the wind, barometer, pyranometer, UV and hygrometer dials are the
#         same size as the Sun & Moon dial.
#  2.2.0: cardSolarDial.js 2.1.0: the Sun & Moon card is a 24-hour dial.
#  2.1.0: cardGeocentric.js 2.0.0: the Geocentric card is now the Analemma card.
#  2.0.3: cardEcowittBatteries.js 1.3.2: the WS68 is shown as the WS68.
#  2.0.2: cardWebcam.js 1.3.0: a daylight webcam is live from first light to
#         last light (was sunrise to sunset).
#  2.0.1: Solar Dial card 2.0.0: an arched scene in brass and enamel, and the
#         title Sun & Moon.
#  2.0.0: DivumWX Brass and Enamel. The arc gauge cards (Anemometer, Wind
#         Compass, Barometer, Solar Radiation, UV Index, Humidity) are removed
#         for the brass instruments (Wind Instrument / Piezo Wind, Aneroid
#         Barometer, Pyranometer, UV Meter, Hygrometer). Weather icons from
#         brass/: animated (live/) on cards showing live readings, still
#         (still/) on the Forecast and weather fact cards.
#         The clock, Temperature, Indoor Temperature, Piezo Rain, Tipping
#         Rain, Piezo Wind and Solar Dial cards drawn in brass (brassInstruments.js).
#         cardRainfall is removed: the kiosk shows cardTippingRain.
#  1.42.0: fourteen weather fact cards; the choice is drawn again every 30 minutes.
#  1.41.1: the Snow card's snowflake is still.
#  1.41.0: weather fact cards 1.1.0: a D3 snowflake on the Snow card.
#  1.40.2: weather fact cards chosen at random (index.html fillLastRow).
#  1.40.1: weather fact cards 1.0.1: full card height.
#  1.40.0: weather fact cards (cardFacts.js), to fill the last row of cards.
#  1.39.1: Wind Instrument card 1.0.3: the cups the right way round again.
#  1.39.0: alertBar.js 1.2.0: festival greetings in the alert bar.
#  1.38.1: Wind Instrument card 1.0.3: cups drawn as seen from above, the
#          rounded back leading and the straight lip trailing.
#  1.38.0: Hygrometer card (cardHygrometer.js); Pyranometer and UV Meter
#          cards (cardSunDials.js).
#  1.37.0: Wind Instrument card (cardWindInstrument.js, mechanical sensor) and
#          Piezo Wind card (cardWindPiezo.js, piezo sensor).
#  1.36.1: Forecast card 2.0.1: summary and condition in the accent colour.
#  1.36.0: Forecast card 2.0.0: one day at a time (1 2 3), with a summary.
#  1.35.1: Aneroid Barometer card: smaller dial, no maker's name.
#  1.35.0: Aneroid Barometer card (cardAneroid.js), beside the Barometer card.
#  1.34.7: the METAR modal wider and sized to its contents.
#  1.34.6: wind direction arrows point at the bearing.
#  1.34.5: measurement labels say precipitation, not rain.
#  1.34.4: moon unlit part in the background's colour.
#  1.34.3: card picture fixes (VPD veins, Evapotranspiration moon).
##############################################################################################
*/

/* ===== cardI18n.js ===== */
try {
/*
##############################################################################################
# cardI18n.js version 1.1.0
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardI18n.js =====================

(function(){
  // Strings and flags live beside this script, so resolve them from the
  // script's own address rather than the page's -- identical for pages at
  // the site root, and right for pages a directory down (celestial/).
  var BASE = './';
  try {
    if (document.currentScript && document.currentScript.src) BASE = new URL('.', document.currentScript.src).href;
  } catch (e) {}
  var STRINGS_JSON_URL = BASE + 'jsondata/strings.json';
  var LANG_STORAGE_KEY = 'dashboardLanguage';
  var payload = null;
  var activeLang = null;
  var loaded = false;
  var registeredLabels = [];
  var registeredAttrs = [];

  function t(key){
    if (loaded && payload[activeLang] && Object.prototype.hasOwnProperty.call(payload[activeLang], key)) {
      return payload[activeLang][key];
    }
    return key;
  }

  function applyLabel(el, key){
    el.textContent = t(key);
    // Full text on hover, for when a long translation is cut short with "…".
    el.title = t(key);
    registeredLabels.push({ el: el, key: key });
  }

  function applyAttr(el, attr, key){
    el.setAttribute(attr, t(key));
    registeredAttrs.push({ el: el, attr: attr, key: key });
  }

  function getLanguage(){
    return activeLang;
  }

  // The active language as a BCP 47 locale, for toLocaleDateString() and
  // friends (a few of the language files' codes aren't locale codes).
  var LOCALE_FOR = { en: 'en-GB', en_US: 'en-US', cn: 'zh-CN', cz: 'cs', gr: 'el', no: 'nb' };
  function getLocale(){
    var c = activeLang || 'en';
    return LOCALE_FOR[c] || String(c).replace('_', '-');
  }

  function getLanguageName(code){
    return (payload && payload[code] && payload[code]['Language']) || code;
  }

  // HatScripts/circle-flags (MIT licensed), the values below are that

  var LANGUAGE_FLAG_COUNTRY = {
    ar: 'sa',
    bg: 'bg',
    br: 'fr-bre',
    ca: 'es-ct',
    cn: 'cn',
    cy: 'gb-wls',
    cz: 'cz',
    da: 'dk',
    de: 'de',
    en: 'gb-eng',   // Standard (UK) English: England's flag, as en_US has the US flag
    en_US: 'us',
    es: 'es',
    eu: 'es-pv',
    fr: 'fr',
    gd: 'gb-sct',
    gr: 'gr',
    hi: 'in',
    it: 'it',
    nl: 'nl',
    no: 'no',
    pl: 'pl',
    pt: 'pt',
    sv: 'se',
    fi: 'fi',
    hu: 'hu',
    is: 'is',
    ta: 'in',
    th: 'th',
    tr: 'tr',
    uk: 'ua',
    ur: 'pk'
  };

  function countryCodeToEmoji(cc){
    // England, Scotland and Wales: the black flag + tag letters + cancel tag.
    var nation = /^gb-(eng|sct|wls)$/.exec(cc || '');
    if (nation) {
      return String.fromCodePoint.apply(null, [0x1F3F4].concat(
        ('gb' + nation[1]).split('').map(function(c){ return 0xE0000 + c.charCodeAt(0); }), [0xE007F]));
    }
    if (!cc || cc.length !== 2) return '';
    var A = 0x1F1E6, base = 'a'.charCodeAt(0);
    return String.fromCodePoint(A + (cc.charCodeAt(0) - base)) +
           String.fromCodePoint(A + (cc.charCodeAt(1) - base));
  }
  function getLanguageFlagEmoji(code){
    var cc = LANGUAGE_FLAG_COUNTRY[code];
    return cc ? countryCodeToEmoji(cc) : '';
  }
  function getLanguageFlagUrl(code){
    var cc = LANGUAGE_FLAG_COUNTRY[code];
    return cc ? (BASE + 'img/flags/' + cc + '.svg') : '';
  }

  function getAvailableLanguages(){
    if (!loaded) return [];
    return Object.keys(payload).filter(function(k){ return k.indexOf('_') !== 0; });
  }

  function reapplyAll(){
    registeredLabels.forEach(function(p){ p.el.textContent = t(p.key); if (!p.noTitle) p.el.title = t(p.key); });
    registeredAttrs.forEach(function(p){ p.el.setAttribute(p.attr, t(p.key)); });
    registeredHtml.forEach(function(p){ p.el.innerHTML = htmlFor(p.el, p.key); });
    try { document.documentElement.lang = getLocale(); } catch (e) {}
  }

  function setLanguage(code){
    if (!loaded || !payload[code]) return false;
    activeLang = code;
    try { localStorage.setItem(LANG_STORAGE_KEY, code); } catch (e) {}
    reapplyAll();
    window.dispatchEvent(new CustomEvent('i18nready'));
    return true;
  }

  // t() with {placeholders}: f('In {n} days', {n: 3}). A placeholder the
  // translation leaves out is simply not shown.
  function f(key, vars){
    var s = t(key);
    if (vars) Object.keys(vars).forEach(function(k){ s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  // Page text marked up in HTML, translated in one pass and again on every
  // language change (pages without the shared navbar, e.g. the modals):
  //   data-i18n-text="Key"   textContent, no hover title (body text)
  //   data-i18n-html="Key"   innerHTML (for translations that carry markup)
  //   data-i18n-attr="title,aria-label:Key"
  // The English in the markup is the key unless the attribute gives one.
  var registeredHtml = [];
  // data-i18n-accent="cls": the phrase is plain text with *starred* words,
  // each shown as <span class="cls">, so translations carry no markup.
  function htmlFor(el, key){
    var cls = el.getAttribute('data-i18n-accent');
    if (!cls) return t(key);
    return String(t(key)).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; })
      .replace(/\*([^*]+)\*/g, '<span class="' + cls + '">$1</span>');
  }
  function translatePage(root){
    root = root || document;
    root.querySelectorAll('[data-i18n-text]').forEach(function(el){
      if (el.__i18nDone) return; el.__i18nDone = true;
      var key = el.getAttribute('data-i18n-text') || el.textContent.trim().replace(/\s+/g, ' ');
      el.textContent = t(key);
      registeredLabels.push({ el: el, key: key, noTitle: true });
    });
    root.querySelectorAll('[data-i18n-html]').forEach(function(el){
      if (el.__i18nDone) return; el.__i18nDone = true;
      var key = el.getAttribute('data-i18n-html');
      el.innerHTML = htmlFor(el, key);
      registeredHtml.push({ el: el, key: key });
    });
    root.querySelectorAll('[data-i18n-attr]').forEach(function(el){
      if (el.__i18nAttrDone) return; el.__i18nAttrDone = true;
      var spec = el.getAttribute('data-i18n-attr');
      var sep = spec.indexOf(':');
      if (sep === -1) return;
      var key = spec.slice(sep + 1);
      spec.slice(0, sep).split(',').forEach(function(attr){ applyAttr(el, attr.trim(), key); });
    });
  }

  var resolveReady;
  var ready = new Promise(function(resolve){ resolveReady = resolve; });

  // A language chosen in another page or frame of the site (the
  // visualisations' frames, the dashboard's modals) is followed here too.
  window.addEventListener('storage', function(e){
    if (e.key === LANG_STORAGE_KEY && e.newValue && loaded && e.newValue !== activeLang) setLanguage(e.newValue);
  });

  function onStrings(json){
    payload = json || {};
    var saved = null;
    try { saved = localStorage.getItem(LANG_STORAGE_KEY); } catch (e) {}

    activeLang = (saved && payload[saved]) ? saved : (payload['_default'] || 'en');
    loaded = true;

    reapplyAll();
    resolveReady();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ translatePage(); });
    else translatePage();
  }
  function onStringsFailed(e){
    console.warn('cardI18n: strings.json fetch failed \u2014 staying in English:', e.message);
    payload = {};
    activeLang = 'en';
    loaded = true;
    resolveReady();
  }
  // For pages drawn once (data-sync): a later change of language redraws
  // the page by reloading it.
  function reloadOnLanguageChange(){
    var drawnIn = activeLang;
    window.addEventListener('i18nready', function(){
      if (loaded && activeLang !== drawnIn) location.reload();
    });
  }

  function announce(){ window.dispatchEvent(new CustomEvent('i18nready')); }

  // <script src="cardI18n.js" data-sync>: the strings are read before the
  // page's own scripts run, for pages that draw everything once, straight
  // away (the visualisations). Everywhere else they load in the background.
  var SYNC = !!(document.currentScript && document.currentScript.hasAttribute('data-sync'));
  if (SYNC) {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', STRINGS_JSON_URL + '?_=' + Date.now(), false);
      xhr.send(null);
      if (xhr.status !== 200) throw new Error('HTTP ' + xhr.status);
      onStrings(JSON.parse(xhr.responseText));
    } catch (e) { onStringsFailed(e); }
    setTimeout(announce, 0);
  } else {
    fetch(STRINGS_JSON_URL, {cache: 'no-store'})
      .then(function(r){
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(onStrings)
      .catch(onStringsFailed)
      .then(announce);
  }

  window.DivumWXI18N = {
    t: t,
    applyLabel: applyLabel,
    applyAttr: applyAttr,
    getLanguage: getLanguage,
    getLocale: getLocale,
    f: f,
    translatePage: translatePage,
    reloadOnLanguageChange: reloadOnLanguageChange,
    getLanguageName: getLanguageName,
    getLanguageFlagEmoji: getLanguageFlagEmoji,
    getLanguageFlagUrl: getLanguageFlagUrl,
    getAvailableLanguages: getAvailableLanguages,
    setLanguage: setLanguage,
    ready: ready
  };
})();
} catch (e) {
  console.error("cardsBundle: cardI18n.js failed:", e);
}

/* ===== fitLabels.js ===== */
try {
/*
##############################################################################################
# fitLabels.js version 1.0.0
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// Card readout labels are one line (7px small caps) in a fixed-height row.
// A long translation that doesn't fit first loses its letter spacing, then
// shrinks in quarter-pixel steps down to 6px; only if it still doesn't fit
// does it end in "…" (the full text is in its tooltip). Re-run, debounced,
// whenever card text changes (a card being built, a language switch) and
// when the window is resized. Each pass starts from the label's own style,
// so a label shrunk in a narrow window grows back in a wider one.
(function(){
  var MIN_PX = 6, BASE_PX = 7;
  function fitAll(){
    var labels = document.querySelectorAll('.card span, .card div');
    for (var i = 0; i < labels.length; i++){
      var el = labels[i];
      var st = el.style;
      if (st.whiteSpace !== 'nowrap' || st.textOverflow !== 'ellipsis') continue;
      if (st.fontVariantCaps !== 'small-caps') continue;
      if (!el.dataset.fitBase){
        if (st.fontSize !== BASE_PX + 'px') continue;
        el.dataset.fitBase = '1';
        el.dataset.fitSpacing = st.letterSpacing || '';
      }
      st.fontSize = BASE_PX + 'px';
      st.letterSpacing = el.dataset.fitSpacing;
      if (!el.clientWidth || el.scrollWidth <= el.clientWidth) continue;
      st.letterSpacing = '0';
      var px = BASE_PX;
      while (el.scrollWidth > el.clientWidth && px > MIN_PX){
        px -= 0.25;
        st.fontSize = px + 'px';
      }
    }
  }
  var timer = null, fitting = false;
  function schedule(){
    if (fitting) return;
    clearTimeout(timer);
    timer = setTimeout(function(){ fitting = true; try { fitAll(); } finally { fitting = false; } }, 150);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('i18nready', schedule);
  function observe(){
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true });
    schedule();
  }
  if (document.body) observe(); else document.addEventListener('DOMContentLoaded', observe);
  window.DivumWXFitLabels = fitAll;
})();
} catch (e) {
  console.error("cardsBundle: fitLabels.js failed:", e);
}

/* ===== minimalHero.js ===== */
try {
/*
##############################################################################################
# minimalHero.js version 1.5.0
#  Minimal dashboard mode (DivumWX-3): the card's current value, large, in
#  place of its graphic, over a bar of today's range in the value's colours.
#  1.1.0: an optional 24-hour sparkline under the bar, from charts.json.
#  1.2.0: an optional second range line (bar2), e.g. the moon under the sun.
#  1.3.0: spark kind 'scatter' (dots, e.g. wind direction), min/max, colorBy.
#  1.4.0: hero figure 40px (was 54), wrapped words 30px (was 40), unit 14px.
#  1.5.0: spark label (axis text) and divider (a line at a fraction, e.g. now).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== minimalHero.js =====================
//
// A card calls DivumWXMinimal.attach(mount, leftPane) once, and the
// returned hero's update({...}) at the end of each render. The hero sits
// over the card's left pane and only shows while <body> has the class
// "minimal-mode" (index.html's "Minimal" switch in the navbar); the left
// pane is then hidden but keeps its size, so the card's graphic carries on
// drawing as before and is back as it was when the switch is turned off.
//
// update({
//   text:  '14.0 km/h'           -- or value: '7.4', unit: '°C'
//   sub:   '➘ -0.3°C'            -- optional line under the value
//   bar: { bands, lo, hi, cur,   -- optional range bar, in the bands' units
//          loText, hiText }
//     or { segments: [colours], index, loText, hiText }
//                                -- one segment per level, the current one lit
//   bar2: { ... }                -- optional second line under bar, same keys
//   wrap: true                   -- a word or two (Light Rain): up to two lines
//   spark: { series, bands, now, -- optional: the last 24 hours under the bar.
//            kind, zero }        --   series: an hourly key in charts.json
//                                --   (outTempHourly, rainHourly, ...) or a list
//                                --   of names, the first with data used; or
//                                --   values: [numbers] for data of the card's own;
//                                --   bands: as bar's, to colour the line the same
//                                --   (none: the accent colour); now: the live
//                                --   value, drawn as the line's last point;
//                                --   kind: 'line' (default), 'bars' (amounts
//                                --   per hour, e.g. rain) or 'scatter' (dots,
//                                --   e.g. wind direction); zero: scale from 0;
//                                --   min, max: a fixed scale (0, 360 for
//                                --   degrees), with faint guides at the
//                                --   quarters; colorBy: { series, bands, now }
//                                --   colours each dot by another series at
//                                --   the same time (direction by speed);
//                                --   label: the axis text (default −24h);
//                                --   divider: 0-1, a line across at that
//                                --   fraction of the width (e.g. now)
// })
// update(null) hides the hero (e.g. a card with no data).
//
// charts.json is large, so it is read only while minimal mode is on: once
// when it is switched on, then every CHARTS_MS, one copy shared by all
// heroes. Values are in base units (°C, m/s, mm, hPa), like the bands.

(function(){
  if (window.DivumWXMinimal) return;

  var CSS = [
    '.mm-hero{display:none;position:absolute;left:0;top:0;height:175px;box-sizing:border-box;padding:0 14px 0 18px;',
      'flex-direction:column;justify-content:center;gap:6px;pointer-events:none;color:var(--bs-body-color);overflow:hidden}',
    'body.minimal-mode .mm-hero.mm-has{display:flex}',
    'body.minimal-mode .mm-pane{visibility:hidden}',
    '.mm-value{display:flex;align-items:baseline;gap:5px;white-space:nowrap;min-width:0}',
    '.mm-num{font-family:"Lexend",system-ui,sans-serif;font-weight:300;font-size:40px;line-height:.95;',
      'letter-spacing:-.02em;font-variant-numeric:tabular-nums}',
    '.mm-unit{flex:0 0 auto;max-width:60%;font-family:"Lexend",system-ui,sans-serif;font-size:14px;font-weight:400;',
      'color:var(--bw-accent);overflow:hidden;text-overflow:ellipsis}',
    '.mm-sub{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:10px;color:var(--bw-accent);',
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.mm-range{margin-top:8px}',
    '.mm-range+.mm-range{margin-top:2px}',
    '.mm-bar{position:relative;height:4px;border-radius:2px;background:var(--bs-border-color)}',
    '.mm-mark{position:absolute;top:-4px;width:3px;height:12px;margin-left:-1.5px;border-radius:1.5px;',
      'background:var(--bs-body-color);box-shadow:0 0 0 1.5px var(--card-bg)}',
    '.mm-ends{display:flex;justify-content:space-between;gap:8px;margin-top:5px;font-family:"IBM Plex Mono",ui-monospace,monospace;',
      'font-size:8px;opacity:.8;white-space:nowrap}',
    '.mm-ends span{overflow:hidden;text-overflow:ellipsis}',
    '.mm-segs{display:flex;align-items:center;gap:2px;height:10px}',
    '.mm-segs span{flex:1 1 0;height:4px;border-radius:2px;opacity:.35}',
    '.mm-segs span.mm-on{height:10px;opacity:1;box-shadow:0 0 0 1.5px var(--card-bg)}',
    '.mm-hero.mm-wrap .mm-value{white-space:normal}',
    '.mm-hero.mm-wrap .mm-num{letter-spacing:0;line-height:1.05}',
    '.mm-spark{position:relative;height:28px;margin:2px 0 8px}',
    '.mm-spark svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}',
    '.mm-spark-dot{position:absolute;width:3.4px;height:3.4px;margin:-1.7px 0 0 -1.7px;border-radius:50%;',
      'background:var(--bs-body-color);opacity:.5}',
    '.mm-spark-pt{position:absolute;width:3.5px;height:3.5px;margin:-1.75px 0 0 -1.75px;border-radius:50%;opacity:.55}',
    '.mm-spark-now{position:absolute;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;',
      'box-shadow:0 0 0 1.5px var(--card-bg)}',
    '.mm-spark-div{position:absolute;top:-3px;bottom:-3px;width:1px;background:var(--bs-body-color);opacity:.55}',
    '.mm-spark-lab{position:absolute;left:0;top:100%;margin-top:1px;font-family:"IBM Plex Mono",ui-monospace,monospace;',
      'font-size:7px;line-height:1;opacity:.5}'
  ].join('');

  function injectCss(){
    if (document.getElementById('mmHeroCss')) return;
    var s = document.createElement('style');
    s.id = 'mmHeroCss';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  injectCss();

  // Value colours for cards that have no colour bands of their own, as
  // bands [from, to, colour] in base units. The same thresholds as
  // divumwx.py's _calculate_*_color(), which colour loop.json's values.
  var SCALES = {
    // °C
    temp: [
      [-60, -10, '#8781bd'], [-10, 0, '#487ea9'], [0, 5, '#369cac'], [5, 10, '#9aba2f'],
      [10, 20, '#eba141'], [20, 25, '#ec5a34'], [25, 30, '#d05f2d'], [30, 35, '#d65b4a'],
      [35, 40, '#dc4953'], [40, 70, '#e26870']
    ],
    // m/s (cardAnemometer's gauge bands)
    wind: [
      [0, 0.3, '#85a3aa'], [0.3, 1.5, '#7e98bb'], [1.5, 3.3, '#6e90d0'],
      [3.3, 5.4, '#0f94a7'], [5.4, 7.9, '#39a239'], [7.9, 10.7, '#c2863e'],
      [10.7, 13.8, '#c8420d'], [13.8, 17.1, '#d20032'], [17.1, 20.7, '#af5088'],
      [20.7, 24.4, '#754a92'], [24.4, 28.4, '#45698d'], [28.4, 32.6, '#c1fc77'],
      [32.6, 36.0, '#f1ff6c']
    ],
    // kPa (cardVapourPressureDeficit's leaf: green, turning ochre above 1.2)
    vpd: [[0, 1.2, '#3f9b4a'], [1.2, 1.6, '#6b9a42'], [1.6, 2.0, '#949a3f'], [2.0, 10, '#b99a3c']],
    // km to the last lightning strike: red close by, green far off
    strikeKm: [[0, 10, '#e74c3c'], [10, 20, '#f39c12'], [20, 40, '#f1c40f'], [40, 10000, '#2ecc71']],
    // % of the Moon lit
    moon: [[0, 25, '#4b5058'], [25, 50, '#7d8189'], [50, 75, '#b4b6ba'], [75, 100, '#ece9df']],
    // mm
    rain: [
      [0, 1, '#83818e'], [1, 5, '#615884'], [5, 10, '#34758e'], [10, 30, '#0b8c88'],
      [30, 40, '#359f35'], [40, 80, '#a79d51'], [80, 120, '#9f7f3a'], [120, 250, '#be4c07'],
      [250, 500, '#cf2848'], [500, 750, '#af5088'], [750, 1000, '#d476a3'],
      [1000, 1500, '#fa9dbe'], [1500, 2000, '#dcdcdc']
    ]
  };

  function colorAt(bands, v){
    for (var i = 0; i < bands.length; i++){ if (v <= bands[i][1]) return bands[i][2]; }
    return bands[bands.length - 1][2];
  }

  // The bar's background: hard-edged stops, one band per colour, between
  // lo and hi (values beyond the bands take the first or last colour).
  function gradient(bands, lo, hi){
    if (!(hi > lo)) return colorAt(bands, lo);
    var stops = [];
    bands.forEach(function(b){
      var a = Math.max(b[0], lo), z = Math.min(b[1], hi);
      if (z <= a) return;
      var p1 = (a - lo) / (hi - lo) * 100, p2 = (z - lo) / (hi - lo) * 100;
      stops.push(b[2] + ' ' + p1.toFixed(2) + '%', b[2] + ' ' + p2.toFixed(2) + '%');
    });
    if (!stops.length) return colorAt(bands, (lo + hi) / 2);
    if (stops.length === 2) return stops[0].split(' ')[0];
    return 'linear-gradient(90deg,' + stops.join(',') + ')';
  }

  function el(tag, cls, parent){
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    parent.appendChild(e);
    return e;
  }
  function isNum(x){ return typeof x === 'number' && isFinite(x); }

  // ---- charts.json: one shared copy, read only in minimal mode ----
  var CHARTS_URL = './jsondata/charts.json';
  var CHARTS_MS = 5 * 60 * 1000;
  var charts = null, chartsAt = 0, chartsBusy = false;
  function minimalOn(){ return !!(document.body && document.body.classList.contains('minimal-mode')); }
  function loadCharts(){
    if (chartsBusy || document.hidden || !minimalOn() || Date.now() - chartsAt < CHARTS_MS) return;
    chartsBusy = true;
    fetch(CHARTS_URL + '?_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(j){
        var s = j && j[0] && j[0].chartPlot && j[0].chartPlot.series;
        if (!s) throw new Error('unexpected charts.json shape');
        charts = s;
        chartsAt = Date.now();
        sparks.forEach(function(f){ f(); });
      })
      .catch(function(e){
        chartsAt = Date.now() - CHARTS_MS + 60000;     // try again in a minute
        console.warn('minimalHero: charts.json read failed —', e.message);
      })
      .then(function(){ chartsBusy = false; });
  }
  // A series' points as [time ms, value], hourly values placed mid-hour;
  // *Scatter series (one point per archive record) at their own time.
  function seriesPoints(name){
    if (Array.isArray(name)){
      for (var i = 0; i < name.length; i++){ var p = seriesPoints(name[i]); if (p.length) return p; }
      return [];
    }
    var s = charts && charts[name];
    if (!Array.isArray(s)) return [];
    return s.filter(function(p){ return Array.isArray(p) && isNum(p[0]); })
            .map(function(p){ return [p[0] + (/Scatter$/.test(name) ? 0 : 1800000), isNum(p[1]) ? p[1] : null]; });
  }

  var SVGNS = 'http://www.w3.org/2000/svg', sparkId = 0;
  function svgEl(tag, attrs, parent){
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }

  // Draw spark (update()'s spark option) into box. The SVG is 100 units
  // wide, stretched to the pane; the dots are HTML so they stay round.
  function drawSpark(box, sp){
    box.innerHTML = '';
    var now = Date.now(), from = now - 24 * 3600000;
    var pts = sp.values
      ? sp.values.map(function(v, i, a){ return [from + (i + 0.5) / a.length * 24 * 3600000, isNum(v) ? v : null]; })
      : seriesPoints(sp.series).filter(function(p){ return p[0] >= from && p[0] <= now; });
    var bars = sp.kind === 'bars', scatter = sp.kind === 'scatter';
    if (!bars && isNum(sp.now)) pts.push([now, sp.now]);
    var vals = pts.map(function(p){ return p[1]; }).filter(isNum);
    if (vals.length < 2) return false;

    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (bars || sp.zero) lo = Math.min(0, lo);
    if (isNum(sp.min)) lo = sp.min;
    if (isNum(sp.max)) hi = sp.max;
    var H = 28, P = 3;
    function x(t){ return Math.max(0, Math.min(100, (t - from) / (now - from) * 100)); }
    function y(v){ return H - P - (hi > lo ? (v - lo) / (hi - lo) : 0.5) * (H - 2 * P); }
    function col(v){ return sp.bands ? colorAt(sp.bands, v) : 'var(--bw-accent)'; }

    var svg = svgEl('svg', { viewBox: '0 0 100 ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' }, box);
    if (scatter){
      // faint guides at the quarters of a fixed scale (E, S, W for degrees)
      if (isNum(sp.min) && isNum(sp.max)) [0.25, 0.5, 0.75].forEach(function(f){
        var gy = y(lo + (hi - lo) * f).toFixed(2);
        svgEl('line', { x1: 0, x2: 100, y1: gy, y2: gy, stroke: 'var(--bs-border-color)', 'stroke-width': '1',
                        'vector-effect': 'non-scaling-stroke', 'stroke-dasharray': f === 0.5 ? '' : '2 2' }, svg);
      });
      // each dot coloured by colorBy's value at the same time, else by its own
      var cb = sp.colorBy, cmap = {};
      if (cb && cb.series) seriesPoints(cb.series).forEach(function(p){ cmap[p[0]] = p[1]; });
      function dotCol(t, v, cv){
        if (cb && cb.bands){
          if (cv === undefined) cv = cmap[t];
          return isNum(cv) ? colorAt(cb.bands, cv) : 'var(--bw-accent)';
        }
        return col(v);
      }
      var real = pts.filter(function(p){ return isNum(p[1]); });
      real.forEach(function(p, i){
        var last = i === real.length - 1 && isNum(sp.now);
        var d = el('span', last ? 'mm-spark-now' : 'mm-spark-pt', box);
        d.style.left = x(p[0]) + '%';
        d.style.top = y(p[1]) + 'px';
        d.style.background = dotCol(p[0], p[1], last && cb ? (isNum(cb.now) ? cb.now : null) : undefined);
      });
    } else if (bars){
      var bw = 100 / 24 * 0.62;
      pts.forEach(function(p){
        if (!isNum(p[1])) return;
        var h = p[1] > 0 ? Math.max(2, H - P - y(p[1])) : 1;
        svgEl('rect', { x: (x(p[0]) - bw / 2).toFixed(2), y: (H - P - h).toFixed(2), width: bw.toFixed(2), height: h.toFixed(2),
                        fill: p[1] > 0 ? col(p[1]) : 'var(--bs-border-color)' }, svg);
      });
    } else {
      // The line in the bands' colours: a vertical gradient with one
      // hard-edged stop per band, so each height has its value's colour.
      var stroke = 'var(--bw-accent)';
      if (sp.bands){
        var id = 'mmSpark' + (++sparkId);
        var g = svgEl('linearGradient', { id: id, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 0, y1: y(lo), y2: y(hi) },
                      svgEl('defs', {}, svg));
        if (hi > lo) sp.bands.forEach(function(b){
          var a = Math.max(b[0], lo), z = Math.min(b[1], hi);
          if (z < a) return;
          [a, z].forEach(function(v){ svgEl('stop', { offset: ((v - lo) / (hi - lo)).toFixed(4), 'stop-color': b[2] }, g); });
        });
        if (!g.firstChild) svgEl('stop', { offset: 0, 'stop-color': col(lo) }, g);
        stroke = 'url(#' + id + ')';
      }
      var d = '', area = '', run = [];
      function flush(){
        if (run.length > 1) area += 'M' + run[0][0] + ' ' + H + 'L' + run.join('L') + 'L' + run[run.length - 1][0] + ' ' + H + 'Z';
        run = [];
      }
      pts.forEach(function(p){
        if (!isNum(p[1])){ flush(); return; }            // a gap breaks the line
        var q = [x(p[0]).toFixed(2), y(p[1]).toFixed(2)];
        d += (run.length ? 'L' : 'M') + q[0] + ' ' + q[1];
        run.push(q);
      });
      flush();
      if (area) svgEl('path', { d: area, fill: stroke, 'fill-opacity': '0.15' }, svg);
      var line = svgEl('path', { d: d, fill: 'none', 'stroke-width': '1.6', 'stroke-linejoin': 'round',
                                 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' }, svg);
      line.style.stroke = stroke;

      // the day's high and low, and now
      var real = pts.filter(function(p){ return isNum(p[1]); });
      var pHi = real.reduce(function(a, p){ return p[1] > a[1] ? p : a; });
      var pLo = real.reduce(function(a, p){ return p[1] < a[1] ? p : a; });
      var last = real[real.length - 1];
      [pHi, pLo].forEach(function(p){
        if (p === last) return;
        var dot = el('span', 'mm-spark-dot', box);
        dot.style.left = x(p[0]) + '%';
        dot.style.top = y(p[1]) + 'px';
      });
      var nowDot = el('span', 'mm-spark-now', box);
      nowDot.style.left = x(last[0]) + '%';
      nowDot.style.top = y(last[1]) + 'px';
      nowDot.style.background = col(last[1]);
    }
    el('span', 'mm-spark-lab', box).textContent = sp.label || '\u221224h';
    if (isNum(sp.divider)) el('span', 'mm-spark-div', box).style.left = (sp.divider * 100) + '%';
    return true;
  }
  var sparks = [];

  function attach(mount, leftPane){
    leftPane.classList.add('mm-pane');
    var hero = el('div', 'mm-hero', mount);
    hero.style.width = leftPane.style.width || '60%';
    var valueRow = el('div', 'mm-value', hero);
    var numEl = el('span', 'mm-num', valueRow);
    var unitEl = el('span', 'mm-unit', valueRow);
    var subEl = el('div', 'mm-sub', hero);
    function makeRange(){
      var r = { box: el('div', 'mm-range', hero) };
      r.bar = el('div', 'mm-bar', r.box);
      r.mark = el('span', 'mm-mark', r.bar);
      r.segs = el('div', 'mm-segs', r.box);
      var ends = el('div', 'mm-ends', r.box);
      r.lo = el('span', '', ends);
      r.hi = el('span', '', ends);
      return r;
    }
    var range1 = makeRange(), range2 = makeRange();
    var sparkBox = el('div', 'mm-spark', hero);
    var spark = null;

    function showSpark(){
      var on = !!spark && drawSpark(sparkBox, spark);
      sparkBox.style.display = on ? '' : 'none';
    }
    sparks.push(showSpark);

    function update(o){
      if (!o){ hero.classList.remove('mm-has'); spark = null; return; }
      hero.classList.add('mm-has');
      wrap = !!o.wrap;
      hero.classList.toggle('mm-wrap', wrap);

      var value = o.value, unit = o.unit;
      if (o.text !== undefined){
        var s = String(o.text), i = s.indexOf(' ');
        value = i < 0 ? s : s.slice(0, i);
        unit = i < 0 ? '' : s.slice(i + 1);
      }
      value = value === undefined || value === null ? '—' : String(value);
      unit = unit ? String(unit) : '';
      numEl.textContent = value;
      unitEl.textContent = unit;
      unitEl.style.display = unit ? '' : 'none';

      fit();

      subEl.textContent = o.sub || '';
      subEl.style.display = o.sub ? '' : 'none';
      subEl.style.color = o.subColor || '';

      setRange(range1, o.bar);
      setRange(range2, o.bar2);

      spark = o.spark && !wrap ? o.spark : null;
      if (spark && spark.series) loadCharts();
      showSpark();
    }
    function setRange(r, b){
      r.segs.style.display = 'none';
      r.bar.style.display = '';
      if (b && b.segments && b.segments.length){
        while (r.segs.children.length < b.segments.length) el('span', '', r.segs);
        while (r.segs.children.length > b.segments.length) r.segs.removeChild(r.segs.lastChild);
        b.segments.forEach(function(c, i){
          r.segs.children[i].style.background = c;
          r.segs.children[i].className = i === b.index ? 'mm-on' : '';
        });
        r.segs.style.display = '';
        r.bar.style.display = 'none';
        r.lo.textContent = b.loText || '';
        r.hi.textContent = b.hiText || '';
        r.box.style.display = '';
      } else if (b && b.bands && isNum(b.lo) && isNum(b.hi) && isNum(b.cur)){
        var lo = Math.min(b.lo, b.cur), hi = Math.max(b.hi, b.cur);
        r.bar.style.background = gradient(b.bands, lo, hi);
        r.mark.style.left = (hi > lo ? (b.cur - lo) / (hi - lo) * 100 : 0).toFixed(2) + '%';
        r.lo.textContent = b.loText || '';
        r.hi.textContent = b.hiText || '';
        r.box.style.display = '';
      } else {
        r.box.style.display = 'none';
      }
    }
    // Fit the figure and its unit to the pane: 40px for short values,
    // smaller for long ones (1008.4 hPa), never below 28px. Measured, so
    // only while the hero shows; fitAll() runs again when it is switched on.
    // A wrapped word (wrap: true) starts at 30px, may take two lines and
    // goes down to 18px.
    var wrap = false;
    function fit(){
      if (!hero.offsetWidth) return;
      var avail = hero.clientWidth - 32, fs = wrap ? 30 : 40, min = wrap ? 18 : 28;
      function over(){
        return valueRow.scrollWidth > avail || (wrap && numEl.offsetHeight > fs * 1.05 * 2 + 2);
      }
      numEl.style.fontSize = fs + 'px';
      while (over() && fs > min){
        fs -= 2;
        numEl.style.fontSize = fs + 'px';
      }
    }
    heroes.push(fit);
    return { update: update };
  }

  var heroes = [];
  function fitAll(){ heroes.forEach(function(f){ f(); }); }
  window.addEventListener('minimalmodechange', function(){ fitAll(); loadCharts(); });
  document.addEventListener('visibilitychange', loadCharts);
  window.addEventListener('resize', fitAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

  window.DivumWXMinimal = { attach: attach, scales: SCALES, gradient: gradient, colorAt: colorAt };
})();
} catch (e) {
  console.error("cardsBundle: minimalHero.js failed:", e);
}

/* ===== cardClockOutlook.js ===== */
try {
/*
##############################################################################################
# cardClockOutlook.js version 2.0.0
#  2.0.0: a brass regulator clock (brassInstruments.js).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardClockOutlook.js =====================
(function(){

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function toStationFakeUtc(realDate){
    var p = stationParts(realDate);
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function parseWallClockIso(str){
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(str);
    if (!m) return new Date(NaN);
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
  }
  function utcLabelFor(date){
    var p = stationParts(date);
    var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
    var mins = Math.round((asUTC - date.getTime()) / 60000);
    var sign = mins >= 0 ? '+' : '-';
    var abs = Math.abs(mins);
    var hh = Math.floor(abs / 60), mm = abs % 60;
    return 'UTC' + sign + hh + (mm ? ':' + (mm < 10 ? '0' : '') + mm : '');
  }
  function ordinal(n){
    var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function dateStrFor(date){
    var p = stationParts(date);

    return DivumWXI18N.t(p.weekday) + ' ' + ordinal(+p.day) + ' ' + DivumWXI18N.t(MONTHS[+p.month - 1]) + ' ' + p.year;
  }
  function pad(n){ return n < 10 ? '0' + n : String(n); }
  function formatUptime(totalSeconds){
    if (typeof totalSeconds !== 'number' || isNaN(totalSeconds)) return null;
    totalSeconds = Math.max(0, Math.floor(totalSeconds));
    var d = Math.floor(totalSeconds / 86400);
    var h = Math.floor((totalSeconds % 86400) / 3600);
    var m = Math.floor((totalSeconds % 3600) / 60);
    var s = totalSeconds % 60;
    return d + 'd ' + pad(h) + 'h ' + pad(m) + 'm ' + pad(s) + 's';
  }
  function archField(obj, key){
    if (obj && typeof obj[key] === 'number') return obj[key];
    if (obj && obj.meta && typeof obj.meta[key] === 'number') return obj.meta[key];
    return null;
  }

  var mount = document.getElementById('stationTimeClock');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var dateColor   = 'var(--bs-body-color)';
  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '10px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'StationTime | Outlook');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad(t.getUTCHours()) + ':' + pad(t.getUTCMinutes()) + ':' + pad(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: clock + time/date/uptime, right: outlook) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.flexDirection = 'column';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  leftPane.style.padding = '3px 10px';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.alignItems = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  // the regulator clock (brassInstruments.js), drawn again for a new theme
  var clockEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  clockEl.style.cssText = 'flex:0 0 auto;width:108px;height:108px;display:block;';
  clockEl.setAttribute('aria-hidden', 'true');      // the time is in words below it
  leftPane.appendChild(clockEl);
  var clock = null;
  function drawClock(){
    clock = DivumWXBrass.clock(clockEl);
    var p = DivumWXAneroid.palette();
    digitalTimeDiv.style.border = '1.5px solid ' + p.brass1;
    digitalTimeDiv.style.background = p.face0;
    digitalTimeDiv.style.color = p.ink;
  }

  var dateTextDiv = document.createElement('div');
  dateTextDiv.style.flex = '0 0 auto';
  dateTextDiv.style.marginTop = '2px';
  dateTextDiv.style.fontSize = '11px';
  dateTextDiv.style.color = dateColor;
  dateTextDiv.style.whiteSpace = 'nowrap';
  leftPane.appendChild(dateTextDiv);

  var digitalTimeDiv = document.createElement('div');
  digitalTimeDiv.style.flex = '0 0 auto';
  digitalTimeDiv.style.marginTop = '3px';
  digitalTimeDiv.style.display = 'inline-block';
  digitalTimeDiv.style.padding = '1px 10px';
  digitalTimeDiv.style.borderRadius = '4px';
  digitalTimeDiv.style.fontSize = '11.5px';
  digitalTimeDiv.style.fontFamily = "'IBM Plex Mono', ui-monospace, monospace";
  digitalTimeDiv.style.whiteSpace = 'nowrap';
  leftPane.appendChild(digitalTimeDiv);

  function tick(){
    var t = stationNow();
    clock.set(t.getUTCHours(), t.getUTCMinutes(), t.getUTCSeconds());

    var now = new Date();
    digitalTimeDiv.textContent = pad(t.getUTCHours()) + ':' + pad(t.getUTCMinutes()) + ':' + pad(t.getUTCSeconds()) + ' ' + utcLabelFor(now);
    dateTextDiv.textContent = dateStrFor(now);
    updateUptimeDisplay();

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      // seconds included; the UTC offset moves down beside the date to leave
      // the figures room
      value: pad(t.getUTCHours()) + ':' + pad(t.getUTCMinutes()) + ':' + pad(t.getUTCSeconds()),
      sub: dateStrFor(now) + ' \u00B7 ' + utcLabelFor(now)
    });
  }

  var uptimeDiv = document.createElement('div');
  uptimeDiv.style.flex = '0 0 auto';
  uptimeDiv.style.width = '100%';
  uptimeDiv.style.boxSizing = 'border-box';
  uptimeDiv.style.marginTop = '3px';
  uptimeDiv.style.fontSize = '8.5px';
  uptimeDiv.style.lineHeight = '1.2';
  uptimeDiv.style.textAlign = 'center';
  uptimeDiv.style.color = overlayTextColor;
  uptimeDiv.style.opacity = '0.85';
  leftPane.appendChild(uptimeDiv);

  var stationUptimeBaseSec = null, serverUptimeBaseSec = null, uptimeBaseMs = null;
  function updateUptimeDisplay(){
    if (stationUptimeBaseSec == null && serverUptimeBaseSec == null){
      uptimeDiv.textContent = '';
      return;
    }
    var elapsed = uptimeBaseMs != null ? Math.floor((Date.now() - uptimeBaseMs) / 1000) : 0;
    var stationStr = stationUptimeBaseSec != null ? formatUptime(stationUptimeBaseSec + elapsed) : '\u2014';
    var serverStr = serverUptimeBaseSec != null ? formatUptime(serverUptimeBaseSec + elapsed) : '\u2014';
    var lineStyle = 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    uptimeDiv.innerHTML =
      '<div style="' + lineStyle + '">' + DivumWXI18N.t('Station uptime:') + ' <b>' + stationStr + '</b></div>' +
      '<div style="' + lineStyle + '">' + DivumWXI18N.t('Server uptime:') + ' <b>' + serverStr + '</b></div>';
  }
  function refreshUptime(){
    var ARCHIVE_JSON_URL = './jsondata/archive.json';
    fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(data){
        stationUptimeBaseSec = archField(data, 'uptime_seconds');
        serverUptimeBaseSec = archField(data, 'os_uptime');
        uptimeBaseMs = Date.now();
        updateUptimeDisplay();
      })
      .catch(function(e){
        console.warn('cardClockOutlook: archive.json (uptime) fetch failed \u2014', e.message);
      });
  }
  refreshUptime();
  setInterval(refreshUptime, 5 * 60 * 1000);

  drawClock();
  window.addEventListener('themechange', function(){ drawClock(); tick(); });
  tick();
  setInterval(tick, 1000);

  var outlookDiv = document.createElement('div');
  outlookDiv.style.width = '100%';
  outlookDiv.style.boxSizing = 'border-box';
  outlookDiv.style.maxHeight = '100%';
  outlookDiv.style.overflow = 'hidden';
  outlookDiv.style.fontSize = '10.5px';
  outlookDiv.style.lineHeight = '1.4';
  outlookDiv.style.color = overlayTextColor;
  rightPane.appendChild(outlookDiv);

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  // Expands on the dashboard into a row with the site information; other
  // pages open the same page in the modal.
  cardLink.href = 'stationinfo.html?embed=1';
  cardLink.setAttribute('data-modal', 'Site Information');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Site Information');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1200px');
  cardLink.setAttribute('data-url', 'stationinfo.html?embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  var currentUnits = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm' };
  }
  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config) {
      currentUnits = e.detail.config;
      if (lastForecastJson) renderOutlook(lastForecastJson);
    }
  });

  function pickKey(Hh, candidates){
    for (var i = 0; i < candidates.length; i++){ if (Hh[candidates[i]] !== undefined) return candidates[i]; }
    return null;
  }
  var COMPASS_16 = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  function compassOf(deg){
    var idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
    return DivumWXI18N.t(COMPASS_16[idx]);
  }

  function computeOutlookHtml(data, unitsCfg){
    if (!data || !data.hourly) throw new Error('Invalid forecast JSON — missing hourly');
    var Hh = data.hourly;
    var HU = data.hourly_units || {};
    var timeUnit = String(HU.time || 'iso8601').toLowerCase();

    var kTemp   = pickKey(Hh, ['temperature_2m']);
    var kPrecip = pickKey(Hh, ['precipitation', 'rain']);
    var kWcode  = pickKey(Hh, ['weathercode', 'weather_code']);
    var kWspd   = pickKey(Hh, ['windspeed_10m', 'wind_speed_10m']);
    var kWgust  = pickKey(Hh, ['windgusts_10m', 'wind_gusts_10m']);
    var kWdir   = pickKey(Hh, ['winddirection_10m', 'wind_direction_10m']);

    var wantTempF = unitsCfg.temp === 'F';
    var tempSuffix = wantTempF ? ' \u00B0F' : ' \u00B0C';

    var wantWind, speedSuffix;
    switch (unitsCfg.wind) {
      case 'mph': wantWind = 'mph'; speedSuffix = ' mph';  break;
      case 'kmh': wantWind = 'kmh'; speedSuffix = ' km/h'; break;
      case 'kt':  wantWind = 'kn';  speedSuffix = ' kt';   break;
      case 'ms':  wantWind = 'ms';  speedSuffix = ' m/s';  break;
      default:    wantWind = 'kmh'; speedSuffix = ' km/h'; break;
    }
    var wantRainIn = unitsCfg.rain === 'in';

    var uTemp = HU.temperature_2m || '\u00B0C';
    var uPrecip = HU[kPrecip] || 'mm';
    var uWind = HU[kWspd] || HU[kWgust] || 'm/s';

    function toC(v){ return (uTemp === '\u00B0F' || uTemp.toLowerCase() === 'fahrenheit') ? (v - 32) * 5 / 9 : v; }
    function fromC(vC){ return wantTempF ? (vC * 9 / 5 + 32) : vC; }
    function precipToMM(v){ return uPrecip.toLowerCase().indexOf('in') !== -1 ? v * 25.4 : v; }
    function windToMS(v){
      var n = uWind.toLowerCase().replace(/\s/g, '');
      if (n.indexOf('mph') !== -1) return v * 0.44704;
      if (n.indexOf('kmh') !== -1 || n.indexOf('kph') !== -1 || n.indexOf('km') !== -1) return v / 3.6;
      if (n.indexOf('kn') !== -1 || n.indexOf('kt') !== -1) return v * 0.514444;
      return v;
    }
    function windFromMS(v){
      if (wantWind === 'mph') return v / 0.44704;
      if (wantWind === 'kmh') return v * 3.6;
      if (wantWind === 'kn')  return v / 0.514444;
      return v;
    }

    var times = Hh.time;
    var hoursAhead = 3;
    var now = stationNow();

    var startIdx = 0;
    for (var i = 0; i < times.length; i++){
      var raw = times[i];
      var dt = (timeUnit === 'unixtime' || typeof raw === 'number')
        ? toStationFakeUtc(new Date(Number(raw) * 1000))
        : parseWallClockIso(String(raw));
      if (dt >= now) { startIdx = i; break; }
    }
    var endIdx = Math.min(times.length - 1, startIdx + hoursAhead - 1);

    var lastRaw = times[endIdx];
    var lastDt = (timeUnit === 'unixtime' || typeof lastRaw === 'number')
      ? toStationFakeUtc(new Date(Number(lastRaw) * 1000))
      : parseWallClockIso(String(lastRaw));
    var hour = lastDt.getUTCHours();
    var isNight = (hour >= 18 || hour < 6);

    var tempValsC = [], spdVals = [], gustVals = [], dirVals = [];
    var precipTotalMM = 0, precipCode = null;
    for (var j = startIdx; j <= endIdx; j++){
      if (kTemp && Hh[kTemp][j] != null) tempValsC.push(toC(Hh[kTemp][j]));
      if (kPrecip && Hh[kPrecip][j] != null) precipTotalMM += precipToMM(Hh[kPrecip][j]);
      if (kWcode && Hh[kWcode][j] != null) precipCode = Hh[kWcode][j];
      if (kWspd && Hh[kWspd][j] != null) spdVals.push(windToMS(Hh[kWspd][j]));
      if (kWgust && Hh[kWgust][j] != null) gustVals.push(windToMS(Hh[kWgust][j]));
      if (kWdir && Hh[kWdir][j] != null) dirVals.push(Hh[kWdir][j]);
    }

    var selTempOut = null;
    if (tempValsC.length){
      var selTempC = isNight ? Math.min.apply(null, tempValsC) : Math.max.apply(null, tempValsC);
      selTempOut = Math.round(fromC(selTempC));
    }

    var isSnow = precipCode != null && [71,73,75,77,85,86].indexOf(precipCode) !== -1;
    var precipOut, precipUnit;
    if (isSnow){

      if (wantRainIn){ precipOut = Math.round(precipTotalMM / 25.4 * 100) / 100; precipUnit = ' in ' + DivumWXI18N.t('Snow').toLowerCase(); }
      else { precipOut = Math.round(precipTotalMM / 10 * 10) / 10; precipUnit = ' cm ' + DivumWXI18N.t('Snow').toLowerCase(); }
    } else {
      precipOut = wantRainIn ? Math.round(precipTotalMM / 25.4 * 100) / 100 : Math.round(precipTotalMM * 10) / 10;
      precipUnit = wantRainIn ? ' in ' + DivumWXI18N.t('Rain').toLowerCase() : ' mm ' + DivumWXI18N.t('Rain').toLowerCase();
    }

    var spdMeanMS = spdVals.length ? spdVals.reduce(function(a, b){ return a + b; }, 0) / spdVals.length : null;
    var gustMaxMS = gustVals.length ? Math.max.apply(null, gustVals) : null;
    var dirMean = dirVals.length ? dirVals.reduce(function(a, b){ return a + b; }, 0) / dirVals.length : null;

    var spdOut  = spdMeanMS != null ? Math.round(windFromMS(spdMeanMS)) : null;
    var gustOut = gustMaxMS != null ? Math.round(windFromMS(gustMaxMS)) : null;
    var dirOut  = dirMean != null ? compassOf(dirMean) : null;

    var until = pad(lastDt.getUTCHours()) + ':' + pad(lastDt.getUTCMinutes());
    var out = [];

    if (selTempOut !== null){

      var tempPhrase = DivumWXI18N.t(isNight ? 'Temperature low around {temp}' : 'Temperature high around {temp}')
        .replace('{temp}', selTempOut + tempSuffix);
      var windPhrase = '';
      if (dirOut !== null || spdOut !== null || gustOut !== null){
        windPhrase = ', ' + DivumWXI18N.t('winds') + ' ' + (dirOut || '');
        if (spdOut !== null) windPhrase += ' ' + spdOut + speedSuffix;
        if (gustOut !== null && (spdOut === null || gustOut > spdOut)) windPhrase += ' ' + DivumWXI18N.t('gusting to') + ' ' + gustOut + speedSuffix;
      }
      out.push(tempPhrase + windPhrase + '.');
    }

    if (precipTotalMM > 0.05){

      var typeWord = isSnow ? DivumWXI18N.t('Snow') : DivumWXI18N.t('Light rain');
      if (precipTotalMM > 2.0 && !isSnow) typeWord = DivumWXI18N.t('Rain');
      if (precipTotalMM > 5.0 && !isSnow) typeWord = DivumWXI18N.t('Heavy rain');
      out.push(typeWord + DivumWXI18N.t(', total {amount}{unit} through to {time}.')
        .replace('{amount}', precipOut).replace('{unit}', precipUnit).replace('{time}', until));
    } else {
      out.push(DivumWXI18N.t('Remaining dry through to {time}.').replace('{time}', until));
    }

    return '<span style="color:' + overlayTextColor + ';font-weight:600;">' + DivumWXI18N.t('Outlook For Next Three Hours') + '</span><br><span style="color:var(--bw-accent);">' + out.join(' ') + '</span>';
  }

  var lastForecastJson = null;
  function renderOutlook(json){
    try {
      outlookDiv.innerHTML = computeOutlookHtml(json, currentUnits);
    } catch (e) {
      console.warn('cardClockOutlook: outlook computation failed —', e.message);
      outlookDiv.innerHTML = '';
    }
  }
  function refreshOutlook(){
    var FORECAST_JSON_URL = './jsondata/forecastcard.txt';
    fetch(FORECAST_JSON_URL + ((FORECAST_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(json){
        lastForecastJson = json;
        renderOutlook(json);
        setStatus(true);
      })
      .catch(function(e){
        console.warn('cardClockOutlook: forecast fetch failed —', e.message);
        setStatus(false);
      });
  }
  refreshOutlook();
  setInterval(refreshOutlook, 5 * 60 * 1000);

  window.addEventListener('i18nready', function(){
    if (lastForecastJson) renderOutlook(lastForecastJson);
  });
})();
} catch (e) {
  console.error("cardsBundle: cardClockOutlook.js failed:", e);
}

/* ===== optionalFiles.js ===== */
try {
/*
##############################################################################################
# optionalFiles.js version 1.0.0
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// Some jsondata files only exist when their feature is switched on, or a
// separate extension writes them (warnings feeds, cloud_coverage.json,
// solar_data.json, ...). archive.json's meta.available_files lists the ones
// the station has; DivumWXOptional.fetchJson/fetchText skip the rest
// without a request, instead of asking for a 404 every 30 seconds. A
// skipped file rejects with err.skipped = true, so callers' existing
// "file missing" fallbacks still apply. If archive.json has no
// available_files (an older release), nothing is skipped.
(function(){
  var ARCHIVE_URL = './jsondata/archive.json';
  var REFRESH_MS = 5 * 60 * 1000;
  var available = null;   // null = not known: allow everything

  function note(archive){
    var list = archive && archive.meta && archive.meta.available_files;
    if (Array.isArray(list)) available = list;
  }
  function load(){
    return fetch(ARCHIVE_URL + '?_=' + Date.now(), {cache:'no-store'})
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(note)
      .catch(function(){});
  }
  var ready = load();
  setInterval(load, REFRESH_MS);

  function fileName(url){ return String(url).split('?')[0].split('/').pop(); }
  function has(url){ return available === null || available.indexOf(fileName(url)) !== -1; }
  function get(url, as){
    return ready.then(function(){
      if (!has(url)) {
        var e = new Error(fileName(url) + ' not available on this station (skipped)');
        e.skipped = true;
        throw e;
      }
      return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now(), {cache:'no-store'})
        .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return as === 'text' ? r.text() : r.json(); });
    });
  }

  window.DivumWXOptional = {
    note: note,
    has: has,
    fetchJson: function(url){ return get(url, 'json'); },
    fetchText: function(url){ return get(url, 'text'); }
  };
})();
} catch (e) {
  console.error("cardsBundle: optionalFiles.js failed:", e);
}

/* ===== alertBar.js ===== */
try {
/*
##############################################################################################
# alertBar.js version 1.2.0
#  1.2.0: festival greetings (Christmas, New Year, Chinese New Year, Easter,
#         Diwali, Eid and more) in their own colours, after any warnings.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== alertBar.js =====================
// Weather warnings come from OpenWeatherMap (with the Met Office RSS as a
// fallback) or, when the installer chose it ([DivumWXCards] warnings_source =
// meteoalarm, archive.json meta.warnings_source), from MeteoAlarm: Europe's
// national warnings, written to jsondata/meteoalarm.json by
// user.divumwx_meteoalarm.MeteoalarmService.

(function(){
  // AuroraWatch UK and the UKHSA heat/cold health alerts are for the UK only,
  // so they're shown only for a UK station, whatever jsondata files happen to
  // be on the site. The installer's own answer (archive.json meta.in_uk) wins;
  // without one, the station's position decides.
  var UK_BOX = { south: 49.8, north: 61.0, west: -8.8, east: 2.0 };
  function stationInUk(meta){
    if (meta && typeof meta.in_uk === 'boolean') return meta.in_uk;
    var lat = meta && parseFloat(meta.latitude), lon = meta && parseFloat(meta.longitude);
    if (!isFinite(lat) || !isFinite(lon)) return false;
    return lat >= UK_BOX.south && lat <= UK_BOX.north && lon >= UK_BOX.west && lon <= UK_BOX.east;
  }
  var POLL_MS = 5 * 60 * 1000;

  var mount = document.getElementById('alertBarMount');
  if (!mount) return;

  function fetchJson(url){
    return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function fetchText(url){
    return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); });
  }

  function fmtEpochDate(ts){
    if (ts == null) return null;
    var opts = { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false };
    try { if (window.StationTime) opts.timeZone = window.StationTime.getTZ(); } catch (e) {}
    return new Date(ts * 1000).toLocaleString(undefined, opts);
  }

  function parseAuroraXml(xmlText){
    var xml = new DOMParser().parseFromString(xmlText, 'text/xml');
    if (xml.querySelector('parsererror')) throw new Error('aurora.txt did not parse as XML');
    var activities = Array.prototype.map.call(xml.querySelectorAll('activity'), function(el){
      return { status: el.getAttribute('status_id') };
    });
    return activities;
  }
  var AURORA_LEVELS = {
    yellow: ['#FFFF09', 'Minor geomagnetic activity', 'Aurora may be visible by eye from Scotland and may be visible by camera from Scotland, northern England and Northern Ireland.'],
    amber:  ['rgb(253,135,6)', 'Amber alert: possible aurora', 'Aurora is likely to be visible by eye from Scotland, northern England and Northern Ireland; possibly visible from elsewhere in the UK. Photographs of aurora are likely from anywhere in the UK.'],
    red:    ['#F30006', 'Red alert: aurora likely', 'It is likely that aurora will be visible by eye and camera from anywhere in the UK.']
  };
  function getAuroraData(xmlText){
    try {
      var activities = parseAuroraXml(xmlText);
      var statusId = (activities.length > 23 ? activities[23] : activities[activities.length - 1] || {}).status || 'green';
      return AURORA_LEVELS[statusId] || null;
    } catch (e) {
      console.warn('alertBar: aurora.txt parse failed —', e.message);
      return null;
    }
  }

  var HEALTH_ALERT_CONFIG = {
    c1: { bg: '#F9F0C7', border: '#E9C143', color: 'yellow', label: 'Yellow Cold Health Alert' },
    c2: { bg: 'rgb(247,223,209)', border: '', color: 'amber', label: 'Amber Cold Health Alert' },
    c3: { bg: 'rgb(169,34,23)', border: '', color: 'red', label: 'Red Cold Health Alert' },
    h1: { bg: '#F9F0C7', border: '#E9C143', color: 'yellow', label: 'Yellow Heat Health Alert' },
    h2: { bg: 'rgb(247,223,209)', border: '', color: 'amber', label: 'Amber Heat Health Alert' },
    h3: { bg: 'rgb(169,34,23)', border: '', color: 'red', label: 'Red Heat Health Alert' }
  };

  function getAlertLevelConfig(level, type){
    if (type === 'flood'){
      switch (Number(level)){
        case 4: return { bg: 'white', border: '#b1b4b6', text: 'black' };
        case 3: return { bg: 'rgb(252,243,231)', border: 'rgb(227,140,80)', text: 'black' };
        case 2:
        case 1: return { bg: 'rgb(251,237,238)', border: 'rgb(208,45,36)', text: 'black' };
        default: return { bg: 'white', border: '#b1b4b6', text: 'black' };
      }
    }
    switch (level){
      case 'MN': return { bg: 'white', text: 'black' };
      case 'MD': return { bg: 'yellow', text: 'black' };
      case 'SV': return { bg: 'orange', text: 'black' };
      case 'EX': return { bg: 'red', text: 'white' };
      default:   return { bg: 'white', text: 'black' };
    }
  }
  function levelFromEventText(event){
    var e = String(event || '').toLowerCase();

    if (/\bred\b/.test(e)) return 'EX';
    if (/\bamber\b/.test(e)) return 'SV';
    if (/\byellow\b/.test(e)) return 'MD';

    if (/\bextreme\b/.test(e)) return 'EX';
    if (/\bsevere\b/.test(e)) return 'SV';
    if (/\bminor\b/.test(e)) return 'MN';
    return 'MD';
  }
  function dedupeAlerts(alerts){

    var order = [];
    var latest = {};
    for (var i = 0; i < alerts.length; i++){
      var a = alerts[i] || {};
      var key = String(a.event || '') + '|' + String(a.start || '') + '|' + String(a.end || '');
      if (!(key in latest)) order.push(key);
      latest[key] = a;
    }
    return order.map(function(key){ return latest[key]; });
  }
  var TRIANGLE_ICON = {
    MN: './img/yellow_triangle.svg',
    MD: './img/yellow_triangle.svg',
    SV: './img/orange_triangle.svg',
    EX: './img/red_triangle.svg'
  };

  function fmtDateTime(unixSeconds){
    if (!unixSeconds) return '';
    var d = new Date(unixSeconds * 1000);
    if (isNaN(d.getTime())) return '';
    var WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    var pad2 = function(n){ return n < 10 ? '0' + n : String(n); };
    return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function fmtDateLong(isoOrParsable){
    if (!isoOrParsable) return '';
    var d = new Date(isoOrParsable);
    if (isNaN(d.getTime())) return '';
    var WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    var h = d.getHours(), suffix = h >= 12 ? 'pm' : 'am', h12 = h % 12 || 12;
    var pad2 = function(n){ return n < 10 ? '0' + n : String(n); };
    return WD[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + ' at ' + h12 + ':' + pad2(d.getMinutes()) + suffix;
  }
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var MONTHS3 = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];

  function parseMetOfficeRss(xmlText){
    var xml = new DOMParser().parseFromString(xmlText, 'text/xml');
    if (xml.querySelector('parsererror')) throw new Error('metofficerss.txt did not parse as XML');

    var pubDateEl = xml.querySelector('channel > pubDate');
    var pubDate = pubDateEl ? new Date(pubDateEl.textContent) : null;
    var baseYear = (pubDate && !isNaN(pubDate.getTime())) ? pubDate.getFullYear() : new Date().getFullYear();

    var warnings = [];
    xml.querySelectorAll('channel > item').forEach(function(item){
      var title = (item.querySelector('title') || {}).textContent || '';
      var description = (item.querySelector('description') || {}).textContent || '';

      var color = 'yellow';
      var t = title.toLowerCase();
      if (t.indexOf('red warning') !== -1) color = 'red';
      else if (t.indexOf('amber warning') !== -1) color = 'amber';
      else if (t.indexOf('yellow warning') !== -1) color = 'yellow';

      var level = color === 'red' ? 'EX' : color === 'amber' ? 'SV' : 'MD';

      var m = /valid from (\d{1,4})\s+(\w{3})\s+(\d{1,2})\s+(\w{3})\s+to\s+(\d{1,4})\s+(\w{3})\s+(\d{1,2})\s+(\w{3})/i.exec(description);
      var startDate = null, endDate = null;
      if (m){
        var startTimeRaw = m[1], endTimeRaw = m[5];
        var startTime = startTimeRaw.length === 4 ? startTimeRaw.slice(0,2) + ':' + startTimeRaw.slice(2) : startTimeRaw;
        var endTime = endTimeRaw.length === 4 ? endTimeRaw.slice(0,2) + ':' + endTimeRaw.slice(2) : endTimeRaw;
        var startMonth = m[4], endMonth = m[8];
        var startMonthNum = MONTHS3.indexOf(startMonth.toLowerCase());
        var endMonthNum = MONTHS3.indexOf(endMonth.toLowerCase());

        var startYear = baseYear;
        if (pubDate && pubDate.getMonth() === 11 && startMonth.toLowerCase() === 'jan') startYear += 1;
        var endYear = startYear;
        if (startMonthNum !== -1 && endMonthNum !== -1 && endMonthNum < startMonthNum) endYear += 1;

        startDate = tryParseDate(m[3], startMonthNum, startYear, startTime);
        endDate = tryParseDate(m[7], endMonthNum, endYear, endTime);
      }

      var warningType = title;
      var idx = title.indexOf(' affecting ');
      if (idx !== -1) warningType = title.slice(0, idx);

      warnings.push({ title: title, warningType: warningType, description: description, color: color, level: level, startDate: startDate, endDate: endDate });
    });
    return warnings;
  }
  function tryParseDate(day, monthIdx, year, hhmm){
    if (monthIdx === -1) return null;
    var parts = hhmm.split(':');
    var d = new Date(year, monthIdx, Number(day), Number(parts[0]) || 0, Number(parts[1]) || 0);
    return isNaN(d.getTime()) ? null : d;
  }
  function fmtDayMonHM(d){
    if (!d) return '';
    var WD = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    var pad2 = function(n){ return n < 10 ? '0' + n : String(n); };
    return WD[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0,3) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  var sectionCount = 0;
  function buildSection(opts){
    sectionCount++;
    var id = 'alertSection' + sectionCount;
    var bg = opts.bg || 'white';
    var text = opts.text || 'black';
    var border = opts.border;
    var icon = opts.icon;
    var iconBg = opts.iconBg;
    var headlineHtml = opts.headlineHtml || '';
    var descriptionHtml = opts.descriptionHtml || '';

    var section = document.createElement('div');
    section.className = 'alertbar';
    section.id = id;
    section.style.backgroundColor = bg;
    section.style.color = text;
    if (border) section.style.borderLeft = '4px solid ' + border;

    var outer = document.createElement('div');
    outer.className = 'alert-outer';

    outer.style.display = 'flex';
    outer.style.flexDirection = 'column';

    var inner = document.createElement('div');
    inner.className = 'alert-inner';
    if (icon) {
      var img = document.createElement('img');
      img.className = 'alert-icon';
      img.src = icon;
      img.alt = '';
      if (iconBg) {   // optional tile behind an icon
        img.style.background = iconBg;
        img.style.borderRadius = '5px';
        img.style.padding = '2px';
        img.style.boxSizing = 'border-box';
      }
      inner.appendChild(img);
    }
    var headline = document.createElement('div');
    headline.className = 'alert-headline';
    headline.innerHTML = headlineHtml;
    inner.appendChild(headline);
    outer.appendChild(inner);

    if (descriptionHtml) {
      var more = document.createElement('div');
      more.className = 'alert-more';
      more.style.display = 'none';

      more.style.width = '100%';
      more.style.boxSizing = 'border-box';
      more.innerHTML = '<p>' + descriptionHtml + '</p>';

      var moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'alert-read alert-more-btn';
      moreBtn.textContent = DivumWXI18N.t('More');

      var lessBtn = document.createElement('button');
      lessBtn.type = 'button';
      lessBtn.className = 'alert-read alert-less-btn';
      lessBtn.textContent = DivumWXI18N.t('Less');
      more.appendChild(lessBtn);

      function setExpanded(expanded){
        more.style.display = expanded ? 'block' : 'none';
        moreBtn.style.display = expanded ? 'none' : '';
      }
      moreBtn.addEventListener('click', function(){ setExpanded(true); });
      lessBtn.addEventListener('click', function(){ setExpanded(false); });

      headline.appendChild(moreBtn);
      outer.appendChild(more);
    }

    section.appendChild(outer);
    return section;
  }

  function escapeHtml(s){
    var d = document.createElement('div');
    d.textContent = String(s == null ? '' : s);
    return d.innerHTML;
  }

  // ---- Festivals ----
  // A greeting in the alert bar on the days of the year's festivals, in the
  // festival's own colours, after any weather warnings. [DivumWXCards]
  // festivals (archive.json meta.festivals) picks them: "all" (the default),
  // [] for none, or a list of the keys below. The date is the station's own
  // (its time zone). Islamic dates are Saudi Arabia's Umm al-Qura calendar and
  // Hebrew dates the fixed Hebrew calendar, both worked out by the browser;
  // Easter by the usual rule. Chinese New Year, Diwali and Holi are from
  // tables (the browser's Chinese calendar is a day out in some years, and
  // has no Hindu calendar); after the last year in a table, that festival
  // isn't shown. There's no close button: a greeting shows for all its days.
  var CNY = { 2025: '01-29', 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03',
              2031: '01-23', 2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08', 2036: '01-28',
              2037: '02-15', 2038: '02-04', 2039: '01-24', 2040: '02-12' };
  // Lakshmi Puja, the main day (Drik Panchang, New Delhi)
  var DIWALI = { 2025: '10-21', 2026: '11-08', 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26',
                 2031: '11-14', 2032: '11-02', 2033: '10-22', 2034: '11-10', 2035: '10-30', 2036: '10-19',
                 2037: '11-07', 2038: '10-27' };
  // Rangwali Holi, the day of colours; shown from the day before (Holika
  // Dahan) to the day after, as local reckonings differ by a day
  var HOLI = { 2026: '03-04', 2027: '03-22', 2028: '03-11', 2029: '03-01', 2030: '03-20', 2031: '03-10',
               2032: '03-27', 2033: '03-16', 2034: '03-05', 2035: '03-24', 2036: '03-12' };
  var ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];

  // Days are counted as whole days since 1970-01-01 (dates, not times).
  function dayNum(y, m, d){ return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
  function ymd(n){ var d = new Date(n * 864e5); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
  function stationToday(){
    var opts = { year: 'numeric', month: 'numeric', day: 'numeric' };
    try { if (window.StationTime) opts.timeZone = window.StationTime.getTZ(); } catch (e) {}
    var p = {};
    try { new Intl.DateTimeFormat('en-US', opts).formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; }); }
    catch (e) { delete opts.timeZone; new Intl.DateTimeFormat('en-US', opts).formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; }); }
    return dayNum(+p.year, +p.month, +p.day);
  }
  function fromTable(table, n){
    var md = table[ymd(n).y];
    return md ? n === dayNum(ymd(n).y, +md.slice(0, 2), +md.slice(3)) : false;
  }
  function westernEaster(y){       // anonymous Gregorian algorithm
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return dayNum(y, month, day);
  }
  function orthodoxEaster(y){      // Julian computus, then to the Gregorian calendar
    var a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    var month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
    var shift = Math.floor(y / 100) - Math.floor(y / 400) - 2;   // 13 days in 1900-2099
    return dayNum(y, month, day) + shift;
  }
  // Thanksgiving: the second Monday in October for a station in Canada
  // (archive.json meta.country_code "ca"), else the fourth Thursday in
  // November (the United States).
  var festivalCountry = null;
  function thanksgiving(y){
    if (festivalCountry === 'ca'){
      var oct1 = dayNum(y, 10, 1), dow = (new Date(oct1 * 864e5)).getUTCDay();
      return oct1 + ((8 - dow) % 7) + 7;          // first Monday, then a week on
    }
    var nov1 = dayNum(y, 11, 1), d = (new Date(nov1 * 864e5)).getUTCDay();
    return nov1 + ((11 - d) % 7) + 21;            // first Thursday, then three weeks on
  }
  var calFmt = {};
  function calParts(cal, n){
    if (!(cal in calFmt)){
      try { calFmt[cal] = new Intl.DateTimeFormat('en-u-ca-' + cal, { month: 'numeric', day: 'numeric', timeZone: 'UTC' }); }
      catch (e) { calFmt[cal] = null; }
      // A browser without that calendar falls back to the Gregorian one: no festival then.
      if (calFmt[cal] && calFmt[cal].resolvedOptions().calendar !== cal) calFmt[cal] = null;
    }
    if (!calFmt[cal]) return null;
    var p = {};
    calFmt[cal].formatToParts(new Date(n * 864e5 + 432e5)).forEach(function(x){ p[x.type] = x.value; });
    return p;
  }
  function onCal(cal, month, day){
    return function(n){ var p = calParts(cal, n); return !!p && p.month === String(month) && p.day === String(day); };
  }

  // span: the days shown, from the main day (0); text(offset, main) gives
  // [greeting, line]; colours: background, text, left border and icon.
  var FESTIVALS = [
    { key: 'newyear', span: [-1, 0], main: function(n){ var t = ymd(n); return t.m === 1 && t.d === 1; },
      bg: '#0B1B3F', text: '#F5D27A', border: '#C9A227', icon: 'fireworks',
      text_: function(o){ return [o < 0 ? "New Year's Eve" : 'Happy New Year!', 'Best wishes for the year ahead.']; } },
    { key: 'chinesenewyear', span: [-1, 3], main: function(n){ return fromTable(CNY, n); },
      bg: '#C8102E', text: '#FFE08A', border: '#FFD54F', icon: 'lantern',
      text_: function(o, m){ return ['Happy Chinese New Year!', 'The Year of the ' + ANIMALS[((ymd(m).y - 2020) % 12 + 12) % 12] + '.']; } },
    { key: 'holi', span: [-1, 1], main: function(n){ return fromTable(HOLI, n); },
      bg: 'linear-gradient(100deg, #E6007E 0%, #FF6A00 28%, #F2B700 50%, #00A6A6 74%, #6A1B9A 100%)', text: '#FFFFFF', icon: 'holi', shadow: true,
      text_: function(){ return ['Happy Holi!', 'The Hindu festival of colours and spring.']; } },
    { key: 'easter', span: [0, 1], main: function(n){ return n === westernEaster(ymd(n).y); },
      bg: '#FFF6C9', text: '#4A2C6F', border: '#9B7FD1', icon: 'egg',
      text_: function(){ return ['Happy Easter!', '']; } },
    { key: 'orthodoxeaster', span: [0, 1], main: function(n){ var y = ymd(n).y; return n === orthodoxEaster(y) && n !== westernEaster(y); },
      bg: '#FFF4EE', text: '#8B1A1A', border: '#C62828', icon: 'redegg',
      text_: function(){ return ['Happy Orthodox Easter!', '']; } },
    { key: 'passover', span: [-1, 7], main: onCal('hebrew', 'Nisan', 15),
      bg: '#5B1A33', text: '#F7E7C6', border: '#C9A227', icon: 'cup',
      text_: function(){ return ['Happy Passover!', 'The Jewish festival of freedom.']; } },
    { key: 'ramadan', span: [0, 2], main: onCal('islamic-umalqura', 9, 1),
      bg: '#14365D', text: '#F3D58B', border: '#C9A227', icon: 'fanous',
      text_: function(){ return ['Ramadan Mubarak!', 'The Islamic holy month of fasting.']; } },
    { key: 'eidalfitr', span: [0, 2], main: onCal('islamic-umalqura', 10, 1),
      bg: '#0B6E4F', text: '#F3D58B', border: '#E8C766', icon: 'crescent',
      text_: function(){ return ['Eid Mubarak!', 'Eid al-Fitr, the festival at the end of Ramadan.']; } },
    { key: 'eidaladha', span: [0, 3], main: onCal('islamic-umalqura', 12, 10),
      bg: '#0B6E4F', text: '#F3D58B', border: '#E8C766', icon: 'crescent',
      text_: function(){ return ['Eid Mubarak!', 'Eid al-Adha, the festival of sacrifice.']; } },
    { key: 'roshhashanah', span: [-1, 1], main: onCal('hebrew', 'Tishri', 1),
      bg: '#FFF3D6', text: '#7A3B00', border: '#D98E04', icon: 'apple',
      text_: function(){ return ['Shana Tova!', 'Rosh Hashanah, the Jewish New Year.']; } },
    { key: 'diwali', span: [-2, 2], main: function(n){ return fromTable(DIWALI, n); },
      bg: '#4B0F4F', text: '#FFC53D', border: '#FF7A00', icon: 'diya',
      text_: function(){ return ['Happy Diwali!', 'The Hindu, Sikh and Jain festival of lights.']; } },
    { key: 'halloween', span: [0, 0], main: function(n){ var t = ymd(n); return t.m === 10 && t.d === 31; },
      bg: '#1A1A1A', text: '#FF8C1A', border: '#FF8C1A', icon: 'pumpkin',
      text_: function(){ return ['Happy Halloween!', '']; } },
    { key: 'hanukkah', span: [-1, 7], main: onCal('hebrew', 'Kislev', 25),
      bg: '#0B3D91', text: '#FFFFFF', border: '#C0C8D8', icon: 'menorah',
      text_: function(){ return ['Happy Hanukkah!', 'The Jewish festival of lights.']; } },
    { key: 'thanksgiving', span: [0, 0], main: function(n){ return n === thanksgiving(ymd(n).y); },
      bg: '#9A3F12', text: '#FFF1D6', border: '#E0A526', icon: 'turkey',
      text_: function(){ return ['Happy Thanksgiving!', 'A day to give thanks for the harvest and the year past.']; } },
    // 1 December (24 days before) to Twelfth Night, 5 January (11 days after)
    { key: 'christmas', span: [-24, 11], main: function(n){ var t = ymd(n); return t.m === 12 && t.d === 25; },
      bg: '#B3121F', text: '#FFFFFF', border: '#1E7B34', icon: 'tree',
      text_: function(o){ return [o === -1 ? 'Christmas Eve' : 'Merry Christmas!', "Season's greetings."]; } }
  ];
  // 1.2.0 test builds had a close button; forget what it stored.
  try { localStorage.removeItem('divumwxFestivalClosed'); } catch (e) {}
  // Today's festivals: [{ f, offset, main }] for the station's date, or
  // for `today` (a day number) when given.
  function festivalsOn(today, wanted){
    var out = [];
    FESTIVALS.forEach(function(f){
      if (wanted !== 'all' && (!Array.isArray(wanted) || wanted.indexOf(f.key) === -1)) return;
      for (var o = f.span[0]; o <= f.span[1]; o++){
        var main = today - o;
        if (f.main(main)){ out.push({ f: f, offset: o, main: main }); return; }
      }
    });
    return out;
  }
  function festivalSections(wanted, today, country){
    festivalCountry = country ? String(country).toLowerCase() : null;
    var T = DivumWXI18N.t;
    return festivalsOn(today == null ? stationToday() : today, wanted).map(function(x){
      var f = x.f, words = f.text_(x.offset, x.main);
      var sec = buildSection({
        bg: f.bg.indexOf('gradient') === -1 ? f.bg : '#E6007E', text: f.text, border: f.border,
        icon: './img/festivals/' + f.icon + '.svg',
        // a greeting without its own ! or . ("Christmas Eve") gets a dash before the line
        headlineHtml: '<b>' + escapeHtml(T(words[0])) + '</b>' +
          (words[1] ? (/[!.?！。؟]$/.test(T(words[0])) ? ' ' : ' — ') + escapeHtml(T(words[1])) : '')
      });
      sec.classList.add('alertbar-festival');
      // right to left for Arabic and Urdu, from the text itself
      sec.querySelector('.alert-headline').setAttribute('dir', 'auto');
      sec.setAttribute('data-festival', f.key);
      if (f.bg.indexOf('gradient') !== -1) sec.style.background = f.bg;
      if (f.shadow) sec.style.textShadow = '0 1px 2px rgba(0,0,0,.55)';
      return sec;
    });
  }
  window.DivumWXFestivals = { on: festivalsOn, today: stationToday, dayNum: dayNum, list: FESTIVALS };

  // ---- MeteoAlarm ----
  // The dashboard's language -> the CAP language codes national services use.
  var MA_LANG = { cz: 'cs', gr: 'el', cn: 'zh', br: 'br', no: 'nb', en_US: 'en' };
  function maLanguage(alert){
    var langs = alert.languages || [];
    var want = 'en';
    try { want = (window.DivumWXI18N && DivumWXI18N.getLanguage()) || 'en'; } catch (e) {}
    want = (MA_LANG[want] || want).slice(0, 2).toLowerCase();
    function pick(code){
      for (var i = 0; i < langs.length; i++) if (String(langs[i].code || '').slice(0, 2).toLowerCase() === code) return langs[i];
      return null;
    }
    return pick(want) || (want === 'nb' ? pick('no') : null) || pick('en') || langs[0] || {};
  }
  function maAreas(alert){
    var names = [];
    (alert.areas || []).forEach(function(a){ if (a.desc && names.indexOf(a.desc) === -1) names.push(a.desc); });
    if (names.length > 3) return names.slice(0, 3).join(', ') + ' +' + (names.length - 3);
    return names.join(', ');
  }
  // The Met Office calls level 3 'Amber', not 'Orange': UK warnings (a station
  // in the UK, or a warning for UK areas) are labelled that way.
  function maLevelName(a, inUk){
    var uk = inUk === true || (a.areas || []).some(function(ar){
      return ar.country === 'UK' || /^UK\d/.test(String(ar.code || ''));
    });
    return (uk && a.level === 3) ? 'Amber' : (a.level_name || '');
  }
  // Black symbol in a triangle of the warning's colour: meteoalarm_<symbol>_<level>.svg
  function maIcon(a){
    var name = String(a.icon || 'meteoalarm_000.svg');
    // a warning with no level shows the yellow (level 2) icon
    name = name.replace(/\.svg$/, '_' + ((a.level >= 1 && a.level <= 4) ? a.level : 2) + '.svg');
    return './img/meteoalarm/' + name;
  }
  function meteoalarmSections(doc, inUk){
    var out = [];
    var nowS = Date.now() / 1000;
    (doc && doc.alerts || []).forEach(function(a){
      if (a.expires && a.expires < nowS) return;      // ended since the file was written
      var lang = maLanguage(a);
      var red = a.level >= 4;
      var areas = maAreas(a);
      var headline = '<b>' + escapeHtml(maLevelName(a, inUk)) + ' ' + escapeHtml(DivumWXI18N.t('warning')) + ':</b> ' +
        escapeHtml(a.title || a.type || '') + (areas ? ' — ' + escapeHtml(areas) : '') + '. ' +
        (a.onset ? escapeHtml(fmtEpochDate(a.onset) || '') : '') +
        (a.expires ? ' – ' + escapeHtml(fmtEpochDate(a.expires) || '') : '') + '. ';
      var host = '';
      try { host = a.web ? new URL(a.web).host : ''; } catch (e) {}
      var desc = (lang.headline ? '<b>' + escapeHtml(lang.headline) + '</b><br>' : '') +
        (lang.description_html || '') +
        (lang.instruction_html ? '<br><br>' + lang.instruction_html : '') +
        (a.advice ? '<br><br><i>' + escapeHtml(a.advice) + '</i>' : '') +
        '<br><br>' + (a.sender ? escapeHtml(a.sender) + '. ' : '') +
        (a.web && /^https?:/i.test(a.web) ? '<a href="' + escapeHtml(a.web) + '" target="_blank" rel="noopener">' + escapeHtml(host || a.web) + '</a> · ' : '') +
        '<a href="https://www.meteoalarm.org/" target="_blank" rel="noopener">MeteoAlarm</a>';
      out.push(buildSection({
        bg: a.color || '#FFDB23', text: red ? 'white' : 'black',
        icon: maIcon(a),
        headlineHtml: headline, descriptionHtml: desc
      }));
    });
    return out;
  }

  function render(sections){
    mount.innerHTML = '';
    sections.forEach(function(s){ mount.appendChild(s); });
    mount.classList.toggle('has-content', sections.length > 0);
  }

  function refresh(){
    var opt = window.DivumWXOptional;
    Promise.allSettled([
      opt.fetchText('./jsondata/aurora.txt'),
      opt.fetchJson('./jsondata/cold.txt'),
      opt.fetchJson('./jsondata/heat.txt'),
      opt.fetchJson('./jsondata/openweathermap.txt'),
      opt.fetchJson('./jsondata/flood.txt'),
      opt.fetchText('./jsondata/metofficerss.txt'),
      fetchJson('./jsondata/archive.json'),
      fetchJson('./jsondata/almanac.json'),
      opt.fetchJson('./jsondata/meteoalarm.json')
    ]).then(function(results){
      if (results[6].status === 'fulfilled') opt.note(results[6].value);
      var auroraText = results[0].status === 'fulfilled' ? results[0].value : null;
      var cold = results[1].status === 'fulfilled' ? results[1].value : null;
      var heat = results[2].status === 'fulfilled' ? results[2].value : null;
      var owm = results[3].status === 'fulfilled' ? results[3].value : {};
      var flood = results[4].status === 'fulfilled' ? results[4].value : {};
      var rssText = results[5].status === 'fulfilled' ? results[5].value : null;
      var archive = results[6].status === 'fulfilled' ? results[6].value : {};
      var almanac = results[7].status === 'fulfilled' ? results[7].value : {};
      var meteoalarm = results[8].status === 'fulfilled' ? results[8].value : null;
      var useMeteoalarm = (archive.meta && archive.meta.warnings_source) === 'meteoalarm';
      var stationLocation = (archive.meta && archive.meta.station_location) || 'this location';

      var inUk = stationInUk(archive.meta);

      var sections = [];
      var now = Date.now();

      if (auroraText && inUk) {
        var aurora = getAuroraData(auroraText);
        if (aurora && aurora !== AURORA_LEVELS.yellow) {
          sections.push(buildSection({
            bg: aurora[0], text: 'black',
            icon: 'img/auroraWatchBlackText.svg',
            headlineHtml: escapeHtml(aurora[1]),
            descriptionHtml: escapeHtml(aurora[2]) +
              ' <p style="text-align:center"><iframe scrolling="no" frameborder="0" allowtransparency="true" width="600" height="530" src="https://aurorawatch.lancs.ac.uk/external/rolling_status_text"></iframe></p>'
          }));
        }
      }

      var ECLIPSE_ANNOUNCE_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;
      var eclipseTs = almanac && almanac['almanac.next_eclipse.unix_epoch.raw'];
      if (eclipseTs) {
        var eclipseMs = eclipseTs * 1000;
        if (eclipseMs > now && (eclipseMs - now) <= ECLIPSE_ANNOUNCE_WINDOW_MS) {
          sections.push(buildSection({
            bg: '#22315C', text: 'white',
            icon: 'img/eclipse.svg',
            headlineHtml: escapeHtml(almanac['almanac.next_eclipse_kind'] || 'Lunar Eclipse') +
              ' on ' + escapeHtml(fmtEpochDate(eclipseTs) || ''),
            descriptionHtml: 'The Moon passes through the Earth\u2019s shadow. Visibility from ' +
              escapeHtml(stationLocation) + ' depends on whether the Moon is above the horizon at the time — check a dedicated eclipse calculator for local circumstances.'
          }));
        }
      }

      var healthData = null;
      [['cold', cold], ['heat', heat]].some(function(pair){
        var type = pair[0], json = pair[1];
        if (!json || !json.status || json.status === 'No alert' || json.status === 'Green') return false;
        var isActive = true;
        if (json.period_end) {
          var endTime = new Date(json.period_end).getTime();
          if (!isNaN(endTime) && now > endTime) isActive = false;
        }
        if (!isActive) return false;
        var idMap = type === 'cold' ? { Yellow: 'c1', Amber: 'c2', Red: 'c3' } : { Yellow: 'h1', Amber: 'h2', Red: 'h3' };
        healthData = {
          type: type,
          alertId: idMap[json.status] || (type === 'cold' ? 'c1' : 'h1'),
          from: json.period_start, to: json.period_end, updated: json.refresh_date,
          region: json.geography_name || 'South East England',
          riskScore: json.risk_score || 0, text: json.text || ''
        };
        return true;
      });
      if (inUk && healthData && HEALTH_ALERT_CONFIG[healthData.alertId]) {
        var hc = HEALTH_ALERT_CONFIG[healthData.alertId];
        var riskText = healthData.riskScore ? (' Risk score: ' + healthData.riskScore + '/10.') : '';
        var headline = hc.label + ' for ' + healthData.region + '. Effective from ' + fmtDateLong(healthData.from) +
          ' to ' + fmtDateLong(healthData.to) + '.' + riskText + ' Updated ' + fmtDateLong(healthData.updated) + '.';
        var iconPrefix = healthData.type === 'cold' ? 'coldHealth' : 'heatHealth';
        var regionSlug = String(healthData.region).toLowerCase().replace(/\s+/g, '-');
        var link = 'https://ukhsa-dashboard.data.gov.uk/weather-health-alerts/' + healthData.type + '/' + regionSlug;
        sections.push(buildSection({
          bg: hc.bg, text: '#000000', border: hc.border,
          icon: 'img/' + iconPrefix + hc.color + '.svg',
          headlineHtml: escapeHtml(headline),
          descriptionHtml: (healthData.text || '') + '<br><br><a href="' + link + '">' + link + '</a>'
        }));
      }

      var owmAlerts = useMeteoalarm ? [] : ((owm && owm.alerts) || []);
      owmAlerts = dedupeAlerts(owmAlerts);
      var rssFallbackUsed = false;
      if (useMeteoalarm) {
        meteoalarmSections(meteoalarm, archive.meta && archive.meta.in_uk).forEach(function(sec){ sections.push(sec); });
      } else if (owmAlerts.length > 0) {
        owmAlerts.forEach(function(alert){
          var event = alert.event || '';
          var level = levelFromEventText(event);
          var cfg = getAlertLevelConfig(level);
          var begins = fmtDateTime(alert.start), expires = fmtDateTime(alert.end);
          var headline = escapeHtml(event) + ' ALERT. From ' + begins + ' to ' + expires + '.  ';
          // The Met Office link only for a UK station's warnings: elsewhere the
          // warning is from that country's own service, and OpenWeatherMap
          // gives no link to it.
          var metofficeUrl = 'https://www.metoffice.gov.uk/weather/warnings-and-advice/uk-warnings';
          sections.push(buildSection({
            bg: cfg.bg, text: cfg.text, icon: TRIANGLE_ICON[level],
            headlineHtml: headline,
            descriptionHtml: escapeHtml(alert.description || '') + ' Tags: ' + escapeHtml((alert.tags || []).join(', ')) +
              (inUk ? ' <a href="' + metofficeUrl + '">' + metofficeUrl + '</a>' : '')
          }));
        });
      } else if (rssText && inUk) {
        // Met Office warnings are for the UK only: a leftover metofficerss.txt
        // on a site elsewhere is ignored.
        try {
          var rssWarnings = parseMetOfficeRss(rssText);
          if (rssWarnings.length > 0) rssFallbackUsed = true;
          rssWarnings.forEach(function(w){
            var cfg = getAlertLevelConfig(w.level);
            var dateInfo = (w.startDate && w.endDate) ? (' From ' + fmtDayMonHM(w.startDate) + ' to ' + fmtDayMonHM(w.endDate) + '. ') : '';
            var link = 'https://www.metoffice.gov.uk/weather/warnings-and-advice/uk-warnings';
            sections.push(buildSection({
              bg: cfg.bg, text: cfg.text, icon: TRIANGLE_ICON[w.level],
              headlineHtml: escapeHtml(w.warningType) + '.' + dateInfo,
              descriptionHtml: escapeHtml(w.description) + ' <a href="' + link + '">View full details on Met Office</a>'
            }));
          });
        } catch (e) {
          console.warn('alertBar: metofficerss.txt parse failed —', e.message);
        }
      }

      var floodItems = (flood && flood.items) || [];
      floodItems.forEach(function(item){
        var cfg = getAlertLevelConfig(item.severityLevel != null ? item.severityLevel : 4, 'flood');
        var updated = item.timeMessageChanged ? fmtDayMonHM(new Date(item.timeMessageChanged)) : '';
        sections.push(buildSection({
          bg: cfg.bg, text: cfg.text, border: cfg.border,
          icon: 'img/flood' + (item.severityLevel != null ? item.severityLevel : 4) + '.svg',
          headlineHtml: escapeHtml(item.severity || 'Flood') + ' for ' + escapeHtml(item.description || '') + '. Updated ' + updated + '.',
          descriptionHtml: escapeHtml(item.message || '') + '.'
        }));
      });

      // Festival greetings last, after any warnings. ?festival=YYYY-MM-DD
      // in the page address shows a date's greetings, to see how they look.
      var wanted = archive.meta && archive.meta.festivals != null ? archive.meta.festivals : 'all';
      var previewDay = null, pm = /[?&]festival=(\d{4})-(\d{2})-(\d{2})/.exec(location.search);
      if (pm) previewDay = dayNum(+pm[1], +pm[2], +pm[3]);
      try {
        festivalSections(pm ? 'all' : wanted, previewDay, archive.meta && archive.meta.country_code).forEach(function(sec){ sections.push(sec); });
      } catch (e) { console.warn('alertBar: festivals failed —', e.message); }

      render(sections);
    }).catch(function(e){
      console.warn('alertBar: refresh failed —', e.message);
    });
  }

  refresh();
  setInterval(refresh, POLL_MS);

  window.addEventListener('i18nready', refresh);
})();
} catch (e) {
  console.error("cardsBundle: alertBar.js failed:", e);
}

/* ===== cardCurrent.js ===== */
try {
/*
##############################################################################################
# cardCurrent.js version 1.2.1
#  1.2.1: the METAR modal opens as wide as the modal goes and sizes its own height.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardCurrent.js =====================

(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var ASTRO_JSON_URL   = './jsondata/almanac.json';
  var CLOUD_JSON_URL   = './jsondata/cloud_coverage.json';
  var ME_JSON_URL      = './jsondata/me.txt';
  var POLL_MS = 30 * 1000;
  var ICON_BASE = './brass/live/';      // the conditions now: animated

  function pickIcon(d){
    var night = !d.isDay;

    if (d.rainRate > 0 && d.windSpeedAvg > 15) return night ? 'extreme-night-rain.svg' : 'extreme-day-rain.svg';
    if (d.rainRate > 10) return night ? 'extreme-night-rain.svg' : 'extreme-day-rain.svg';
    if (d.rainRate > 0) return night ? 'overcast-night-rain.svg' : 'overcast-day-rain.svg';
    if (d.tdDiff < 0.5 && night && d.outTemp > 5) return 'fog-night.svg';
    if (d.tdDiff < 0.5 && d.outTemp > 5) return 'fog-day.svg';

    if (d.tdDiff < 0.8 && night && d.outTemp > 5) return 'fog-night.svg';
    if (d.tdDiff < 0.8 && d.outTemp > 5) return 'fog-day.svg';

    if (d.snow > 0.1) return night ? 'overcast-night-snow.svg' : 'overcast-day-snow.svg';
    if (d.cloudCover < 7 && d.cloudCover > 0) return night ? 'clear-night.svg' : 'clear-day.svg';
    if (d.cloudCover < 32) return night ? 'mostly-clear-night.svg' : 'mostly-clear-day.svg';
    if (d.cloudCover < 70) return night ? 'partly-cloudy-night.svg' : 'partly-cloudy-day.svg';
    return night ? 'overcast-night.svg' : 'overcast-day.svg';
  }

  function pickSummary(d){
    var night = !d.isDay;
    if (d.rainRate > 0 && d.windSpeedAvg > 7.5) return DivumWXI18N.t('Rain Showers Windy Conditions');
    if (d.rainRate >= 20) return DivumWXI18N.t('Flooding Possible');
    if (d.rainRate >= 10) return DivumWXI18N.t('Heavy Rain');
    if (d.rainRate >= 5) return DivumWXI18N.t('Moderate Rain');
    if (d.rainRate >= 1) return DivumWXI18N.t('Steady Rain');
    if (d.rainRate > 0) return DivumWXI18N.t('Light Rain');
    if (d.snow >= 1.5) return DivumWXI18N.t('Heavy Snow');
    if (d.snow >= 0.75) return DivumWXI18N.t('Moderate Snow');
    if (d.snow > 0.1) return DivumWXI18N.t('Light Snow');
    if (d.tdDiff < 0.5 && d.outTemp > 5) return DivumWXI18N.t('Misty Conditions');
    if (d.tdDiff < 0.8 && d.outTemp > 5) return DivumWXI18N.t('Misty Hazy Conditions');
    if (d.windSpeedAvg >= 40) return DivumWXI18N.t('Strong Wind Conditions');
    if (d.windSpeedAvg >= 30) return DivumWXI18N.t('Very Windy Conditions');
    if (d.windSpeedAvg >= 22) return DivumWXI18N.t('Moderate Wind Conditions');
    if (d.windSpeedAvg >= 7.5) return DivumWXI18N.t('Breezy Conditions');
    if (d.cloudCover < 7 && d.cloudCover > 0) return night ? DivumWXI18N.t('Clear Sky') : DivumWXI18N.t('Sunny');
    if (d.cloudCover < 32) return night ? DivumWXI18N.t('Mostly Clear Conditions') : DivumWXI18N.t('Mostly Sunny Conditions');
    if (d.cloudCover < 70) return DivumWXI18N.t('Partly Cloudy Conditions');
    if (d.cloudCover < 95) return DivumWXI18N.t('Mostly Cloudy Conditions');
    return DivumWXI18N.t('Overcast Conditions');
  }

  function cloudOktas(pct){
    var thresholds = [[5,'0 oktas'],[12.5,'1 okta'],[25,'2 oktas'],[37.5,'3 oktas'],
                       [50,'4 oktas'],[62.5,'5 oktas'],[75,'6 oktas'],[87.5,'7 oktas'],[100,'8 oktas']];
    for (var i = 0; i < thresholds.length; i++){
      if (pct <= thresholds[i][0]) return thresholds[i][1];
    }
    return '8 oktas';
  }

  function parseMetarVisibilityMiles(visib){
    if (visib === null || visib === undefined || visib === '') return null;
    var str = String(visib).trim();
    var plus = false;
    if (str.charAt(str.length - 1) === '+') {
      plus = true;
      str = str.slice(0, -1).trim();
    }
    var parts = str.split(' ');
    var total = 0, valid = false;
    for (var i = 0; i < parts.length; i++){
      var part = parts[i];
      if (part.indexOf('/') > -1){
        var frac = part.split('/');
        if (frac.length === 2){
          var num = parseFloat(frac[0]), den = parseFloat(frac[1]);
          if (!isNaN(num) && !isNaN(den) && den !== 0){ total += num / den; valid = true; }
        }
      } else {
        var n = parseFloat(part);
        if (!isNaN(n)){ total += n; valid = true; }
      }
    }
    return valid ? { miles: total, plus: plus } : null;
  }

  function metarVisibilityLabel(visib){
    if (visib === null || visib === undefined || visib === '') return '\u2014';
    if (currentUnits.wind === 'mph') return visib + ' mi';
    var parsed = parseMetarVisibilityMiles(visib);
    if (parsed === null) return visib + ' mi';
    if (currentUnits.vis === 'nm') {
      return d3.format('.1f')(parsed.miles * 0.868976) + (parsed.plus ? '+' : '') + ' NM';
    }
    var km = parsed.miles * 1.60934;
    return d3.format('.1f')(km) + (parsed.plus ? '+' : '') + ' km';
  }

  function toOrdinal(deg){
    var points = [
      [11.25,DivumWXI18N.t('North')], [33.75,DivumWXI18N.t('NNE')],  [56.25,DivumWXI18N.t('NE')],   [78.75,DivumWXI18N.t('ENE')],
      [101.25,DivumWXI18N.t('East')], [123.75,DivumWXI18N.t('ESE')], [146.25,DivumWXI18N.t('SE')],  [168.75,DivumWXI18N.t('SSE')],
      [191.25,DivumWXI18N.t('South')],[213.75,DivumWXI18N.t('SSW')], [236.25,DivumWXI18N.t('SW')],  [261.25,DivumWXI18N.t('WSW')],
      [281.25,DivumWXI18N.t('West')], [303.75,DivumWXI18N.t('WNW')], [326.25,DivumWXI18N.t('NW')],  [348.75,DivumWXI18N.t('NNW')],
    ];
    for (var i = 0; i < points.length; i++){
      if (deg <= points[i][0]) return points[i][1];
    }
    return DivumWXI18N.t('North');
  }

  var currentUnits = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm' };
  }
  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config) {
      currentUnits = e.detail.config;
      refresh();
    }
  });
  window.addEventListener('i18nready', refresh);

  function mphToMs(v){ return v * 0.44704; }
  function windLabel(mphValue){
    var ms = mphToMs(mphValue);
    switch (currentUnits.wind) {
      case 'mph': return d3.format('.1f')(ms2mph(ms)) + ' mph';
      case 'kmh': return d3.format('.1f')(ms2kmh(ms)) + ' km/h';
      case 'kt':  return d3.format('.1f')(ms2kt(ms)) + ' kt';
      case 'ms':  return d3.format('.1f')(ms) + ' m/s';
      case 'bf':  var b = beaufort(ms); return b.force + ' Bft (' + DivumWXI18N.t(b.label) + ')';
      default:    return d3.format('.1f')(ms2kmh(ms)) + ' km/h';
    }
  }
  function tempLabel(celsius){
    return currentUnits.temp === 'F'
      ? d3.format('.1f')(C2F(celsius)) + '\u00B0F'
      : d3.format('.1f')(celsius) + '\u00B0C';
  }
  function rainLabel(mmValue){
    return currentUnits.rain === 'in'
      ? d3.format('.2f')(mm2in(mmValue)) + ' in'
      : d3.format('.1f')(mmValue) + ' mm';
  }
  function cloudBaseLabel(metres){
    return (currentUnits.alt === 'ft' || currentUnits.wind === 'mph')
      ? Math.round(metres * 3.281) + ' ft'
      : Math.round(metres) + ' m';
  }

  var mount = document.getElementById('currentModule');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var textColor    = 'var(--bs-body-color)';
  var labelColor   = 'var(--bs-body-color)';
  var valueColor   = 'var(--bw-accent)';
  var bearingColor = 'var(--bw-sky)';
  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Current Conditions');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function stationTimeParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationTimeParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }

  // ---- 60:40 content split (left: icon + description, right: readouts) ----

  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.display = 'flex';
  leftPane.style.flexDirection = 'column';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  leftPane.style.gap = '12px';
  leftPane.style.padding = '6px 12px';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var iconImg = document.createElement('img');
  iconImg.alt = '';
  iconImg.style.width = '108px';
  iconImg.style.height = '108px';
  iconImg.style.display = 'block';
  leftPane.appendChild(iconImg);

  var summaryText = document.createElement('div');
  summaryText.style.fontSize = '13px';
  summaryText.style.lineHeight = '1.3';
  summaryText.style.textAlign = 'center';
  summaryText.style.color = valueColor;
  leftPane.appendChild(summaryText);

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.height = '20px';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.lineHeight = '1';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = labelColor;
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.lineHeight = '1.2';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = valueColor;
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var cloudBaseText  = addChipRow('Cloud Base');
  var visibilityText = addChipRow('Visibility');
  visibilityText.textContent = '\u2014';
  var cloudCoverText = addChipRow('Cloud Cover');
  var tempAvgText    = addChipRow('60min Temp Avg');
  var gustText       = addChipRow('10min Gust Max');
  var speedText      = addChipRow('10min Speed Avg');
  var rainText       = addChipRow('Rainfall (last hr)');

  var dirValueEl = addChipRow('10min Wind Dir');
  var dirText = {
    base:   document.createElement('span'),
    suffix: document.createElement('span')
  };
  dirText.base.style.color = bearingColor;
  dirText.suffix.style.color = valueColor;
  dirValueEl.appendChild(dirText.base);
  dirValueEl.appendChild(document.createTextNode(' '));
  dirValueEl.appendChild(dirText.suffix);
  dirValueEl.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'modalMetar.html';
  cardLink.setAttribute('data-modal', 'METAR');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Nearby METAR');
  cardLink.setAttribute('data-type', 'iframe');
  // As wide as the modal goes, with no fixed height: the page sizes the
  // modal to its contents (up to 92% of the screen), so there's less to
  // scroll. A fixed height also capped it at that height.
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-url', 'modalMetar.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ASTRO_JSON_URL + ((ASTRO_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      window.DivumWXOptional.fetchJson(CLOUD_JSON_URL),
      fetch(ME_JSON_URL + ((ME_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      var loopResult = results[0], archResult = results[1], astroResult = results[2], cloudResult = results[3], metarResult = results[4];
      if(loopResult.status === 'rejected') console.warn('cardCurrent: loop.json fetch failed —', loopResult.reason.message);
      if(archResult.status === 'rejected') console.warn('cardCurrent: archive.json fetch failed —', archResult.reason.message);
      if(astroResult.status === 'rejected') console.warn('cardCurrent: almanac.json fetch failed —', astroResult.reason.message);

      if(cloudResult.status === 'rejected'){
        if (!cloudResult.reason.skipped) console.info('cardCurrent: cloud_coverage.json fetch failed (falling back to loop.json/archive.json) —', cloudResult.reason.message);
      } else if(typeof cloudResult.value.cloudPercent !== 'number' || isNaN(cloudResult.value.cloudPercent)){
        console.info('cardCurrent: cloud_coverage.json fetched but cloudPercent is missing/invalid (falling back) —', JSON.stringify(cloudResult.value));
      }

      if(metarResult.status === 'rejected'){
        console.info('cardCurrent: me.txt fetch failed (Visibility will show —) —', metarResult.reason.message);
      }

      var loop = loopResult.status === 'fulfilled' ? loopResult.value : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var o = loop.observations || {};
      var alm = astroResult.status === 'fulfilled' ? astroResult.value : {};
      var cloudCoverage = cloudResult.status === 'fulfilled' ? cloudResult.value : null;

      var metarReport = (metarResult.status === 'fulfilled' && Array.isArray(metarResult.value) && metarResult.value.length > 0)
        ? metarResult.value[0] : null;
      var sky = arch.sky || {};
      var wind = arch.wind || {};
      var rain = arch.rain || {};
      var temp = arch.temp || {};

      var sunAltRaw = alm['almanac.sun.alt'];
      var sunAlt = (typeof sunAltRaw === 'number' && !isNaN(sunAltRaw)) ? sunAltRaw : null;
      var isDay       = (sunAlt !== null) ? (sunAlt > 0) : (o.isDay === 1);
      var outTemp     = (typeof o.outTemp === 'number') ? o.outTemp : 0;
      var tdDiff       = outTemp - ((typeof o.dewpoint === 'number') ? o.dewpoint : 0);
      var windSpeedAvg = (typeof wind.speed_avg === 'number') ? wind.speed_avg : 0;
      var rainRate     = (typeof rain.rate === 'number') ? rain.rate : 0;

      var cloudPercentFromCamera = (cloudCoverage && typeof cloudCoverage.cloudPercent === 'number' && !isNaN(cloudCoverage.cloudPercent))
        ? cloudCoverage.cloudPercent : null;
      var cloudCover = (isDay && cloudPercentFromCamera !== null)
        ? cloudPercentFromCamera
        : ((typeof o.cloudcover === 'number') ? o.cloudcover : (sky.cloud_cover || 0));
      console.info('cardCurrent: cloud cover source —', {
        isDay: isDay, sunAlt: sunAlt, cameraAvailable: cloudPercentFromCamera !== null,
        cameraValue: cloudPercentFromCamera, usedValue: cloudCover,
        source: (isDay && cloudPercentFromCamera !== null) ? 'cloud_coverage.json' : 'loop.json/archive.json'
      });

      var inputs = { rainRate: rainRate, windSpeedAvg: windSpeedAvg, tdDiff: tdDiff, outTemp: outTemp, isDay: isDay, snow: 0, cloudCover: cloudCover };

      summaryText.textContent = pickSummary(inputs);
      // only when it changes: setting it again would restart its animation
      var iconSrc = ICON_BASE + pickIcon(inputs);
      if (iconImg.getAttribute('src') !== iconSrc) iconImg.src = iconSrc;
      cloudBaseText.textContent = cloudBaseLabel(o.cloudBase || 0);
      cloudCoverText.textContent = Math.round(cloudCover) + '% \u2013 ' + cloudOktas(cloudCover);
      visibilityText.textContent = metarVisibilityLabel(metarReport && metarReport.visib);
      tempAvgText.textContent = tempLabel(temp.day_avg_last_hour || 0);
      gustText.textContent = windLabel(wind.gust_10m_max || 0);
      speedText.textContent = windLabel(wind.speed_10m_avg || 0);
      rainText.textContent = rainLabel(rain.hour || 0);

      var dirDeg = wind.direction_10m_avg || 0;
      dirText.base.textContent = toOrdinal(dirDeg);
      dirText.suffix.textContent = ' ' + dirDeg + '\u00B0';

      // ---- Minimal mode: the conditions in words in place of the icon ----
      if (mmHero) mmHero.update({ value: summaryText.textContent, wrap: true, sub: cloudCoverText.textContent });

      setStatus(loopResult.status === 'fulfilled' && archResult.status === 'fulfilled');
    }).catch(function(e){
      console.warn('cardCurrent: refresh failed —', e.message);
      setStatus(false);
    });
  }
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardCurrent.js failed:", e);
}

/* ===== cardTemperature.js ===== */
try {
/*
##############################################################################################
# cardTemperature.js version 2.0.0
#  2.0.0: a brass and enamel wall thermometer (brassInstruments.js).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardTemperature.js =====================

(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  function getTrend(current, past){
    var diff = parseFloat(current) - parseFloat(past);
    if (diff >= 0.6) return 1;
    if (diff <= -0.6) return -1;
    return 0;
  }

  var currentUnits = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm' };
  }
  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config) {
      currentUnits = e.detail.config;
      if (lastData) render(lastData);
    }
  });
  window.addEventListener('resize', function(){
    if (lastData) render(lastData);
  });

  window.addEventListener('themechange', function(){ if (lastData) render(lastData); });
  window.addEventListener('i18nready', function(){
    if (lastData) render(lastData);
  });

  var mount = document.getElementById('thermometerCard3');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  titleLabel.textContent = DivumWXI18N.t('Temperature');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function stationTimeParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationTimeParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }

  // ---- 60:40 content split (left: thermometer gauge, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.height = '175px';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.height = '19px';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    labelEl.style.fontSize = '7px';
    labelEl.style.lineHeight = '1';
    labelEl.style.fontVariantCaps = 'small-caps';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    labelEl.style.whiteSpace = 'nowrap';
    labelEl.style.overflow = 'hidden';
    labelEl.style.textOverflow = 'ellipsis';
    row.appendChild(labelEl);

    var valueRow = document.createElement('span');
    valueRow.style.display = 'flex';
    valueRow.style.alignItems = 'baseline';
    valueRow.style.gap = '4px';
    row.appendChild(valueRow);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.lineHeight = '1.2';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.minWidth = '0'; valueEl.style.flex = '1 1 auto';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueRow.appendChild(valueEl);

    var trendEl = document.createElement('span');
    trendEl.style.fontSize = '10px';
    valueRow.appendChild(trendEl);

    rightPane.appendChild(row);
    return { row: row, label: labelEl, value: valueEl, trend: trendEl };
  }

  var readoutRows = [];
  for (var ri = 0; ri < 6; ri++) readoutRows.push(addChipRow());
  readoutRows[readoutRows.length - 1].row.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=temperature&embed=1';
  cardLink.setAttribute('data-modal', 'Temperature');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Temperature Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=temperature&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  function render(v){

    var unitsTemp = currentUnits.temp;
    function tc(c){ return unitsTemp === 'F' ? (c * 9 / 5 + 32) : c; }
    function td(d){ return unitsTemp === 'F' ? (d * 9 / 5) : d; }

    var currentTemp   = tc(v.currentTemp);
    var globalMaxTemp = tc(v.globalMaxTemp);
    var globalMinTemp = tc(v.globalMinTemp);
    var feelsLike     = tc(v.feelsLike);
    var avgToday        = tc(v.avgToday);
    var dewpoint         = tc(v.dewpoint);
    var trend_outTemp   = td(v.trend_outTemp);

    titleLabel.textContent = DivumWXI18N.t('Temperature') + ' (\u00B0' + unitsTemp + ')';

    // the wall thermometer (brassInstruments.js)
    var el = leftPane.querySelector('svg.brass');
    if (!el){
      el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('class', 'brass'); el.setAttribute('width', '100%'); el.setAttribute('height', '100%');
      el.style.display = 'block';
      leftPane.appendChild(el);
    }
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', DivumWXI18N.t('Temperature') + ' ' + currentTemp.toFixed(1) + '\u00B0' + unitsTemp);
    DivumWXBrass.thermometer(el, { c: v.currentTemp, minC: v.globalMinTemp, maxC: v.globalMaxTemp, unit: unitsTemp });

    // ---- Right pane: label/value/trend rows ----


    // Indoor temperature has its own card (cardIndoorTemp); apparent, heat
    // index and wind chill are folded into one "Feels like" row.
    var weatherData = [
      { id: 'maxMin',      label: DivumWXI18N.t('Max | Min'),   value: globalMaxTemp.toFixed(1) + '\u00B0' + unitsTemp + ' | ' + globalMinTemp.toFixed(1) + '\u00B0' + unitsTemp, color: 'transparent', trend: 0 },
      { id: 'trend',       label: DivumWXI18N.t('Trend'),       value: trend_outTemp.toFixed(1) + '\u00B0' + unitsTemp, color: v.tempColor, trend: trend_outTemp },
      { id: 'feelsLike',   label: DivumWXI18N.t('Feels like'),  value: feelsLike.toFixed(1) + '\u00B0' + unitsTemp, color: v.colorFeelsLike, trend: getTrend(v.feelsLike, v.feelsLike_3hours) },
      { id: 'humidity',    label: DivumWXI18N.t('Humidity'),    value: v.humidity.toFixed(0) + '%', color: v.colorHumidityOut, trend: v.trend_outHumidity },
      { id: 'avgToday',    label: DivumWXI18N.t('Avg Today'),   value: avgToday.toFixed(1) + '\u00B0' + unitsTemp, color: v.colorOutTempDayAvg, trend: getTrend(v.avgToday, v.avgToday_3hours) },
      { id: 'dewpoint',    label: DivumWXI18N.t('Dewpoint'),    value: dewpoint.toFixed(1) + '\u00B0' + unitsTemp, color: v.colorDewpoint, trend: v.trend_dewpoint }
    ];

    var rowHeight = 175 / weatherData.length;
    for (var ri2 = 0; ri2 < readoutRows.length; ri2++){
      var visible = ri2 < weatherData.length;
      var isLastVisible = ri2 === weatherData.length - 1;
      readoutRows[ri2].row.style.display = visible ? 'flex' : 'none';
      readoutRows[ri2].row.style.height = rowHeight + 'px';
      readoutRows[ri2].row.style.borderBottom = isLastVisible ? 'none' : '1px solid var(--bs-border-color)';
    }

    for (var wi = 0; wi < weatherData.length; wi++){
      var d = weatherData[wi], ref = readoutRows[wi];
      ref.label.textContent = d.label;
      ref.value.textContent = d.value;
      if (wi === 0) {
        ref.trend.textContent = '';
      } else {
        ref.trend.style.color = d.color;
        ref.trend.textContent = parseFloat(d.trend) > 0 ? '\u279A' : (parseFloat(d.trend) < 0 ? '\u2798' : '\u2799');
      }
    }

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      value: currentTemp.toFixed(1), unit: '\u00B0' + unitsTemp,
      sub: (trend_outTemp > 0 ? '\u279A ' : trend_outTemp < 0 ? '\u2798 ' : '\u2799 ') + trend_outTemp.toFixed(1) + '\u00B0' + unitsTemp,
      bar: { bands: DivumWXMinimal.scales.temp, lo: v.globalMinTemp, hi: v.globalMaxTemp, cur: v.currentTemp,
             loText: DivumWXI18N.t('Min') + ' ' + globalMinTemp.toFixed(1), hiText: DivumWXI18N.t('Max') + ' ' + globalMaxTemp.toFixed(1) },
      spark: { series: 'outTempHourly', bands: DivumWXMinimal.scales.temp, now: v.currentTemp }
    });
  }

  var lastData = null;
  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      var loopResult = results[0], archResult = results[1];
      if(loopResult.status === 'rejected') console.warn('cardTemperature: loop.json fetch failed —', loopResult.reason.message);
      if(archResult.status === 'rejected') console.warn('cardTemperature: archive.json fetch failed —', archResult.reason.message);

      var loop = loopResult.status === 'fulfilled' ? loopResult.value : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var o = loop.observations || {};
      var t = arch.temp || {}, dw = arch.dew || {}, h = arch.humid || {};
      function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

      // Feels like, as the Met Office and US NWS use it: wind chill when it's
      // cold (10 °C or below; WeeWX's windChill is already the air
      // temperature in light wind), heat index when it's hot (26.7 °C/80 °F
      // or above), otherwise the air temperature. Loop values are °C.
      var outC = num(o.outTemp, 0);
      var feelsSrc = outC <= 10 ? 'chill' : (outC >= 26.7 ? 'heat' : 'air');
      var FEELS = {
        chill: { now: o.windChill, avg3h: t.wind_chill_avg_3h, color: o.windChillColor },
        heat:  { now: o.heatIndex, avg3h: t.heat_index_avg_3h, color: o.heatIndexColor },
        air:   { now: o.outTemp,   avg3h: t.outside_avg_3h,    color: o.outTempColor }
      }[feelsSrc];

      lastData = {
        feelsLike:        num(FEELS.now, outC),
        feelsLike_3hours: num(FEELS.avg3h, num(FEELS.now, outC)),
        colorFeelsLike:   FEELS.color || 'var(--bw-accent)',
        globalMaxTemp: num(t.day_max, o.outTemp),
        globalMinTemp: num(t.day_min, o.outTemp),
        currentTemp:   num(o.outTemp, 0),
        tempColor:          o.outTempColor      || 'var(--bw-accent)',
        colorHumidityOut:   'var(--bs-body-color)',
        colorOutTempDayAvg: 'var(--bs-body-color)',
        colorDewpoint:      o.dewpointColor     || 'var(--bw-accent)',
        avgToday_3hours:  num(t.outside_avg_3h, t.day_avg),
        trend_dewpoint: num(dw.trend, 0),
        trend_outHumidity: num(h.trend, 0),
        humidity: num(o.outHumidity, 0),
        trend_outTemp: num(t.outside_trend, 0),
        avgToday: num(t.day_avg, 0),
        dewpoint: num(o.dewpoint, 0)
      };
      render(lastData);
      setStatus(loopResult.status === 'fulfilled' && archResult.status === 'fulfilled');
    }).catch(function(e){
      console.warn('cardTemperature: refresh failed —', e.message);
      setStatus(false);
    });
  }
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardTemperature.js failed:", e);
}

/* ===== cardIndoorTemp.js ===== */
try {
/*
##############################################################################################
# cardIndoorTemp.js version 2.0.0
#  2.0.0: a brass and enamel thermometer in a gabled case (brassInstruments.js).
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardIndoorTemp.js =====================
// Indoor temperature: a thermometer inside a house outline, with today's
// max/min, trend, indoor humidity, feels like, dew point and the outside
// temperature alongside. Live values from loop.json (inTemp, inHumidity,
// outTemp); today's max/min, trend and feels like from archive.json's
// "temp" section (indoor_*), humidity's day figures from "humid".

(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  var mount = document.getElementById('indoorTempCard31');
  if (!mount || !window.d3) return;

  var currentUnits = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm' };
  }

  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  // ---- Title bar (same as the other cards) ----
  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  titleLabel.textContent = DivumWXI18N.t('Indoor Temperature');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');
  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(new Date()).forEach(function(p){ parts[p.type] = p.value; });
    statusTime.textContent = parts.hour + ':' + parts.minute + ':' + parts.second;
  }

  // ---- 60:40 content split (left: house + thermometer, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.height = '175px';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    labelEl.style.fontSize = '7px';
    labelEl.style.lineHeight = '1';
    labelEl.style.fontVariantCaps = 'small-caps';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    labelEl.style.whiteSpace = 'nowrap';
    labelEl.style.overflow = 'hidden';
    labelEl.style.textOverflow = 'ellipsis';
    row.appendChild(labelEl);

    var valueRow = document.createElement('span');
    valueRow.style.display = 'flex';
    valueRow.style.alignItems = 'baseline';
    valueRow.style.gap = '4px';
    row.appendChild(valueRow);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.lineHeight = '1.2';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.minWidth = '0'; valueEl.style.flex = '1 1 auto';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueRow.appendChild(valueEl);

    var trendEl = document.createElement('span');
    trendEl.style.fontSize = '10px';
    valueRow.appendChild(trendEl);

    rightPane.appendChild(row);
    return { row: row, label: labelEl, value: valueEl, trend: trendEl };
  }

  var ROW_COUNT = 6;
  var readoutRows = [];
  for (var ri = 0; ri < ROW_COUNT; ri++) readoutRows.push(addChipRow());

  var placeholder = document.createElement('div');
  placeholder.style.position = 'absolute';
  placeholder.style.inset = '0';
  placeholder.style.display = 'none';
  placeholder.style.alignItems = 'center';
  placeholder.style.justifyContent = 'center';
  placeholder.style.fontSize = '10px';
  placeholder.style.color = overlayTextColor;
  placeholder.style.opacity = '0.7';
  mount.appendChild(placeholder);

  function trendArrow(t){ return t > 0 ? '➚' : (t < 0 ? '➘' : '➙'); }

  // Dew point from temperature (C) and relative humidity, Magnus formula.
  function dewPointC(tC, rh){
    if (tC === null || rh === null || rh <= 0) return null;
    var a = 17.62, b = 243.12, g = Math.log(rh / 100) + a * tC / (b + tC);
    return b * g / (a - g);
  }

  function render(v){
    var unitsTemp = currentUnits.temp;
    function tc(c){ return c === null ? null : (unitsTemp === 'F' ? (c * 9 / 5 + 32) : c); }
    function td(d){ return unitsTemp === 'F' ? (d * 9 / 5) : d; }
    function fmt(c){ return c === null ? '—' : tc(c).toFixed(1) + '°' + unitsTemp; }

    titleLabel.textContent = DivumWXI18N.t('Indoor Temperature') + ' (°' + unitsTemp + ')';

    var hasData = v.inTemp !== null;
    placeholder.style.display = hasData ? 'none' : 'flex';
    contentWrap.style.visibility = hasData ? 'visible' : 'hidden';
    divider.style.visibility = hasData ? 'visible' : 'hidden';
    if (!hasData){
      if (mmHero) mmHero.update(null);
      placeholder.textContent = DivumWXI18N.t('No Data');
      return;
    }

    var cur = tc(v.inTemp);
    var dayMax = tc(v.dayMax !== null ? Math.max(v.dayMax, v.inTemp) : v.inTemp);
    var dayMin = tc(v.dayMin !== null ? Math.min(v.dayMin, v.inTemp) : v.inTemp);

    // ---- Left pane: house outline with a thermometer inside ----
    // Same coordinate space as cardTemperature (viewBox -42 0 175 175, bulb
    // at x=45), and the thermometer below is drawn with cardTemperature's
    // own sizes and styles, then scaled into the house as one group.
    // the thermometer in its gabled case (brassInstruments.js)
    var el = leftPane.querySelector('svg.brass');
    if (!el){
      el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('class', 'brass'); el.setAttribute('width', '100%'); el.setAttribute('height', '100%');
      el.style.display = 'block';
      leftPane.appendChild(el);
    }
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', DivumWXI18N.t('Indoor Temperature') + ' ' + cur.toFixed(1) + '\u00B0' + unitsTemp);
    var color = v.inTempColor || 'var(--bw-accent)';       // the trend arrow's
    DivumWXBrass.thermometer(el, { c: v.inTemp, unit: unitsTemp, indoor: true,
      minC: v.dayMin !== null ? Math.min(v.dayMin, v.inTemp) : v.inTemp,
      maxC: v.dayMax !== null ? Math.max(v.dayMax, v.inTemp) : v.inTemp });

    // ---- Right pane ----
    var trend = td(v.trend || 0);
    var dew = dewPointC(v.inTemp, v.inHumidity);
    var rows = [
      { label: 'Max | Min', value: dayMax.toFixed(1) + '°' + unitsTemp + ' | ' + dayMin.toFixed(1) + '°' + unitsTemp },
      { label: 'Trend', value: trend.toFixed(1) + '°' + unitsTemp, trend: trend, color: color },
      { label: 'Humidity', value: v.inHumidity === null ? '—' : v.inHumidity.toFixed(0) + '%' },
      { label: 'Feels like', value: fmt(v.feelsLike) },
      { label: 'Dewpoint', value: fmt(dew) },
      { label: 'Outside Temperature', value: fmt(v.outTemp) }
    ];
    var rowHeight = 175 / rows.length;
    rows.forEach(function(d, i){
      var r = readoutRows[i];
      r.row.style.height = rowHeight + 'px';
      r.row.style.borderBottom = i === rows.length - 1 ? 'none' : '1px solid var(--bs-border-color)';
      r.label.textContent = DivumWXI18N.t(d.label);
      r.value.textContent = d.value;
      if (d.trend === undefined || d.trend === null) {
        r.trend.textContent = '';
      } else {
        r.trend.style.color = d.color;
        r.trend.textContent = trendArrow(d.trend);
      }
    });

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      value: cur.toFixed(1), unit: '\u00B0' + unitsTemp,
      sub: (trend > 0 ? '\u279A ' : trend < 0 ? '\u2798 ' : '\u2799 ') + trend.toFixed(1) + '\u00B0' + unitsTemp,
      bar: { bands: DivumWXMinimal.scales.temp,
             lo: v.dayMin !== null ? Math.min(v.dayMin, v.inTemp) : v.inTemp,
             hi: v.dayMax !== null ? Math.max(v.dayMax, v.inTemp) : v.inTemp, cur: v.inTemp,
             loText: DivumWXI18N.t('Min') + ' ' + dayMin.toFixed(1), hiText: DivumWXI18N.t('Max') + ' ' + dayMax.toFixed(1) },
      spark: { series: 'inTempHourly', bands: DivumWXMinimal.scales.temp, now: v.inTemp }
    });
  }

  // The whole card opens its charts (indoor temperature and humidity, and
  // Records) in the modal.
  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=indoor&embed=1';
  cardLink.setAttribute('data-modal', 'Indoor Temperature');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Indoor Temperature Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=indoor&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  var lastData = null;
  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + '?_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + '?_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      var loop = results[0].status === 'fulfilled' ? results[0].value : {};
      var arch = results[1].status === 'fulfilled' ? results[1].value : {};
      var o = loop.observations || {};
      var t = arch.temp || {}, h = arch.humid || {};
      function num(){
        for (var i = 0; i < arguments.length; i++){
          var x = arguments[i];
          if (typeof x === 'string' && x.trim() !== '' && !isNaN(+x)) x = +x;
          if (typeof x === 'number' && !isNaN(x)) return x;
        }
        return null;
      }
      lastData = {
        inTemp:       num(o.inTemp, t.indoor_current),
        inHumidity:   num(o.inHumidity, h.indoors_current),
        dayMax:       num(t.indoor_day_max),
        dayMin:       num(t.indoor_day_min),
        trend:        num(t.indoor_trend),
        feelsLike:    num(t.indoor_feels_like_c),
        outTemp:      num(o.outTemp, t.outside_current),
        inTempColor:  o.inTempColor,
        outTempColor: o.outTempColor
      };
      render(lastData);
      setStatus(results[0].status === 'fulfilled' && results[1].status === 'fulfilled');
    }).catch(function(e){
      console.warn('cardIndoorTemp: refresh failed --', e.message);
      setStatus(false);
    });
  }
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);

  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config) { currentUnits = e.detail.config; if (lastData) render(lastData); }
  });
  window.addEventListener('i18nready', function(){ if (lastData) render(lastData); });
  window.addEventListener('themechange', function(){ if (lastData) render(lastData); });
})();
} catch (e) {
  console.error("cardsBundle: cardIndoorTemp.js failed:", e);
}

/* ===== cardForecast.js ===== */
try {
/*
##############################################################################################
# cardForecast.js version 2.0.1
#  2.0.1: the summary and the condition are in the theme's accent colour;
#         Morning:, Afternoon: and Evening: in the ordinary text colour.
#  2.0.0: one day at a time, chosen with 1 2 3 in the title bar (Today,
#         Tomorrow, and the third day by name). The standard 60:40 layout: the
#         picture on the left (weather icon, high and low, precipitation and
#         its chance, wind speed and gust, Beaufort force, the day's pressure
#         range, UV) and a
#         summary of the day on the right, written from the hourly forecast.
#         The chance of precipitation and the UV come from the daily forecast:
#         1.x read hourly fields the station does not fetch, so they showed 0.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardForecast.js =====================
(function(){
  var FORECAST_JSON_URL = './jsondata/forecastcard.txt';
  var ICON_MAP_URL = './jsondata/wmo_icon_map.json';
  var ICON_BASE = './brass/still/';     // a forecast, not live: still icons
  var POLL_MS = 5 * 60 * 1000;
  var DAY_KEY = 'divumwxForecastCardDay';
  var T = function(s){ return DivumWXI18N.t(s); };
  var F = function(s, v){ return DivumWXI18N.f ? DivumWXI18N.f(s, v) : s.replace(/\{(\w+)\}/g, function(m, k){ return v[k] != null ? v[k] : m; }); };

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function todayStr(){ var p = stationParts(new Date()); return p.year + '-' + p.month + '-' + p.day; }
  var WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function weekdayName(dateStr){
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
    return T(WEEKDAYS[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()]);
  }

  // ---- units ----
  var units = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm', pressure: 'hpa' };
  }
  function toC(v, u){ return (String(u || '').indexOf('F') !== -1) ? (v - 32) * 5 / 9 : v; }
  function toMM(v, u){ return String(u || '').toLowerCase().indexOf('in') !== -1 ? v * 25.4 : v; }
  function toMS(v, u){
    var n = String(u || 'km/h').toLowerCase().replace(/\s/g, '');
    if (n.indexOf('mph') !== -1) return v * 0.44704;
    if (n.indexOf('kmh') !== -1 || n.indexOf('kph') !== -1 || n.indexOf('km') !== -1) return v / 3.6;
    if (n.indexOf('kn') !== -1 || n.indexOf('kt') !== -1) return v * 0.514444;
    return v;
  }
  function toHpa(v, u){
    var n = String(u || 'hPa').toLowerCase();
    if (n.indexOf('inhg') !== -1) return v / 0.0295299830714;
    if (n.indexOf('kpa') !== -1) return v * 10;
    if (n.indexOf('mmhg') !== -1) return v / 0.750062;
    return v;
  }
  function tempNum(c){ return (units.temp === 'F' ? c * 9 / 5 + 32 : c).toFixed(1); }
  function tempLabel(c){ return tempNum(c) + '°' + (units.temp === 'F' ? 'F' : 'C'); }
  function rainLabel(mm){ return units.rain === 'in' ? (mm / 25.4).toFixed(2) + ' in' : mm.toFixed(1) + ' mm'; }
  function windLabel(ms){
    switch (units.wind) {
      case 'mph': return (ms / 0.44704).toFixed(0) + ' mph';
      case 'kmh': return (ms * 3.6).toFixed(0) + ' km/h';
      case 'kt':  return (ms / 0.514444).toFixed(0) + ' kt';
      case 'ms':  return ms.toFixed(1) + ' m/s';
      case 'bf':  return beaufort(ms).force + ' Bft';
      default:    return (ms * 3.6).toFixed(0) + ' km/h';
    }
  }
  function pressureLabel(hpa){
    switch (units.pressure) {
      case 'inhg': return (hpa * 0.0295299830714).toFixed(2);
      case 'kpa':  return (hpa / 10).toFixed(1);
      case 'mmhg': return (hpa * 0.750062).toFixed(0);
      default:     return hpa.toFixed(0);
    }
  }
  function pressureUnit(){ return { inhg: 'inHg', kpa: 'kPa', mmhg: 'mmHg', mbar: 'mbar' }[units.pressure] || 'hPa'; }
  var COMPASS_16 = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  function compass(deg){ return T(COMPASS_16[Math.floor(((deg % 360) + 360) % 360 / 22.5 + 0.5) % 16]); }

  // ---- the card frame ----
  var mount = document.getElementById('forecastCard4');
  if (!mount || typeof fetch === 'undefined') return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
  var titleLabel = document.createElement('span');
  titleLabel.className = 'fc-title';
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  titleLabel.textContent = T('Forecast');
  var pillWrap = document.createElement('span');
  pillWrap.style.cssText = 'display:flex;align-items:center;gap:3px;margin-left:auto;position:relative;z-index:3;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.append(statusDot, statusTime);
  titleBar.append(titleLabel, pillWrap, statusWrap);
  mount.appendChild(titleBar);
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }

  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;color:var(--bs-body-color);';
  mount.appendChild(contentWrap);
  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);

  // left: the picture of the day
  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;justify-content:center;gap:6px;padding:6px 8px 6px 12px;';
  contentWrap.appendChild(leftPane);
  var top = document.createElement('div');
  top.style.cssText = 'display:flex;align-items:center;gap:8px;';
  var iconBox = document.createElement('div');
  iconBox.style.cssText = 'flex:0 0 62px;width:62px;height:62px;';
  var topText = document.createElement('div');
  topText.style.cssText = 'display:flex;flex-direction:column;gap:2px;min-width:0;';
  var condEl = document.createElement('div');
  condEl.className = 'fc-cond';
  condEl.style.cssText = 'font-size:10px;line-height:1.2;color:var(--bw-accent);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;';
  var tempsEl = document.createElement('div');
  tempsEl.className = 'fc-temps';
  tempsEl.style.cssText = 'font-family:"IBM Plex Mono", ui-monospace, monospace;color:var(--bw-accent);white-space:nowrap;';
  topText.append(condEl, tempsEl);
  top.append(iconBox, topText);
  leftPane.appendChild(top);
  var rows = document.createElement('div');
  rows.className = 'fc-rows';
  rows.style.cssText = 'display:flex;flex-direction:column;gap:1px;font-size:9px;line-height:17px;color:var(--bw-accent);';
  leftPane.appendChild(rows);

  // right: the day's summary
  var rightPane = document.createElement('div');
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;padding:6px 10px 6px 12px;';
  contentWrap.appendChild(rightPane);
  var summaryEl = document.createElement('div');
  summaryEl.className = 'fc-summary';
  summaryEl.setAttribute('dir', 'auto');
  summaryEl.style.cssText = 'font-size:9px;line-height:1.38;max-height:100%;overflow:hidden;color:var(--bw-accent);';
  rightPane.appendChild(summaryEl);

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'stationforecast.html';
  cardLink.setAttribute('data-modal', '7-Day Forecast');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Station 7-Day Forecast and Meteogram');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '800px');
  cardLink.setAttribute('data-url', 'stationforecast.html');
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
  mount.appendChild(cardLink);

  // ---- 1 2 3: Today, Tomorrow, the third day ----
  var dayIndex = 0;
  try { var d0 = +localStorage.getItem(DAY_KEY); if (d0 >= 0 && d0 <= 2) dayIndex = d0; } catch (e) {}
  function drawPills(names){
    pillWrap.innerHTML = '';
    names.forEach(function(name, i){
      var on = i === dayIndex;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(i + 1);
      b.title = (i + 1) + ': ' + name;
      b.setAttribute('aria-label', name);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.cssText = 'all:unset;cursor:pointer;min-width:13px;height:13px;line-height:13px;padding:0 3px;box-sizing:border-box;' +
        'border-radius:7px;text-align:center;font-size:8px;font-weight:600;font-family:inherit;' +
        'border:1px solid ' + (on ? 'var(--bw-accent)' : 'var(--bs-border-color)') + ';' +
        'background:' + (on ? 'var(--bw-accent)' : 'transparent') + ';color:' + (on ? 'var(--bs-body-bg,#fff)' : 'var(--bs-body-color)') + ';';
      // a button press, not the card's link or a card drag
      ['mousedown', 'pointerdown', 'dragstart'].forEach(function(ev){ b.addEventListener(ev, function(e){ e.stopPropagation(); }); });
      b.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        if (i === dayIndex) return;
        dayIndex = i;
        try { localStorage.setItem(DAY_KEY, String(i)); } catch (err) {}
        render();
      });
      pillWrap.appendChild(b);
    });
  }

  // ---- reading the forecast ----
  function arr(o, keys){ for (var i = 0; i < keys.length; i++) if (Array.isArray(o[keys[i]])) return o[keys[i]]; return []; }
  function num(v){ return typeof v === 'number' && isFinite(v) ? v : null; }
  function nums(a){ return a.filter(function(v){ return v != null && isFinite(v); }); }
  function maxOf(a){ a = nums(a); return a.length ? Math.max.apply(null, a) : null; }
  function minOf(a){ a = nums(a); return a.length ? Math.min.apply(null, a) : null; }
  function sumOf(a){ return nums(a).reduce(function(s, v){ return s + v; }, 0); }

  // Weather codes in broad groups, by how much they matter in a summary.
  function category(code){
    code = +code;
    if (code >= 95) return { k: 'thunder', sev: 7 };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { k: 'snow', sev: 6 };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { k: 'rain', sev: 5 };
    if (code >= 51 && code <= 57) return { k: 'drizzle', sev: 4 };
    if (code === 45 || code === 48) return { k: 'fog', sev: 3 };
    if (code === 3) return { k: 'cloudy', sev: 2 };
    if (code === 2) return { k: 'partly', sev: 1 };
    return { k: 'clear', sev: 0 };
  }

  // One day of the forecast: the daily figures and its hours.
  function dayData(data, d){
    var dl = data.daily || {}, du = data.daily_units || {}, h = data.hourly || {}, hu = data.hourly_units || {};
    var date = dl.time[d];
    var hours = [];
    (h.time || []).forEach(function(t, i){ if (String(t).slice(0, 10) === date) hours.push(i); });
    var pick = function(keys, conv, unit){ var a = arr(h, keys); return hours.map(function(i){ var v = num(a[i]); return v == null ? null : (conv ? conv(v, unit) : v); }); };
    var hrs = hours.map(function(i){ return +String(h.time[i]).slice(11, 13); });
    var temp = pick(['temperature_2m'], toC, hu.temperature_2m);
    var precip = pick(['precipitation'], toMM, hu.precipitation);
    var wind = pick(['wind_speed_10m', 'windspeed_10m'], toMS, hu.wind_speed_10m || hu.windspeed_10m);
    var gust = pick(['wind_gusts_10m', 'windgusts_10m'], toMS, hu.wind_gusts_10m || hu.windgusts_10m);
    var pres = pick(['pressure_msl'], toHpa, hu.pressure_msl);
    var dd = function(keys, conv, unit){ var a = arr(dl, keys); var v = num(a[d]); return v == null ? null : (conv ? conv(v, unit) : v); };
    var tmax = dd(['temperature_2m_max'], toC, du.temperature_2m_max), tmin = dd(['temperature_2m_min'], toC, du.temperature_2m_min);
    var windMax = dd(['wind_speed_10m_max', 'windspeed_10m_max'], toMS, du.wind_speed_10m_max || du.windspeed_10m_max);
    var psum = dd(['precipitation_sum'], toMM, du.precipitation_sum);
    return {
      date: date, hrs: hrs,
      code: dd(['weather_code', 'weathercode']) != null ? dd(['weather_code', 'weathercode']) : 0,
      codes: pick(['weather_code', 'weathercode']),
      temp: temp, precip: precip, wind: wind, gust: gust, pres: pres,
      vis: pick(['visibility']),
      tmax: tmax != null ? tmax : maxOf(temp), tmin: tmin != null ? tmin : minOf(temp),
      precipSum: psum != null ? psum : sumOf(precip),
      prob: dd(['precipitation_probability_max']),
      windMax: windMax != null ? windMax : maxOf(wind),
      gustMax: maxOf(gust),
      windDir: dd(['wind_direction_10m_dominant', 'winddirection_10m_dominant']),
      presMin: minOf(pres), presMax: maxOf(pres),
      uv: dd(['uv_index_max'])
    };
  }

  // ---- the summary ----
  var PERIODS = [
    { name: 'Night',     from: 0,  to: 6,  when: 'overnight' },
    { name: 'Morning',   from: 6,  to: 12, when: 'in the morning' },
    { name: 'Afternoon', from: 12, to: 18, when: 'in the afternoon' },
    { name: 'Evening',   from: 18, to: 24, when: 'in the evening' }
  ];
  function inPeriod(day, p){ var out = []; day.hrs.forEach(function(h, i){ if (h >= p.from && h < p.to) out.push(i); }); return out; }
  // The weather of a part of the day: precipitation, fog or thunder if it lasts
  // two hours or more (thunder: one), otherwise the commonest sky.
  function periodCondition(day, idx){
    var counts = {}, byCat = {};
    idx.forEach(function(i){
      var c = day.codes[i]; if (c == null) return;
      var cat = category(c);
      counts[cat.k] = (counts[cat.k] || 0) + 1;
      (byCat[cat.k] = byCat[cat.k] || []).push(c);
    });
    var cats = Object.keys(counts);
    if (!cats.length) return null;
    var sig = cats.filter(function(k){ var s = category(byCat[k][0]).sev; return s >= 3 && (counts[k] >= 2 || k === 'thunder'); })
      .sort(function(a, b){ return category(byCat[b][0]).sev - category(byCat[a][0]).sev; });
    var k = sig.length ? sig[0] : cats.sort(function(a, b){ return counts[b] - counts[a] || category(byCat[b][0]).sev - category(byCat[a][0]).sev; })[0];
    var freq = {};
    byCat[k].forEach(function(c){ freq[c] = (freq[c] || 0) + 1; });
    var code = Object.keys(freq).sort(function(a, b){ return freq[b] - freq[a] || b - a; })[0];
    return { k: k, label: T((iconMap[code] && iconMap[code].label) || 'Unknown') };
  }
  function wettest(day){
    var best = null, bestSum = 0;
    PERIODS.forEach(function(p){
      var s = 0; inPeriod(day, p).forEach(function(i){ s += day.precip[i] || 0; });
      if (s > bestSum){ bestSum = s; best = p; }
    });
    return best;
  }
  function summary(day, prev){
    var out = [];
    // the sky: one condition for the day, or one for each part of it
    var parts = PERIODS.slice(1).map(function(p){ return { p: p, c: periodCondition(day, inPeriod(day, p)) }; })
      .filter(function(x){ return x.c; });
    if (parts.length){
      var same = parts.every(function(x){ return x.c.k === parts[0].c.k; });
      if (same) out.push(F('{cond} for most of the day.', { cond: parts[0].c.label }));
      else parts.forEach(function(x){ out.push({ text: F(x.p.name + ': {cond}.', { cond: x.c.label }), part: true }); });
    }
    // temperatures, and against the day before
    if (day.tmin != null && day.tmax != null)
      out.push(F('Temperatures {min} to {max}.', { min: tempNum(day.tmin), max: tempLabel(day.tmax) }));
    if (prev && prev.tmax != null && day.tmax != null){
      if (day.tmax - prev.tmax >= 3) out.push(T('Warmer than the day before.'));
      else if (prev.tmax - day.tmax >= 3) out.push(T('Colder than the day before.'));
    }
    // precipitation: how much, when, and how likely
    var prob = day.prob != null ? Math.round(day.prob) : null;
    if (day.precipSum < 0.2){
      if (prob != null && prob >= 30) out.push(F('A {prob}% chance of precipitation.', { prob: prob }));
      else out.push(T('Staying dry.'));
    } else {
      var wetHours = day.precip.filter(function(v){ return v >= 0.1; }).length;
      var vals = { amount: rainLabel(day.precipSum), prob: prob != null ? prob : '—' };
      if (wetHours >= 12) out.push(F('{amount} of precipitation expected through the day ({prob}% chance).', vals));
      else {
        var w = wettest(day);
        vals.when = T(w ? w.when : 'in the afternoon');
        out.push(F('{amount} of precipitation expected, mainly {when} ({prob}% chance).', vals));
      }
    }
    // wind and gusts
    if (day.windMax != null){
      var bf = beaufort(day.windMax);
      if (bf.force === 0) out.push(T('Mostly calm.'));
      else out.push(F('{beaufort} from the {dir}, gusting to {gust}.', {
        beaufort: T(bf.label), dir: day.windDir != null ? compass(day.windDir) : '—',
        gust: day.gustMax != null ? windLabel(day.gustMax) : '—' }));
    }
    // pressure through the day
    var pr = nums(day.pres);
    if (pr.length >= 2){
      var a = pr[0], b = pr[pr.length - 1], u = ' ' + pressureUnit();
      if (b - a >= 3) out.push(F('Pressure rising from {from} to {to}.', { from: pressureLabel(a), to: pressureLabel(b) + u }));
      else if (a - b >= 3) out.push(F('Pressure falling from {from} to {to}.', { from: pressureLabel(a), to: pressureLabel(b) + u }));
      else out.push(F('Pressure steady around {value}.', { value: pressureLabel(sumOf(pr) / pr.length) + u }));
    }
    // fog, frost, strong sun
    var fogBy = PERIODS.map(function(p){
      return { p: p, n: inPeriod(day, p).filter(function(i){ var c = +day.codes[i]; return c === 45 || c === 48 || (day.vis[i] != null && day.vis[i] < 1000); }).length };
    }).sort(function(x, y){ return y.n - x.n; });
    var fogSaid = parts.some(function(x){ return x.c.k === 'fog'; });
    if (fogBy[0].n >= 2 && !fogSaid) out.push(F('Fog possible {when}.', { when: T(fogBy[0].p.when) }));
    if (day.tmin != null && day.tmin <= 1) out.push(T('Frost possible.'));
    if (day.uv != null && day.uv >= 6) out.push(T('High UV around midday.'));
    return out;
  }
  // The summary in the theme's accent colour, like the values on the left, with
  // "Morning:", "Afternoon:" and "Evening:" (up to the colon, in any language)
  // in the ordinary text colour, like the labels.
  function showSummary(sentences){
    // Chinese and Japanese sentences run on without a space
    var lang = DivumWXI18N.getLanguage ? DivumWXI18N.getLanguage() : 'en';
    var sep = /^(cn|ja)$/.test(lang) ? '' : ' ';
    summaryEl.textContent = '';
    sentences.forEach(function(x, i){
      if (i) summaryEl.appendChild(document.createTextNode(sep));
      var text = typeof x === 'string' ? x : x.text;
      var m = x.part ? /^([^:：]*[:：])([\s\S]*)$/.exec(text) : null;
      if (m){
        var lab = document.createElement('span');
        lab.className = 'fc-part';
        lab.style.cssText = 'color:var(--bs-body-color);';
        lab.textContent = m[1];
        summaryEl.append(lab, document.createTextNode(m[2]));
      } else summaryEl.appendChild(document.createTextNode(text));
    });
  }

  // ---- drawing ----
  function miniIcon(name){
    return '<img src="' + ICON_BASE + name + '.svg" alt="" style="width:19px;height:19px;vertical-align:-5px;margin-right:4px;">';
  }
  function row(icon, text, title){
    return '<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"' + (title ? ' title="' + title + '"' : '') + '>' + icon + text + '</div>';
  }
  function render(){
    var data = lastForecastJson;
    if (!data || !data.daily || !Array.isArray(data.daily.time)) return;
    // the forecast's first day may be yesterday's if it is a little old
    var start = Math.max(0, data.daily.time.indexOf(todayStr()));
    var n = Math.min(3, data.daily.time.length - start);
    if (n <= 0) return;
    var hasToday = data.daily.time[start] === todayStr(), names = [];
    for (var i = 0; i < n; i++)
      names.push(hasToday && i === 0 ? T('Today') : hasToday && i === 1 ? T('Tomorrow') : weekdayName(data.daily.time[start + i]));
    if (dayIndex >= n) dayIndex = 0;
    drawPills(names);
    var di = start + dayIndex;
    var day = dayData(data, di), prev = di > 0 ? dayData(data, di - 1) : null;
    titleLabel.textContent = T('Forecast') + ' · ' + names[dayIndex] + ' (°' + (units.temp === 'F' ? 'F' : 'C') + ')';

    var entry = iconMap[day.code] || {};
    var label = T(entry.label || 'Unknown');
    iconBox.innerHTML = entry.day
      ? '<img src="' + ICON_BASE + entry.day + '.svg" alt="' + label + '" title="' + label + '" style="width:62px;height:62px;display:block;">'
      : '<span style="font-size:40px;line-height:62px;">' + (entry.emoji || '❓') + '</span>';
    condEl.textContent = label;
    tempsEl.innerHTML = day.tmax == null ? '—'
      : '<span style="font-size:19px;">' + tempNum(day.tmax) + '°</span>' +
        '<span style="font-size:11px;opacity:.85;"> / ' + tempLabel(day.tmin) + '</span>';

    var html = '';
    html += row(miniIcon('raindrop'), rainLabel(day.precipSum || 0) + (day.prob != null ? ' · ' + Math.round(day.prob) + '%' : ''), T('Precipitation'));
    html += row(miniIcon('wind'), (day.windDir != null ? compass(day.windDir) + ' ' : '') +
      (day.windMax != null ? windLabel(day.windMax) : '—') +
      (day.gustMax != null ? ' · ' + T('Gust') + ' ' + windLabel(day.gustMax) : ''), T('Wind'));
    if (day.windMax != null){
      var bf = beaufort(day.windMax);
      html += row(miniIcon('wind-beaufort-' + bf.force), bf.force + ' Bft · ' + T(bf.label), T('Beaufort'));
    }
    if (day.presMin != null)
      html += row(miniIcon('barometer'), pressureLabel(day.presMin) + '–' + pressureLabel(day.presMax) + ' ' + pressureUnit(), T('Pressure'));
    if (day.uv != null) html += row(miniIcon('uv-index'), 'UV ' + (Math.round(day.uv * 10) / 10), T('UV Index'));
    rows.innerHTML = html;

    // the summary; a smaller type if a long one would not fit
    showSummary(summary(day, prev));
    var sizes = [9, 8.5, 8, 7.5];
    for (var s = 0; s < sizes.length; s++){
      summaryEl.style.fontSize = sizes[s] + 'px';
      if (summaryEl.scrollHeight <= rightPane.clientHeight - 12) break;
    }
  }

  var lastForecastJson = null;
  var iconMap = {};
  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config){ units = e.detail.config; render(); }
  });
  window.addEventListener('i18nready', render);
  window.addEventListener('themechange', render);
  function loadIconMap(){
    return fetch(ICON_MAP_URL + '?_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(json){ iconMap = (json && json.mapping) || {}; })
      .catch(function(e){ console.warn('cardForecast: icon map fetch failed —', e.message); iconMap = {}; });
  }
  function refresh(){
    fetch(FORECAST_JSON_URL + '?_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(json){ lastForecastJson = json; render(); setStatus(true); })
      .catch(function(e){ console.warn('cardForecast: forecast fetch failed —', e.message); setStatus(false); });
  }
  loadIconMap().then(refresh);
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardForecast.js failed:", e);
}
/* ===== cardWindInstrument.js ===== */
try {
/*
##############################################################################################
# cardWindInstrument.js version 1.0.4
#  1.0.4: the dial is the same size as the Sun & Moon card's (167px across).
#  1.0.3: back to 1.0.1's cups: the rounded back leads, the straight lip trails.
#  1.0.2: the cups' straight lip leads the turn (wrong way round).
#  1.0.1: the cups drawn as seen from above, a half disc with a straight lip.
#  Wind Instrument: the Anemometer and Wind Compass in one card, in the style of
#  the Aneroid Barometer card. A brass-bezelled compass dial (N, E, S, W and a
#  degree scale) with, in its centre, a bird's-eye view of a weather vane that
#  swings to the wind and a three-cup anemometer that spins with the wind speed.
#  For a mechanical sensor only (spinning cups mean nothing for a piezo one):
#  with wind_sensor = both it shows the mechanical sensor (the second set of
#  wind fields), with mechanical the standard fields, and with piezo the
#  card stays hidden. Beside the dial: speed, gust, direction, Beaufort force
#  and today's highest gust and wind run.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardWindInstrument.js =====================
(function(){
  var mount = document.getElementById('windInstrumentCard37');
  if (!mount || !window.d3 || !window.DivumWXAneroid) return;
  var A = window.DivumWXAneroid;
  var T = function(s){ return DivumWXI18N.t(s); };
  var LOOP_JSON_URL = './jsondata/loop.json', ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;
  var C = 300;
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function timeLabelFor(ms){ if (!ms) return '—'; var p = stationParts(new Date(ms)); return p.hour + ':' + p.minute; }

  // ---- units (loop.json and archive.json wind are m/s) ----
  var units = loadUnits();
  function loadUnits(){
    try { var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
          if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key]; } catch (e) {}
    return { wind: 'mph' };
  }
  var UNIT_LABEL = { mph: 'mph', kmh: 'km/h', kt: 'kt', ms: 'm/s', bf: 'Bft' };
  function unitLabel(){ return UNIT_LABEL[units.wind] || 'km/h'; }
  function windNum(ms){
    switch (units.wind) {
      case 'mph': return (ms / 0.44704).toFixed(1);
      case 'kmh': return (ms * 3.6).toFixed(1);
      case 'kt':  return (ms / 0.514444).toFixed(1);
      case 'ms':  return ms.toFixed(1);
      case 'bf':  return String(beaufort(ms).force);
      default:    return (ms * 3.6).toFixed(1);
    }
  }
  function windLabel(ms){ return windNum(ms) + ' ' + unitLabel(); }
  var COMPASS_16 = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  function compass(deg){ return T(COMPASS_16[Math.floor(((deg % 360) + 360) % 360 / 22.5 + 0.5) % 16]); }
  function pad3(d){ d = Math.round(((d % 360) + 360) % 360); return (d < 10 ? '00' : d < 100 ? '0' : '') + d; }

  // ---- the mechanical sensor (as the Anemometer and Wind Compass cards) ----
  // meta.wind_sensor: "mechanical" or "piezo" for one sensor in WeeWX's
  // standard fields; "both" for piezo there and mechanical in the *2 fields.
  var windSensor = null;
  var setN = 1;      // 2 with wind_sensor = both

  // ---- card frame ----
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
  var titleLabel = document.createElement('span');
  titleLabel.className = 'wi-title';
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.append(statusDot, statusTime);
  titleBar.append(titleLabel, statusWrap);
  mount.appendChild(titleBar);
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }
  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
  mount.appendChild(contentWrap);
  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);
  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0;';
  contentWrap.appendChild(leftPane);
  var svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('width', '169.3'); svgEl.setAttribute('height', '169.3');   // 167px across, as the Sun & Moon dial
  svgEl.setAttribute('viewBox', '0 0 600 600');
  svgEl.setAttribute('role', 'img');
  svgEl.style.display = 'block';
  leftPane.appendChild(svgEl);
  var svg = d3.select(svgEl).style('font-family', "'Cormorant Garamond', Georgia, 'Times New Roman', serif");
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 10px 0 14px;';
  contentWrap.appendChild(rightPane);
  var hero = document.createElement('div');
  hero.style.cssText = 'display:flex;align-items:baseline;gap:4px;padding:0 0 4px;border-bottom:1px solid var(--bs-border-color);white-space:nowrap;overflow:hidden;';
  var heroValue = document.createElement('span');
  heroValue.className = 'wi-value';
  heroValue.style.cssText = 'font-family:"IBM Plex Mono", ui-monospace, monospace;font-size:17px;color:var(--bw-accent);';
  var heroUnit = document.createElement('span');
  heroUnit.style.cssText = 'font-size:8px;opacity:.8;';
  hero.append(heroValue, heroUnit);
  rightPane.appendChild(hero);
  var rowLabels = [];
  function addRow(label){
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:column;gap:0;padding:2px 0;border-bottom:1px solid var(--bs-border-color);';
    var l = document.createElement('span');
    l.style.cssText = 'font-size:7px;font-variant-caps:small-caps;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;' +
      'letter-spacing:.06em;color:var(--bs-body-color);opacity:.85;';
    rowLabels.push([l, label]);
    var v = document.createElement('span');
    v.className = 'wi-row';
    v.style.cssText = 'font-size:9.5px;font-family:"IBM Plex Mono", ui-monospace, monospace;color:var(--bw-accent);' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;width:100%;';
    row.append(l, v);
    rightPane.appendChild(row);
    return v;
  }
  var gustText = addRow('Gust');
  var dirText = addRow('Direction');
  var bftText = addRow('Beaufort');
  var maxText = addRow('Max Gust');
  var runText = addRow('Wind Run');
  runText.parentElement.style.borderBottom = 'none';
  function applyLabels(){ rowLabels.forEach(function(r){ DivumWXI18N.applyLabel(r[0], r[1]); }); }
  applyLabels();

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.setAttribute('data-modal', 'Wind');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
  mount.appendChild(cardLink);
  // the same charts as the Wind Compass card of the sensor shown
  function setLink(){
    var chart = setN === 2 ? 'wind2' : 'wind';
    cardLink.href = 'charts-d3.html?type=' + chart + '&embed=1';
    cardLink.setAttribute('data-url', 'charts-d3.html?type=' + chart + '&embed=1');
    DivumWXI18N.applyAttr(cardLink, 'data-title', setN === 2 ? 'Mechanical Wind & Gust' : 'Wind & Gust Chart & Records');
  }

  // ---- the dial ----
  function pol(r, deg){ var a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
  function upright(deg){ return (deg > 95 && deg < 265) ? deg + 180 : deg; }
  var vaneG = null, rotorG = null, blurC = null, shownTheme = null;
  var id = 'wi' + Math.random().toString(36).slice(2, 7) + '-';
  var url = function(n){ return 'url(#' + id + n + ')'; };

  function drawDial(){
    var p = A.palette();
    shownTheme = A.isDark() ? 'dark' : 'light';
    svg.selectAll('*').remove();
    var d = svg.append('defs');
    function grad(type, name, stops, attrs){
      var g = d.append(type).attr('id', id + name);
      Object.keys(attrs || {}).forEach(function(k){ g.attr(k, attrs[k]); });
      stops.forEach(function(s){ g.append('stop').attr('offset', s[0]).attr('stop-color', s[1]).attr('stop-opacity', s[2] == null ? 1 : s[2]); });
    }
    grad('linearGradient', 'bzl', [['0%', p.brass0], ['45%', p.brass1], ['70%', p.brass2], ['100%', p.brass0]], { x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    grad('linearGradient', 'bzlIn', [['0%', p.brass2], ['50%', p.brass1], ['100%', p.brass0]], { x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    grad('radialGradient', 'face', [['0%', p.face0], ['78%', p.face0], ['100%', p.face1]], {});
    grad('radialGradient', 'boss', [['0%', p.brass0], ['60%', p.brass1], ['100%', p.brass2]], { cx: '38%', cy: '35%', r: '70%' });
    grad('linearGradient', 'steel', [['0%', p.steel0], ['100%', p.steel1]], { x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
    grad('linearGradient', 'brass', [['0%', p.brass0], ['100%', p.brass2]], { x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    grad('radialGradient', 'cup', [['0%', p.brass2], ['55%', p.brass1], ['100%', p.brass0]], { cx: '50%', cy: '50%', r: '60%' });
    grad('linearGradient', 'glass', [['0%', '#fff', p.glass], ['55%', '#fff', 0]], { x1: '15%', y1: '5%', x2: '60%', y2: '70%' });
    var sh = d.append('filter').attr('id', id + 'sh').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    sh.append('feDropShadow').attr('dx', 4).attr('dy', 6).attr('stdDeviation', 3).attr('flood-color', '#000').attr('flood-opacity', .35);

    // bezel and face, as the Aneroid Barometer
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 296).attr('fill', url('bzl'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 284).attr('fill', 'none').attr('stroke', p.brass2).attr('stroke-width', 1.2).attr('opacity', .6);
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 272).attr('fill', url('bzlIn'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 264).attr('fill', url('face'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 263).attr('fill', 'none').attr('stroke', '#000').attr('stroke-opacity', .25).attr('stroke-width', 2);

    var g = svg.append('g');
    // a faint compass rose behind the instruments
    var rose = g.append('g').attr('opacity', .13);
    [0, 90, 180, 270].forEach(function(a){
      rose.append('path').attr('d', 'M300,135 L318,282 L300,300 Z').attr('fill', p.ink).attr('transform', 'rotate(' + a + ',300,300)');
      rose.append('path').attr('d', 'M300,135 L282,282 L300,300 Z').attr('fill', p.inkSoft).attr('transform', 'rotate(' + a + ',300,300)');
    });
    [45, 135, 225, 315].forEach(function(a){
      rose.append('path').attr('d', 'M300,190 L311,289 L300,300 Z').attr('fill', p.ink).attr('transform', 'rotate(' + a + ',300,300)');
      rose.append('path').attr('d', 'M300,190 L289,289 L300,300 Z').attr('fill', p.inkSoft).attr('transform', 'rotate(' + a + ',300,300)');
    });
    // degree scale: every 5°, longer every 10° and 30°
    g.append('circle').attr('cx', C).attr('cy', C).attr('r', 250).attr('fill', 'none').attr('stroke', p.ink).attr('stroke-width', 2);
    g.append('circle').attr('cx', C).attr('cy', C).attr('r', 226).attr('fill', 'none').attr('stroke', p.ink).attr('stroke-width', 1.4);
    for (var deg = 0; deg < 360; deg += 5){
      var len = deg % 30 === 0 ? 28 : deg % 10 === 0 ? 18 : 10, a1 = pol(250, deg), a2 = pol(250 - len, deg);
      g.append('line').attr('x1', a1[0]).attr('y1', a1[1]).attr('x2', a2[0]).attr('y2', a2[1])
        .attr('stroke', deg === 0 ? p.red : p.ink).attr('stroke-width', deg % 30 === 0 ? 3.6 : deg % 10 === 0 ? 2.2 : 1.3);
    }
    // degree numbers at 30° steps, and the cardinal points
    [30, 60, 120, 150, 210, 240, 300, 330].forEach(function(deg){
      var pt = pol(201, deg);
      g.append('text').attr('x', pt[0]).attr('y', pt[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
        .attr('transform', 'rotate(' + upright(deg) + ',' + pt[0] + ',' + pt[1] + ')')
        .attr('font-size', 30).attr('font-weight', 700).attr('fill', p.ink).text(deg);
    });
    [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(function(c){
      var pt = pol(198, c[1]);
      g.append('text').attr('x', pt[0]).attr('y', pt[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
        .attr('font-size', 50).attr('font-weight', 700).attr('fill', c[0] === 'N' ? p.red : p.ink).text(c[0]);
    });

    // the weather vane, seen from above: its arrow points into the wind,
    // at the bearing the wind blows from (as the Wind Compass card's arrows)
    vaneG = svg.append('g').attr('filter', url('sh'));
    vaneG.append('rect').attr('x', -4).attr('y', -150).attr('width', 8).attr('height', 280).attr('rx', 3).attr('fill', url('steel'));
    vaneG.append('path').attr('d', 'M0,-178 L22,-136 L7,-142 L7,-128 L-7,-128 L-7,-142 L-22,-136 Z').attr('fill', url('steel'));
    vaneG.append('path').attr('d', 'M-6,82 L-44,152 L-34,168 L0,128 L34,168 L44,152 L6,82 Z')
      .attr('fill', url('brass')).attr('stroke', p.brass2).attr('stroke-width', 1.2);
    vaneG.append('line').attr('x1', 0).attr('y1', 92).attr('x2', 0).attr('y2', 160).attr('stroke', p.brass2).attr('stroke-width', 2);

    // the three-cup anemometer on top, turning anticlockwise
    rotorG = svg.append('g').attr('filter', url('sh'));
    blurC = rotorG.append('circle').attr('r', 92).attr('fill', 'none').attr('stroke', p.brass1).attr('stroke-width', 34).attr('opacity', 0);
    [0, 120, 240].forEach(function(a){
      var arm = rotorG.append('g').attr('transform', 'rotate(' + a + ')');
      arm.append('rect').attr('x', -4).attr('y', -92).attr('width', 8).attr('height', 92).attr('rx', 3).attr('fill', url('steel'));
      // a cup from directly above: a half disc, its rounded back leading the
      // (anticlockwise) turn and its open mouth seen edge on, a straight lip
      // trailing, as on a real anemometer (the wind pushes into the mouth)
      var cup = arm.append('g').attr('transform', 'translate(10,-92)');
      cup.append('path').attr('d', 'M0,-31 A31,31 0 0 0 0,31 Z').attr('fill', url('brass')).attr('stroke', p.brass2).attr('stroke-width', 1.5);
      cup.append('path').attr('d', 'M-6,-22 A22,22 0 0 0 -6,22').attr('fill', 'none').attr('stroke', p.brass0).attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('opacity', .55);
      cup.append('line').attr('x1', 0).attr('y1', -31).attr('x2', 0).attr('y2', 31).attr('stroke', p.brass2).attr('stroke-width', 5).attr('stroke-linecap', 'round');
    });
    rotorG.append('circle').attr('r', 20).attr('fill', url('boss')).attr('stroke', p.brass2).attr('stroke-width', 1.2);
    rotorG.append('circle').attr('r', 6).attr('fill', p.brass2);

    // glass, with its reflection
    svg.append('path').attr('pointer-events', 'none').attr('fill', url('glass'))
      .attr('d', 'M' + (C - 250) + ',' + C + ' A250,250 0 0 1 ' + (C + 160) + ',' + (C - 192) + ' Q' + (C - 20) + ',' + (C - 120) + ' ' + (C - 250) + ',' + C + ' Z');
    place();
  }

  // ---- motion ----
  // The vane follows the wind's bearing on a damped spring (so it swings and
  // settles), wandering a little with the gusts; the cups turn at a rate set
  // by the wind speed, easing between readings and flickering between the
  // mean and the gust.
  var live = { speed: null, gust: null, dir: null };
  var vane = { a: 0, v: 0, ready: false };
  var rotor = { a: 0, w: 0 };
  var noise = { v: 0, t: 0, d: 0 };
  function place(){
    if (vaneG) vaneG.attr('transform', 'translate(' + C + ',' + C + ') rotate(' + vane.a + ')');
    if (rotorG) rotorG.attr('transform', 'translate(' + C + ',' + C + ') rotate(' + rotor.a + ')');
    if (blurC) blurC.attr('opacity', Math.max(0, Math.min(.35, (Math.abs(rotor.w) - 500) / 2000)));
  }
  function shortest(from, to){ return ((to - from) % 360 + 540) % 360 - 180; }
  var last = 0, raf = null, visible = true;
  function frame(t){
    raf = null;
    var dt = last ? Math.min(.1, (t - last) / 1000) : 0;
    last = t;
    if (live.speed != null){
      // a slow wander between 0 and 1, for gustiness
      noise.t -= dt;
      if (noise.t <= 0){ noise.d = Math.random(); noise.t = .6 + Math.random() * 1.4; }
      noise.v += (noise.d - noise.v) * Math.min(1, dt * 1.5);
      var spread = Math.max(0, (live.gust || live.speed) - live.speed);
      var speed = live.speed + spread * noise.v * .8;
      // about one turn a second at 5 m/s; at most four
      var target = speed < .3 ? 0 : -Math.min(1440, speed * 72);
      rotor.w += (target - rotor.w) * Math.min(1, dt * (target === 0 ? .6 : 1.2));
      rotor.a = (rotor.a + rotor.w * dt) % 360;
      if (live.dir != null && live.speed >= .3){
        var aim = live.dir + (noise.v - .5) * Math.min(14, spread * 4);
        var acc = shortest(vane.a, aim) * 14 - vane.v * 4.2;
        vane.v += acc * dt;
        vane.a += vane.v * dt;
      }
      place();
    }
    if (visible && !document.hidden && !REDUCED) raf = requestAnimationFrame(frame);
  }
  function run(){ if (!raf && visible && !document.hidden && !REDUCED){ last = 0; raf = requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', run);
  if ('IntersectionObserver' in window)
    new IntersectionObserver(function(es){ visible = es[0].isIntersecting; run(); }).observe(mount);

  // ---- data ----
  var data = null;
  function num(x){ return typeof x === 'number' && isFinite(x) ? x : null; }
  function readSet(n){
    if (!data) return null;
    var o = data.o, w = n === 2 ? data.w2 : data.w;
    var r = n === 2 ? {
      speed: num(o.windSpeed2), gust: num(o.windGust2), dir: num(o.windDir2),
      gustMax: num(w.gust_max) != null ? num(w.gust_max) : num(o.daymaxwind2),
      gustMaxTime: num(w.gust_max) != null ? num(w.gust_maxtime) : 0,
      runKm: num(w.wind_run)
    } : {
      speed: num(o.windSpeed), gust: num(o.windGust), dir: num(o.windDir),
      gustMax: num(w.gust_max), gustMaxTime: num(w.gust_maxtime),
      runKm: num(w.wind_run)
    };
    return r;
  }
  function show(){
    // a piezo sensor alone: no cups to turn, so no card
    mount.style.display = windSensor === 'piezo' ? 'none' : '';
    setN = windSensor === 'both' ? 2 : 1;
    var v = readSet(setN);
    titleLabel.textContent = T('Wind') + ' · ' + T('Mechanical') + ' (' + unitLabel() + ')';
    setLink();
    svgEl.setAttribute('aria-label', T('Wind'));
    if (!v) return;
    live.speed = v.speed == null ? 0 : v.speed;
    live.gust = v.gust;
    if (v.dir != null) live.dir = v.dir;           // WeeWX has no direction in a calm: keep the last
    if (!vane.ready && live.dir != null){ vane.a = live.dir; vane.ready = true; }
    if (REDUCED){ if (live.dir != null) vane.a = live.dir; place(); }
    run();
    heroValue.textContent = windNum(live.speed);
    heroUnit.textContent = unitLabel();
    gustText.textContent = v.gust == null ? '—' : windLabel(v.gust);
    dirText.textContent = live.dir == null ? '—' : compass(live.dir) + ' · ' + pad3(live.dir) + '°';
    var b = beaufort(live.speed);
    bftText.textContent = b.force + ' · ' + T(b.label);
    // today's wind run: archive.json's is in km; miles with mph or knots, as the Wind Compass card
    runText.textContent = v.runKm == null ? '\u2014'
      : (units.wind === 'mph' || units.wind === 'kt') ? (v.runKm * 0.621371).toFixed(1) + ' mi' : v.runKm.toFixed(1) + ' km';
    maxText.textContent = v.gustMax == null ? '—' : windLabel(v.gustMax) + (v.gustMaxTime ? ' (' + timeLabelFor(v.gustMaxTime) + ')' : '');
    if (mmHero) mmHero.update({
      value: windNum(live.speed), unit: unitLabel(),
      sub: dirText.textContent + ' · ' + T('Gust') + ' ' + gustText.textContent,
      bar: { bands: DivumWXMinimal.scales.wind, lo: 0, hi: Math.max(v.gustMax || 0, v.gust || 0, live.speed), cur: live.speed,
             loText: '0', hiText: T('Max Gust') + ' ' + windLabel(Math.max(v.gustMax || 0, v.gust || 0, live.speed)) }
    });
  }
  function getJson(u){
    return fetch(u + '?_=' + Date.now(), { cache: 'no-store' }).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function refresh(){
    Promise.allSettled([getJson(LOOP_JSON_URL), getJson(ARCHIVE_JSON_URL)]).then(function(r){
      var loop = r[0].status === 'fulfilled' ? r[0].value : null;
      var arch = r[1].status === 'fulfilled' ? r[1].value : {};
      if (!loop){ setStatus(false); return; }
      windSensor = (arch.meta && arch.meta.wind_sensor) || null;
      data = { o: loop.observations || {}, w: arch.wind || {}, w2: arch.wind2 || {} };
      show();
      setStatus(r[1].status === 'fulfilled');
    }).catch(function(e){ console.warn('cardWindInstrument: refresh failed —', e.message); setStatus(false); });
  }

  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config){ units = e.detail.config; show(); }
  });
  window.addEventListener('i18nready', function(){ applyLabels(); show(); });
  window.addEventListener('themechange', function(){ if ((A.isDark() ? 'dark' : 'light') !== shownTheme) drawDial(); });

  drawDial();
  show();
  refresh();
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardWindInstrument.js failed:", e);
}
/* ===== cardWindPiezo.js ===== */
try {
/*
##############################################################################################
# cardWindPiezo.js version 2.0.0
#  2.0.0: the sensor in turned brass, with a direction arrow (brassInstruments.js).
#  Piezo Wind: the Wind Instrument card's counterpart for a piezo (ultrasonic)
#  sensor such as the WS90. The Piezo Precipitation card's drawing of the
#  sensor, without its gauge cylinder and scale and drawn larger, with the
#  wind's direction on its head where the rain total was, and wind blowing
#  through the gap between the head and the body: streaks ending in a curl,
#  as the wind icon, that move faster and longer as the wind rises,
#  and stop in a calm.
#  For a piezo sensor only: with wind_sensor = piezo or both it shows WeeWX's
#  standard wind fields (the piezo sensor's); with mechanical it stays
#  hidden. Beside the drawing: speed, gust, direction, Beaufort force and
#  today's highest gust and wind run.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardWindPiezo.js =====================
(function(){
  var mount = document.getElementById('windPiezoCard38');
  if (!mount || !window.d3) return;
  var T = function(s){ return DivumWXI18N.t(s); };
  var LOOP_JSON_URL = './jsondata/loop.json', ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;
  var C = 300;
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function timeLabelFor(ms){ if (!ms) return '—'; var p = stationParts(new Date(ms)); return p.hour + ':' + p.minute; }

  // ---- units (loop.json and archive.json wind are m/s) ----
  var units = loadUnits();
  function loadUnits(){
    try { var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
          if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key]; } catch (e) {}
    return { wind: 'mph' };
  }
  var UNIT_LABEL = { mph: 'mph', kmh: 'km/h', kt: 'kt', ms: 'm/s', bf: 'Bft' };
  function unitLabel(){ return UNIT_LABEL[units.wind] || 'km/h'; }
  function windNum(ms){
    switch (units.wind) {
      case 'mph': return (ms / 0.44704).toFixed(1);
      case 'kmh': return (ms * 3.6).toFixed(1);
      case 'kt':  return (ms / 0.514444).toFixed(1);
      case 'ms':  return ms.toFixed(1);
      case 'bf':  return String(beaufort(ms).force);
      default:    return (ms * 3.6).toFixed(1);
    }
  }
  function windLabel(ms){ return windNum(ms) + ' ' + unitLabel(); }
  var COMPASS_16 = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  function compass(deg){ return T(COMPASS_16[Math.floor(((deg % 360) + 360) % 360 / 22.5 + 0.5) % 16]); }
  function pad3(d){ d = Math.round(((d % 360) + 360) % 360); return (d < 10 ? '00' : d < 100 ? '0' : '') + d; }

  // ---- the piezo sensor (as the Anemometer and Wind Compass cards) ----
  // meta.wind_sensor: "mechanical" or "piezo" for one sensor in WeeWX's
  // standard fields; "both" for piezo there and mechanical in the *2 fields.
  var windSensor = null;
  var setN = 1;      // always WeeWX's standard fields

  // ---- card frame ----
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
  var titleLabel = document.createElement('span');
  titleLabel.className = 'wp-title';
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.append(statusDot, statusTime);
  titleBar.append(titleLabel, statusWrap);
  mount.appendChild(titleBar);
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }
  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
  mount.appendChild(contentWrap);
  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);
  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:8px 6px;';
  contentWrap.appendChild(leftPane);
  var svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  // the sensor without the gauge cylinder, cropped to fill the pane
  svgEl.setAttribute('viewBox', '30 -4 90 84');
  svgEl.setAttribute('width', '100%'); svgEl.setAttribute('height', '100%');
  svgEl.setAttribute('role', 'img');
  svgEl.style.display = 'block';
  leftPane.appendChild(svgEl);
  var svg = d3.select(svgEl);
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 10px 0 14px;';
  contentWrap.appendChild(rightPane);
  var hero = document.createElement('div');
  hero.style.cssText = 'display:flex;align-items:baseline;gap:4px;padding:0 0 4px;border-bottom:1px solid var(--bs-border-color);white-space:nowrap;overflow:hidden;';
  var heroValue = document.createElement('span');
  heroValue.className = 'wp-value';
  heroValue.style.cssText = 'font-family:"IBM Plex Mono", ui-monospace, monospace;font-size:17px;color:var(--bw-accent);';
  var heroUnit = document.createElement('span');
  heroUnit.style.cssText = 'font-size:8px;opacity:.8;';
  hero.append(heroValue, heroUnit);
  rightPane.appendChild(hero);
  var rowLabels = [];
  function addRow(label){
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:column;gap:0;padding:2px 0;border-bottom:1px solid var(--bs-border-color);';
    var l = document.createElement('span');
    l.style.cssText = 'font-size:7px;font-variant-caps:small-caps;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;' +
      'letter-spacing:.06em;color:var(--bs-body-color);opacity:.85;';
    rowLabels.push([l, label]);
    var v = document.createElement('span');
    v.className = 'wp-row';
    v.style.cssText = 'font-size:9.5px;font-family:"IBM Plex Mono", ui-monospace, monospace;color:var(--bw-accent);' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;width:100%;';
    row.append(l, v);
    rightPane.appendChild(row);
    return v;
  }
  var gustText = addRow('Gust');
  var dirText = addRow('Direction');
  var bftText = addRow('Beaufort');
  var maxText = addRow('Max Gust');
  var runText = addRow('Wind Run');
  runText.parentElement.style.borderBottom = 'none';
  function applyLabels(){ rowLabels.forEach(function(r){ DivumWXI18N.applyLabel(r[0], r[1]); }); }
  applyLabels();

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.setAttribute('data-modal', 'Wind');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
  mount.appendChild(cardLink);
  // the same charts as the (piezo) Wind Compass card
  function setLink(){
    var chart = setN === 2 ? 'wind2' : 'wind';
    cardLink.href = 'charts-d3.html?type=' + chart + '&embed=1';
    cardLink.setAttribute('data-url', 'charts-d3.html?type=' + chart + '&embed=1');
    DivumWXI18N.applyAttr(cardLink, 'data-title', setN === 2 ? 'Mechanical Wind & Gust' : 'Wind & Gust Chart & Records');
  }

  // ---- the sensor ----
  // The WS90 in turned brass (brassInstruments.js), as on the Piezo Rain
  // card and larger: the wind's direction in a window on its head, with an
  // arrow at the bearing, and the wind blowing through the gap below it.
  var sensor = null, streakG = null;
  // the gap between head and body that the wind blows through
  var GAP = { x0: 30, x1: 120, y0: 29.3, y1: 38.4 };
  function drawSensor(){
    sensor = DivumWXBrass.piezoWind(svgEl);
    streakG = d3.select(sensor.streaks);
    streaks.forEach(function(s){ s.el = null; });
  }

  // ---- motion: wind blowing through the gap ----
  // Streaks cross the gap from left to right, each ending in a curl as the
  // wind icon draws them (curling up or down in turn). Their speed,
  // length and curls follow the wind speed (with a flicker between the mean
  // and the gust); fewer of them, fading, as it drops; none in a calm.
  var live = { speed: null, gust: null, dir: null };
  var noise = { v: 0, t: 0, d: 0 };
  var flow = 0;                                   // eased speed, m/s
  var streaks = [];
  for (var k = 0; k < 9; k++) streaks.push({ x: GAP.x0 + Math.random() * (GAP.x1 - GAP.x0), y: 0, len: 0, op: 0, el: null, seed: Math.random(), up: k % 2 === 0 });
  var CURL_MAX = 2.5;                             // the largest curl's radius
  function respawn(s, fromLeft){
    s.seed = Math.random();
    // room for the curl inside the gap: above the line for an up-curl, below for a down one
    var lo = GAP.y0 + 0.9 + (s.up ? 2 * CURL_MAX : 0), hi = GAP.y1 - 0.9 - (s.up ? 0 : 2 * CURL_MAX);
    s.y = lo + Math.random() * Math.max(0, hi - lo);
    s.x = fromLeft ? GAP.x0 - Math.random() * 30 : GAP.x0 + Math.random() * (GAP.x1 - GAP.x0);
  }
  // A streak with its curl at the leading end, x at the line's end: the line
  // runs in from the left, then loops three-quarters round a circle above
  // (or below) it, as the wind icon's strokes.
  function streakPath(x, y, len, r, up){
    var k = up ? -1 : 1;
    return 'M' + (x - len).toFixed(2) + ',' + y.toFixed(2) + 'H' + x.toFixed(2) +
      'A' + r.toFixed(2) + ',' + r.toFixed(2) + ' 0 1 ' + (up ? 0 : 1) + ' ' +
      (x - 0.707 * r).toFixed(2) + ',' + (y + k * 1.707 * r).toFixed(2);
  }
  streaks.forEach(function(s){ respawn(s, false); });
  function placeStreaks(){
    if (!streakG) return;
    // how many show: all from a fresh breeze, none in a calm
    var shown = flow < 0.3 ? 0 : Math.max(2, Math.min(streaks.length, Math.round(2 + flow * 0.9)));
    streaks.forEach(function(s, i){
      if (!s.el) s.el = streakG.append('path').attr('fill', 'none').attr('stroke', '#3d8fd0').attr('stroke-linecap', 'round');
      var on = i < shown;
      s.op += ((on ? 0.35 + 0.45 * s.seed : 0) - s.op) * 0.15;
      var len = Math.min(26, 5 + flow * 1.6) * (0.6 + 0.6 * s.seed);
      var r = Math.min(CURL_MAX, 1.6 + flow * 0.06) * (0.8 + 0.2 * s.seed);
      s.el.attr('d', streakPath(s.x, s.y, len, r, s.up))
        .attr('data-x', s.x.toFixed(2))
        .attr('stroke-width', 0.9 + 0.5 * s.seed).attr('opacity', s.op);
    });
  }
  var last = 0, raf = null, visible = true;
  function frame(t){
    raf = null;
    var dt = last ? Math.min(.1, (t - last) / 1000) : 0;
    last = t;
    if (live.speed != null){
      noise.t -= dt;
      if (noise.t <= 0){ noise.d = Math.random(); noise.t = .5 + Math.random() * 1.2; }
      noise.v += (noise.d - noise.v) * Math.min(1, dt * 1.5);
      var spread = Math.max(0, (live.gust || live.speed) - live.speed);
      var target = live.speed < 0.3 ? 0 : live.speed + spread * noise.v * .8;
      flow += (target - flow) * Math.min(1, dt * 1.2);
      // drawing units a second: a breeze drifts, a gale races
      var v = Math.min(260, 14 + flow * 16);
      streaks.forEach(function(s){
        s.x += v * (0.75 + 0.5 * s.seed) * dt;
        if (s.x - 26 > GAP.x1 + 4) respawn(s, true);
      });
      placeStreaks();
    }
    var moving = flow > 0.02 || (live.speed || 0) >= 0.3 || streaks.some(function(s){ return s.op > 0.01; });
    if (visible && !document.hidden && !REDUCED && moving) raf = requestAnimationFrame(frame);
  }
  function run(){ if (!raf && visible && !document.hidden && !REDUCED){ last = 0; raf = requestAnimationFrame(frame); } }
  document.addEventListener('visibilitychange', run);
  if ('IntersectionObserver' in window)
    new IntersectionObserver(function(es){ visible = es[0].isIntersecting; run(); }).observe(mount);

  // ---- data ----
  var data = null;
  function num(x){ return typeof x === 'number' && isFinite(x) ? x : null; }
  function readSet(n){
    if (!data) return null;
    var o = data.o, w = n === 2 ? data.w2 : data.w;
    var r = n === 2 ? {
      speed: num(o.windSpeed2), gust: num(o.windGust2), dir: num(o.windDir2),
      gustMax: num(w.gust_max) != null ? num(w.gust_max) : num(o.daymaxwind2),
      gustMaxTime: num(w.gust_max) != null ? num(w.gust_maxtime) : 0,
      runKm: num(w.wind_run)
    } : {
      speed: num(o.windSpeed), gust: num(o.windGust), dir: num(o.windDir),
      gustMax: num(w.gust_max), gustMaxTime: num(w.gust_maxtime),
      runKm: num(w.wind_run)
    };
    return r;
  }
  function show(){
    // a mechanical sensor alone: nothing ultrasonic to show, so no card
    mount.style.display = windSensor === 'mechanical' ? 'none' : '';
    setN = 1;
    var v = readSet(setN);
    titleLabel.textContent = T('Wind') + ' · ' + T('Piezo') + ' (' + unitLabel() + ')';
    setLink();
    svgEl.setAttribute('aria-label', T('Wind'));
    if (!v) return;
    live.speed = v.speed == null ? 0 : v.speed;
    live.gust = v.gust;
    if (v.dir != null) live.dir = v.dir;           // WeeWX has no direction in a calm: keep the last
    sensor.direction(live.dir == null ? '\u2014' : compass(live.dir) + ' ' + pad3(live.dir) + '\u00B0', live.dir);
    // reduced motion: the streaks stand still, as many as the wind would show
    if (REDUCED){ flow = live.speed < 0.3 ? 0 : live.speed; streaks.forEach(function(s){ s.op = 0; }); for (var i = 0; i < 12; i++) placeStreaks(); }
    run();
    heroValue.textContent = windNum(live.speed);
    heroUnit.textContent = unitLabel();
    gustText.textContent = v.gust == null ? '—' : windLabel(v.gust);
    dirText.textContent = live.dir == null ? '—' : compass(live.dir) + ' · ' + pad3(live.dir) + '°';
    var b = beaufort(live.speed);
    bftText.textContent = b.force + ' · ' + T(b.label);
    // today's wind run: archive.json's is in km; miles with mph or knots, as the Wind Compass card
    runText.textContent = v.runKm == null ? '\u2014'
      : (units.wind === 'mph' || units.wind === 'kt') ? (v.runKm * 0.621371).toFixed(1) + ' mi' : v.runKm.toFixed(1) + ' km';
    maxText.textContent = v.gustMax == null ? '—' : windLabel(v.gustMax) + (v.gustMaxTime ? ' (' + timeLabelFor(v.gustMaxTime) + ')' : '');
    if (mmHero) mmHero.update({
      value: windNum(live.speed), unit: unitLabel(),
      sub: dirText.textContent + ' · ' + T('Gust') + ' ' + gustText.textContent,
      bar: { bands: DivumWXMinimal.scales.wind, lo: 0, hi: Math.max(v.gustMax || 0, v.gust || 0, live.speed), cur: live.speed,
             loText: '0', hiText: T('Max Gust') + ' ' + windLabel(Math.max(v.gustMax || 0, v.gust || 0, live.speed)) }
    });
  }
  function getJson(u){
    return fetch(u + '?_=' + Date.now(), { cache: 'no-store' }).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function refresh(){
    Promise.allSettled([getJson(LOOP_JSON_URL), getJson(ARCHIVE_JSON_URL)]).then(function(r){
      var loop = r[0].status === 'fulfilled' ? r[0].value : null;
      var arch = r[1].status === 'fulfilled' ? r[1].value : {};
      if (!loop){ setStatus(false); return; }
      windSensor = (arch.meta && arch.meta.wind_sensor) || null;
      data = { o: loop.observations || {}, w: arch.wind || {}, w2: arch.wind2 || {} };
      show();
      setStatus(r[1].status === 'fulfilled');
    }).catch(function(e){ console.warn('cardWindPiezo: refresh failed —', e.message); setStatus(false); });
  }

  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config){ units = e.detail.config; show(); }
  });
  window.addEventListener('i18nready', function(){ applyLabels(); show(); });
  window.addEventListener('themechange', function(){ drawSensor(); show(); });

  drawSensor();
  show();
  refresh();
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardWindPiezo.js failed:", e);
}
/* ===== cardAneroid.js ===== */
try {
/*
##############################################################################################
# cardAneroid.js version 1.0.2
#  1.0.2: the dial is the same size as the Sun & Moon card's (167px across).
#  1.0.1: the dial is smaller (148px across, was about 167px) and has no
#         maker's name.
#  Aneroid Barometer: an alternative to the Barometer card, with the aneroid
#  dial of barometer.html (aneroidDial.js, compact). 1 2 3 in the title bar
#  switch between station pressure, sea level pressure and altimeter; the
#  title says which is shown. The brass set hand is the one set on the
#  barometer page (kept in the browser), shown here in whichever mode.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardAneroid.js =====================
(function(){
  var mount = document.getElementById('aneroidCard36');
  if (!mount || !window.d3 || !window.DivumWXAneroid) return;
  var A = window.DivumWXAneroid;
  var T = function(s){ return DivumWXI18N.t(s); };
  var LOOP_JSON_URL = './jsondata/loop.json', ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;
  var MODE_KEY = 'divumwxAneroidCardMode', SET_KEY = 'divumwxBaroHand';
  var ORDER = ['pressure', 'barometer', 'altimeter'];   // buttons 1, 2, 3
  var mode = 'barometer';
  try { var m0 = localStorage.getItem(MODE_KEY); if (A.MODES[m0]) mode = m0; } catch (e) {}

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function timeLabelFor(ms){
    if (!ms) return '—';
    var p = stationParts(new Date(ms));
    return p.hour + ':' + p.minute;
  }
  function unitKey(){
    var key = 'uk';
    try { key = localStorage.getItem('dashboardUnitSystem') || 'uk'; } catch (e) {}
    var sys = (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) || { pressure: 'hpa' };
    return A.UNIT[sys.pressure] ? sys.pressure : 'hpa';
  }
  var unit = unitKey();
  function fmt(hpa){ return hpa == null || !isFinite(hpa) ? '—' : (hpa * A.HPA_TO[unit]).toFixed(A.UNIT[unit].dp); }
  function fmtDelta(d){
    if (d == null || !isFinite(d)) return '—';
    var v = d * A.HPA_TO[unit], s = Math.abs(v).toFixed(A.UNIT[unit].dp);
    if (Number(s) === 0) return '0 ' + A.UNIT[unit].label;
    return (v > 0 ? '▲ +' : '▼ −') + s + ' ' + A.UNIT[unit].label;
  }

  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  // ---- Title bar: pressure shown (unit), 1 2 3, status ----
  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
  var titleLabel = document.createElement('span');
  titleLabel.className = 'anr-title';
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  var pillWrap = document.createElement('span');
  pillWrap.style.cssText = 'display:flex;align-items:center;gap:3px;margin-left:auto;position:relative;z-index:3;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.append(statusDot, statusTime);
  titleBar.append(titleLabel, pillWrap, statusWrap);
  mount.appendChild(titleBar);
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }
  function drawPills(){
    pillWrap.innerHTML = '';
    ORDER.forEach(function(m, i){
      var on = m === mode;
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(i + 1);
      b.title = (i + 1) + ': ' + T(A.MODES[m].name);
      b.setAttribute('aria-label', T(A.MODES[m].name));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.cssText = 'all:unset;cursor:pointer;min-width:13px;height:13px;line-height:13px;padding:0 3px;box-sizing:border-box;' +
        'border-radius:7px;text-align:center;font-size:8px;font-weight:600;font-family:inherit;' +
        'border:1px solid ' + (on ? 'var(--bw-accent)' : 'var(--bs-border-color)') + ';' +
        'background:' + (on ? 'var(--bw-accent)' : 'transparent') + ';color:' + (on ? 'var(--bs-body-bg,#fff)' : 'var(--bs-body-color)') + ';';
      // a button press, not the card's link or a card drag
      ['mousedown', 'pointerdown', 'dragstart'].forEach(function(ev){ b.addEventListener(ev, function(e){ e.stopPropagation(); }); });
      b.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        if (m === mode) return;
        mode = m;
        try { localStorage.setItem(MODE_KEY, m); } catch (err) {}
        dial.resetNeedle();      // the needle swings up to the new reading
        render(true);
      });
      pillWrap.appendChild(b);
    });
  }

  // ---- 60:40 content split (left: dial, right: readings) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
  mount.appendChild(contentWrap);
  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);
  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0;';
  contentWrap.appendChild(leftPane);
  var svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('width', '169.3'); svgEl.setAttribute('height', '169.3');   // 167px across, as the Sun & Moon dial
  svgEl.setAttribute('role', 'img');
  svgEl.style.display = 'block';
  leftPane.appendChild(svgEl);
  var dial = A.create(svgEl, { compact: true });
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 10px 0 14px;';
  contentWrap.appendChild(rightPane);
  var hero = document.createElement('div');
  hero.style.cssText = 'display:flex;align-items:baseline;gap:4px;padding:0 0 4px;border-bottom:1px solid var(--bs-border-color);white-space:nowrap;overflow:hidden;';
  var heroValue = document.createElement('span');
  heroValue.className = 'anr-value';
  heroValue.style.cssText = 'font-family:"IBM Plex Mono", ui-monospace, monospace;font-size:17px;color:var(--bw-accent);';
  var heroUnit = document.createElement('span');
  heroUnit.style.cssText = 'font-size:8px;opacity:.8;';
  hero.append(heroValue, heroUnit);
  rightPane.appendChild(hero);
  var rowLabels = [];
  function addChipRow(label){
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:column;gap:1px;padding:3px 0;border-bottom:1px solid var(--bs-border-color);';
    var labelEl = document.createElement('span');
    labelEl.style.cssText = 'font-size:7px;font-variant-caps:small-caps;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;' +
      'letter-spacing:.06em;color:var(--bs-body-color);opacity:.85;';
    rowLabels.push([labelEl, label]);
    var valueEl = document.createElement('span');
    valueEl.className = 'anr-row';
    valueEl.style.cssText = 'font-size:9.5px;font-family:"IBM Plex Mono", ui-monospace, monospace;color:var(--bw-accent);' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;width:100%;';
    row.append(labelEl, valueEl);
    rightPane.appendChild(row);
    return valueEl;
  }
  var maxText = addChipRow('Max');
  var minText = addChipRow('Min');
  var trendText = addChipRow('Trend');
  var setText = addChipRow('Set hand');
  setText.parentElement.style.borderBottom = 'none';
  function applyLabels(){ rowLabels.forEach(function(r){ DivumWXI18N.applyLabel(r[0], r[1]); }); }
  applyLabels();

  // ---- Whole-card link: the barometer chart, as on the Barometer card ----
  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=barometer&embed=1';
  cardLink.setAttribute('data-modal', 'Barometer');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Barometer Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=barometer&embed=1');
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
  mount.appendChild(cardLink);

  // ---- Data ----
  var now = { pressure: null, barometer: null, altimeter: null };   // hPa
  var day = { max: null, min: null, maxTime: 0, minTime: 0 };       // sea level, hPa
  var trend = { code: 0, desc: null };
  var haveData = false;
  function offset(){
    if (mode === 'barometer' || now[mode] == null || now.barometer == null) return 0;
    return now[mode] - now.barometer;
  }
  function loadSet(){
    try { var s = JSON.parse(localStorage.getItem(SET_KEY) || 'null'); return s && isFinite(s.sl) ? s : null; } catch (e) { return null; }
  }
  var shown = { unit: null, mode: null, shift: null, theme: null };
  function render(animate){
    if (now[mode] == null && haveData){
      var alt = ORDER.filter(function(m){ return now[m] != null; })[0];
      if (alt) mode = alt;
    }
    var off = offset(), shift = A.shiftFor(off), theme = A.isDark() ? 'dark' : 'light';
    if (shown.unit !== unit || shown.mode !== mode || shown.shift !== shift || shown.theme !== theme){
      shown = { unit: unit, mode: mode, shift: shift, theme: theme };
      dial.draw({ unit: unit, mode: mode, shift: shift });
    }
    var s = loadSet(), v = now[mode];
    dial.update({
      value: v,
      set: s ? s.sl + off : null,
      high: day.max == null ? null : day.max + off,
      low: day.min == null ? null : day.min + off,
      animate: animate
    });
    svgEl.setAttribute('aria-label', T('Aneroid barometer'));
    titleLabel.textContent = T(A.MODES[mode].name) + ' (' + A.UNIT[unit].label + ')';
    drawPills();
    heroValue.textContent = fmt(v);
    heroUnit.textContent = A.UNIT[unit].label;
    // today's high and low are kept for sea level pressure; the other modes
    // show them with today's difference from sea level applied (marked ≈)
    var approx = mode === 'barometer' ? '' : '≈ ';
    maxText.textContent = day.max == null ? '—' : approx + fmt(day.max + off) + ' (' + timeLabelFor(day.maxTime) + ')';
    minText.textContent = day.min == null ? '—' : approx + fmt(day.min + off) + ' (' + timeLabelFor(day.minTime) + ')';
    var arrow = trend.code > 0 ? '➚' : trend.code < 0 ? '➘' : '➙';
    trendText.textContent = arrow + ' ' + (trend.desc ? T(trend.desc) : T('Steady'));
    setText.textContent = s && v != null ? fmtDelta(v - (s.sl + off)) +
      (s.dragged ? '' : ' (' + timeLabelFor(s.at) + ')') : T('Not set');
    if (mmHero && v != null) mmHero.update({
      value: fmt(v), unit: A.UNIT[unit].label,
      sub: trendText.textContent,
      bar: (day.max != null && day.min != null) ? {
        bands: [[940, 970, '#ff00ff'], [970, 990, '#f8d747'], [990, 1010, '#007fff'], [1010, 1030, '#2e8b57'], [1030, 1060, '#ff6347']],
        lo: day.min, hi: day.max, cur: now.barometer,
        loText: T('Min') + ' ' + fmt(day.min + off), hiText: T('Max') + ' ' + fmt(day.max + off) } : null,
      spark: { series: 'baromAvgHourly', now: now.barometer }
    });
  }

  function getJson(url){
    return fetch(url + '?_=' + Date.now(), { cache: 'no-store' }).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function num(x){ return typeof x === 'number' && isFinite(x) ? x : (typeof x === 'string' && x !== '' && isFinite(+x) ? +x : null); }
  function refresh(){
    Promise.allSettled([getJson(LOOP_JSON_URL), getJson(ARCHIVE_JSON_URL)]).then(function(r){
      var loop = r[0].status === 'fulfilled' ? r[0].value : null;
      var arch = r[1].status === 'fulfilled' ? r[1].value : null;
      var elevM = null;
      if (arch){
        var meta = arch.meta || {}, b = arch.barom || {}, au = meta.barometer_units;
        elevM = num(meta.elevation_m);
        day.max = A.toHpa(num(b.day_max), au); day.min = A.toHpa(num(b.day_min), au);
        day.maxTime = num(b.day_maxtime) || 0; day.minTime = num(b.day_mintime) || 0;
        trend.code = num(b.trend_code) || 0; trend.desc = b.trend_desc || null;
      }
      if (loop){
        var o = loop.observations || {}, lu = (loop.metadata && loop.metadata.units && loop.metadata.units.pressure) || 'mbar';
        now.pressure = A.toHpa(num(o.pressure), lu);
        now.barometer = A.toHpa(num(o.barometer), lu);
        now.altimeter = A.toHpa(num(o.altimeter), lu);
        if (now.altimeter == null) now.altimeter = A.altimeterFrom(now.pressure, elevM);
        haveData = true;
      }
      render(true);
      setStatus(!!loop && !!arch);
    }).catch(function(e){
      console.warn('cardAneroid: refresh failed —', e.message);
      setStatus(false);
    });
  }

  window.addEventListener('unitsystemchange', function(e){
    var u = e.detail && e.detail.config && e.detail.config.pressure;
    unit = A.UNIT[u] ? u : unitKey();
    render(false);
  });
  window.addEventListener('i18nready', function(){ applyLabels(); render(false); });
  // the set hand, set or moved on the barometer page in another tab
  window.addEventListener('storage', function(e){ if (e.key === SET_KEY) render(false); });
  // light and dark dials
  window.addEventListener('themechange', function(){ render(false); });

  render(false);
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardAneroid.js failed:", e);
}
/* ===== cardPiezoRain.js ===== */
try {
/*
##############################################################################################
# cardPiezoRain.js version 2.0.0
#  2.0.0: the sensor in turned brass over a glass measure (brassInstruments.js).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardPiezoRain.js =====================
(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function timeLabelFor(epochMs){
    if (!epochMs) return null;
    var p = stationParts(new Date(epochMs));
    return p.hour + ':' + p.minute;
  }
  var MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  // "16 Nov 11:05" in station time -- a rain event can run for days, so the
  // start needs its date as well as its time.
  function dateTimeLabelFor(epochMs){
    if (!epochMs) return null;
    var p = stationParts(new Date(epochMs));
    return (+p.day) + ' ' + DivumWXI18N.t(MONTHS_SHORT[+p.month - 1]) + ' ' + p.hour + ':' + p.minute;
  }


  var currentUnits = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm' };
  }
  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config) {
      currentUnits = e.detail.config;
      if (lastData) renderCard(lastData);
    }
  });
  window.addEventListener('i18nready', function(){
    if (lastData) renderCard(lastData);
  });
  function mm2in(mm){ return mm / 25.400013716; }
  function rainLabel(mm){
    return currentUnits.rain === 'in'
      ? mm2in(mm).toFixed(2) + ' in'
      : mm.toFixed(2) + ' mm';
  }

  var mount = document.getElementById('rainCard8');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  titleLabel.textContent = DivumWXI18N.t('Piezo Rain');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: gauge + hero value, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.gap = '1px';
    row.style.padding = '3px 0';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var yearText = addChipRow(String(stationNow().getUTCFullYear()));
  var monthText = addChipRow('This Month');
  var hourText = addChipRow('Last Hour');
  var last24hText = addChipRow('Last 24hr');
  var rateText = addChipRow('Rain Rate');
  var eventText = addChipRow('Rain Event');

  // The total on the value line; the start ("from 16 Nov 11:05") on a
  // smaller line under it. The rows close up while the event shows (see
  // render), which leaves room for it.
  eventText.parentElement.style.borderBottom = 'none';
  // The event's start, date and time, on a second, smaller line.
  var eventSince = document.createElement('span');
  eventSince.style.fontSize = '8px';
  eventSince.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
  eventSince.style.color = 'var(--bs-body-color)';
  eventSince.style.opacity = '0.85';
  eventSince.style.whiteSpace = 'nowrap'; eventSince.style.overflow = 'hidden'; eventSince.style.textOverflow = 'ellipsis'; eventSince.style.display = 'block'; eventSince.style.width = '100%';
  eventText.parentElement.appendChild(eventSince);

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=piezo&embed=1';
  cardLink.setAttribute('data-modal', 'Precipitation');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Rain & Rain Rate Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=piezo&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  // the sensor and its glass measure (brassInstruments.js); drawn once, and
  // again for a new theme, so the drops keep falling between readings
  var gauge = null;
  window.addEventListener('themechange', function(){ gauge = null; if (lastData) renderCard(lastData); });

  function renderCard(v){
    titleLabel.textContent = DivumWXI18N.t('Piezo Rain') + ' (' + (currentUnits.rain === 'in' ? 'in' : 'mm') + ')';

    var el = leftPane.querySelector('svg.brass');
    if (!el){
      el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('class', 'brass'); el.setAttribute('width', '100%'); el.setAttribute('height', '100%');
      el.style.display = 'block';
      leftPane.appendChild(el);
    }
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', DivumWXI18N.t('Piezo Rain') + ' ' + (v.noData ? '\u2014' : rainLabel(v.day)));
    if (!gauge) gauge = DivumWXBrass.piezoRain(el);
    var unit = currentUnits.rain === 'in' ? 'in' : 'mm';
    gauge.update({ total: unit === 'in' ? mm2in(v.day) : v.day, unit: unit, label: v.noData ? '\u2014' : rainLabel(v.day), raining: v.rate > 0 });

    // ---- Right pane: 6 readouts as label/value chip rows ----
    monthText.textContent = rainLabel(v.month);
    hourText.textContent = rainLabel(v.hour);
    last24hText.textContent = rainLabel(v.last24h);
    rateText.textContent = rainLabel(v.rate) + '/hr';
    yearText.textContent = rainLabel(v.year);
    if (v.event > 0) {
      // 'flex', not '': clearing it turned the row into a plain block, so
      // label and value ran inline with a gap above them.
      eventText.parentElement.style.display = 'flex';
      rateText.parentElement.style.borderBottom = '1px solid var(--bs-border-color)';
      var sinceLine = v.stormStart ? DivumWXI18N.t('from') + ' ' + dateTimeLabelFor(v.stormStart) : '';
      eventText.textContent = rainLabel(v.event);
      eventSince.textContent = sinceLine;
      eventSince.style.display = sinceLine ? 'block' : 'none';
      eventText.parentElement.title = rainLabel(v.event) + (sinceLine ? ' ' + sinceLine : '');
    } else {
      eventText.parentElement.style.display = 'none';
      rateText.parentElement.style.borderBottom = 'none';
    }
    if (v.noData) {
      [yearText, monthText, hourText, last24hText, rateText].forEach(function(el){ el.textContent = '\u2014'; });
    }
    // Six rows don't fit the 175px pane at the usual spacing (the year row
    // was cut off at the top and the event at the bottom): tighten them
    // while the rain event row is showing.
    var compact = v.event > 0;
    Array.prototype.forEach.call(rightPane.children, function(row){
      row.style.padding = compact ? '1px 0' : '3px 0';
      row.style.gap = compact ? '0' : '1px';
      Array.prototype.forEach.call(row.children, function(el){ el.style.lineHeight = compact ? '1.2' : ''; });
    });

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update(v.noData ? { value: '\u2014' } : {
      text: rainLabel(v.day),
      sub: DivumWXI18N.t('Rain Rate') + ' ' + rainLabel(v.rate) + '/hr',
      bar: { bands: DivumWXMinimal.scales.rain, lo: 0, hi: Math.max(v.last24h, v.day), cur: v.day,
             loText: '0', hiText: DivumWXI18N.t('Last 24hr') + ' ' + rainLabel(Math.max(v.last24h, v.day)) },
      spark: v.sparkSeries ? { series: v.sparkSeries, bands: DivumWXMinimal.scales.rain, kind: 'bars' } : null
    });
  }

  var lastData = null;
  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      var loopResult = results[0], archResult = results[1];
      if (loopResult.status === 'rejected') console.warn('cardPiezoRain: loop.json fetch failed —', loopResult.reason.message);
      if (archResult.status === 'rejected') console.warn('cardPiezoRain: archive.json fetch failed —', archResult.reason.message);

      var loop = loopResult.status === 'fulfilled' ? loopResult.value : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var o = loop.observations || {};

      // archive.json "p_rain" is the piezo gauge. Without it the card shows
      // the main gauge ("rain") -- right on a piezo-only station, where
      // that is the piezo gauge, but not with two gauges ([DivumWXCards]
      // rain_sensor = both): then it would just copy the Tipping Rain
      // card, so it shows no readings instead.
      var hasPiezo = !!(arch.p_rain && typeof arch.p_rain === 'object');
      var meta = arch.meta || {};
      var noPiezoData = !hasPiezo && meta.rain_sensor === 'both';
      var pRain = hasPiezo ? arch.p_rain : (noPiezoData ? {} : (arch.rain || {}));
      function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

      lastData = {
        day: num(pRain.day, 0),
        hour: num(pRain.hour, 0),

        last24h: num(pRain['24hour'], num(pRain.last24h, 0)),
        month: num(pRain.month, 0),
        year: num(pRain.year, 0),
        rate: num(pRain.rate, 0),
        event: num(pRain.event, 0),
        stormStart: typeof pRain.storm_start === 'number' ? pRain.storm_start : 0,
        rainColor: o.rainColor || 'var(--bw-accent)',
        rateColor: o.rainRateColor || 'var(--bw-accent)'
      };
      lastData.noData = noPiezoData;
      // The sparkline's hourly series, from the gauge the card shows: the
      // piezo gauge in DivumWX's extras database (Ecowitt), else in WeeWX's
      // 'hail' column; the main gauge on a piezo-only station.
      lastData.sparkSeries = hasPiezo ? ['piezoHourly', 'prainHourly'] : (noPiezoData ? null : 'rainHourly');
      renderCard(lastData);
      setStatus(loopResult.status === 'fulfilled' && archResult.status === 'fulfilled' && !noPiezoData);
    }).catch(function(e){
      console.warn('cardPiezoRain: refresh failed —', e.message);
      setStatus(false);
    });
  }
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardPiezoRain.js failed:", e);
}

/* ===== cardTippingRain.js ===== */
try {
/*
##############################################################################################
# cardTippingRain.js version 2.0.0
#  2.0.0: a copper and brass gauge with its tipping bucket (brassInstruments.js).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardTippingRain.js =====================
(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function timeLabelFor(epochMs){
    if (!epochMs) return null;
    var p = stationParts(new Date(epochMs));
    return p.hour + ':' + p.minute;
  }
  var MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  // "16 Nov 11:05" in station time -- a rain event can run for days, so the
  // start needs its date as well as its time.
  function dateTimeLabelFor(epochMs){
    if (!epochMs) return null;
    var p = stationParts(new Date(epochMs));
    return (+p.day) + ' ' + DivumWXI18N.t(MONTHS_SHORT[+p.month - 1]) + ' ' + p.hour + ':' + p.minute;
  }

  var currentUnits = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm' };
  }
  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config) {
      currentUnits = e.detail.config;
      if (lastData) renderCard(lastData);
    }
  });
  window.addEventListener('i18nready', function(){
    if (lastData) renderCard(lastData);
  });
  function mm2in(mm){ return mm / 25.400013716; }
  function rainLabel(mm){
    return currentUnits.rain === 'in'
      ? mm2in(mm).toFixed(2) + ' in'
      : mm.toFixed(2) + ' mm';
  }

  var mount = document.getElementById('tippingRainCard9');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  titleLabel.textContent = DivumWXI18N.t('Tipping Rain');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: tipping-bucket cross-section, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.gap = '1px';
    row.style.padding = '3px 0';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var yearText = addChipRow(String(stationNow().getUTCFullYear()));
  var monthText = addChipRow('This Month');
  var hourText = addChipRow('Last Hour');
  var last24hText = addChipRow('Last 24hr');
  var rateText = addChipRow('Rain Rate');
  var eventText = addChipRow('Rain Event');

  // The total on the value line; the start ("from 16 Nov 11:05") on a
  // smaller line under it. The rows close up while the event shows (see
  // render), which leaves room for it.
  eventText.parentElement.style.borderBottom = 'none';
  // The event's start, date and time, on a second, smaller line.
  var eventSince = document.createElement('span');
  eventSince.style.fontSize = '8px';
  eventSince.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
  eventSince.style.color = 'var(--bs-body-color)';
  eventSince.style.opacity = '0.85';
  eventSince.style.whiteSpace = 'nowrap'; eventSince.style.overflow = 'hidden'; eventSince.style.textOverflow = 'ellipsis'; eventSince.style.display = 'block'; eventSince.style.width = '100%';
  eventText.parentElement.appendChild(eventSince);

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=rain&embed=1';
  cardLink.setAttribute('data-modal', 'Tipping Rain');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Rain & Rain Rate Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=rain&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  // The copper funnel, the tipping bucket and the glass measure
  // (brassInstruments.js): drawn once, and again for a new theme. The bucket
  // fills and tips at a pace set by the rain rate, and is still when dry.
  var gauge = null;
  var tiltAngle = 11;
  var tipping = false;
  var activeSide = 0;                 // the side filling: 0 left, 1 right (the raised one)
  var fillStartTime = null;
  var rafId = null;

  function build(){
    var el = leftPane.querySelector('svg.brass');
    if (!el){
      el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('class', 'brass'); el.setAttribute('width', '100%'); el.setAttribute('height', '100%');
      el.style.display = 'block';
      leftPane.appendChild(el);
    }
    el.setAttribute('role', 'img');
    gauge = DivumWXBrass.tippingRain(el);
    gauge.tilt(activeSide === 0 ? tiltAngle : -tiltAngle, false);
  }
  window.addEventListener('themechange', function(){ gauge = null; if (lastData) renderCard(lastData); });

  function doTip(){
    var dumping = activeSide;
    activeSide = dumping === 0 ? 1 : 0;
    gauge.tilt(activeSide === 0 ? tiltAngle : -tiltAngle, true);
    gauge.fill(dumping, 0);
    gauge.fill(activeSide, 0);
    gauge.drip(dumping);
  }

  function computeMsPerTip(){
    var rate = (lastData && lastData.rate) || 0;
    if (rate <= 0) return null;

    var SATURATION_RATE = 30, MAX_MS = 9000, MIN_MS = 1200;
    var frac = Math.min(rate / SATURATION_RATE, 1);
    return MAX_MS - (MAX_MS - MIN_MS) * Math.sqrt(frac);
  }

  function animFrame(now){
    rafId = null;
    if (tipping) return;
    var msPerTip = computeMsPerTip();
    if (msPerTip == null || !gauge) return;
    if (fillStartTime == null) fillStartTime = now;
    var frac = (now - fillStartTime) / msPerTip;
    if (frac >= 1){
      tipping = true;
      doTip();
      setTimeout(function(){
        tipping = false;
        fillStartTime = null;
        ensureAnimating();
      }, 260);
    } else {
      gauge.fill(activeSide, frac);
      rafId = requestAnimationFrame(animFrame);
    }
  }

  function ensureAnimating(){
    if (rafId == null && !tipping && computeMsPerTip() != null){
      rafId = requestAnimationFrame(animFrame);
    }
  }

  function renderCard(v){
    titleLabel.textContent = DivumWXI18N.t('Tipping Rain') + ' (' + (currentUnits.rain === 'in' ? 'in' : 'mm') + ')';

    if (!gauge) build();
    leftPane.querySelector('svg.brass').setAttribute('aria-label', DivumWXI18N.t('Tipping Rain') + ' ' + rainLabel(v.day));
    var unit = currentUnits.rain === 'in' ? 'in' : 'mm';
    gauge.update({ total: unit === 'in' ? mm2in(v.day) : v.day, unit: unit, label: rainLabel(v.day), raining: v.rate > 0 });

    ensureAnimating();

    // ---- Right pane: 6 readouts as label/value chip rows ----
    monthText.textContent = rainLabel(v.month);
    hourText.textContent = rainLabel(v.hour);
    last24hText.textContent = rainLabel(v.last24h);
    rateText.textContent = rainLabel(v.rate) + '/hr';
    yearText.textContent = rainLabel(v.year);
    if (v.event > 0) {
      // 'flex', not '': clearing it turned the row into a plain block, so
      // label and value ran inline with a gap above them.
      eventText.parentElement.style.display = 'flex';
      rateText.parentElement.style.borderBottom = '1px solid var(--bs-border-color)';
      var sinceLine = v.stormStart ? DivumWXI18N.t('from') + ' ' + dateTimeLabelFor(v.stormStart) : '';
      eventText.textContent = rainLabel(v.event);
      eventSince.textContent = sinceLine;
      eventSince.style.display = sinceLine ? 'block' : 'none';
      eventText.parentElement.title = rainLabel(v.event) + (sinceLine ? ' ' + sinceLine : '');
    } else {
      eventText.parentElement.style.display = 'none';
      rateText.parentElement.style.borderBottom = 'none';
    }
    // Six rows don't fit the 175px pane at the usual spacing (the year row
    // was cut off at the top and the event at the bottom): tighten them
    // while the rain event row is showing.
    var compact = v.event > 0;
    Array.prototype.forEach.call(rightPane.children, function(row){
      row.style.padding = compact ? '1px 0' : '3px 0';
      row.style.gap = compact ? '0' : '1px';
      Array.prototype.forEach.call(row.children, function(el){ el.style.lineHeight = compact ? '1.2' : ''; });
    });

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      text: rainLabel(v.day),
      sub: DivumWXI18N.t('Rain Rate') + ' ' + rainLabel(v.rate) + '/hr',
      bar: { bands: DivumWXMinimal.scales.rain, lo: 0, hi: Math.max(v.last24h, v.day), cur: v.day,
             loText: '0', hiText: DivumWXI18N.t('Last 24hr') + ' ' + rainLabel(Math.max(v.last24h, v.day)) },
      spark: { series: 'rainHourly', bands: DivumWXMinimal.scales.rain, kind: 'bars' }
    });
  }

  var lastData = null;
  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      var loopResult = results[0], archResult = results[1];
      if (loopResult.status === 'rejected') console.warn('cardTippingRain: loop.json fetch failed —', loopResult.reason.message);
      if (archResult.status === 'rejected') console.warn('cardTippingRain: archive.json fetch failed —', archResult.reason.message);

      var loop = loopResult.status === 'fulfilled' ? loopResult.value : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var rain = arch.rain || {};
      function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

      lastData = {
        day: num(rain.day, 0),
        hour: num(rain.hour, 0),
        last24h: num(rain.last24h, 0),
        month: num(rain.month, 0),
        year: num(rain.year, 0),
        rate: num(rain.rate, 0),
        event: num(rain.event, 0),
        stormStart: typeof rain.storm_start === 'number' ? rain.storm_start : 0
      };
      renderCard(lastData);
      setStatus(loopResult.status === 'fulfilled' && archResult.status === 'fulfilled');
    }).catch(function(e){
      console.warn('cardTippingRain: refresh failed —', e.message);
      setStatus(false);
    });
  }
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardTippingRain.js failed:", e);
}

/* ===== cardSunDials.js ===== */
try {
/*
##############################################################################################
# cardSunDials.js version 1.0.1
#  1.0.1: the dial is the same size as the Sun & Moon card's (167px across).
#  Pyranometer (solar radiation) and UV Meter (UV index): the Solar Radiation
#  and UV Index cards as instrument dials, in the style of the Aneroid
#  Barometer and Hygrometer cards (brass bezel, enamel face, blued-steel
#  needle that swings to each reading), engraved in English. Each has its
#  card's colour bands under the scale, today's highest reading as a mark on
#  the rim and the reading in a window on the dial; beside it, its card's six
#  figures. The UV Meter's bands carry the risk levels' names, at the UV
#  Index card's thresholds.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardSunDials.js =====================
(function(){
  if (!window.d3 || !window.DivumWXAneroid) return;
  var A = window.DivumWXAneroid;
  var T = function(s){ return DivumWXI18N.t(s); };
  var LOOP_JSON_URL = './jsondata/loop.json', ARCHIVE_JSON_URL = './jsondata/archive.json', ALMANAC_JSON_URL = './jsondata/almanac.json';
  var POLL_MS = 30 * 1000;
  var C = 300, SWEEP = 150;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function timeLabelFor(ms){ if (!ms) return '—'; var p = stationParts(new Date(ms)); return p.hour + ':' + p.minute; }
  function num(x){ return typeof x === 'number' && isFinite(x) ? x : null; }
  function getJson(u){
    return fetch(u + '?_=' + Date.now(), { cache: 'no-store' }).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function riskLabel(uv, isDay){
    if (uv >= 10) return T('Extreme');
    if (uv >= 8)  return T('Very High');
    if (uv >= 6)  return T('High');
    if (uv >= 3)  return T('Moderate');
    if (!isDay)   return T('Below Horizon');
    return T('Low');
  }
  var W2 = ' W/m²';

  var CARDS = [{
    mount: 'pyranometerCard40', name: 'cardPyranometer', title: 'Pyranometer', unit: 'W/m²',
    max: 1400, minor: 20, mid: 100, major: 200, fmtNumber: function(v){ return v; }, numberSize: 29,
    // the Solar Radiation card's colours (its 1200-1800 colours above 1200)
    bands: [[0, 100, '#808080'], [100, 300, '#6abc62'], [300, 600, '#f8d747'], [600, 900, '#f36633'],
            [900, 1200, '#ff0000'], [1200, 1400, '#b8125f']],
    reading: function(d){ return d.now == null ? '—' : String(Math.round(d.now)); },
    rows: [
      ['Max', function(d){ return d.dayMax == null ? '—' : Math.round(d.dayMax) + W2 + ' (' + timeLabelFor(d.dayMaxTime) + ')'; }],
      ['All-Time Max', function(d){ return d.alltimeMax == null ? '—' : Math.round(d.alltimeMax) + W2; }],
      ['Yesterday Max', function(d){ return d.yesterdayMax == null ? '—' : Math.round(d.yesterdayMax) + W2; }],
      ['Month Max', function(d){ return d.monthMax == null ? '—' : Math.round(d.monthMax) + W2; }],
      ['Sunshine Today', function(d){ var m = d.sunMinutes || 0; return Math.floor(m / 60) + 'h ' + Math.round(m % 60) + 'm'; }],
      ['Illuminance', function(d){ return d.lux == null ? '—' : Math.round(d.lux).toLocaleString() + ' lux'; }]
    ],
    read: function(o, arch){
      var s = arch.solar || {};
      return { now: num(o.radiation) != null ? num(o.radiation) : num(s.current),
               dayMax: num(s.day_max), dayMaxTime: num(s.day_maxtime), yesterdayMax: num(s.yesterday_max),
               monthMax: num(s.month_max), alltimeMax: num(s.alltime_max), sunMinutes: num(s.sun_duration_minutes),
               lux: num(s.lux) != null ? num(s.lux) : num(o.illuminance) };
    },
    hero: function(d, rows){ return { value: String(Math.round(d.now || 0)), unit: 'W/m²', sub: rows[5],
      spark: { series: ['solarRadiationHourly', 'solarHourly'], now: d.now, zero: true } }; }
  }, {
    mount: 'uvMeterCard41', name: 'cardUvMeter', title: 'UV Meter', unit: 'UV-I',
    max: 12, minor: 0.2, mid: 0.5, major: 1, fmtNumber: function(v){ return v; }, numberSize: 31,
    // the UV Index card's risk levels: Moderate from 3, High 6, Very High 8, Extreme 10
    bands: [[0, 3, '#6abc62', 'LOW'], [3, 6, '#f8d747', 'MODERATE'], [6, 8, '#f36633', 'HIGH'],
            [8, 10, '#ff0000', 'VERY HIGH'], [10, 12, '#b8125f', 'EXTREME']],
    reading: function(d){ return d.now == null ? '—' : d.now.toFixed(1); },
    rows: [
      ['Max', function(d){ return d.dayMax == null ? '—' : 'UV-I ' + d.dayMax.toFixed(0) + ' (' + timeLabelFor(d.dayMaxTime) + ')'; }],
      ['Risk', function(d){ return riskLabel(d.now || 0, d.isDay); }],
      ['Yesterday Max', function(d){ return d.yesterdayMax == null ? '—' : 'UV-I ' + d.yesterdayMax.toFixed(0); }],
      ['Month Max', function(d){ return d.monthMax == null ? '—' : 'UV-I ' + d.monthMax.toFixed(0); }],
      ['Year Max', function(d){ return d.yearMax == null ? '—' : 'UV-I ' + d.yearMax.toFixed(0); }],
      ['All-Time Max', function(d){ return d.alltimeMax == null ? '—' : 'UV-I ' + d.alltimeMax.toFixed(0); }]
    ],
    read: function(o, arch){
      var u = arch.uv || {};
      return { now: num(o.UV) != null ? num(o.UV) : num(u.current),
               dayMax: num(u.day_max), dayMaxTime: num(u.day_maxtime), yesterdayMax: num(u.yesterday_max),
               monthMax: num(u.month_max), yearMax: num(u.year_max), alltimeMax: num(u.alltime_max) };
    },
    hero: function(d, rows){ return { value: (d.now || 0).toFixed(1), unit: 'UV-I', sub: rows[1],
      spark: { series: 'uvHourly', now: d.now, zero: true } }; }
  }];

  CARDS.forEach(function(cfg){
    try { build(cfg); } catch (e) { console.error('cardSunDials: ' + cfg.name + ' failed:', e); }
  });

  function build(cfg){
    var mount = document.getElementById(cfg.mount);
    if (!mount) return;
    mount.innerHTML = '';
    mount.style.position = 'relative';
    mount.style.display = 'flex';
    mount.style.flexDirection = 'column';
    mount.style.borderBottom = '0';
    var titleBar = document.createElement('div');
    titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
      'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
    var titleLabel = document.createElement('span');
    titleLabel.className = 'sd-title';
    titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    var statusWrap = document.createElement('span');
    statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
    var statusDot = document.createElement('span');
    statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
    var statusTime = document.createElement('span');
    statusWrap.append(statusDot, statusTime);
    titleBar.append(titleLabel, statusWrap);
    mount.appendChild(titleBar);
    function setStatus(ok){
      statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
      var p = stationParts(new Date());
      statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
    }
    var contentWrap = document.createElement('div');
    contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
    mount.appendChild(contentWrap);
    var divider = document.createElement('div');
    divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
    mount.appendChild(divider);
    var leftPane = document.createElement('div');
    leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0;';
    contentWrap.appendChild(leftPane);
    var svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('width', '169.3'); svgEl.setAttribute('height', '169.3');   // 167px across, as the Sun & Moon dial
    svgEl.setAttribute('viewBox', '0 0 600 600');
    svgEl.setAttribute('role', 'img');
    svgEl.style.display = 'block';
    leftPane.appendChild(svgEl);
    var svg = d3.select(svgEl).style('font-family', "'Cormorant Garamond', Georgia, 'Times New Roman', serif");
    var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

    var rightPane = document.createElement('div');
    rightPane.style.cssText = 'flex:0 0 40%;width:40%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 10px 0 14px;';
    contentWrap.appendChild(rightPane);
    var rowEls = cfg.rows.map(function(r, i){
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;flex-direction:column;gap:1px;padding:3px 0;' + (i < cfg.rows.length - 1 ? 'border-bottom:1px solid var(--bs-border-color);' : '');
      var l = document.createElement('span');
      l.style.cssText = 'font-size:7px;font-variant-caps:small-caps;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;' +
        'letter-spacing:.06em;color:var(--bs-body-color);opacity:.85;';
      DivumWXI18N.applyLabel(l, r[0]);
      var v = document.createElement('span');
      v.className = 'sd-row';
      v.style.cssText = 'font-size:9.5px;font-family:"IBM Plex Mono", ui-monospace, monospace;color:var(--bw-accent);' +
        'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;width:100%;';
      row.append(l, v);
      rightPane.appendChild(row);
      return [l, v, r];
    });

    // the Solar & UV charts, as the Solar Radiation and UV Index cards
    var cardLink = document.createElement('a');
    cardLink.className = 'card-whole-link';
    cardLink.href = 'charts-d3.html?type=solaruv&embed=1';
    cardLink.setAttribute('data-modal', 'Solar');
    DivumWXI18N.applyAttr(cardLink, 'data-title', 'Solar & UV Chart & Records');
    cardLink.setAttribute('data-type', 'iframe');
    cardLink.setAttribute('data-modal-width', '1400px');
    cardLink.setAttribute('data-modal-height', '700px');
    cardLink.setAttribute('data-url', 'charts-d3.html?type=solaruv&embed=1');
    cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
    mount.appendChild(cardLink);

    // ---- the dial ----
    var angle = d3.scaleLinear().domain([0, cfg.max]).range([-SWEEP, SWEEP]).clamp(true);
    function pol(r, deg){ var a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
    function upright(deg){ return Math.abs(deg) > 95 ? deg + 180 : deg; }
    function isMult(v, step){ var r = v / step; return Math.abs(r - Math.round(r)) < 1e-6; }
    var id = 'sd' + Math.random().toString(36).slice(2, 7) + '-';
    var url = function(n){ return 'url(#' + id + n + ')'; };
    var needleDeg = null, shownTheme = null, readingEl = null, data = null;

    function drawDial(){
      var p = A.palette();
      shownTheme = A.isDark() ? 'dark' : 'light';
      svg.selectAll('*').remove();
      var d = svg.append('defs');
      function grad(type, name, stops, attrs){
        var g = d.append(type).attr('id', id + name);
        Object.keys(attrs || {}).forEach(function(k){ g.attr(k, attrs[k]); });
        stops.forEach(function(s){ g.append('stop').attr('offset', s[0]).attr('stop-color', s[1]).attr('stop-opacity', s[2] == null ? 1 : s[2]); });
      }
      grad('linearGradient', 'bzl', [['0%', p.brass0], ['45%', p.brass1], ['70%', p.brass2], ['100%', p.brass0]], { x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
      grad('linearGradient', 'bzlIn', [['0%', p.brass2], ['50%', p.brass1], ['100%', p.brass0]], { x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
      grad('radialGradient', 'face', [['0%', p.face0], ['78%', p.face0], ['100%', p.face1]], {});
      grad('radialGradient', 'boss', [['0%', p.brass0], ['60%', p.brass1], ['100%', p.brass2]], { cx: '38%', cy: '35%', r: '70%' });
      grad('linearGradient', 'steel', [['0%', p.steel0], ['100%', p.steel1]], { x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
      grad('linearGradient', 'glass', [['0%', '#fff', p.glass], ['55%', '#fff', 0]], { x1: '15%', y1: '5%', x2: '60%', y2: '70%' });
      var sh = d.append('filter').attr('id', id + 'sh').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
      sh.append('feDropShadow').attr('dx', 3).attr('dy', 5).attr('stdDeviation', 2.6).attr('flood-color', '#000').attr('flood-opacity', .38);

      svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 296).attr('fill', url('bzl'));
      svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 284).attr('fill', 'none').attr('stroke', p.brass2).attr('stroke-width', 1.2).attr('opacity', .6);
      svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 272).attr('fill', url('bzlIn'));
      svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 264).attr('fill', url('face'));
      svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 263).attr('fill', 'none').attr('stroke', '#000').attr('stroke-opacity', .25).attr('stroke-width', 2);

      var g = svg.append('g');
      function arcPath(r0, r1, a0, a1){
        return d3.arc()({ innerRadius: r0, outerRadius: r1, startAngle: a0 * Math.PI / 180, endAngle: a1 * Math.PI / 180 });
      }
      g.append('path').attr('d', arcPath(249.3, 250.7, -SWEEP, SWEEP)).attr('transform', 'translate(' + C + ',' + C + ')').attr('fill', p.ink);
      g.append('path').attr('d', arcPath(225.3, 226.7, -SWEEP, SWEEP)).attr('transform', 'translate(' + C + ',' + C + ')').attr('fill', p.ink);
      var steps = Math.round(cfg.max / cfg.minor);
      for (var k = 0; k <= steps; k++){
        var v = +(k * cfg.minor).toFixed(6), deg = angle(v);
        var major = isMult(v, cfg.major), mid = isMult(v, cfg.mid);
        var len = major ? 28 : mid ? 18 : 10, a1 = pol(250, deg), a2 = pol(250 - len, deg);
        g.append('line').attr('x1', a1[0]).attr('y1', a1[1]).attr('x2', a2[0]).attr('y2', a2[1])
          .attr('stroke', p.ink).attr('stroke-width', major ? 3.6 : mid ? 2.2 : 1.3);
        if (major){
          var pt = pol(198, deg);
          g.append('text').attr('x', pt[0]).attr('y', pt[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
            .attr('transform', 'rotate(' + upright(deg) + ',' + pt[0] + ',' + pt[1] + ')')
            .attr('font-size', cfg.numberSize).attr('font-weight', 700).attr('fill', p.ink).text(cfg.fmtNumber(v));
        }
      }
      // the card's colour bands, and (UV) the risk levels' names over them
      cfg.bands.forEach(function(z, i){
        g.append('path').attr('d', arcPath(160, 172, angle(z[0]) + (i ? .5 : 0), angle(z[1]) - (i < cfg.bands.length - 1 ? .5 : 0)))
          .attr('transform', 'translate(' + C + ',' + C + ')').attr('fill', z[2]).attr('opacity', .85);
        if (!z[3]) return;
        var midDeg = angle((z[0] + z[1]) / 2), span = 40;
        // on the lower part of the dial, the name runs the other way round,
        // so it reads the right way up
        var flip = Math.abs(midDeg) > 100, r = flip ? 147 : 132;
        var aa = (midDeg - span - 90) * Math.PI / 180, ab = (midDeg + span - 90) * Math.PI / 180;
        var p0 = flip ? ab : aa, p1 = flip ? aa : ab;
        d.append('path').attr('id', id + 'band' + i)
          .attr('d', 'M' + (C + r * Math.cos(p0)) + ',' + (C + r * Math.sin(p0)) + ' A' + r + ',' + r + ' 0 0 ' + (flip ? 0 : 1) + ' ' + (C + r * Math.cos(p1)) + ',' + (C + r * Math.sin(p1)));
        g.append('text').attr('font-size', z[3].length > 6 ? 17 : 20).attr('font-weight', 700).attr('letter-spacing', .6)
          .attr('fill', p.ink)
          .append('textPath').attr('href', '#' + id + 'band' + i).attr('startOffset', '50%').attr('text-anchor', 'middle').text(z[3]);
      });
      var up = pol(214, 180);
      g.append('text').attr('x', up[0]).attr('y', up[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
        .attr('font-size', 26).attr('font-style', 'italic').attr('font-weight', 600).attr('fill', p.ink).text(cfg.unit);
      // the reading, in a window below the centre
      g.append('rect').attr('x', C - 66).attr('y', C + 62).attr('width', 132).attr('height', 56).attr('rx', 8)
        .attr('fill', p.face1).attr('stroke', p.brass1).attr('stroke-width', 4);
      readingEl = g.append('text').attr('class', 'sd-reading').attr('x', C).attr('y', C + 91).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
        .attr('font-size', 40).attr('font-weight', 700).attr('fill', p.ink).style('font-variant-numeric', 'tabular-nums');
      // today's highest, just inside the rim
      svg.append('path').attr('class', 'sd-high').attr('d', 'M0,-263 L-10,-247 L10,-247 Z').attr('fill', p.red).style('display', 'none');

      var hands = svg.append('g').attr('filter', url('sh'));
      var needle = hands.append('g').attr('class', 'sd-needle');
      needle.append('path').attr('fill', url('steel')).attr('d', 'M-5.5,0 L-1.6,-196 L0,-252 L1.6,-196 L5.5,0 L4.4,34 L-4.4,34 Z');
      needle.append('circle').attr('cy', -168).attr('r', 11).attr('fill', 'none').attr('stroke', url('steel')).attr('stroke-width', 5);
      needle.append('circle').attr('cy', 42).attr('r', 10.5).attr('fill', 'none').attr('stroke', url('steel')).attr('stroke-width', 5);
      needle.attr('transform', 'translate(' + C + ',' + C + ') rotate(' + (needleDeg == null ? -SWEEP : needleDeg) + ')');
      svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 22).attr('fill', url('boss')).attr('stroke', p.brass2).attr('stroke-width', 1);
      svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 8).attr('fill', p.brass2);
      svg.append('path').attr('pointer-events', 'none').attr('fill', url('glass'))
        .attr('d', 'M' + (C - 250) + ',' + C + ' A250,250 0 0 1 ' + (C + 160) + ',' + (C - 192) + ' Q' + (C - 20) + ',' + (C - 120) + ' ' + (C - 250) + ',' + C + ' Z');
      update(false);
    }

    function rotTween(from, to){
      return function(){ var i = d3.interpolateNumber(from, to); return function(t){ return 'translate(' + C + ',' + C + ') rotate(' + i(t) + ')'; }; };
    }
    function update(animate){
      titleLabel.textContent = T(cfg.title) + ' (' + cfg.unit + ')';
      svgEl.setAttribute('aria-label', T(cfg.title));
      if (!data || data.now == null) return;
      var to = angle(data.now), from = needleDeg == null ? -SWEEP : needleDeg;
      needleDeg = to;
      var n = svg.select('.sd-needle');
      if (animate && Math.abs(to - from) > .01) n.transition().duration(1400).ease(d3.easeCubicInOut).attrTween('transform', rotTween(from, to));
      else n.interrupt().attr('transform', 'translate(' + C + ',' + C + ') rotate(' + to + ')');
      if (readingEl) readingEl.text(cfg.reading(data));
      var hi = svg.select('.sd-high');
      if (data.dayMax == null) hi.style('display', 'none');
      else hi.style('display', null).attr('transform', 'translate(' + C + ',' + C + ') rotate(' + angle(data.dayMax) + ')');
      var texts = rowEls.map(function(r){ var t = r[2][1](data); r[1].textContent = t; return t; });
      if (mmHero){
        var h = cfg.hero(data, texts);
        h.bar = { bands: cfg.bands, lo: 0, hi: Math.max(data.dayMax || 0, data.now), cur: data.now,
                  loText: '0', hiText: T('Max') + ' ' + cfg.reading({ now: Math.max(data.dayMax || 0, data.now) }) };
        h.spark.bands = cfg.bands;
        mmHero.update(h);
      }
    }
    function refresh(){
      Promise.allSettled([getJson(LOOP_JSON_URL), getJson(ARCHIVE_JSON_URL), getJson(ALMANAC_JSON_URL)]).then(function(r){
        var loop = r[0].status === 'fulfilled' ? r[0].value : null;
        var arch = r[1].status === 'fulfilled' ? r[1].value : {};
        var alm = r[2].status === 'fulfilled' ? r[2].value : {};
        var o = (loop && loop.observations) || {};
        data = cfg.read(o, arch);
        data.isDay = num(alm['almanac.sun.alt']) != null ? alm['almanac.sun.alt'] > 0 : o.isDay === 1;
        update(true);
        setStatus(!!loop && r[1].status === 'fulfilled');
      }).catch(function(e){ console.warn('cardSunDials: refresh failed —', e.message); setStatus(false); });
    }
    window.addEventListener('i18nready', function(){
      rowEls.forEach(function(r){ DivumWXI18N.applyLabel(r[0], r[2][0]); });
      update(false);
    });
    window.addEventListener('themechange', function(){ if ((A.isDark() ? 'dark' : 'light') !== shownTheme) drawDial(); });
    drawDial();
    refresh();
    if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
    else setInterval(refresh, POLL_MS);
  }
})();
} catch (e) {
  console.error("cardsBundle: cardSunDials.js failed:", e);
}
/* ===== cardHygrometer.js ===== */
try {
/*
##############################################################################################
# cardHygrometer.js version 1.0.1
#  1.0.1: the dial is the same size as the Sun & Moon card's (167px across).
#  Hygrometer: the humidity as a traditional dial hygrometer, in the style of
#  the Aneroid Barometer card (brass bezel, enamel face, blued-steel needle),
#  engraved in English like the barometer. 0 to 100 % relative humidity, the
#  zones DRY, COMFORTABLE and HUMID (the Humidity card's 30 % and 70 %) with
#  a coloured band under them, today's high and low marks, and the reading in
#  a window on the dial. Beside it: the Humidity card's figures and the wet
#  bulb temperature.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardHygrometer.js =====================
(function(){
  var mount = document.getElementById('hygrometerCard39');
  if (!mount || !window.d3 || !window.DivumWXAneroid) return;
  var A = window.DivumWXAneroid;
  var T = function(s){ return DivumWXI18N.t(s); };
  var LOOP_JSON_URL = './jsondata/loop.json', ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;
  var C = 300, SWEEP = 150;
  var ZONES = [[0, 30, '#ff6347', 'DRY'], [30, 70, '#2e8b57', 'COMFORTABLE'], [70, 100, '#007fff', 'HUMID']];

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function timeLabelFor(ms){ if (!ms) return '—'; var p = stationParts(new Date(ms)); return p.hour + ':' + p.minute; }
  var units = loadUnits();
  function loadUnits(){
    try { var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
          if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key]; } catch (e) {}
    return { temp: 'C' };
  }
  // loop.json temperatures are °C (the report's METRICWX units)
  function tempLabel(c){ return (units.temp === 'F' ? c * 9 / 5 + 32 : c).toFixed(1) + '°' + (units.temp === 'F' ? 'F' : 'C'); }
  function zoneName(h){ return h < 30 ? T('Very Dry') : h < 70 ? T('Comfortable') : T('Very Humid'); }
  function trendInfo(t){
    if (t > 0.5) return '➚ ' + T('Rising');
    if (t < -0.5) return '➘ ' + T('Falling');
    return '➙ ' + T('Steady');
  }

  // ---- card frame ----
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';
  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
  var titleLabel = document.createElement('span');
  titleLabel.className = 'hy-title';
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.append(statusDot, statusTime);
  titleBar.append(titleLabel, statusWrap);
  mount.appendChild(titleBar);
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }
  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
  mount.appendChild(contentWrap);
  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);
  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:0;';
  contentWrap.appendChild(leftPane);
  var svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('width', '169.3'); svgEl.setAttribute('height', '169.3');   // 167px across, as the Sun & Moon dial
  svgEl.setAttribute('viewBox', '0 0 600 600');
  svgEl.setAttribute('role', 'img');
  svgEl.style.display = 'block';
  leftPane.appendChild(svgEl);
  var svg = d3.select(svgEl).style('font-family', "'Cormorant Garamond', Georgia, 'Times New Roman', serif");
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  // seven readings: the Humidity card's six and the wet bulb
  var rightPane = document.createElement('div');
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 10px 0 14px;';
  contentWrap.appendChild(rightPane);
  var rowLabels = [];
  function addRow(label){
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:column;gap:0;padding:1.5px 0;border-bottom:1px solid var(--bs-border-color);';
    var l = document.createElement('span');
    l.style.cssText = 'font-size:7px;line-height:1.15;font-variant-caps:small-caps;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;' +
      'letter-spacing:.06em;color:var(--bs-body-color);opacity:.85;';
    rowLabels.push([l, label]);
    var v = document.createElement('span');
    v.className = 'hy-row';
    v.style.cssText = 'font-size:9.5px;line-height:1.2;font-family:"IBM Plex Mono", ui-monospace, monospace;color:var(--bw-accent);' +
      'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;width:100%;';
    row.append(l, v);
    rightPane.appendChild(row);
    return v;
  }
  var wetText = addRow('Wet Bulb');
  var maxText = addRow('Max');
  var minText = addRow('Min');
  var zoneText = addRow('Zone');
  var vpdText = addRow('Vapour P D');
  var etText = addRow('Evapo T');
  var trendText = addRow('Trend');
  trendText.parentElement.style.borderBottom = 'none';
  function applyLabels(){ rowLabels.forEach(function(r){ DivumWXI18N.applyLabel(r[0], r[1]); }); }
  applyLabels();

  // the Humidity card's charts
  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=temperature&embed=1';
  cardLink.setAttribute('data-modal', 'Humidity');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Humidity & Temperature Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=temperature&embed=1');
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
  mount.appendChild(cardLink);

  // ---- the dial ----
  var angle = d3.scaleLinear().domain([0, 100]).range([-SWEEP, SWEEP]).clamp(true);
  function pol(r, deg){ var a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
  function upright(deg){ return Math.abs(deg) > 95 ? deg + 180 : deg; }
  var id = 'hy' + Math.random().toString(36).slice(2, 7) + '-';
  var url = function(n){ return 'url(#' + id + n + ')'; };
  var needleDeg = null, shownTheme = null, readingEl = null;

  function drawDial(){
    var p = A.palette();
    shownTheme = A.isDark() ? 'dark' : 'light';
    svg.selectAll('*').remove();
    var d = svg.append('defs');
    function grad(type, name, stops, attrs){
      var g = d.append(type).attr('id', id + name);
      Object.keys(attrs || {}).forEach(function(k){ g.attr(k, attrs[k]); });
      stops.forEach(function(s){ g.append('stop').attr('offset', s[0]).attr('stop-color', s[1]).attr('stop-opacity', s[2] == null ? 1 : s[2]); });
    }
    grad('linearGradient', 'bzl', [['0%', p.brass0], ['45%', p.brass1], ['70%', p.brass2], ['100%', p.brass0]], { x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    grad('linearGradient', 'bzlIn', [['0%', p.brass2], ['50%', p.brass1], ['100%', p.brass0]], { x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    grad('radialGradient', 'face', [['0%', p.face0], ['78%', p.face0], ['100%', p.face1]], {});
    grad('radialGradient', 'boss', [['0%', p.brass0], ['60%', p.brass1], ['100%', p.brass2]], { cx: '38%', cy: '35%', r: '70%' });
    grad('linearGradient', 'steel', [['0%', p.steel0], ['100%', p.steel1]], { x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
    grad('linearGradient', 'glass', [['0%', '#fff', p.glass], ['55%', '#fff', 0]], { x1: '15%', y1: '5%', x2: '60%', y2: '70%' });
    var sh = d.append('filter').attr('id', id + 'sh').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    sh.append('feDropShadow').attr('dx', 3).attr('dy', 5).attr('stdDeviation', 2.6).attr('flood-color', '#000').attr('flood-opacity', .38);

    // bezel and face, as the Aneroid Barometer
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 296).attr('fill', url('bzl'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 284).attr('fill', 'none').attr('stroke', p.brass2).attr('stroke-width', 1.2).attr('opacity', .6);
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 272).attr('fill', url('bzlIn'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 264).attr('fill', url('face'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 263).attr('fill', 'none').attr('stroke', '#000').attr('stroke-opacity', .25).attr('stroke-width', 2);

    var g = svg.append('g');
    function arcPath(r0, r1, a0, a1){
      return d3.arc()({ innerRadius: r0, outerRadius: r1, startAngle: a0 * Math.PI / 180, endAngle: a1 * Math.PI / 180 });
    }
    // the scale, 0 to 100 %: every 1, longer every 5, numbered every 10
    g.append('path').attr('d', arcPath(249.3, 250.7, -SWEEP, SWEEP)).attr('transform', 'translate(' + C + ',' + C + ')').attr('fill', p.ink);
    g.append('path').attr('d', arcPath(225.3, 226.7, -SWEEP, SWEEP)).attr('transform', 'translate(' + C + ',' + C + ')').attr('fill', p.ink);
    for (var v = 0; v <= 100; v++){
      var deg = angle(v), len = v % 10 === 0 ? 28 : v % 5 === 0 ? 18 : 10, a1 = pol(250, deg), a2 = pol(250 - len, deg);
      g.append('line').attr('x1', a1[0]).attr('y1', a1[1]).attr('x2', a2[0]).attr('y2', a2[1])
        .attr('stroke', p.ink).attr('stroke-width', v % 10 === 0 ? 3.6 : v % 5 === 0 ? 2.2 : 1.3);
      if (v % 10 === 0){
        var pt = pol(198, deg);
        g.append('text').attr('x', pt[0]).attr('y', pt[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
          .attr('transform', 'rotate(' + upright(deg) + ',' + pt[0] + ',' + pt[1] + ')')
          .attr('font-size', 31).attr('font-weight', 700).attr('fill', p.ink).text(v);
      }
    }
    // the zones: a coloured band, and their names engraved above it
    ZONES.forEach(function(z, i){
      g.append('path').attr('d', arcPath(160, 172, angle(z[0]) + (i ? .6 : 0), angle(z[1]) - (i < 2 ? .6 : 0)))
        .attr('transform', 'translate(' + C + ',' + C + ')').attr('fill', z[2]).attr('opacity', .8);
      var mid = angle((z[0] + z[1]) / 2), r = 128, span = z[3].length > 5 ? 60 : 30;
      var aa = (mid - span - 90) * Math.PI / 180, ab = (mid + span - 90) * Math.PI / 180;
      d.append('path').attr('id', id + 'zone' + i)
        .attr('d', 'M' + (C + r * Math.cos(aa)) + ',' + (C + r * Math.sin(aa)) + ' A' + r + ',' + r + ' 0 0 1 ' + (C + r * Math.cos(ab)) + ',' + (C + r * Math.sin(ab)));
      g.append('text').attr('font-size', z[3].length > 5 ? 23 : 26).attr('font-weight', 700).attr('letter-spacing', 1)
        .attr('fill', i === 0 ? p.red : i === 2 ? p.blue : p.ink)
        .append('textPath').attr('href', '#' + id + 'zone' + i).attr('startOffset', '50%').attr('text-anchor', 'middle').text(z[3]);
    });
    // the unit at the foot of the scale
    var up = pol(214, 180);
    g.append('text').attr('x', up[0]).attr('y', up[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
      .attr('font-size', 26).attr('font-style', 'italic').attr('font-weight', 600).attr('fill', p.ink).text('% RH');
    // the reading, in a window below the centre
    g.append('rect').attr('x', C - 62).attr('y', C + 62).attr('width', 124).attr('height', 56).attr('rx', 8)
      .attr('fill', p.face1).attr('stroke', p.brass1).attr('stroke-width', 4);
    readingEl = g.append('text').attr('class', 'hy-reading').attr('x', C).attr('y', C + 91).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
      .attr('font-size', 40).attr('font-weight', 700).attr('fill', p.ink).style('font-variant-numeric', 'tabular-nums');

    // today's high and low, just inside the rim
    svg.append('path').attr('class', 'hy-high').attr('d', 'M0,-263 L-10,-247 L10,-247 Z').attr('fill', p.red).style('display', 'none');
    svg.append('path').attr('class', 'hy-low').attr('d', 'M0,-263 L-10,-247 L10,-247 Z').attr('fill', p.blue).style('display', 'none');

    // the needle and its boss
    var hands = svg.append('g').attr('filter', url('sh'));
    var needle = hands.append('g').attr('class', 'hy-needle');
    needle.append('path').attr('fill', url('steel')).attr('d', 'M-5.5,0 L-1.6,-196 L0,-252 L1.6,-196 L5.5,0 L4.4,34 L-4.4,34 Z');
    needle.append('circle').attr('cy', -168).attr('r', 11).attr('fill', 'none').attr('stroke', url('steel')).attr('stroke-width', 5);
    needle.append('circle').attr('cy', 42).attr('r', 10.5).attr('fill', 'none').attr('stroke', url('steel')).attr('stroke-width', 5);
    needle.attr('transform', 'translate(' + C + ',' + C + ') rotate(' + (needleDeg == null ? -SWEEP : needleDeg) + ')');
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 22).attr('fill', url('boss')).attr('stroke', p.brass2).attr('stroke-width', 1);
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 8).attr('fill', p.brass2);

    // glass, with its reflection
    svg.append('path').attr('pointer-events', 'none').attr('fill', url('glass'))
      .attr('d', 'M' + (C - 250) + ',' + C + ' A250,250 0 0 1 ' + (C + 160) + ',' + (C - 192) + ' Q' + (C - 20) + ',' + (C - 120) + ' ' + (C - 250) + ',' + C + ' Z');
    update(false);
  }

  // ---- data ----
  var data = null;
  function num(x){ return typeof x === 'number' && isFinite(x) ? x : null; }
  function rotTween(from, to){
    return function(){ var i = d3.interpolateNumber(from, to); return function(t){ return 'translate(' + C + ',' + C + ') rotate(' + i(t) + ')'; }; };
  }
  function update(animate){
    titleLabel.textContent = T('Hygrometer') + ' (%)';
    svgEl.setAttribute('aria-label', T('Hygrometer'));
    if (!data || data.rh == null) return;
    var to = angle(data.rh), from = needleDeg == null ? -SWEEP : needleDeg;
    needleDeg = to;
    var n = svg.select('.hy-needle');
    if (animate && Math.abs(to - from) > .01) n.transition().duration(1400).ease(d3.easeCubicInOut).attrTween('transform', rotTween(from, to));
    else n.interrupt().attr('transform', 'translate(' + C + ',' + C + ') rotate(' + to + ')');
    if (readingEl) readingEl.text(Math.round(data.rh) + '%');
    [['.hy-high', data.max], ['.hy-low', data.min]].forEach(function(m){
      var el = svg.select(m[0]);
      if (m[1] == null) el.style('display', 'none');
      else el.style('display', null).attr('transform', 'translate(' + C + ',' + C + ') rotate(' + angle(m[1]) + ')');
    });
    wetText.textContent = data.wet == null ? '—' : tempLabel(data.wet);
    maxText.textContent = data.max == null ? '—' : Math.round(data.max) + ' % (' + timeLabelFor(data.maxTime) + ')';
    minText.textContent = data.min == null ? '—' : Math.round(data.min) + ' % (' + timeLabelFor(data.minTime) + ')';
    zoneText.textContent = zoneName(data.rh);
    vpdText.textContent = data.vpd == null ? '—' : data.vpd.toFixed(2) + ' kPa';
    etText.textContent = data.et == null ? '—' : data.et.toFixed(2) + ' mm';
    trendText.textContent = trendInfo(data.trend || 0);
    if (mmHero) mmHero.update({
      value: String(Math.round(data.rh)), unit: '%',
      sub: T('Wet Bulb') + ' ' + wetText.textContent,
      bar: { bands: ZONES, lo: data.min == null ? data.rh : data.min, hi: data.max == null ? data.rh : data.max, cur: data.rh,
             loText: T('Min') + ' ' + Math.round(Math.min(data.min == null ? data.rh : data.min, data.rh)) + ' %',
             hiText: T('Max') + ' ' + Math.round(Math.max(data.max == null ? data.rh : data.max, data.rh)) + ' %' },
      spark: { series: 'outHumidHourly', bands: ZONES, now: data.rh }
    });
  }
  function getJson(u){
    return fetch(u + '?_=' + Date.now(), { cache: 'no-store' }).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function refresh(){
    Promise.allSettled([getJson(LOOP_JSON_URL), getJson(ARCHIVE_JSON_URL)]).then(function(r){
      var loop = r[0].status === 'fulfilled' ? r[0].value : null;
      var arch = r[1].status === 'fulfilled' ? r[1].value : {};
      var o = (loop && loop.observations) || {}, h = arch.humid || {};
      data = {
        rh: num(o.outHumidity) != null ? num(o.outHumidity) : num(h.current),
        wet: num(o.wetbulbTemp),
        max: num(h.day_max), maxTime: num(h.day_maxtime),
        min: num(h.day_min), minTime: num(h.day_mintime),
        trend: num(h.trend),
        vpd: num(o.vpd) != null ? num(o.vpd) : num((arch.vpd || {}).current),
        et: num((arch.et || {}).day)
      };
      update(true);
      setStatus(!!loop && r[1].status === 'fulfilled');
    }).catch(function(e){ console.warn('cardHygrometer: refresh failed —', e.message); setStatus(false); });
  }

  window.addEventListener('unitsystemchange', function(e){ if (e.detail && e.detail.config){ units = e.detail.config; update(false); } });
  window.addEventListener('i18nready', function(){ applyLabels(); update(false); });
  window.addEventListener('themechange', function(){ if ((A.isDark() ? 'dark' : 'light') !== shownTheme) drawDial(); });

  drawDial();
  refresh();
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardHygrometer.js failed:", e);
}
/* ===== cardEarthDaylight.js ===== */
try {
/*
##############################################################################################
# cardEarthDaylight.js version 1.2.0
#  1.2.0: Brass and Enamel: the globe in a brass meridian ring and horizon ring
#         on a turned stand, like a library globe (DivumWXBrass.armillary).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardEarthDaylight.js =====================
(function(){
  var ASTRO_JSON_URL   = './jsondata/almanac.json';
  var OVATION_URL      = './jsondata/ovation.txt';
  var WORLDMAP_JSON_URL = './jsondata/worldmap.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 60 * 1000;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }

  function toDegrees(x){ return x * (180 / Math.PI); }
  function toRadians(x){ return x * (Math.PI / 180); }
  function meanObliquityOfEcliptic(T){
    return toRadians(23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60);
  }
  function eccentricityEarthOrbit(T){ return 0.016708634 - T * (0.000042037 + 0.0000001267 * T); }
  function solarGeometricMeanAnomaly(T){ return toRadians(357.52911 + T * (35999.05029 - 0.0001537 * T)); }
  function solarGeometricMeanLongitude(T){
    var l = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
    return (l < 0 ? l + 360 : l) * Math.PI / 180;
  }
  function solarEquationOfCenter(T){
    var m = solarGeometricMeanAnomaly(T);
    return toRadians(
      Math.sin(m) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
      Math.sin(2 * m) * (0.019993 - 0.000101 * T) +
      Math.sin(3 * m) * 0.000289
    );
  }
  function obliquityCorrection(T){
    return meanObliquityOfEcliptic(T) + toRadians(0.00256 * Math.cos(toRadians(125.04 - 1934.136 * T)));
  }
  function solarTrueLongitude(T){ return solarGeometricMeanLongitude(T) + solarEquationOfCenter(T); }
  function solarApparentLongitude(T){
    return solarTrueLongitude(T) - toRadians(0.00569 + 0.00478 * Math.sin(toRadians(125.04 - 1934.136 * T)));
  }
  function solarDeclination(T){
    return Math.asin(Math.sin(obliquityCorrection(T)) * Math.sin(solarApparentLongitude(T)));
  }
  function equationOfTime(T){
    var e = eccentricityEarthOrbit(T), m = solarGeometricMeanAnomaly(T), l = solarGeometricMeanLongitude(T);
    var y = Math.tan(obliquityCorrection(T) / 2); y *= y;
    return y * Math.sin(2 * l) - 2 * e * Math.sin(m) + 4 * e * y * Math.sin(m) * Math.cos(2 * l)
         - 0.5 * y * y * Math.sin(4 * l) - 1.25 * e * e * Math.sin(2 * m);
  }
  function solarPosition(time){
    var T = (time - Date.UTC(2000, 0, 1, 12)) / 864e5 / 36525;
    var dayStart = Math.floor(time / 864e5) * 864e5;
    var longitude = (dayStart - time) / 864e5 * 360 - 180;
    return [longitude - toDegrees(equationOfTime(T)), toDegrees(solarDeclination(T))];
  }
  function antipode(pos){ return [pos[0] + 180, -pos[1]]; }

  function almDateTimeFromEpoch(ts){

    if (ts == null) return { date: '\u2014', time: '' };
    var dOpts = { day: '2-digit', month: '2-digit', year: 'numeric' };
    var tOpts = { hour: '2-digit', minute: '2-digit', hour12: false };
    try {
      if (window.StationTime) { dOpts.timeZone = window.StationTime.getTZ(); tOpts.timeZone = window.StationTime.getTZ(); }
    } catch (e) {}
    var d = new Date(ts * 1000);
    var parts = {};
    new Intl.DateTimeFormat('en-GB', dOpts).formatToParts(d).forEach(function(p){ parts[p.type] = p.value; });
    return { date: parts.day + '.' + parts.month + '.' + parts.year, time: d.toLocaleTimeString(undefined, tOpts) };
  }

  var mount = document.getElementById('earthCard13');
  if (!mount || !window.d3 || !window.d3.geoOrthographic || !window.topojson) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Earth Daylight');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: globe, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.height = '20px';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var distanceText = addChipRow('Sun Distance');
  var auroraText = addChipRow('Aurora Activity');
  var equinoxText = addChipRow('Next Equinox');
  var solsticeText = addChipRow('Next Solstice');
  var sunDecText = addChipRow('Sun Dec \u03B4');
  var eclipticText = addChipRow("Earth's Ecliptic Angle");
  var sunRaText = addChipRow('Sun Ra \u03BB');
  sunRaText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'modalDaylightMap.html';
  cardLink.setAttribute('data-modal', 'World Daylight Map');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'World Daylight Map');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1300px');
  cardLink.setAttribute('data-modal-height', '780px');
  cardLink.setAttribute('data-url', 'modalDaylightMap.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  // the globe a little smaller than before, to leave room for its stand
  var W = 180, H = 175, cx = 90, cy = 72, R = 50;

  var SUN_SCALE_RATIO = 61 / 50, MOON_SCALE_RATIO = 53.5 / 50;

  var worldData = null;
  function loadWorldMap(){
    return fetch(WORLDMAP_JSON_URL + ((WORLDMAP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(json){ worldData = json; })
      .catch(function(e){ console.warn('cardEarthDaylight: worldmap.json fetch failed —', e.message); });
  }

  function auroraProbabilityAt(ovationCoords, lat, lon){
    if (!ovationCoords) return null;
    var lonIdx = Math.round(((lon % 360) + 360) % 360);
    var latIdx = Math.round(Math.max(-90, Math.min(90, lat)));
    var idx = lonIdx * 181 + (latIdx + 90);
    var entry = ovationCoords[idx];
    return entry ? entry[2] : null;
  }

  function parallelAt(latDeg){
    var coords = [];
    for (var lon = -180; lon <= 180; lon += 5) coords.push([lon, latDeg]);
    return { type: 'LineString', coordinates: coords };
  }
  function meridianAt(lonDeg){
    var coords = [];
    for (var lat = -90; lat <= 90; lat += 5) coords.push([lonDeg, lat]);
    return { type: 'LineString', coordinates: coords };
  }

  function renderCard(v, lat, lon){
    var svgSel = d3.select(leftPane);
    var svg = svgSel.select('svg');
    svg.remove();
    svg = svgSel.append('svg').attr('viewBox', '0 0 ' + W + ' ' + H).attr('width', '100%').attr('height', '100%');
    var defs = svg.append('defs');
    // the brass: rings and stand behind the globe, the front of the rings over it
    var brass = window.DivumWXBrass && DivumWXBrass.partsFor ? DivumWXBrass.partsFor(svg.node()) : null;
    var arm = brass ? DivumWXBrass.armillary(brass, cx, cy, R) : null;
    if (arm) svg.append('g').html(arm.back);

    var eclipticDeg = v.eclipticAngle;

    // Real epoch time: stationNow() is station wall-clock labelled as UTC
    // (display only), which would shift the terminator by the UTC offset.
    var sunPos = solarPosition(Date.now());

    var moonPos = [sunPos[0] + v.moonEclipticAngle, v.moonDec];
    var antiSunPos = antipode(sunPos);

    var rotSign = (lat > 0) ? -1 : 1;
    var rotBase = [-lon, rotSign * eclipticDeg, -eclipticDeg];

    var projection = d3.geoOrthographic().scale(R).translate([cx, cy]).rotate(rotBase).clipAngle(90).precision(0.3);
    var path = d3.geoPath().projection(projection);
    var graticule = d3.geoGraticule();

    var sunProjection  = d3.geoOrthographic().scale(R * SUN_SCALE_RATIO).translate([cx, cy]).rotate(rotBase).precision(0.3);
    var moonProjection = d3.geoOrthographic().scale(R * MOON_SCALE_RATIO).translate([cx, cy]).rotate(rotBase).precision(0.3);
    var sunScale  = d3.scaleLinear().domain([0, 1]).range([1.5 * (R / 50), 9 * (R / 50)]);
    var moonScale = d3.scaleLinear().domain([0, 1]).range([0.6 * (R / 50), 3.5 * (R / 50)]);

    function degreesFromCenter(pos, proj){
      return toDegrees(d3.geoDistance(pos, (proj || projection).invert([cx, cy])));
    }

    var sunXYForGrad = projection(sunPos) || [cx, cy];
    function dayNightGradient(id, light, dark){
      var g = defs.append('radialGradient').attr('id', id).attr('gradientUnits', 'userSpaceOnUse')
        .attr('cx', sunXYForGrad[0]).attr('cy', sunXYForGrad[1]).attr('r', R * 2.2);
      g.append('stop').attr('offset', '0%').attr('stop-color', light);
      g.append('stop').attr('offset', '100%').attr('stop-color', dark);
      return g;
    }
    dayNightGradient('oceanGradient', '#d4e2ff', '#5b7fc7');
    dayNightGradient('landGradient', '#5fd18f', '#1f5c3d');
    var sunGrad = defs.append('radialGradient').attr('id', 'sunGradientMini').attr('cx', '35%').attr('cy', '30%');
    sunGrad.append('stop').attr('offset', '5%').attr('stop-color', '#ffcfc7');
    sunGrad.append('stop').attr('offset', '150%').attr('stop-color', '#ff6347');
    var moonGrad = defs.append('radialGradient').attr('id', 'moonGradientMini').attr('cx', '35%').attr('cy', '30%');
    moonGrad.append('stop').attr('offset', '5%').attr('stop-color', '#f5f5f5');
    moonGrad.append('stop').attr('offset', '150%').attr('stop-color', '#999999');

    var globeG = svg.append('g');
    globeG.append('path').datum({ type: 'Sphere' }).attr('d', path).style('fill', 'url(#oceanGradient)');

    if (worldData && worldData.objects && worldData.objects.land){
      globeG.append('path').datum(topojson.feature(worldData, worldData.objects.land)).attr('d', path)
        .style('fill', 'url(#landGradient)').style('stroke', 'none');
    }
    if (worldData && worldData.objects && worldData.objects.countries){
      globeG.append('path').datum(topojson.mesh(worldData, worldData.objects.countries, function(a, b){ return a !== b; })).attr('d', path)
        .style('fill', 'none').style('stroke', '#1c3d29').style('stroke-width', 0.1);
    }

    globeG.append('path').datum(graticule).attr('d', path).style('fill', 'none').style('stroke', '#888').style('stroke-width', 0.2).style('stroke-opacity', 0.5);

    function refLine(datum, stroke, dash){
      var p = globeG.append('path').datum(datum).attr('d', path)
        .style('fill', 'none').style('stroke', stroke).style('stroke-width', 0.6);
      if (dash) p.style('stroke-dasharray', dash);
    }
    refLine(parallelAt(0), '#ff4444');
    refLine(meridianAt(0), '#ff4444');
    refLine(meridianAt(180), '#ff4444');
    refLine(parallelAt(23.436556), '#3b82f6', '2,2');
    refLine(parallelAt(-23.436556), '#3b82f6', '2,2');
    refLine(parallelAt(66.563444), '#e64bd6', '2,2');
    refLine(parallelAt(-66.563444), '#e64bd6', '2,2');

    globeG.append('path')
      .datum({ type: 'LineString', coordinates: [[-180, 0], [-90, -eclipticDeg], [0, 0], [90, eclipticDeg], [180, 0]] })
      .attr('d', path).style('fill', 'none').style('stroke', '#f8d747').style('stroke-width', 0.7);

    var bands = [
      { r: 90, opacity: 0.20 }, { r: 84, opacity: 0.35 }, { r: 78, opacity: 0.50 }, { r: 72, opacity: 0.60 }
    ];
    bands.forEach(function(b){
      globeG.append('path').datum(d3.geoCircle().radius(b.r).center(antiSunPos)()).attr('d', path)
        .style('fill', '#0e1116').style('fill-opacity', b.opacity).style('stroke', 'none');
    });

    var stationXY = projection([lon, lat]);
    if (stationXY){
      svg.append('circle').attr('cx', stationXY[0]).attr('cy', stationXY[1]).attr('r', 1.8).style('fill', '#ff4444');
    }

    if (arm) svg.append('g').html(arm.front);

    var sphereSilhouetteD = path({ type: 'Sphere' });
    function addMaskedCircle(id, xy, r, fillUrl, hideOverlap){
      if (hideOverlap){
        var maskId = id + 'Mask';
        var mask = defs.append('mask').attr('id', maskId);
        mask.append('rect').attr('x', 0).attr('y', 0).attr('width', W).attr('height', H).style('fill', '#fff');
        mask.append('path').attr('d', sphereSilhouetteD).style('fill', '#000');
        svg.append('circle').attr('cx', xy[0]).attr('cy', xy[1]).attr('r', r).style('fill', fillUrl).attr('mask', 'url(#' + maskId + ')');
      } else {
        svg.append('circle').attr('cx', xy[0]).attr('cy', xy[1]).attr('r', r).style('fill', fillUrl);
      }
    }

    var sunXY = sunProjection(sunPos);
    if (sunXY){
      var sunSizeFactor = 1 - degreesFromCenter(sunPos, sunProjection) / 180;
      addMaskedCircle('sun', sunXY, sunScale(sunSizeFactor), 'url(#sunGradientMini)', degreesFromCenter(sunPos, sunProjection) > 90);
    }
    var moonXY = moonProjection(moonPos);
    if (moonXY){
      var moonSizeFactor = 1 - degreesFromCenter(moonPos, moonProjection) / 180;
      addMaskedCircle('moon', moonXY, moonScale(moonSizeFactor), 'url(#moonGradientMini)', degreesFromCenter(moonPos, moonProjection) > 90);
    }

    // ---- Right pane: 7 readouts as label/value chip rows ----
    distanceText.textContent = Math.round(v.sunDistanceKm).toLocaleString() + ' km';
    auroraText.textContent = v.auroraPct === null ? '\u2014' : v.auroraPct.toFixed(1) + ' nT';

    var eqParts = almDateTimeFromEpoch(v.nextEquinoxTs), solParts = almDateTimeFromEpoch(v.nextSolsticeTs);
    equinoxText.textContent = eqParts.date + (eqParts.time ? ' ' + eqParts.time : '');
    solsticeText.textContent = solParts.date + (solParts.time ? ' ' + solParts.time : '');

    sunDecText.textContent = v.sunDec.toFixed(3) + '\u00B0';
    eclipticText.textContent = eclipticDeg.toFixed(5) + '\u00B0';
    sunRaText.textContent = v.sunRa.toFixed(3) + '\u00B0';
  }

  var lastData = null, stationLat = 51.94, stationLon = -0.987;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData, stationLat, stationLon); });
  });
  function refresh(){
    Promise.allSettled([
      fetch(ASTRO_JSON_URL + ((ASTRO_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(OVATION_URL + ((OVATION_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      var almResult = results[0], archResult = results[1], ovationResult = results[2];
      if (almResult.status === 'rejected') console.warn('cardEarthDaylight: almanac.json fetch failed —', almResult.reason.message);
      if (archResult.status === 'rejected') console.warn('cardEarthDaylight: archive.json fetch failed —', archResult.reason.message);
      if (ovationResult.status === 'rejected') console.warn('cardEarthDaylight: ovation.txt fetch failed —', ovationResult.reason.message);

      var alm = almResult.status === 'fulfilled' ? almResult.value : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var ovation = ovationResult.status === 'fulfilled' ? ovationResult.value : null;
      var meta = arch.meta || {};
      function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

      stationLat = num(meta.latitude, stationLat);
      stationLon = num(meta.longitude, stationLon);

      lastData = {
        sunRa: num(alm['almanac.sun.ra'], 0),
        sunDec: num(alm['almanac.sun.dec'], 0),
        moonDec: num(alm['almanac.moon.dec'], 0),
        moonEclipticAngle: num(alm['almanac.moon.ecliptic_angle'], 0),
        eclipticAngle: num(alm['almanac.ecliptic_obliquity'], 0),
        moonPhaseName: alm['almanac.moon.phase_name'] || '\u2014',
        moonFullness: num(alm['almanac.moon.phase'], 0),
        nextEquinoxTs: alm['almanac.next_equinox.unix_epoch.raw'],
        nextSolsticeTs: alm['almanac.next_solstice.unix_epoch.raw'],

        sunDistanceKm: num(alm['almanac.sun.earth_distance'], 0) * 149597870.7,
        auroraPct: ovation ? auroraProbabilityAt(ovation.coordinates, stationLat, stationLon) : null
      };
      renderCard(lastData, stationLat, stationLon);
      setStatus(almResult.status === 'fulfilled' && archResult.status === 'fulfilled');
    }).catch(function(e){
      console.warn('cardEarthDaylight: refresh failed —', e.message);
      setStatus(false);
    });
  }

  loadWorldMap().then(refresh);
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardEarthDaylight.js failed:", e);
}

/* ===== cardSolarDial.js ===== */
try {
/*
##############################################################################################
# cardSolarDial.js version 2.2.0
#  2.2.0: the centre counts down, second by second, to the next of sunset,
#         sunrise, moonset and moonrise: from almanac.json's sun and moon
#         risings and settings (yesterday to tomorrow), as next_rising and
#         next_setting are today's and have passed by the evening.
#  2.1.0: a 24-hour dial in brass and enamel, in place of the arch, which
#         showed nothing while the sun and moon were both down.
#  2.0.0: an arched scene in brass and enamel; the card's title is now Sun & Moon.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardSolarDial.js =====================
(function(){
  var ASTRO_JSON_URL = './jsondata/almanac.json';
  var POLL_MS = 30 * 1000;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }

  function epochParts(ts){
    if (ts == null) return null;
    var p = {};
    try {
      new Intl.DateTimeFormat('en-GB', {
        timeZone: StationTime.getTZ(), hourCycle: 'h23',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).formatToParts(new Date(ts * 1000)).forEach(function(x){ p[x.type] = x.value; });
    } catch (e) { return null; }
    return p;
  }
  function epochToHHMM(ts, withSeconds){
    var p = epochParts(ts);
    if (!p) return '--:--';
    return p.hour + ':' + p.minute + (withSeconds ? ':' + p.second : '');
  }

  // Minimal mode's moon line, under the sun's: while the moon is up, from
  // when it rose to when it sets, in moonlight; while it is down, from when
  // it set to when it rises, in grey. From almanac.json's moon.risings and
  // moon.settings (yesterday to tomorrow); with an older divumwx.py that
  // doesn't write them, from today's rise and set when they bracket now.
  function moonLine(v, now){
    var R = Array.isArray(v.moonRisings) ? v.moonRisings.slice() : [];
    var S = Array.isArray(v.moonSettings) ? v.moonSettings.slice() : [];
    if (!R.length && !S.length){
      if (typeof v.moonRiseTs === 'number') R.push(v.moonRiseTs);
      if (typeof v.moonSetTs === 'number') S.push(v.moonSetTs);
    }
    function before(a){ var x = null; a.forEach(function(t){ if (t <= now && (x === null || t > x)) x = t; }); return x; }
    function after(a){ var x = null; a.forEach(function(t){ if (t > now && (x === null || t < x)) x = t; }); return x; }
    var rose = before(R), set = before(S);
    var up = rose !== null && (set === null || rose > set);
    if (rose === null && set === null) return null;   // no past event: where the line starts is unknown
    var lo = up ? rose : set, hi = up ? after(S) : after(R);
    if (lo === null || hi === null || !(hi > lo)) return null;
    return {
      up: up,
      bands: [[lo, hi, up ? '#d9d6cc' : '#565f67']], lo: lo, hi: hi, cur: now,
      loText: '\u263E ' + epochToHHMM(lo, false), hiText: epochToHHMM(hi, false)
    };
  }

  function secondsToHHMM(totalSeconds){
    if (totalSeconds == null || isNaN(totalSeconds)) return '00:00';
    var h = Math.floor(totalSeconds / 3600);
    var m = Math.floor((totalSeconds % 3600) / 60);
    return pad2(h) + ':' + pad2(m);
  }

  function darknessLabelFrom(daylightStr){
    var lightHours = parseInt(daylightStr.slice(0, 2), 10) || 0;
    var lightMins = parseInt(daylightStr.slice(-2), 10) || 0;
    var darkHours = 23 - lightHours;
    var darkMins = 60 - lightMins;
    var darkMinsStr = darkMins < 10 ? '0' + darkMins : String(darkMins);
    return darkHours + ':' + darkMinsStr;
  }

  var mount = document.getElementById('solarDialCard14');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Sun & Moon');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: day/night dial, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.height = '20px';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var daylightText   = addChipRow('Daylight | Darkness');
  var azimuthText    = addChipRow('Sun Azimuth');
  var elevationText  = addChipRow('Sun Elevation');
  var sunriseText    = addChipRow('Sunrise (First Light)');
  var sunsetText     = addChipRow('Sunset (Last Light)');
  var moonPhaseText  = addChipRow('Moon Phase');
  var moonRiseSetText = addChipRow('Moonrise | Moonset');
  var illumText      = addChipRow('Illumination');
  illumText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'modalCelestial.html';
  cardLink.setAttribute('data-modal', 'Celestial');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Celestial Data \u2013 Radio Aurora | Northern Lights - Meteor Showers - Moon Data');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '720px');
  cardLink.setAttribute('data-url', 'modalCelestial.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  // Hours since the station's last midnight, running on past 24 (or below 0)
  // with the moment, for the hours round the dial.
  function localHours(ts, now){
    var t = epochParts(now);
    return (+t.hour) + (+t.minute) / 60 + (ts - now) / 3600;
  }
  // a language without the phrase yet keeps the older label
  function countLabel(key, older){
    var t = DivumWXI18N.t(key), o = DivumWXI18N.t(older);
    return t === key && o !== older ? o : t;
  }

  // The next of sunset, sunrise, moonset and moonrise after now: [phrase,
  // older phrase, epoch seconds], or null when none is known.
  function nextEvent(v, now){
    // the first time after now in a list, else today's time a day on (near
    // enough for the sun, until SkyfieldLoopData writes the lists)
    function after(list, today){
      var t = (Array.isArray(list) ? list : []).filter(function(x){ return typeof x === 'number' && x > now; })[0];
      if (t === undefined && typeof today === 'number') for (t = today; t <= now; t += 86400);
      return t;
    }
    return [['Sunset in', 'Sun Set', after(v.sunSettings, v.sunSetTs)], ['Sunrise in', 'Sun Rise', after(v.sunRisings, v.sunRiseTs)],
            ['Moonset in', 'Moonset', after(v.moonSettings, v.moonSetTs)], ['Moonrise in', 'Moonrise', after(v.moonRisings, v.moonRiseTs)]]
      .filter(function(e){ return typeof e[2] === 'number'; })
      .sort(function(a, b){ return a[2] - b[2]; })[0] || null;
  }
  // h:mm:ss to go
  function clockCount(sec){
    sec = Math.max(0, Math.floor(sec));
    return Math.floor(sec / 3600) + ':' + pad2(Math.floor(sec / 60) % 60) + ':' + pad2(sec % 60);
  }

  function renderCard(v){
    var isDay = v.sunAlt > 0;
    var futureMs = isDay ? v.sunSetTs * 1000 : v.sunRiseTs * 1000;
    var nowMs = Date.now();
    var diff = futureMs - nowMs;
    if (diff < 0) diff += 86400000;
    var totalHours = Math.floor(diff / (1000 * 60 * 60));
    var days = Math.floor(totalHours / 24);
    var hrs = totalHours - days * 24;
    var mins = Math.floor(diff / (1000 * 60)) - totalHours * 60;
    var T = DivumWXI18N.t, now = nowMs / 1000;
    var el = leftPane.querySelector('svg.brass');
    if (!el){
      el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('class', 'brass'); el.setAttribute('width', '100%'); el.setAttribute('height', '100%');
      el.setAttribute('role', 'img');
      el.style.display = 'block';
      leftPane.appendChild(el);
    }
    // the hour of the day (station time) of each of today's moments
    function hod(ts){ return typeof ts === 'number' ? ((localHours(ts, now) % 24) + 24) % 24 : null; }
    var nowH = localHours(now, now), counted = typeof (isDay ? v.sunSetTs : v.sunRiseTs) === 'number';
    var next = nextEvent(v, now);
    var label = next ? countLabel(next[0], next[1]) : '';
    var count = next ? clockCount(next[2] - now) : '\u2014';
    shown = next ? next[0] : null;
    // the moon where it stands from the sun (hour angles, degrees west):
    // at the top when it is due south, as the sun at noon
    var moonAt = (nowH + (v.hourMoon - v.hourSun) / 15 + 48) % 24;
    // in the far north or south the sun may not rise or set for weeks
    var scene = { now: nowH, moonAt: moonAt, up: isDay && !counted,
      rise: hod(v.sunRiseTs), set: hod(v.sunSetTs), dawn: hod(v.civilTwilightBeginTs), dusk: hod(v.civilTwilightEndTs), noon: hod(v.sunTransitTs),
      moon: { lit: v.luminancePct / 100, waxing: /wax|first/i.test(v.moonPhaseName), tilt: v.moonTilt },
      label: label, count: count };
    if (scene.rise === null || scene.set === null) scene.rise = scene.set = null;
    if (scene.dawn === null || scene.dusk === null) scene.dawn = scene.dusk = null;
    DivumWXBrass.solarDial(el, scene);
    el.setAttribute('aria-label', label + ' ' + count);

    // ---- Right pane: 8 readouts as label/value chip rows ----
    var daylightHHMM = secondsToHHMM(v.daylightSeconds);
    daylightText.textContent = daylightHHMM + ' | ' + darknessLabelFrom(daylightHHMM);
    azimuthText.textContent = v.sunAz.toFixed(2) + '\u00B0';
    elevationText.textContent = v.sunAlt.toFixed(2) + '\u00B0';
    sunriseText.textContent = epochToHHMM(v.sunRiseTs, true) + ' (' + epochToHHMM(v.civilTwilightBeginTs, false) + ')';
    sunsetText.textContent = epochToHHMM(v.sunSetTs, true) + ' (' + epochToHHMM(v.civilTwilightEndTs, false) + ')';
    moonPhaseText.textContent = DivumWXI18N.t(v.moonPhaseName);
    moonRiseSetText.textContent = epochToHHMM(v.moonRiseTs, false) + ' | ' + epochToHHMM(v.moonSetTs, false);
    illumText.textContent = v.luminancePct.toFixed(2) + ' %';
    // ---- Minimal mode: time to sunset (sunrise after dark) in place of the dial ----
    // The bar is today's daylight (or tonight's dark), sunrise to sunset,
    // with now marked.
    if (mmHero){
      var mmDay = v.daylightSeconds || 0, mmNow = nowMs / 1000;
      var mmLo = isDay ? v.sunSetTs - mmDay : v.sunRiseTs - (86400 - mmDay);
      var mmHi = isDay ? v.sunSetTs : v.sunRiseTs;
      mmHero.update({
        value: (days * 24 + hrs) + 'h\u2009' + pad2(mins) + 'm',
        unit: isDay ? DivumWXI18N.t('Sun Set') : DivumWXI18N.t('Sun Rise'),
        sub: (isDay ? DivumWXI18N.t('Sun Set') + ' ' + epochToHHMM(v.sunSetTs, false) : DivumWXI18N.t('Sun Rise') + ' ' + epochToHHMM(v.sunRiseTs, false)) +
             ' \u00B7 ' + DivumWXI18N.t('Daylight') + ' ' + secondsToHHMM(mmDay),
        bar: (typeof v.sunSetTs === 'number' && typeof v.sunRiseTs === 'number') ? {
          bands: [[mmLo, mmHi, isDay ? '#ff7c39' : '#565f67']], lo: mmLo, hi: mmHi, cur: mmNow,
          loText: epochToHHMM(mmLo, false), hiText: epochToHHMM(mmHi, false) } : null,
        bar2: moonLine(v, mmNow)
      });
    }
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  function refresh(){
    fetch(ASTRO_JSON_URL + ((ASTRO_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(alm){
        function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

        lastData = {
          sunRiseTs: alm['almanac.sun.next_rising.unix_epoch.raw'],
          sunSetTs: alm['almanac.sun.next_setting.unix_epoch.raw'],
          sunTransitTs: alm['almanac.sun.next_transit.unix_epoch.raw'],
          sunAz: num(alm['almanac.sun.az'], 0),
          sunAlt: num(alm['almanac.sun.alt'], 0),
          hourSun: num(alm['almanac.sun.hour_angle'], 0),
          hourMoon: num(alm['almanac.moon.hour_angle'], 0),
          moonRiseTs: alm['almanac.moon.next_rising.unix_epoch.raw'],
          moonSetTs: alm['almanac.moon.next_setting.unix_epoch.raw'],
          moonRisings: alm['almanac.moon.risings'],
          moonSettings: alm['almanac.moon.settings'],
          sunRisings: alm['almanac.sun.risings'],
          sunSettings: alm['almanac.sun.settings'],
          moonPhaseName: alm['almanac.moon.phase_name'] || '\u2014',
          moonTilt: num(alm['almanac.moon.parallactic_angle'], 0),
          luminancePct: num(alm['almanac.moon.phase'], 0),
          civilTwilightBeginTs: alm['almanac(horizon=-6).sun.next_rising.unix_epoch.raw'],
          civilTwilightEndTs: alm['almanac(horizon=-6).sun.next_setting.unix_epoch.raw'],
          daylightSeconds: alm['almanac.sun.daylight_seconds']
        };
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
      console.warn('cardSolarDial: refresh failed —', e.message);
      setStatus(false);
    });
  }
  // the countdown at the centre, each second; when one event passes the
  // card is drawn again for the next
  var shown = null;
  setInterval(function(){
    if (!lastData) return;
    var now = Date.now() / 1000, next = nextEvent(lastData, now);
    if ((next ? next[0] : null) !== shown){ renderCard(lastData); return; }
    var c = leftPane.querySelector('.b-count');
    if (c && next) c.textContent = clockCount(next[2] - now);
  }, 1000);
  refresh();
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardSolarDial.js failed:", e);
}

/* ===== cardGeocentric.js ===== */
try {
/*
##############################################################################################
# cardGeocentric.js version 2.1.0
#  2.1.0: Brass and Enamel: the analemma engraved on an enamel plate in a
#         screwed brass frame, today's place marked with a brass sun.
#  2.0.0: the Analemma card. The left of the card is the Skyfield page's
#         analemma: the sun's bearing and altitude at local standard noon,
#         week by week (sky.json's year.analemma, or worked out here until
#         sky.json is written), today's sun ringed. The right shows the
#         sun's passage through the year.
#         The sky-path chart is gone. The card's id is unchanged.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardGeocentric.js (Analemma) =====================
(function(){
  var ASTRO_JSON_URL = './jsondata/almanac.json';
  var SKY_JSON_URL = './jsondata/sky.json';      // the Skyfield page's: its analemma
  var SKY_POLL_MS = 60 * 60 * 1000;
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;
  var DAY = 864e5;

  function T(s){ return DivumWXI18N.t(s); }
  function tz(){ try { return StationTime.getTZ(); } catch (e) { return undefined; } }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: tz(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  // minutes the station's clock is ahead of UTC at that moment
  function offsetMinutes(date){
    var p = stationParts(date);
    return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(date.getTime() / 1000) * 1000) / 60000);
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function rad(x){ return x * Math.PI / 180; }
  function deg(x){ return x * 180 / Math.PI; }

  // ---- the sun (Meeus, as before) ----
  function jc(ms){ return (ms - Date.UTC(2000, 0, 1, 12)) / DAY / 36525; }
  function meanObliquity(t){ return rad(23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60); }
  function eccentricity(t){ return 0.016708634 - t * (0.000042037 + 0.0000001267 * t); }
  function meanAnomaly(t){ return rad(357.52911 + t * (35999.05029 - 0.0001537 * t)); }
  function meanLongitude(t){ var l = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360; return rad(l < 0 ? l + 360 : l); }
  function centre(t){
    var m = meanAnomaly(t);
    return rad(Math.sin(m) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(2 * m) * (0.019993 - 0.000101 * t) + Math.sin(3 * m) * 0.000289);
  }
  function obliquity(t){ return meanObliquity(t) + rad(0.00256 * Math.cos(rad(125.04 - 1934.136 * t))); }
  function apparentLongitude(t){ return meanLongitude(t) + centre(t) - rad(0.00569 + 0.00478 * Math.sin(rad(125.04 - 1934.136 * t))); }
  function declination(t){ return deg(Math.asin(Math.sin(obliquity(t)) * Math.sin(apparentLongitude(t)))); }
  function equationOfTime(t){       // minutes: the sundial ahead of the clock
    var e = eccentricity(t), m = meanAnomaly(t), l = meanLongitude(t), y = Math.tan(obliquity(t) / 2);
    y *= y;
    return 4 * deg(y * Math.sin(2 * l) - 2 * e * Math.sin(m) + 4 * e * y * Math.sin(m) * Math.cos(2 * l)
                   - 0.5 * y * y * Math.sin(4 * l) - 1.25 * e * e * Math.sin(2 * m));
  }
  // The sun at a moment, seen from the station: altitude, and its angle
  // across the sky from the meridian (west positive), both in degrees.
  function seen(ms, lat, lon){
    var t = jc(ms), d = rad(declination(t)), f = rad(lat);
    var minutes = ((ms % DAY) + DAY) % DAY / 60000;
    var h = rad((minutes + equationOfTime(t) + 4 * lon) / 4 - 180);
    var alt = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h));
    var az = Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(f) - Math.tan(d) * Math.cos(f));   // from the south, west positive
    var across = deg(Math.asin(Math.sin(az) * Math.cos(alt)));
    return { alt: deg(alt), x: lat >= 0 ? across : -across, bearing: (deg(az) + 540) % 360 };
  }
  // hours of daylight on a day, sunrise to sunset (0 or 24 where the sun doesn't rise or set)
  function dayLength(ms, lat){
    var d = rad(declination(jc(ms))), f = rad(lat);
    var c = (Math.sin(rad(-0.833)) - Math.sin(f) * Math.sin(d)) / (Math.cos(f) * Math.cos(d));
    return c > 1 ? 0 : c < -1 ? 24 : deg(Math.acos(c)) / 7.5;
  }

  // ---- the card ----
  var mount = document.getElementById('geocentricCard15');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';
  var ink = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;background:transparent;';
  titleBar.style.color = ink;
  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Analemma');
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.appendChild(statusDot); statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel); titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);
  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var p = stationParts(new Date());
    statusTime.textContent = p.hour + ':' + p.minute + ':' + p.second;
  }

  // 60:40, left the analemma, right the readouts
  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
  mount.appendChild(contentWrap);
  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);
  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;';
  contentWrap.appendChild(leftPane);
  var rightPane = document.createElement('div');
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 10px 0 14px;';
  contentWrap.appendChild(rightPane);

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'modalMeeusLive.html';
  cardLink.setAttribute('data-modal', 'Geocentric Live Meeus Calculation');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Live Meeus Calculation');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1600px');
  cardLink.setAttribute('data-modal-height', '1400px');
  cardLink.setAttribute('data-url', 'modalMeeusLive.html');
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
  mount.appendChild(cardLink);

  // readouts, as the Sun & Moon card's
  function row(label){
    var r = document.createElement('div');
    r.style.cssText = 'display:flex;flex-direction:column;justify-content:center;height:21px;box-sizing:border-box;overflow:hidden;border-bottom:1px solid var(--bs-border-color);';
    var l = document.createElement('span');
    l.style.cssText = 'font-size:7px;font-variant-caps:small-caps;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;letter-spacing:.06em;opacity:.85;';
    l.style.color = ink;
    var v = document.createElement('span');
    v.style.cssText = 'font-size:9.5px;font-family:"IBM Plex Mono",ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--bw-accent);';
    v.textContent = '\u2014';
    r.appendChild(l); r.appendChild(v); rightPane.appendChild(r);
    return { label: function(s){ DivumWXI18N.applyLabel(l, s); }, set: function(s){ v.textContent = s; } };
  }
  var rNoon = row(), rHigh = row(), rDec = row(), rEot = row(), rDay = row(), rLon = row(), rNext = row();
  rNoon.label('Solar noon'); rHigh.label('Noon altitude'); rDec.label('Declination');
  rEot.label('Equation of time'); rDay.label('Day length'); rLon.label('Solar longitude');

  function hm(ms){ var p = stationParts(new Date(ms)); return p.hour + ':' + p.minute; }
  function signed(x, digits){ return (x < 0 ? '\u2212' : '+') + Math.abs(x).toFixed(digits); }
  function minSec(minutes){
    var s = Math.round(Math.abs(minutes) * 60);
    return (minutes < 0 ? '\u2212' : '+') + (s < 60 ? s + 's' : Math.floor(s / 60) + 'm ' + pad2(s % 60) + 's');
  }
  function dateText(ms){
    try { return new Date(ms).toLocaleDateString(DivumWXI18N.getLocale(), { timeZone: tz(), day: 'numeric', month: 'short' }); }
    catch (e) { return new Date(ms).toDateString().slice(4, 10); }
  }
  function stationDay(ms){ var p = stationParts(new Date(ms)); return Date.UTC(+p.year, +p.month - 1, +p.day) / DAY; }

  // The year's points, as the Skyfield page draws them: [time, altitude,
  // bearing] at local standard noon (no summer time), week by week.
  var skyYear = null;        // sky.json's { analemma, today } when there is one
  function weeks(year, lat, lon){
    var std = Math.min(offsetMinutes(new Date(Date.UTC(year, 0, 15))), offsetMinutes(new Date(Date.UTC(year, 6, 15))));
    var noon0 = Date.UTC(year, 0, 1, 12) - std * 60000, pts = [];
    for (var w = 0; w < 53; w++){ var ms = noon0 + w * 7 * DAY, q = seen(ms, lat, lon); pts.push([ms / 1000, q.alt, q.bearing]); }
    var p = stationParts(new Date()), ms0 = Date.UTC(+p.year, +p.month - 1, +p.day, 12) - std * 60000, q0 = seen(ms0, lat, lon);
    return { analemma: pts, today: [ms0 / 1000, q0.alt, q0.bearing] };
  }

  var W = 176, H = 175;
  function draw(lat, lon){
    var year = +stationParts(new Date()).year;
    var src = skyYear && skyYear.analemma && skyYear.analemma.length > 50 ? skyYear : weeks(year, lat, lon);
    // in the south the sun is to the north at noon: bearings either side of 0 kept together
    var b = function(v){ return lat < 0 && v > 180 ? v - 360 : v; };
    var pts = src.analemma.map(function(p){ return [p[0], p[1], b(p[2])]; });
    var today = src.today ? [src.today[0], src.today[1], b(src.today[2])] : null;
    var all = pts.concat(today ? [today] : []);
    var L = 31, R = 14, Tp = 17, B = 29;      // inside the brass frame
    var az0 = d3.min(all, function(p){ return p[2]; }) - 3, az1 = d3.max(all, function(p){ return p[2]; }) + 3;
    var al0 = Math.floor((d3.min(all, function(p){ return p[1]; }) - 3) / 10) * 10, al1 = Math.ceil((d3.max(all, function(p){ return p[1]; }) + 3) / 10) * 10;
    var x = d3.scaleLinear().domain([az0, az1]).range([L, W - R]);
    var y = d3.scaleLinear().domain([al0, al1]).range([H - B, Tp]);

    var svg = d3.select(leftPane).selectAll('svg').data([0]).join('svg')
      .attr('viewBox', '0 0 ' + W + ' ' + H).attr('width', '100%').attr('height', '100%').attr('role', 'img');
    svg.selectAll('*').remove();
    // the plate: enamel in a screwed brass frame, the lines and lettering engraved
    var k = DivumWXBrass.partsFor(svg.node());
    svg.append('g').html(DivumWXBrass.plate(k, 1, 1, W - 2, H - 2));
    svg.style('font-family', "'Cormorant Garamond', Georgia, 'Times New Roman', serif").style('font-weight', '600');
    var hexA = function(h, a){ var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; };
    var ink = k.p.ink, faint = k.p.inkSoft, line = hexA(k.p.inkSoft, .4);
    var stepA = al1 - al0 > 60 ? 20 : 10;
    for (var a = al0; a <= al1; a += stepA){
      svg.append('line').attr('x1', L).attr('x2', W - R).attr('y1', y(a)).attr('y2', y(a)).style('stroke', line).style('stroke-width', .5);
      svg.append('text').attr('x', L - 3).attr('y', y(a) + 2).style('text-anchor', 'end').style('font-size', '6px').style('fill', faint).text(a + '\u00B0');
    }
    var span = az1 - az0, step = span > 40 ? 10 : span > 16 ? 5 : 2;
    for (var z = Math.ceil(az0 / step) * step; z <= az1; z += step){
      svg.append('line').attr('x1', x(z)).attr('x2', x(z)).attr('y1', Tp).attr('y2', H - B).style('stroke', line).style('stroke-width', .5);
      svg.append('text').attr('x', x(z)).attr('y', H - B + 8).style('text-anchor', 'middle').style('font-size', '6px').style('fill', faint).text(((z % 360) + 360) % 360 + '\u00B0');
    }
    svg.append('text').attr('x', (L + W - R) / 2).attr('y', H - 10).style('text-anchor', 'middle').style('font-size', '6px').style('fill', faint).text(T('bearing at noon'));

    svg.append('path').attr('d', d3.line().curve(d3.curveCatmullRomClosed).x(function(p){ return x(p[2]); }).y(function(p){ return y(p[1]); })(pts.slice(0, 52)))
      .style('fill', 'none').style('stroke', ink).style('stroke-width', 1.2).style('stroke-linejoin', 'round');
    pts.slice(0, 52).forEach(function(p){
      svg.append('circle').attr('cx', x(p[2])).attr('cy', y(p[1])).attr('r', 1.3).style('fill', k.p.face0).style('stroke', ink).style('stroke-width', .8);
    });
    // month names beside their first week, outwards from the middle
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var cxm = d3.mean(pts, function(p){ return x(p[2]); }), cym = d3.mean(pts, function(p){ return y(p[1]); });
    [0, 2, 5, 8, 10].forEach(function(m){
      var p = pts[Math.min(Math.round(m * 52 / 12 + 1), pts.length - 1)], px = x(p[2]), py = y(p[1]);
      var dx = px - cxm, dy = (py - cym) * 0.35, len = Math.hypot(dx, dy) || 1;
      svg.append('text').attr('x', px + dx / len * 7).attr('y', py + dy / len * 7 + 2)
        .style('text-anchor', Math.abs(dx) < 4 ? 'middle' : dx > 0 ? 'start' : 'end').style('font-size', '6px').style('fill', faint).text(T(MONTHS[m]));
    });
    if (today){
      svg.append('g').html(k.sunRose(x(today[2]), y(today[1]), 8));
      svg.attr('aria-label', T('Analemma') + ': ' + today[1].toFixed(1) + '\u00B0, ' + today[2].toFixed(1) + '\u00B0');
    }
  }

  function readouts(v, lat, lon){
    var now = Date.now(), t = jc(now);
    var noon = typeof v.transit === 'number' ? v.transit * 1000 : null;
    if (noon === null){   // the clock time of the sun on the meridian, near enough
      var mid = Date.UTC(+stationParts(new Date(now)).year, +stationParts(new Date(now)).month - 1, +stationParts(new Date(now)).day);
      noon = mid + (720 - 4 * lon - equationOfTime(t)) * 60000;
    }
    rNoon.set(hm(noon));
    var dec = typeof v.dec === 'number' ? v.dec : declination(t);
    var noonAlt = 90 - Math.abs(lat - dec);
    var span = lat >= 0 ? [90 - lat - 23.44, 90 - lat + 23.44] : [90 + lat - 23.44, 90 + lat + 23.44];
    rHigh.set(noonAlt.toFixed(1) + '\u00B0 (' + Math.max(0, span[0]).toFixed(0) + '\u2013' + Math.min(90, span[1]).toFixed(0) + '\u00B0)');
    var trend = declination(jc(now + DAY)) - declination(jc(now - DAY));
    rDec.set(signed(dec, 2) + '\u00B0 ' + (Math.abs(trend) < 0.004 ? '\u2194' : trend > 0 ? '\u2191' : '\u2193'));
    var eot = equationOfTime(t);
    rEot.set(minSec(eot) + ' ' + T(eot >= 0 ? 'fast' : 'slow'));
    var len = typeof v.daylight === 'number' && v.daylight > 0 ? v.daylight / 3600 : dayLength(now, lat);
    var change = (dayLength(now, lat) - dayLength(now - DAY, lat)) * 60;
    rDay.set(Math.floor(len) + 'h ' + pad2(Math.round((len % 1) * 60) % 60) + 'm ' + minSec(change));
    rLon.set((((deg(apparentLongitude(t)) % 360) + 360) % 360).toFixed(1) + '\u00B0');
    // the next equinox or solstice
    var ev = [v.equinox, v.solstice].filter(function(s){ return typeof s === 'number' && s * 1000 > now - DAY; }).sort()[0];
    if (ev){
      var m = new Date(ev * 1000).getUTCMonth(), north = lat >= 0;
      var names = { 2: north ? 'Spring Equinox' : 'Autumn Equinox', 5: north ? 'Summer Solstice' : 'Winter Solstice',
                    8: north ? 'Autumn Equinox' : 'Spring Equinox', 11: north ? 'Winter Solstice' : 'Summer Solstice' };
      var days = Math.round(stationDay(ev * 1000) - stationDay(now));
      rNext.label(names[m] || 'Next equinox');
      rNext.set(dateText(ev * 1000) + ' \u00B7 ' + (days <= 0 ? T('today') : days === 1 ? T('tomorrow') : days + ' ' + T('days')));
    } else { rNext.label('Next solstice'); rNext.set('\u2014'); }
  }

  var lastData = null, lat = 51.94, lon = -0.88;
  function render(){
    if (!lastData) return;
    try { draw(lat, lon); } catch (e) { console.warn('cardGeocentric: drawing failed --', e.message); }
    readouts(lastData, lat, lon);
  }
  function getJson(url){
    return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  function refresh(){
    Promise.allSettled([getJson(ASTRO_JSON_URL), getJson(ARCHIVE_JSON_URL)]).then(function(res){
      if (res[0].status === 'rejected') console.warn('cardGeocentric: almanac.json fetch failed --', res[0].reason.message);
      if (res[1].status === 'rejected') console.warn('cardGeocentric: archive.json fetch failed --', res[1].reason.message);
      var alm = res[0].status === 'fulfilled' ? res[0].value : {};
      var meta = (res[1].status === 'fulfilled' ? res[1].value : {}).meta || {};
      var num = function(x){ return typeof x === 'number' && !isNaN(x) ? x : null; };
      if (num(meta.latitude) !== null) lat = meta.latitude;
      if (num(meta.longitude) !== null) lon = meta.longitude;
      lastData = { dec: num(alm['almanac.sun.dec']), transit: num(alm['almanac.sun.next_transit.unix_epoch.raw']),
                   daylight: num(alm['almanac.sun.daylight_seconds']),
                   equinox: num(alm['almanac.next_equinox.unix_epoch.raw']), solstice: num(alm['almanac.next_solstice.unix_epoch.raw']) };
      render();
      setStatus(res[0].status === 'fulfilled' && res[1].status === 'fulfilled');
    }).catch(function(e){ console.warn('cardGeocentric: refresh failed --', e.message); setStatus(false); });
  }
  function refreshSky(){
    getJson(SKY_JSON_URL).then(function(d){
      if (d && d.year && Array.isArray(d.year.analemma)){ skyYear = { analemma: d.year.analemma, today: d.analemma_today }; render(); }
    }).catch(function(){ /* not written yet: the card works the points out itself */ });
  }
  refreshSky();
  refresh();
  setInterval(refresh, POLL_MS);
  setInterval(refreshSky, SKY_POLL_MS);
  ['i18nready', 'themechange'].forEach(function(ev){ window.addEventListener(ev, render); });
})();
} catch (e) {
  console.error("cardsBundle: cardGeocentric.js failed:", e);
}

/* ===== cardMoonPhase.js ===== */
try {
/*
##############################################################################################
# cardMoonPhase.js version 1.2.0
#  1.2.0: Brass and Enamel: the moon seen through the arched window of a
#         clock's moon-phase dial (DivumWXBrass.moonDial), the same detailed
#         moon in its real phase and tilt, its name engraved below.
#  1.1.2: the moon's unlit part in the background's colour, as it looks in the sky.
#  1.1.1: the moon disc shared as window.DivumWXMoon.draw (used by the Evapotranspiration card).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardMoonPhase.js =====================
(function(){
  var ASTRO_JSON_URL = './jsondata/almanac.json';
  var POLL_MS = 30 * 1000;
  function toRadians(x){ return x * (Math.PI / 180.0); }
  function toDegrees(x){ return x * (180.0 / Math.PI); }

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }

  function epochToHHMM(ts, withSeconds){
    if (ts == null) return '--:--';
    var opts = { hour: '2-digit', minute: '2-digit', hour12: false };
    if (withSeconds) opts.second = '2-digit';
    try { if (window.StationTime) opts.timeZone = window.StationTime.getTZ(); } catch (e) {}
    return new Date(ts * 1000).toLocaleTimeString(undefined, opts);
  }
  function fmtEpochDate(ts){
    if (ts == null) return null;
    var opts = { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false };
    try { if (window.StationTime) opts.timeZone = window.StationTime.getTZ(); } catch (e) {}
    return new Date(ts * 1000).toLocaleString(undefined, opts);
  }

  var METEOR_EVENTS = [
    { s: [1,1], e: [1,2], t: 'Quadrantids' },
    { s: [1,3], e: [1,4], t: 'Quadrantids peak' },
    { s: [1,5], e: [1,12], t: 'Quadrantids' },
    { s: [4,9], e: [4,20], t: 'Approaching Lyrids' },
    { s: [4,21], e: [4,22], t: 'Lyrids peak' },
    { s: [5,5], e: [5,6], t: 'ETA Aquarids' },
    { s: [7,20], e: [7,27], t: 'Delta Aquarids soon' },
    { s: [7,28], e: [7,29], t: 'Delta Aquarids peak' },
    { s: [8,1], e: [8,10], t: 'Perseids active' },
    { s: [8,11], e: [8,13], t: 'Perseids peak' },
    { s: [8,14], e: [8,18], t: 'Perseids passed' },
    { s: [10,7], e: [10,7], t: 'Draconids peak' },
    { s: [10,20], e: [10,21], t: 'Orionids peak' },
    { s: [11,4], e: [11,5], t: 'South Taurids peak' },
    { s: [11,11], e: [11,11], t: 'North Taurids peak' },
    { s: [11,17], e: [11,18], t: 'Leonids peak' },
    { s: [12,13], e: [12,14], t: 'Geminids peak' },
    { s: [12,17], e: [12,20], t: 'Ursids active' },
    { s: [12,21], e: [12,22], t: 'Ursids peak' },
    { s: [12,23], e: [12,25], t: 'Ursids active' }
  ];
  function currentMeteorShowerKey(now){
    var m = now.getUTCMonth() + 1, d = now.getUTCDate();
    var todayNum = m * 100 + d;
    for (var i = 0; i < METEOR_EVENTS.length; i++){
      var ev = METEOR_EVENTS[i];
      var startNum = ev.s[0] * 100 + ev.s[1], endNum = ev.e[0] * 100 + ev.e[1];
      if (todayNum >= startNum && todayNum <= endNum) return ev.t;
    }
    return 'No Meteor Showers';
  }

  var MOON_TEXTURE_MARKUP =
    '  <!-- moon -->\n' +
    '  <linearGradient id="moonTexB" x1="1327.9395" x2="1156.0339" y1="103.897" y2="398.9926" gradientUnits="userSpaceOnUse" gradientTransform="matrix(.938 0 0 -.938 -679.11 677.625)">\n' +
    '    <stop offset="0" stop-color="#ADADB0"/>\n' +
    '    <stop offset="1" stop-color="#B7B7B9" stop-opacity=".3878"/>\n' +
    '  </linearGradient>\n' +
    '  <linearGradient id="moonTexC" x1="522.8037" x2="333.1784" y1="492.1099" y2="544.0406" gradientUnits="userSpaceOnUse" gradientTransform="matrix(.938 0 0 -.938 28.573 676.39)">\n' +
    '    <stop offset="0" stop-color="#ADADB0"/>\n' +
    '    <stop offset="1" stop-color="#B7B7B9" stop-opacity=".3878"/>\n' +
    '  </linearGradient>\n' +
    '  <radialGradient id="moonTexD" cx="227.7266" cy="351.9722" r="171.9204" gradientTransform="matrix(.96 .1 .172 -1.667 -50.283 919.35)" gradientUnits="userSpaceOnUse">\n' +
    '    <stop offset="0" stop-color="#7D7D7F"/>\n' +
    '    <stop offset="1" stop-color="#515056"/>\n' +
    '  </radialGradient>\n' +
    '  <linearGradient id="moonTexE" x1="325.3955" x2="325.6149" y1="154.312" y2="272.1671" gradientUnits="userSpaceOnUse" gradientTransform="matrix(.973 0 0 -.973 9.094 686.87)">\n' +
    '    <stop offset="0" stop-color="#4A4A4C"/>\n' +
    '    <stop offset="1" stop-color="#626266"/>\n' +
    '  </linearGradient>\n' +
    '  <radialGradient id="moonTexF" cx="680.7578" cy="-76.7183" r="171.9202" gradientTransform="matrix(.798 .387 .112 -.23 10.146 158.745)" gradientUnits="userSpaceOnUse">\n' +
    '    <stop offset="0" stop-color="#7D7D7F"/>\n' +
    '    <stop offset="1" stop-color="#515056"/>\n' +
    '  </radialGradient>\n' +
    '  <radialGradient id="moonTexG" cx="-50.1562" cy="618.5278" r="171.9207" gradientTransform="matrix(.2 -.154 -.285 -.372 654.266 432.98)" gradientUnits="userSpaceOnUse">\n' +
    '    <stop offset="0" stop-color="#8B8B8E"/>\n' +
    '    <stop offset="1" stop-color="#58575D"/>\n' +
    '  </radialGradient>\n' +
    '  <radialGradient id="moonTexH" cx="390.7393" cy="163.7007" r="125.1765" gradientTransform="matrix(1.056 .173 .35 -2.148 -84.647 856.22)" gradientUnits="userSpaceOnUse">\n' +
    '    <stop offset="0" stop-color="#FDFDFE"/>\n' +
    '    <stop offset="1" stop-color="#F1F1F2" stop-opacity=".4694"/>\n' +
    '  </radialGradient>\n' +
    '  <radialGradient id="moonTexI" cx="356.7021" cy="151.3325" r="125.1816" gradientTransform="matrix(.81 .317 .366 -.937 40.5 600.824)" gradientUnits="userSpaceOnUse">\n' +
    '    <stop offset="0" stop-color="#FDFDFE"/>\n' +
    '    <stop offset="1" stop-color="#F1F1F2" stop-opacity=".4694"/>\n' +
    '  </radialGradient>\n' +
    '  <radialGradient id="moonTexJ" cx="1208.7109" cy="115.5049" r="8.3684" gradientTransform="matrix(1.683 -.495 -.513 -1.375 -1589.063 1329.948)" gradientUnits="userSpaceOnUse">\n' +
    '    <stop offset="0" stop-color="#8C8C8C"/>\n' +
    '    <stop offset=".6731" stop-color="#8C8C8C"/>\n' +
    '    <stop offset="1" stop-color="#8C8C8C" stop-opacity="0"/>\n' +
    '  </radialGradient>\n' +
    '  <symbol viewBox="152.555 141.918 512 512" id="moonPhase16HighResMoon">\n' +
    '    <path fill="#D1D1D2" d="M664.555 398.161c.021 139.406-114.577 252.434-255.961 252.455-141.385.021-256.018-112.974-256.039-252.38v-.075c-.021-139.406 114.577-252.434 255.962-252.455 141.385-.021 256.017 112.974 256.038 252.379v.076z"/>\n' +
    '    <path fill="#bfbfc0" d="M168.597 486.176c-20.082-57.297-24.044-122.035 6.608-191.814 1.288-2.931 5.252 7.267 5.252 10.446v13.852c0 5.926.778 7.096 2.77 11.081 1.425 2.85 2.989 5.976 4.618 9.234 1.821 3.642 1.383 5.532 2.771 11.081.808 3.234 1.736 9.014 3.694 12.928 2.506 5.015 2.953 10.524 5.541 15.698 2.216 4.433 5.163 10.496 6.464 15.699 1.333 5.331 3.868 10.506 6.464 15.698 1.956 3.911 2.745 9.209 5.541 12.006 2.386 2.387 4.585 4.378 9.234 5.541 5.752 1.437 14.759 2.761 20.316 5.54 3.705 1.854 9.308 2.807 12.928 4.617 2.73 1.366 5.183 3.977 8.311 5.541 4.618 2.309 7.086 4.315 10.158 7.387 1.53 1.53 6.464 6.187 6.464 9.234v13.852c0 2.195-1.38 12.472 0 13.852 2.093 2.094 3.6 6.973 8.311 4.617 3-1.5 5.586-2.815 8.311-5.54 1.577-1.576 4.765-6.428 8.312-5.541 1.803.451 5.427.81 8.311 3.693 2.378 2.379 4.565 3.644 7.387 6.465 1.742 1.741 4.759 5.149 7.388 6.464 1.313.656 7.841 3.662 8.311 5.54.82 3.28 1.879 8.073-2.77 9.235-4.169 1.041-6.074 1.651-10.158 3.693-2.253 1.126-6.346 3.895-9.235 4.617-4.945 1.235-7.169 1.411-9.234 5.541-1.646 3.293-3.573 4.496-6.463 7.386-2.24 2.24-5.858 4.301-1.848 8.312 2.015 2.014 4.272 4.905 7.388 6.463 3.635 1.818 6.479 3.702 10.157 5.541 2.447 1.224 7.289 2.672 9.235 4.617 4.171 4.171 2.695 4.138-2.771 2.771-4.081-1.021-7.522-2.806-11.081-3.694-4.084-1.021-7.925-.923-12.929-.923-5.016 0-8.831-.923-13.851-.923-5.604 0-10.313-.925-15.699-.925-2.773 0-11.933.711-8.311 5.54 3.343 4.459 4.401 4.618 11.081 4.618 4.693 0 8.284-.026 11.082 2.771 2.469 2.469 3.858 4.947 5.541 8.311 2.022 4.045 4.578 7.309 6.464 11.081 2.179 4.358 3.454 6.226 7.387 10.158 2.38 2.38 6.981 4.025 12.005 2.77 3.081-.77 11.718-4.267 12.928-1.846-1.663-3.326-1.987 7.526-4.618 10.157-3.312 3.312-7.385 1.387-10.157 0-3.151-1.576-7.164-2.196-10.158-3.693-3.771-1.886-5.825-3.837-9.234-5.541-5.386-2.692-4.569-2.961-3.694-6.465 1.582-6.323-.754-3.693-6.463-3.693-5.174 0-8.543.981-12.004 1.848-5.99 1.497-2.391 4.073 0 6.464 5.062 5.062-2.632.069-4.618-.923-3.309-1.655-6.241-4.395-8.311-6.466-3.178-3.177-6.33-4.481-9.234-7.386-2.634-2.635-5.472-4.121-8.311-5.541-3.331-1.666-5.252-4.329-7.388-6.465-1.931-1.931 3.694-3.216 3.694-8.311 0-6.494-.683-7.146-3.694-10.158-2.548-2.547-1.146 7.611-3.693 10.158-.743.743-8.773-4.387-9.234-4.617-3.356-1.678-5.847-3.076-8.312-5.541-2.504-2.503-3.701-6.78-5.541-9.233-2.43-3.24-3.499-5.492-7.387-6.464-1.975-.495-5.276-6.2-6.464-7.388-2.821-2.821-4.086-5.01-6.464-7.388-3.024-3.024-1.259-7.641 0-10.158 1.557-3.113 4.451-5.374 6.464-7.388.061-.06-8.049 2.474-9.234 2.771-5.26 1.315-4.648-1.877-7.388-4.616-2.115-2.116-1.847-7.891-1.847-12.006-.004-3.37-6.479-3.587-9.093-4.242z"/>\n' +
    '    <path fill="url(#moonTexB)" d="M576.838 504.029c-9.562 8.733-1.756 22.77 8.361 25.704-1.598 13.859-17.187 10.598-24.836 18.721-3.89 7.558 25.33 1.455 10.477 9.57-7.657.782-17.566 29.471-8.543 15.504 9.216-1.451 16.391-16.34 25.786-9.395 7.934-2.815 8.692.397 1.978 4.546-6.456 5.635-11.055 20.145-19.595 13.828-6.35 9.193-18.704 14.052-29.735 14.126-8.129 1.425 5.1 13.699-7.391 14.745-12.32 6.354-1.907-15.091 4.695-15.264-.008-9.392 5.42-13.79 14.906-12.991 9.294-13.903 5.078-17.385-3.314-8.411-7.525 7.673-19.243 11.37-29.867 10.586-3.881-9.669-15.718-4.406-21.508-8.927 10.072-10.691 26.336-11.242 38.236-19.22 6.947-3.139 18.778-2.205 14.654-12.9 3.105-6.907 17.028-6.703 17.775-11.057-6.354-.772-10.577-.342-11.255-5.604-10.298 2.208-11.205 10.56-10.12 19.031-5.68 10.438-18.792 5.837-27.822 10.653-11.336 2.043-24.049 3.341-34.53-2.217-7.587-3.538-19.957 7.23-23.89 3.726 7.007-8.155 18.789-5.14 27.583-10.189 9.258-5.513 24.856-18.661 20.254-29.831-13.896-3.216-19.453 16.313-27.848 21.335-6.814-2.657-11.503-7.32-19.168-4.487.881-6.621.637-12.967-8.966-13.163-12.066 4.136-23.757-9.827-10.444-17.254.891-8.533-14.441 1.033-18.305 3.237-15.669 6.247-4.521-15.075.317-20.128.606-10.416 5.156-22.717-.642-32.133-7.066-3.264-20.024-17.791-6.326-20.582 11.374 5.229 27.564-1.464 19.447-15.57-2.184-6.472-9.584-22.555 2.05-22.161 3.226-6.786-6.219-17.833 6.229-21.022 6.538-8.43 12.817-15.92 23.683-18.215 11.085-7.214 18.934-17.523 24.297-29.544 3.148-14.628 21.739-4.051 31.688-3.442 7.279 5.26 2.206 20.046.264 28.191-3.766 10.045-2.905 21.63-.929 31.993 4.699 10.88 15.433 17.625 21.646 27.333 5.179 10.996-1.49 27.187 9.35 34.426 8.952 8.976 15.183 29.978 20.189 41.359 1.335 1.647 20.009 4.67 26.487-4.684 7.785 3.184 13.006 9.909 12.391 10.671-1.797 2.229 8.926 11.505-1 15.49-4.861 1.951-7.351-6.777-11.5-9.335-4.149-2.556-10.942 1.551-12.601 1.609-6.626.23-11.619-.648-12.608 1.342z"/>\n' +
    '    <path fill="#B3B3B5" d="M464.875 363.909c-6.202 3.69-3.985 11.711-4.914 17.616-1.96 6.176-9.018 7.635-14.603 8.768-6.573 1.13-11.548 7.325-18.668 6.037-6.043-.266-12.885.926-17.778-3.541-45.154-49.696-22.15-88.81-17.912-98.714-18.712-36.003 116.302-22.75 100.268 23.291 1.581 5.168.552 10.73.149 15.976-2.874 4.406-8.476 7.001-8.742 12.861-2.344 5.612-15.568 16.747-17.8 17.706z"/>\n' +
    '    <path fill="#FBFBFC" d="M519.357 332.511c-1.146 1.17-3.108 1.21-4.65 1.679-2.924.554-5.896 1.18-8.884 1.041-3.533-.778-5.801-3.909-8.849-5.594-2.075-1.234-4.085.851-4.271 2.879-.172 1.792-1.049 4.529.898 5.62 2.86 1.44 6.107 1.75 9.133 2.687 2.01 1.054.303 3.372-.79 4.472-1.417 1.462-2.985 2.818-4.751 3.838-1.821.399-4.178 1.468-4.021 3.68-.203 1.854 2.06 3.48.967 5.213-1.955 2.942-5.856 4.253-7.045 7.752-.765 1.321.693 2.547 1.52.986 1.038-1.546 1.832-3.377 3.725-4.087 2.173-1.166 4.551-1.876 6.913-2.541 1.447-1.137 1.521-3.208 1.869-4.888.395-2.161.292-4.406.831-6.533 1.206-2.379 4.308-2.668 5.896-4.706 2.043-2.251 4.028-4.708 6.893-5.958 1.772-.553 3.489-1.198 3.743-3.323.288-.74.578-1.479.873-2.217z"/>\n' +
    '    <path fill="url(#moonTexC)" d="M526.698 258.167c3.346-7.127 5.086-10.586 0-15.671-5.218-5.219-11.753 3.792-11.753-7.835 0-4.709 6.694-7.186 7.836-11.753 1.112-4.453-3.51-12.244-5.224-15.671-3.275-6.55-3.338-7.255-7.836-11.753-5.478-5.478 1.062-21.304 4.57-24.813 2.79-2.789-68.9-38.439-164.547-13.711-.981.253-6.351 16.798-7.183 17.63-4.76 4.76-6.901 5.042-5.223 11.753.169.677 23.129-2.54 24.898-2.54 6.53 0 7.778 3.154 14.279 2.54 29.504-2.771 124.634 16.573 133.205 19.589 6.578 2.314 4.602 7.773 2.611 11.753-1.222 2.444-10.007 6.09-11.753 7.835-1.146 1.146 4.485 8.008 2.612 11.753-2.456 4.91-5.804 5.95 0 11.753 4.231 4.232 4.942 7.554 9.141 11.753 2.279 2.277 13.71-2.349 14.367-2.612z"/>\n' +
    '    <path fill="url(#moonTexD)" d="M385.791 330.104c-.23.459 6.591-1.648 7.835-1.959 3.177-.794 4.939-2.143 7.183-3.265 4.573-2.287 1.736-1.306 4.571-1.306 3.112 0 4.379-.924 5.876-3.917 1.102-2.203 3.146-3.799 4.571-5.224 1.33-1.33 3.236-1.952 5.877-2.612 3.797-.95 4.995-.425 7.183-2.612 2.905-2.906-5.906-2.612-7.183-2.612-3.903 0-4.983.997-3.918-3.265.05-.2-8.412-1.287-8.488-1.306-2.63-.658-4.637-3.625-6.53-4.571-2.811-1.406-4.564-2.61-7.183-3.265-3.073-.769-3.353-4.269-3.918-6.529-.838-3.353 2.266-5.292 3.918-6.53 2.613-1.96 3.788-1.764 7.183-2.612 3.691-.923 6.389.512 7.835 1.959 2.013 2.013 5.168 1.944 7.835 2.612 2.141.535 1.18 3.917 5.877 3.917 5.14 0 5.384.814 6.529 1.959.884.884-13.618 5.877-1.958 5.877 3.296 0 2.744 3.917 7.183 3.917 3.146 0 4.431-1.924 7.183-2.612 1.565-.392 2.948-5.263 3.265-6.53.653-2.61 2.597-3.856 3.265-6.529.75-2.999 1.923-4.425 2.612-7.183.727-2.908 2.611-3.593 2.611-7.183 0-3.68.907-5.352 3.266-6.53 2.187-1.094-.586-2.995-1.307-5.876-.873-3.495-1.833-5.373-2.611-8.489-.703-2.811 1.741-5.441 2.611-7.183 1.889-3.775-2.797-4.78-4.57-5.224-1.452-.363-3.777 3.393-5.877 3.918-3.147.786-2.611-3.188-2.611-6.53 0-3.836-1.366-4.601-3.918-5.877-2.229-1.114-4.814 1.959-7.836 1.959-1.961 0-3.426-4.079-4.571-5.224-1.578-1.578-1.987-4.685-2.612-7.183-.897-3.588-3.06-2.612-7.183-2.612-1.074 0-4.483-2.753-6.53-3.265-2.83-.708-5.517-1.379-7.835-1.959-2.601-.65-4.19-1.864-7.183-2.612-2.736-.684-5.946-.636-8.488 0-.727.181-4.01-3.357-4.571-3.918-4.189-4.188-14.1 1.5-16.324 2.612-2.26 1.13-4.964 2.058-7.183 2.612-3.242.811-5.08 2.867-7.183 3.918-2.231 1.116-3.983 2.954-5.224 3.265-.469.118-5.247-2.944-6.53-3.265-3.079-.77-6.388-.653-9.795-.653-3.351 0-4.907 1.474-7.183 2.612-1.938.969-3.109 4.261-3.918 5.876-1.426 2.851-2.612 2.824-2.612 7.183 0 3.062 2.146 3.823 1.306 7.183-.64 2.562-5.796-2.245-6.53-2.612-.235-.118-4.228 4.322-5.224 4.571-2.48.62-2.788 4.622-3.265 6.53-.538 2.15-3.377 4.03-4.571 5.224-2.074 2.075-3.472 3.68-4.57 5.876-1.905 3.809-3.925 1.276-4.571-1.305-.511-2.043 4.014-5.225-1.959-5.225-2.303 0-4.656 2.329-6.53 3.265-3.16 1.58-4.782-2.802-5.224-4.571-.538-2.15 1.863-5.685 2.612-7.183 1.396-2.791 1.148-5.244 1.959-8.489.588-2.351 2.523-2.258 3.265-5.224.852-3.406 5.264.733 2.612-4.571-1.47-2.939 2.447-7.885 3.265-9.794 1.441-3.364 3.427-2.734 6.529-1.959 2.848.712 6.842 0 9.794 0 4.255 0 4.527-1.262 6.53-3.265 1.713-1.712 4.134-3.046 5.877-3.917 3.128-1.564 5.016-.445 7.183-2.612 1.362-1.363 5.441-2.394 7.183-3.265 2.707-1.354 5.006-1.251 7.835-1.959 2.533-.633 5.209-1.625 7.183-2.612 3.235-1.618-4.053-3.788-4.571-3.917-2.773-.693-4.8-1.306-8.488-1.306h-9.795c-3.178 0-5.215 1.302-7.835 2.612-2.403 1.202-4.657 1.817-7.835 2.612-2.743.686-4.543 1.952-7.183 2.612-2.255.563-2.204 3.04-6.53 1.959-1.917-.479-4.553 1.959-7.835 1.959-3.44 0-4.505-1.696-5.224-4.571-.823-3.292 1.945-4.517 2.612-7.183.687-2.745-5.305 1.999-7.836 3.265-2.505 1.253-4.533 2.266-6.529 3.265-2.71 1.355-4.167 2.208-5.877 3.917-3.488 3.488-10.404 7.911-16.324 10.448-2.312.99-3.644 2.801-5.877 3.917-1.985.993-3.269 3.922-4.571 5.224-2.15 2.151-3.407 3.549-4.571 5.877-1.505 3.01 3.818-.929 4.571-1.306 4.707-2.354 2.117 1.148.652 2.612-1.995 1.996-3.542 2.889-5.224 4.571-1.995 1.996-2.889 3.543-4.571 5.224-2.674 2.675-3.933 1.275-5.224-1.306-.111-.223-4.695 5.349-5.224 5.876-1.586 1.586-3.044 4.35-4.571 5.877-2.596 2.596-3.196 4.227.653 3.265 2.295-.573-2.525 3.179-3.265 3.918-2.649 2.649-1.846-.192-5.224.653-1.869.467-4.163 3.509-5.224 4.571-3.274 3.275-1.708 2.962-1.306 4.571.361 1.444 1.59 1.674-1.305 4.571-1.996 1.995-3.543 2.889-5.224 4.571-1.927 1.926-2.858 3.755-3.918 5.876-1.012 2.023-3.677 3.677-5.877 5.877-.829.829 1.831 2.216 1.306 3.265-1.292 2.583-2.191 4.382-3.265 6.53-1.675 3.349 4.453-6.026 6.529-9.142 1.757-2.635 2.919-4.878 4.571-6.53l5.224-5.223c1.241-1.241.132 3.654-.653 5.223-1.247 2.494-2.789 3.62-3.918 5.877-1.146 2.292-3.42 2.923-4.57 5.224-1.218 2.437-3.387 2.855-4.571 5.224-1.729 3.457-2.667 2.393-1.959 5.224.561 2.244 3.536-3.154 4.571-5.224 1.335-2.672 4.234-.613 5.224-4.571.725-2.902 3.522-3.656 4.571-3.918 1.702-.426 2.868 2.187 4.571 2.612 2.274.569-2.611 4.186-2.611 6.53 0 6.09-3.758-2.602-5.225 3.265-.469 1.877-3.01 4.062-3.917 5.877-1.247 2.493-2.789 3.619-3.918 5.876-1.477 2.953-3.265-5.175-3.265-6.529 0-3.6-.289-1.67-2.612.653-1.616 1.617-2.479 4.957-3.265 6.53-1.191 2.384-.528 6.376 0 8.488.919 3.676 3.822 2.333 5.877 1.306 3.273-1.637 1.959 1.371 1.959 5.224 0 4.445-3.308 1.959-6.53 1.959-1.799 0-3.451 4.942-3.918 5.876-1.11 2.222-.743 6.236-1.306 8.489-.865 3.46-2.958 4.811 1.306 5.876 1.483.371 4.059-5.194 4.571-5.876 1.363-1.817 1.306-5.565 1.306-8.489 0-3.055.653 6.086.653 9.142 0 4.138 3.662 1.959 6.53 1.959 2.481 0-.26 6.073 1.959 7.183 3.704 1.852.128 2.548-2.612 3.917-.459.23 2.612 3.287 2.612 4.571 0 5.645-3.918-1.048-3.918 4.571 0 4.444.538 5.109 2.612 7.183 1.995 1.995 2.889 3.542 4.571 5.224 2.514 2.515.5 5.377-.653 6.53-1.282 1.282-3.028-6.17-4.571 0-.422 1.688 0 6.639 0 8.488 0 3.183-1.738 5.434-2.612 7.183-1.084 2.168-3.167 3.723-3.265 3.918-1.035 2.069 3.536 3.154 4.571 5.224 1.668 3.335 4.434 1.443 5.877 0 3.655-3.654 2.612.274 2.612 3.918 0 4.26 1.995 3.936 4.571 5.224 4.671 2.336 3.917 2.293 3.917 10.448 0 2.882 2.269 4.537 3.266 6.53 1.532 3.063 2.902 2.754 1.958 6.529-.679 2.718-1.38 4.926-.653 7.836.67 2.681 2.906 3.559 4.571 5.224 1.927 1.926 6.442.044 7.835-.653 1.196-.599.654-7.244.654-9.142 0-.726 5.22-3.754 5.876-3.918.322-.08 1.306 6.985 1.306 8.489 0 2.527-4.307 1.058-3.266 5.224.637 2.545 3.918.441 3.918 5.876 0 4.908 3.416 1.155 4.571 0 1.629-1.629 5.585-1.813 7.183-2.612 2.33-1.164-2.336-5.428-2.612-6.529-.653-2.61-2.597-3.856-3.266-6.529-.955-3.821 4.751 1.667 5.224 2.611 1.252 2.505 2.502 3.891 5.225 4.571 2.813.703.32-9.164 1.958-2.611 1.149 4.594 7.093 1.677 9.142.652 1.574-.787 3.03-3.474 5.224-4.57.235-.118 5.209 4.236 5.877 4.57 3.053 1.526-1.231 4.421-1.959 5.877-2.066 4.133 34.373 24.394 35.26 23.507 2.65-2.65 4.983-.894 6.529.652 3.992 3.991 4.765 1.354 8.489-1.305.163-.117-5.523.6-3.265-3.919 1.159-2.317.569-7.012 1.306-8.488 1.176-2.353 2.059 3.037 5.55 2.285 2.774-.598 1.959-2.386 1.959-5.224 0-1.66 3.386-.112 4.244-.327 4.518-1.129 2.102-2.212 5.224-.652.629.315 0 8.738 0 9.794 0 2.435-.715 4.822-1.305 7.184-.426 1.703-3.655-.132-5.225.652-1.292.646-1.959-2.755-1.959 3.919 0 2.913-3.265 2.059-3.265 6.528 0 3.056-2.692 1.96-6.53 1.96-1.971 0 .741-4.483-.653-5.878-2.699-2.698-4.777 1.481-5.224 3.266-.985 3.941 25.11 8.747-.653 5.876-3.059 1.529-1.782 4.271-.653 6.531.62 1.238 74.6-51.771 75.092-76.397.062-3.151 1.999-9.756 2.612-9.143 1.371 1.371 8.247.654 10.447.654 3.41 0 6.583-.667 9.142-1.307 4.82-1.205 1.057-2.674-1.306-3.265-3.974-.994-4.913-.342-7.183-2.611-2.123-2.123-.28-1.679 1.958-3.918.067-.067-2.657-2.764 1.959-3.917 3.013-.754 3.265-5.098 3.265-7.836 0-5.41 2.778.985 3.265 1.959.948 1.898 4.456 3.86 5.876 4.571.025.013 3.141-6.281 3.265-6.53 1.089-2.178 1.958-4.95 1.958-7.835 0-3.871-4.722-1.104-6.529-.653-3.412.853-4.571.443-4.571-3.918 0-4.377.47-4.489 1.306-7.835.15-.6 4.486-3.095 5.224-4.571.794-1.589-3.252-.653-6.53-.653-4.407 0-1.046-3.983 1.306-4.571 3.45-.862 6.169.726 8.489 1.306 1.537.385 1.306-2.986 1.306-4.571 0-2.22 4.376 1.844 6.53 1.306 3.693-.924.802-2.864 5.224-.653 2.203 1.101 5.925-1.983 7.183-2.612 2.896-1.448 4.016-2.098 7.183-1.306 2.428.607 4.497 3.191 5.877 4.571 2.521 2.521 2.022 3.576 5.877 2.612 3.579-.895 6.238.743 8.488 1.306 2.369.592 2.511 3.729 5.877 4.571 3.198.8 5.679-.049 8.488.653 5.366 1.341 3.842-1.459 2.612-3.918-.371-.74 3.176-4.87 3.265-5.224.517-2.068-2.63-3.845-1.959-6.53.055-.217 11.74-1.309 3.918-3.265-2.941-.735-6.135-.588-8.489 0-3.683.921-.641 6.542-5.224 1.959-3.294-3.294 1.414-4.761 3.265-5.224 2.058-.515 7.048-.523 1.307-1.959-3.116-.779-4.885-1.62-6.53-3.265-1.12-1.12-3.033-.922-4.57-1.306 1.088-.653 2.176-1.306 3.265-1.959 1.572-.943 2.137-5.401 3.265-6.53 1.721-1.72 4.169 2.674 6.53 3.265 3.848.962 2.05 3.827.652 5.224-2.992 2.992 3.295 4.571 5.224 4.571 2.179 0 3.266 6.786 3.266 0 0-2.426 2.102-5.224 4.57-5.224 3.931 0 3.468-3.105 2.612-6.53-.955-3.818-3.266-2.846-3.266 1.306 0 4.223-2.884 3.265-5.224 3.265-4.073 0-5.045-.591-5.876-3.918-.653-2.612 5.427.755 7.835 1.959 2.508 1.253-1.618-4.074-2.611-4.571-1.247-.623 3.598-2.28 2.611-3.265-1.768-1.768-6.511 2.276-7.183 2.612-3.547 1.773-4.81-.772-7.183-1.959-2.942-1.471-2.747-2.973-6.529-3.918-3.861-.965-4.622 2.162-5.224 4.571-.582 2.327 4.398 1.478.652 5.224-2.914 2.915-4.635-2.023-5.876-3.265-1.835-1.834-5.552-1.306-8.489-1.306-3.997 0-1.733-4.166-1.306-5.877.487-1.947-3.613-4.267-4.57-5.224-2.833-2.833-3.096-1.331-3.919 1.959-.911 3.649-2.578 4.571 2.612 4.571 4.379 0 1.527 4.35.653 5.224-2.771 2.771-5.104-1.546-7.183 2.612-1.716 3.432-4.789.87-2.612 5.224 1.028 2.056-2.337 2.509-.653 5.877 1.313 2.625 2.565 3.73 3.265 6.529 1.333 5.335-1.78 4.808-5.224 6.53-4.123 2.061-3.918-1.038-3.918-4.571 0-3.306.653-5.409.653-9.142 0-4.478-.943-4.317-4.571-5.224-3.375-.843-6.917.521-8.488 1.306-3.436 1.718-2.347 1.765-5.877 0-2.134-1.067-1.306-5.467-1.306-8.489 0-2.692-5.224 1.306-7.835 1.959-3.451.866-6.914-.52-9.788-1.957zm-69.295 91.939c.631 2.355-3.17 3.247-2.96 4.693.104.797.427 1.542.765 2.265-.421 1.237-1.558 1.987-2.42 2.896-1.036.896-2.109 1.943-2.358 3.353-.41 1.865 2.111 9.242 1.495 11.076-.309.61-3.215-4.759-3.654-5.246-.805-.642-1.569-1.487-2.653-1.601-1.452-.345-3.58-.119-5.017-.533-.923-.557-1.767-2.198-1.881-3.187-.14-1.022-.234-2.109.174-3.083.426-.513 1.156-.583 1.775-.502.641-.12.861-1.022.449-1.487-.471-1.225-.812-3.729-.781-5.094.175-1.253 1.18-2.15 2.121-2.891.941-.703 2.154-1.12 2.797-2.162.332-.464.468-1.159 1.084-1.342.693-.021 1.099.657 1.349 1.209.424.886 1.451 3.434 1.587 4.404-.337.554.433 1.363.974.931 1.099-.726 1.693-1.957 2.66-2.823.788-.493 3.026-1.117 4.494-.876z"/>\n' +
    '    <path fill="url(#moonTexE)" d="M260.395 441.698c.234-.118 5.208 4.235 5.876 4.569 3.052 1.526-1.231 4.419-1.959 5.875-2.065 4.133 4.109 3.264 6.529 3.264 4.037 0 2.137 4.51 1.958 5.224-.774 3.096-1.464 4.253 0 7.181 1.394 2.788-.653 4.048-.653 7.835 0 3.659-2.964 3.264-6.528 3.264-4.052 0-5.58-.801-8.487.652-.565.283-2.932 5.863-3.264 6.529-1.096 2.19-4.166 3.061-5.875 3.917-2.501 1.25.365 7.259.653 7.833 1.056 2.114 3.887 2.553 5.223 5.224 1.791 3.581-.462 5.412 1.958 7.833 2.074 2.075 1.688 3.687 5.223 4.571 3.21.802 1.988-.335 5.875-1.308 2.244-.561 2.934 3.588 4.57 5.224.834.834.651 5.872 1.305 7.181 1.638 3.275 5.365-2.044 6.529 2.611.962 3.85 4.459.71 5.875 0 2.219-1.108.849 4.962 1.958 7.182 1.251 2.5 6.104 2.188 2.612-1.306-1.801-1.801 1.994-4.711 2.611-7.182.244-.976-7.228-1.807-7.834-1.958-4.009-1.002-1.763-4.112-.653-5.223 1.952-1.951 5.649 3.466 5.875 3.917.004.009 2.777-4.569 5.222-4.569 4.795 0 3.449-3.08 1.307-5.224-3.977-3.976-.054-3.21 0-3.264 1.077-1.076 3.888 1.362 4.569 0 2.04-4.08 1.958 3.27 1.958 5.224 0 .791 5.385-.939 6.529-.653 4.53 1.132 4.011-.377 4.57-2.612.123-.489-5.552-3.594-5.875-3.917-2.756-2.755-3.917-1.977-3.917-6.527 0-5.112-.782-5.095-3.265-2.612-2.125 2.126-2.757-.798-4.569-2.611-2.117-2.116-3.265 6.209-3.265 0 0-2.661-1.646-5.251-2.611-7.181-1.119-2.237.282-7.658.653-9.14.896-3.581.802-.653 3.917-.653 1.871 0 3.684-4.336 4.57-5.222 2.65-2.65 4.982-.895 6.528.652 3.99 3.99 4.764 1.354 8.487-1.306.163-.116-5.523.601-3.264-3.918 1.158-2.316.568-7.011 1.305-8.486 1.176-2.353 2.058 3.038 5.549 2.286 2.773-.599 1.958-2.387 1.958-5.224 0-1.66 3.386-.111 4.244-.326 4.516-1.13 2.102-2.214 5.222-.652.628.313 0 8.735 0 9.791 0 2.434-.715 4.821-1.306 7.183-.426 1.701-3.653-.132-5.223.652-1.292.646-1.958-2.756-1.958 3.917 0 2.913-3.264 2.059-3.264 6.529 0 3.053-2.692 1.958-6.528 1.958-1.971 0 .74-4.483-.653-5.877-2.7-2.698-4.777 1.479-5.223 3.265-.985 3.941 4.435 3.332-.653 5.876-3.058 1.529-1.781 4.271-.652 6.527.619 1.24 4.479 3.873 5.875 4.571.972.484 2.531 5.796 3.264 6.527.87.871 2.118-.666 3.264 3.917.51 2.04 1.67.803 2.612 4.57 1.192 4.77-3.251 3.265-5.876 3.265-3.627 0-4.067 2.257-5.223 4.569-1.807 3.612.771 5.742-3.917 4.57-2.748-.688-4.348-4.127-1.959.653.919 1.835-2.095 3.779.654 6.527 2.156 2.157 2.083 3.917 5.875 3.917 4.474 0 5.096-.399 6.528-3.265 1.562-3.123 2.214-3.916 6.528-3.916 7.728 0-1.621 1.35-.653 5.222.687 2.746 5.292 1.779 7.181 1.306 2.489-.622-5.725-5.021 1.306-3.264 3.108.777 4.568.001 6.528-1.958 1.836-1.836 3.608-5.223-.653-5.223-2.91 0-5.909.645-8.486 0-2.936-.734-4.725-1.307-8.487-1.307-4.974 0-.309-2.954.653-3.917.985-.985 1.364-2.64 2.611-3.264 1.185-.592 3.325.531 3.917-.652.486-.973-1.556-1.696-2.612-1.959-2.079-.52 4.36 1.096 5.875 2.611 1.231 1.231 3.666.778 5.223 0 1.159-.58 9.7 3.824 11.098 5.223 1.548 1.549 1.954.004 3.917-1.959 1.226-1.225-1.865-4.847-1.306-2.61.64 2.562 6.539.977 7.834.652 2.468-.616 1.599-3.264 6.528-3.264 3.738 0 5.408-.653 9.14-.653 3.631 0 5.936-1.974 8.486-2.61 2.08-.521.468 5.875 2.612 5.875 1.477 0 3.178-5.137 3.917-5.875 3.09-3.091 3.917-.312 3.917 3.264 0 2.272 4.497-.943 6.529-1.959 2.612-1.307.637-5.906 0-7.182-1.771-3.54.759-4.054 3.917-3.264 2.36.59.415-5.46-1.306-7.181-1.466-1.468-5.612-2.22-7.181-2.612-2.936-.733-5.79-.368-1.306-2.611 3.667-1.832 3.036-6.273-.653-8.485-2.059-1.236 1.478-5.568 1.958-6.529 1.387-2.773 2.825-3.478 4.57-5.223 1.994-1.994 3.541-2.889 5.222-4.57 1.871-1.869 1.958-4.801 1.958-7.834 0-2.584.654-5.755.654-9.14 0-.59-4.204 2.756-5.223 3.266-3.071 1.534-4.763 1.534-7.834 0-3.126-1.564-3.777-2.705-4.57-5.877-1.136-4.546.925-5.127 3.917-5.875 2.507-.628 3.642 5.429 3.917 6.528.773 3.091 0-3.976 0-5.875 0-2.685-2.461-4.925-3.264-6.529-1.167-2.334-3.036-3.207-5.875-3.917-3.06-.765-4.101-2.326-5.223-4.569-1.359-2.719-1.305-5.026-1.305-8.487-6.488 3.245-9.544 3.316-16.983 3.316-2.083 0-4.5-9.139-4.922-10.827-.98-3.923-2.953-8.314-2.953-12.796 0-3.464-4.327-7.28-5.906-8.858-3.368-3.369-4.798-3.937-10.827-3.937-4.602 0-5.533 4.549-7.874 6.89-3.25 3.249-6.478 1.306-7.875 6.89-1.043 4.173-3.204 6.409-4.921 9.843-1.992 3.985 2.123 4.058.984 8.613-.994 3.975 6.852 4.582-7.136 13.779-3.575 2.352 4.419 10.188 2.707 12.304-2.538 3.137-4.779 1.022-6.397-2.214-2.023-4.047 3.108-3.027-1.477-3.938-4.045-.803-11.793-6.144-15.256-7.874-4.249-2.125-5.495-2.953-11.812-2.953-5.846 0-10.789 1.458-15.256 3.69-1.315.661-4.526 4.336-2.908 7.659z"/>\n' +
    '    <path fill="#E5E5E6" d="M587.151 321.813c2.188 1.132 4.009 3.036 6.439 3.644 2.619.28 3.914-2.522 5.904-3.663.899 1.126-1.046 3.584-1.17 5.202-.213 1.497-1.714 5.073.726 5.138 2.001-.898 3.566-2.592 4.921-4.275.741-1.779 2.657-3.612 4.273-1.506 1.269 2.16 3.362.856 4.763-.426 1.357-1.244 2.344.13 1.211 1.337-1.173 2.31-3.035 4.479-3.11 7.174-.12 1.528 2.011 3.312 2.016 4.078-1.158-.013-3.521-1.511-3.989-.612 1.423 2.25 3.341 4.19 5.395 5.872 1.08.468 4.525 2.334 1.824 2.934-1.379.656-3.776-.807-4.513.593.477 2.497 2.123 4.572 3.224 6.824.497 1.07 1.704 2.94 1.409 3.603-1.373-.718-3.483-1.476-4.63.012-1.321 1.909-.091 4.48-1.265 6.408-1.766-.479-2.149-3.031-3.112-4.475-1.639-3.155-2.075-7.037-4.878-9.497-2.489-2.54-4.478-5.521-7.025-8.008-2.798-3.002-3.084-7.24-4.308-10.96-1.114-2.972-3.37-5.445-3.939-8.639-.06-.252-.116-.505-.166-.758z"/>\n' +
    '    <path fill="url(#moonTexF)" d="M451.607 273.185c2.959 1.229 5.066-.574 7.836-1.959 2.677-1.338 2.434-3.057 5.877-3.918.793-.198 1.216-8.132 1.306-8.488.909-3.638-.222-5.658 3.265-6.53 2.51-.627 3.64-2.986 5.224-4.571 1.462-1.462 6.592 1.306 8.488 1.306 4.284 0 5.822-.055 7.836 1.959 2.257 2.257 3.923 2.45 7.183 3.265 3.725.931 4.671 2.662 7.183 3.918 2.155 1.077 7.88-.338 9.142-.653 4.3-1.075-2.555-5.848-2.612-5.876-2.396-1.199-4.342-2.384-5.876-3.918-2.651-2.65-2.612-1.649-2.612-3.265 0-.676-7.39-2.07 0-3.918 4.123-1.03 5.528-.348 2.612-3.265-2.479-2.478 5.773.601 5.876.653 3.036 1.518 3.984 2.025 5.877 3.918 1.802 1.801-6.043.333-7.183 2.612-.811 1.622 4.256 4.255 5.224 5.224 3.258 3.257-2.086 4.376 3.918 5.877 1.394.349 4.743-4.744 5.224-5.224 2.923-2.923 3.918-1.596 3.918 1.306 0 2.539-4.407 3.959.653 5.224 3.587.896 3.624 2.479 2.611 6.53-.752 3.011-1.959 4.148-1.959 8.488 0 2.689 2.887 3.987 5.224 4.571 3.608.902 3.879.827 7.183 0 2.543-.635-1.288 5.293-.652 7.835.61 2.443 4.588 3.936 5.876 5.225 2.333 2.331-1.884 4.534-3.265 5.224-3.316 1.658-1.61 4.614-.652 6.53 1.384 2.767 2.728 3.497 3.917 5.876 1.716 3.43 3.421 4.166-1.306 6.53-1.569.784 1.894 3.982.653 5.224-2.766 2.765-3.846 1.449-1.959 5.224.473.945 5.32-.653 7.835-.653 2.434 0-.217 5.006-1.305 7.183-.725 1.449 6.149 0 7.182 0 2.66 0 5.194 3.143 3.918-1.959-.856-3.427-.532-5.465.653-7.835.255-.51 6.852 4.24 7.183 4.571 1.847 1.847 1.168-5.5 0-7.836-1.086-2.172-2.074-5.684-2.611-7.835-1.271-5.081 4.225-1.152 5.224-.653 3.332 1.666 5.876-.411 5.876 4.571 0 2.303-2.611 3.871-2.611 7.183 0 3.1 4.498 1.306 7.183 1.306 3.222 0 3.918 2.492 3.918 5.877 0 2.313-4.663 2.326-5.224 4.57-.199.795 3.581 4.533 3.917 5.877.712 2.848 0 6.842 0 9.794 0 2.752 3.862 3.265 6.53 3.265 2.5 0 5.816 1.455 7.835 1.959 1.284.321-.632 3.597.653 3.918 5.669 1.417 3.951-.133 3.265 2.612-.103.411-1.294 6.952 2.915 6.952 3.025 0 7.319 1.756 9.491 2.842 1.545.772 0 6.829 0 7.183 0 2.771 4.639 3.399 5.877 5.876 1.321 2.643 2.15 4.3 3.265 6.53 1.288 2.576 2.283 4.242 3.918 5.877 2.481 2.481 3.146-1.306 7.183-1.306 2.743 0 3.265 4.274 3.265 5.224 0 2.347-4.221.7-1.959 5.224 1.068 2.136 2.073 5.028 2.612 7.183.733 2.937 1.306 4.726 1.306 8.49 0 3.737.653 5.407.653 9.14 0 3.787-1.307 5.37-1.307 9.143 0 3.815-.689 6.021-1.306 8.488-.845 3.379-1.34 4.639-2.611 7.184-1.281 2.562-2.146 4.29-3.266 6.529-1.306 2.611-2.432 5.47-3.738 8.081-1.332 2.665-2.958 3.422-4.02 5.545-1.021 2.045-1.553 6.641-2.036 8.575-.684 2.732-2.159 4.569-5.224 4.569-1.358 0 .507-8.196-2.612-1.958-1.317 2.636-.317 6.513-1.306 8.488-.903 1.809-4.521 3.239-5.877 3.919-2.507 1.253-4.23 1.873-7.183 2.61-.612.153.653-3.396.653-6.529 0-4.569-2.342-2.837-3.265-6.53-.571-2.282 4.159-4.69 5.224-5.224 2.663-1.332 5.877.277 5.877-3.916 0-5.716 1.726-2.556 2.959-.088.231.463 6.246-3.443 6.246-5.094 0-2.512 4.379-4.26 5.276-6.055 2.188-4.377-8.061-6.287-9.911-4.437-2.726 2.725-2.646 2.922-5.877 1.307-3.021-1.511-1.193-3.727-4.57-4.57-.054-.014-4.678 4.676-5.224 5.224-2.804 2.804-5.203 1.263-3.265-2.612 1.696-3.396.877-3.693-1.307-5.877-2.649-2.65-.826-5.051.653-6.529 2.17-2.171 3.819-2.637 6.529-1.959 1.946.486-2.776 3.02-4.57 3.918-3.95 1.976 5.519 3.265 6.529 3.265 3.116 0 .245-6.938-1.959-9.142-2.243-2.243-2.57-3.306-5.224-.652-.953.952-4.124.858-5.877 2.611-3.124 3.123-5.224-.677-5.224-3.265 0-3.164 2.826-3.972 5.224-4.57 1.805-.451 3.909.644 5.225 1.958 1.636 1.636-2.936-3.588-4.571-5.224-2.342-2.342-2.408-3.102-3.265-6.529-.835-3.341 3.068-3.918 5.877-3.918 2.932 0 2.611 4.369 2.611 7.183 0 4.703 1.13 2.663 1.959-.653.962-3.848-1.028-5.974-1.959-7.836-1.199-2.396-2.804-3.648-3.918-5.877-1.329-2.657 2.707-5.971-1.306-1.958-3.462 3.461-1.737.863-.653-1.307 1.229-2.456 2.21-4.42 3.266-6.53 1.099-2.198 1.996-4.72 2.611-7.183.515-2.061 2.988-4.017 3.918-5.876 1.229-2.459.944-5.808 1.959-7.836 1.598-3.195.41-5.467 3.265-2.612 2.021 2.022 1.822 5.12 1.306 7.183-.885 3.541-.563 4.749 0 5.877 1.14 2.279 1.994-4.711 2.612-7.183.634-2.537.694-6.042 1.306-8.489 1.122-4.489-1.218-5.898-3.918-5.224-1.478.37 0 3.047 0 4.571 0 2.188-4.573-1.631-6.529-.653-1.829.914-2.544 5.087-3.265 6.53-1.389 2.776.015 5.286.652 7.835.465 1.86-1.099 1.72.653 5.224.866 1.732-5.857.019-7.183-1.306-3.884-3.883-1.521 4.142-1.306 4.571 2.878 5.757-2.889 1.683-3.918.653-1.772-1.772-3.854-1.243-5.877-3.265-.778-.778-3.771 2.085-5.876 2.612-3.895.974-2.602-3.22-3.266-5.876-.598-2.389-4.122-3.021-5.224-5.224-2.531-5.062-3.161-.237-2.611 1.958.879 3.517 1.959 4.569.652 7.183-1.874 3.75.211 5.171-5.224 6.53-1.442.361-2.953 5.283-3.265 6.53-.836 3.346-.139 4.672.652 7.836.307 1.224-2.09 5.097-2.611 7.184-1.004 4.015 1.22 5.979 2.611 7.835 2.035 2.713 2.112 4.611 1.307 7.836-.592 2.367 4.941 2.612 7.183 2.612 4.274 0 5.825-.053 7.836 1.958 2.755 2.756-1.039 4.639 3.917 5.877 4.024 1.006 3.697 2.382 4.57 5.876.265 1.056-2.589 5.833-3.264 7.184-1.058 2.114-.209 7.361-.653 9.142-.89 3.559-1.21 4.84-1.959 7.835-.212.852 2.612 4.587 2.612 7.183 0 3.646.057 4.456-1.307 7.183-1.408 2.816-1.094 4.354-4.57 5.224-4.755 1.188-1.387-3.104-.653-4.571 1.435-2.868 1.179-4.715 1.959-7.835.59-2.361-5.441-1.088-6.53-3.265-.026-.055-3.082 3.173-4.569 3.918-1.771.885-3.83-4.481-4.571-5.224-5.919-5.919-4.054-.136-1.959 1.958 2.21 2.211 1.995 4.428 1.306 7.184-.638 2.551-5.323-1.405-7.183-3.266-3.099-3.099-3.534-1.689-.653-4.57 2.223-2.222 4.89-.686 3.919-4.571-.552-2.203-4.326 2.511-6.53 1.96-1.964-.492-5.326-10.466-.653-23.507.738-2.06 5.497-.216 7.453-1.194 2.264-1.132 3.081-1.135 4.953-2.071 3.752-1.875-.671-4.979-.731-5.224-.18-.717-3.728-3.807-4.491-4.57-2.246-2.245-.344-3.885-2.612.652-1.251 2.502-2.623 3.921-5.224 4.571-3.332.832-3.266-3.573-3.266-6.529 0-4.551-1.148-5.721-3.264-7.836-1.696-1.696-4.495 1.45-6.53 1.959-4.388 1.097-3.918-2.439-3.918-5.877 0-2.426.626-5.986 0-8.488-.339-1.357-3.71.653-5.224.653-2.313 0 2.936-3.588 4.57-5.224 2.448-2.447 8.489-3.287 8.489-7.184 0-3.461.016-5.91.652-7.183 1.14-2.279-4.903-1.473-7.183-2.612-2.81-1.405-2.544.517-3.918 3.265-1.247 2.494-4.799-2.84-5.224-3.265-3.476-3.476-1.032-1.959-6.529-1.959-.636 0-2.958.959-5.224-1.306-2.602-2.602-.7-4.559 1.959-5.224 3.853-.962 4.535 3.779 4.57 3.918.618 2.472 1.994-4.711 2.612-7.183.152-.61-5.502-6.904-7.836-4.571-1.547 1.547.325 4.573-.652 6.53-1.14 2.279-2.612-4.635-2.612-7.183 0-2.632-4.231-2.011-3.265-5.877.423-1.689 2.196-3.623 1.306-7.183-.354-1.419 5.524.552 4.571-3.265-.606-2.426-2.596-4.554-3.918-5.876-2.491-2.491-4.011-2.894-3.265-5.877.476-1.902 5.513 2.537 2.611-3.265-1.16-2.32-2.832-4.359-3.918-6.53-1.516-3.032-2.611-2.86-2.611-5.876 0-1.755 3.982.588 5.224-.653 2.521-2.521 2.113-2.956 3.918.653 2.231 4.463 2.611-.219 2.611-3.265 0-3.698 1.733-4.891 3.918-6.529.871-.653 1.843 2.728 2.612 1.959 2.312-2.312 2.71-2.612 5.876-2.612 1.154 0 2.85 4.779 7.183 2.612 2.774-1.387-.191-4.685-.652-6.53-.105-.424-6.058 3.029-6.53 3.265-4.755 2.377-2.784-2.265-1.959-3.917 1.846-3.69-2.561-.503-4.57 0-2.937.734-4.726 1.306-8.488 1.306-2.823 0-4.332-1.899-7.183-2.612-3.526-.881-5.514-1.777-8.489-3.265-2.278-1.14-4.678-2.639-7.183-3.266-2.61-.652-3.856-2.596-6.529-3.264-3.94-.985-.445 2.819.653 3.918 2.825 2.826-2.89 3.265-5.224 3.265-4.664 0-.854-3.817.652-4.571.106-.053-4.598-3.292-5.876-4.571-2.835-2.835-2.239-1.49-3.266 2.612-.506 2.024-4.86-.147-5.876 3.918-.451 1.804-3.42-1.508-5.224-1.959-2.282-.57-1.745 4.132-5.224.652-2.514-2.512-2.695-2.944-3.266-5.223-.694-2.778 5.626 1.306 8.489 1.306 2.62 0-.52-5.492.652-7.836.824-1.647-.514-6.432 0-8.488.277-1.111 3.194-2.982 3.918-5.877.569-2.274-.905-4.216-.653-5.224.295-1.178 2.612-2.85 2.612-7.183 0-3.343-4.168-1.305-7.183-1.305-4.772 0-.793.372-3.265-4.571-1.319-2.655-.44-4.44.658-7.189z"/>\n' +
    '    <path fill="#504F55" d="M643.58 324.117c-2.555-5.11 3.838 10.781 5.224 16.324 1.378 5.514-4.838.779-5.877 0-.261-.196 2.01 6.58 2.612 7.183 2.101 2.101-.919 5.49-1.959 6.529-1.325 1.325-3.097 4.235-3.918 5.877-1.368 2.736-4.453 1.959-7.836 1.959-4.417 0-4.88-2.92-7.183-5.224-2.334-2.334-.521-4.179-3.918-5.877-2.413-1.207-4.3-4.03-5.224-5.876-1.228-2.458-2.762-3.565-3.918-5.877-2.182-4.364-.471-2.521 1.959-1.306 4.965 2.482 1.217-3.444.653-4.571-1.881-3.762-3.844-2.107-1.959-5.877 1.388-2.775 4.352-2.395 0-4.571-2.827-1.414-3.918-2.229-3.918-5.876 0-2.638 2.52-4.479 3.918-5.876 2.271-2.27 2.209-4.821 3.918-6.53 1.979-1.978 4.518-1.959 7.836-1.959 3.987 0 4.859 2.104 7.183 3.264 2.029 1.015 3.243 3.897 4.57 5.225 1.995 1.995 2.236 4.195 3.918 5.876 2.591 2.59 3.253 6.353 6.529 10.447"/>\n' +
    '    <path fill="url(#moonTexG)" d="M519.516 200.053c-3.146.786-1.576 6.641-.652 8.488 1.54 3.08-2.456.528-4.571 0-2.916-.729-3.198-2.302-7.183-1.306-4.358 1.09-5.887-.675-3.917 3.265 1.827 3.655-4.241 1.144-5.225.653-2.042-1.021-4.57-6.288-4.57 0 0 3.211-2.711 3.943-5.224 4.571-4.153 1.038-4.57.434-4.57 5.224 0 4.235-.775 3.53-3.918 1.959-2.669-1.334-4.676-1.169-7.836-1.959-2.892-.723-4.863-1.452-7.183-2.612-2.779-1.39-2.382-3.044-5.877-3.918-2.724-.681-4.562-2.281-6.529-3.265-2.58-1.291-4.104-2.144-6.529-4.571-2.901-2.9-3.603-3.581-1.307-5.876 3.277-3.278-.621-1.967-3.265-1.306-2.416.604-3.746 2.568-6.53 3.265-3.735.933-4.396.047-5.224-3.265-.921-3.686 2.883-3.455-1.959-5.876-2.712-1.357-7.661-1.099-11.1-1.959-3.402-.851-4.875-1.872-7.836-2.612-3.05-.762-5.586-.726-8.488 0-2.768.692-4.472 2.587-7.183 3.265-2.569.643-4.586 2.293-6.53 3.265-2.848 1.424-6.029.25-7.835-.653-3.148-1.575-5.123.276-7.183 1.306-4.158 2.079-2.677.718-.653-1.306 2.171-2.171 2.793-2.331 6.529-3.265 5.133-1.283-2.648-1.306-4.571-1.306-4.083 0-4.866 1.217-7.835 1.959-4.336 1.084-3.628 1.125-5.876 0-1.846-.922 11.158-2.82.653-4.571-3.892-.648-.625-3.946.652-5.223.927-.926-6.041-.653-7.835-.653-5.112 0-5.306-.736-6.53-1.959-.292-.292 8.001-1.306 9.142-1.306 2.866 0 5.644-1.412 7.835-1.959 4.057-1.014.414 3.265 5.877 3.265 1.062 0 3.312-4.094 5.224-4.571 2.22-.555 3.377.788 6.53 0 3.55-.887 5.118.706 7.835-.652 2.019-1.01 3.045-3.481 5.224-4.571 3.583-1.792 1.645 3.967 1.959 5.224.234.939 4.427 2.037 5.224 5.224.569 2.275 4.255-3.18 6.53-2.611 2.243.561 2.667 1.619 6.529.653 2.538-.635 6.041-.694 8.489-1.306 3.268-.817 1.581-4.296 5.224-.653 2.676 2.676-.427 4.357 3.918 6.529 2.458 1.23 5.687 1.422 7.835 1.959 2.739.685 4.359 2.179 6.53 3.265 2.292 1.146 2.923 3.42 5.224 4.57 4.731 2.367 1.524-3.046.652-3.917-3.361-3.362 2.202-4.143 3.918-4.571 2.766-.692 9.907 5.28 12.406 6.53 2.503 1.251 4.997-3.039 5.877-3.918 1.25-1.25 7.382 1.029 8.488 1.306 3.93.982 6.043 1.97 5.224-1.306-.638-2.551 6.545.713 7.183 3.265.294 1.175 7.423.653 9.142.653 1.17 0 4.902 3.43 5.877 3.917 3.139 1.57 3.853 2.024 5.877 0 3.575-3.579 3.917 4.312 3.917 5.222z"/>\n' +
    '    <path fill="#4F4F4F" d="M178.667 405.411c-3.776 1.383-4.851 5.996-4.683 9.612.208 3.231-.166 6.796 1.956 9.521 1.497 2.373 5.271 4.114 7.529 1.762 2.571-3.27 1.581-7.694 1.686-11.538.177-4.073-2.078-8.739-6.488-9.357z"/>\n' +
    '    <path fill="#4D4D53" d="M408.185 202.174c.003 2.074-3.209 3.757-7.176 3.759-3.966.001-7.186-1.678-7.189-3.751v-.008c-.004-2.073 3.208-3.756 7.175-3.758 3.967-.001 7.186 1.677 7.19 3.751v.007z"/>\n' +
    '    <path fill="#5D5C63" d="M417.653 394.637c1.565-2.243 3.097-5.206 3.918-8.488.993-3.972 3.586-1.97 4.571 0 1.499 2.997 1.684 4.15 5.224 3.265 4.379-1.094-1.772-4.804-2.612-5.224-3.53-1.765-2.507-3.37-.653-5.224 2.65-2.65 3.775-1.449 5.877.653.941.941 2.125 6.208 2.612 7.183 1.159 2.318 2.018-4.453 1.306-5.876-1.934-3.868 3.768-3.629 5.224-3.265 4.441 1.11 1.015 9.071.653 9.794-1.602 3.202-2.229 3.379-.653 6.53 1.402 2.805 2.747 3.375 1.959 6.53-.163.652-7.762.653-9.142.653-.47 0-4.862 4.209-5.224 4.571-2.353 2.354-1.773 3.708-5.224 4.571-3.114.778-4.62-2.624-7.183-3.265-2.559-.64-3.265-3.841-3.265-6.529.001-2.541.926-3.067 2.612-5.879z"/>\n' +
    '    <path fill="#5F5E64" d="M558.041 257.514c1.213 1.213 5.117-.106 7.183 1.959 3.274 3.274-2.655 5.561-3.917 5.877-3.73.932-3.638-.747-5.224-3.918-.675-1.349-6.365-1.794-2.613 1.959 3.247 3.247.394 2.612-3.917 2.612-.625 0 3.26 3.913 3.917 4.571.544.543-6.99.422-7.835 0-2.942-1.471-3.789-2.098-4.571-5.223-.935-3.739 3.183-3.96-1.959-6.53-.108-.055.475 4.392-2.611 1.306-3.301-3.301 1.767-5.224-3.265-5.224-3.813 0-1.892 2.32-5.224.653-1.582-.792 4.456-5.109 4.57-5.224.803-.802 7.102-1.592 7.836-1.958 2.27-1.135-3.303-4.067-3.918-6.53-.32-1.284 2.634-.332 3.918-.653 1.53-.382 2.328.369 4.57 2.612 1.612 1.612 1.948-5.889 7.184-.653 1.24 1.241-1.895 3.983-.653 5.224 1.863 1.864 3.364 2.097-1.307 3.265-2.196.548 7.244 5.638 7.836 5.875zm94.027 108.392c2.054-2.053.095 6.436-1.959 8.489-2.147 2.147.594 6.41 1.306 7.835 1.39 2.778.248 6.033-.652 7.835-1.311 2.62-2.077 5.697-2.612 7.836-.743 2.972-1.959 3.562-1.959 7.835 0 2.435 5.224.344 5.224 4.571 0 4.095 3.265.206 3.265-3.265 0-2.498-3.265-4.461-3.265-8.488v-9.794c0-1.669 5.808 3.778 2.612-2.612-1.715-3.429 2.937 1.955 3.265 2.612 1.27 2.538-.653-5.65-.653-8.489 0-1.505 2.808-3.135 1.959-6.529-.099-.392-6.234-7.464-6.531-7.836z"/>\n' +
    '    <path fill="#69686F" d="M595.261 477.564c0-2.92-2.612 5.225-3.918 7.836-1.604 3.205.275 3.17 3.265 3.918 3.848.962 4.017 1.763 2.612 4.57-1.179 2.357-2.906 3.853-3.918 5.877-1.375 2.75-4.011 2.962-5.224 3.266-2.361.59 2.177-4.354 3.265-6.531 1.592-3.182-.99-5.896-1.959-7.835-1.362-2.725-1.523-5.006-.653-8.488 1.652-6.611 6.663-2.39 4.571-5.877-.654-1.089 1.959 1.994 1.959 3.264z"/>\n' +
    '    <path fill="#5F5E64" d="M585.466 233.354c-.255-.424-6.003-3.328-7.183-3.917-1.144-.572-3.067-5.679-3.918-6.53-2.198-2.199-4.492-3.552-6.53-4.571-2.67-1.335-2.63-3.274-5.224-4.571-5.075-2.538-3.97 2.506-3.265 3.918.641 1.279 5.644 2.822 6.53 3.265 3.34 1.67 3.573 2.303 1.306 4.571-2.521 2.521.745 6.061 1.307 7.183 1.511 3.022 1.811 3.77 3.917 5.877 3.467 3.467 3.644.104 2.612-1.959-1.263-2.526-3.309-2.698-4.57-5.224-2.173-4.347 1.433-3.886 3.917-3.265 1.37.342 4.396 3.744 5.224 4.571 1.692 1.692 3.247 1.178 5.877.652zm7.182-.979c-2.573-3.725-8.111-9.917-5.877-.979.27 1.076 4.789.761 5.877.979z"/>\n' +
    '    <path fill="#56555B" d="M262.247 565.715c-.704-2.817-5.891-.66-8.488-1.96-3.769-1.884-2.505 3.039-1.959 5.224.901 3.605 8.309 2.612 9.142 2.612 3.395 0 2.51-2.862 1.305-5.876z"/>\n' +
    '    <path fill="#6B6A71" d="M262.9 552.002c3.769 0 3.265-5.925 3.265-9.794 0-3.806-2.442-3.239-3.265-6.529-.93-3.721 6.977.446 7.183.652 1.546 1.547 4.407-1.185 6.529-.652 2.123.53-1.631 4.572-.653 6.529.85 1.699 8.303-1.261 8.489-1.306 3.542-.887-.713 3.978-1.306 4.57-2.378 2.378.139 4.196 1.306 6.529 1.956 3.911-.689 4.58-3.265 5.224-1.477.369-4.093-4.921-4.571-5.876-1.163-2.328-3.729-3.077-5.224-4.571-2.229-2.229-2.866 1.161-3.917 3.266-.742 1.483-3.032 1.342-4.571 1.958zm31.996-5.223c-1.724 3.446 4.748 4.615 7.183 5.224 2.542.636-.018-5.294-.653-7.836-1.538-6.15-4.346 3.048-6.53 2.612zm20.895-2.612c-.792-3.168 4.916 4.417 7.835 5.876 2.276 1.14-1.245-3.886-2.612-4.569-2.274-1.139-1.847-1.307-5.223-1.307zm6.529 13.712c-4.073-2.036-5.699-1.249-4.57 3.265.794 3.175 6.027.289 7.183 0 2.458-.614 4.875 3.09 6.529 3.918 2.622 1.311 6.575-1.328 7.836-1.959 2.109-1.055-3.273-1.636-5.224-2.611-3.114-1.557-4.209-2.612-7.836-2.612h-3.918zm-49.625 16.325c-3.743 0-3.918-2.488-3.918 4.569 0 3.858 2.969 5.102 3.918 1.308.33-1.324 0-4.962 0-5.877zm-37.872-40.485c.472-1.889-5.224.666-5.224 2.612 0 1.44 5.013 3.486 5.876 3.917 1.957.979-.223-4.383-.652-6.529zm0 16.978c2.538 1.27-3.302-4.646-4.571-7.183-2.686-5.373-3.629 1.806-3.264 3.265.849 3.396.057 3.413-1.959 3.918-3.168.792 6.994 1.679 9.794 0 2.086-1.253-1.055 6.592 1.306 7.183 3.913.977 2.563-4.972-1.306-7.183zm7.182-48.32c1.352.338-2.95 1.912-2.612 3.264.347 1.388 5.691 2.847 6.53 3.266 1.051.525 1.788 7.149 1.959 7.836.51 2.043 3.265 6.548 3.265 1.306 0-3.924-1.428-4.813-2.612-7.184-1.669-3.337-2.389-5.175-6.53-8.488zm-53.543-37.872c-1.088-2.178.904 5.939 3.265 6.529 4.547 1.138-3.305-6.73-3.917-9.795-.593-2.964-3.178-4.396-4.571-7.182-2.304-4.607-6.803-.273-1.306 5.224 2.16 2.161 3.556 2.845 6.529 5.224zm37.219-7.836c1.46 1.46-2.882 4.03-1.958 5.876 1.545 3.093 1.511 4.366-.654 6.53-1.246 1.246 2.515 6.266 3.918.653.954-3.814 1.018-4.428 3.917-5.877.533-.266-3.888-4.958-5.223-7.182z"/>\n' +
    '    <path fill="#56555B" d="M167.893 397.249c-4.482 4.039-1.131 8.02-.652 8.979.544 1.088 2.73-1.263 3.591-2.123.915-.915-.546-4.03-.653-4.245-.699-1.395-.12-1.745-2.286-2.611z"/>\n' +
    '    <path fill="#A8A7AA" d="M462.056 240.537c-1.518 2.611-.041 6.866-3.918 7.836-1.287.321-6.54-2.291-7.183-2.612-3.132-1.565-1.663-3.666-5.877-2.612-2.012.503-1.599 7.048-1.959 8.489-.638 2.551-.62 6.01 0 8.488.47 1.878 3.505 4.158 4.571 5.225 2.202 2.202 3.268 3.933 3.917 6.529.607 2.429.849 6.659 1.307 8.489.102.411-2.908 5.814-3.266 6.53-1.929 3.859-5.366-.796-6.529-1.959-1.931-1.932-3.582-3.182-6.529-3.918-2.478-.619-3.834-3.243-6.53-3.917-3.804-.952-5.259 1.446-5.876 3.917-.996 3.982 2.389 4.349 3.917 5.877 2.65 2.649 2.171 3.705 0 5.876-1.985 1.985-6.119-2.854-6.529-3.264-1.567-1.568-2.167-5.4-2.612-7.183-.571-2.284-4.212-2.253-5.877-3.918-2.302-2.302.159-6.848.653-7.835 1.775-3.55 11.172-.653 14.365-.653 2.314 0 2.501-4.189 4.571-5.224 4.212-2.106 2.012-.653-2.612-.653-2.438 0-5.067 2.083-7.183 2.612-4.303 1.076-1.852-4.786-1.306-5.876 1.801-3.603 1.398-4.479-.653-6.53-1.692-1.693-4.859.581-7.183 0-2.102-.526-4.053-3.399-5.224-4.571-2.177-2.177-4.098-2.792-5.876-4.571-2.739-2.739 2.187-4.685 3.265-5.224 2.394-1.197 5.415-1.306 8.489-1.306 4.002 0 4.571-1.417 4.571-5.224 0-3.572-2.52-3.917 3.265-3.917 2.585 0 4.233 2.528 7.183 3.265.875.219 5.277-1.959 7.835-1.959 3.421 0 5.797-.333 6.53-3.265 1.392-5.567 4.485 2.923 4.57 3.265 1.142 4.566.065 4.636 2.612 7.183 2.439 2.441 4.26-3.327 4.57-4.571.896-3.588 5.721 3.295 5.877 3.918.269 1.075.435 2.175.654 3.263zm-38.827 33.954c0 1.803-1.913 3.266-4.27 3.266s-4.269-1.463-4.269-3.266c0-1.802 1.912-3.265 4.269-3.265s4.27 1.463 4.27 3.265zm17.931-15.508c0 2.073-1.316 3.755-2.938 3.755s-2.938-1.682-2.938-3.755c0-2.072 1.315-3.755 2.938-3.755s2.938 1.683 2.938 3.755z"/>\n' +
    '    <path fill="#959595" stroke="#B9B9B9" stroke-width="1.987" d="M483.612 207.774c-.643 2.992-4.801 4.628-9.286 3.656-4.485-.973-7.602-4.187-6.958-7.179.001-.008.003-.016.005-.024.643-2.992 4.8-4.628 9.286-3.656 4.485.973 7.602 4.186 6.958 7.177-.001.01-.003.018-.005.026z"/>\n' +
    '    <path fill="#A7A7A7" stroke="#CACACA" stroke-width="1.6096" d="M541.854 276.732c-2.979 1.869-7.763-.163-10.686-4.539-2.923-4.375-2.879-9.438.101-11.307.008-.005.016-.01.023-.015 2.979-1.869 7.762.163 10.686 4.538 2.923 4.375 2.878 9.438-.101 11.307-.007.006-.015.011-.023.016z"/>\n' +
    '    <path fill="#959595" stroke="#B9B9B9" stroke-width="3.8944" d="M482.685 228.726c-1.309 1.906-4.542 1.884-7.222-.05-2.679-1.934-3.79-5.046-2.482-6.953.004-.005.008-.01.012-.016 1.309-1.905 4.541-1.884 7.221.051 2.68 1.934 3.791 5.046 2.482 6.952-.005.005-.008.01-.011.016z"/>\n' +
    '    <path fill="#CACACA" d="M636.376 452.772c-2.525-1.176-3.222-6.154-1.556-11.119 1.666-4.966 5.064-8.038 7.59-6.862l.018.009c2.524 1.176 3.222 6.153 1.556 11.119-1.667 4.967-5.064 8.037-7.59 6.861-.006-.002-.012-.005-.018-.008z"/>\n' +
    '    <path fill="#CDCDCD" d="M616.513 501.579c-2.306-1.563-2.198-6.59.238-11.226 2.438-4.637 6.282-7.126 8.588-5.562.005.003.01.006.016.011 2.305 1.563 2.198 6.59-.239 11.226-2.438 4.637-6.281 7.126-8.587 5.562-.007-.004-.011-.008-.016-.011z"/>\n' +
    '    <path fill="#E7E6E8" stroke="#A9A9A9" stroke-width="3.6222" d="M471.494 338.724c0 1.782-1.446 3.227-3.23 3.227s-3.229-1.445-3.229-3.227c0-1.782 1.445-3.227 3.229-3.227s3.23 1.445 3.23 3.227z"/>\n' +
    '    <path fill="#ECECED" d="M475.548 475.469c-.594.866-1.4 1.554-2.127 2.303-1.019 1.037-2.087 2.069-2.792 3.357-.331.615-.566 1.458-.104 2.069.473.497 1.246.445 1.862.324 1.898-.416 3.548-1.994 3.857-3.942.29-1.704-.305-4.522-.696-4.111z"/>\n' +
    '    <path fill="url(#moonTexH)" d="M503.197 524.125c3.516-1.758 5.646-3.484 8.311 0 2.204 4.407-6.242 5.716-9.234 6.464-4.042 1.011-6.655 2.866-10.158 4.617-4.294 2.146 1.714-3.626 3.694-4.617 3.315-1.658 3.871-4.706 7.387-6.464z"/>\n' +
    '    <path fill="#ECECED" d="M535.979 412.85c2.662-1.316 3.336 6.583-.448 8.764-3.374 3.715-10.197 3.712-11.526 9.312-1.56 4.185-3.189 9.195.749 12.688 1.973 4.256 6.633 4.292 10.664 4.752 5.507-1.023 6.696 4.977 9.466 8.354 4.044.244 8.018-12.092 13.259-4.255 3.51 2.524 2.734 10.038-.955 11.315-3.38 1.647-8.065-1.36-9.472 2.588.14 3.537-3.164 9.245-3.046 14.409 2.953 3.326 1.326.8 1.623 5.745 1.534 3.314 4.914 7.646 1.072 8.859-4.023 2.249-5.001 8.725-8.89 11.181-3.266 3.458-7.684 5.468-10.998 8.865-2.616 1.944-8.619 5.188-10.786 2.668 2.554-3.571 6.203-6.232 9.408-9.198 3.537-2.001 6.233-5.109 9.718-7.149 3.269-1.694 6.409-6.514 3.82-9.906-2.853-2.842-8.609-3.208-9.031-8.058-1.72-4.97 3.93-7.988 3.527-12.758.2-2.426-2.192-10.088-3.685-4.281-.312 2.951-3.918 4.858-4.471.85-2.041-4.466-.912-10.565-4.767-14.048-3.901-.643-8.001.842-11.98 1.033-5.144 1.29-6.859 6.745-9.396 10.719-4.928 2.938-4.741-6.681-4.424-9.699.396-3.367-.855-11.975 5.066-8.874 3.473 1.646 10.48 6.905 11.208-.265 1.828-4.962-1.179-9.437-6.37-9.888-5.396-1.465.12-7.737 1.751-10.411 3.024-2.532 3.352-7.377 6.902-9.254 4.311-.866 8.457 1.596 12.701 1.349 2.919-.878 6.386-4.549 9.311-5.407zm-48.806-22.135c-1.656-2.149-8.864-5.655-10.242-5.818-1.914-.125-3.837-.284-5.715-.679-.636.958.022 2.324.136 3.406.511 2.362.813 10.838.177 12.708-.64 1.679-1.164 3.458-1.095 5.269.689 1.439 6.045 5.644 7.636 6.433 1.377.287 1.964-1.34 2.441-2.324.805-1.673 5.2-4.997 6.233-5.732 1.923-1.088 2.177-3.572 2.054-5.559-.098-1.677-1.243-6.988-1.625-7.704zm-14.911 44.299c1.521.286 1.468 2.329 1.138 3.52-.598 2.396-7.362 5.596-7.867 6.679-1.143 3.048-1.6 6.309-1.646 9.551-.096 1.821-6.771 4.893-7.754 3.493-.307-1.657 4.377-10.521 4.588-13.832.408-3.263-1.014-6.334-1.564-9.48-.345-3.726 1.42-7.222 3.144-10.396 1.451-1.126 8.137 7.456 9.961 10.465zm-16.621 45.247c.454-.513.106-1.299-.603-.984-1.773.446-3.404 1.312-5.119 1.932-1.734.624-3.551 1.342-5.429 1.153-.962-.154-1.769-.761-2.618-1.198-1.355-.778-2.729-1.806-3.203-3.368-.264-.883-.54-1.778-.649-2.694.23-.82 1.204-.001 1.665.255 2.354 1.56 4.487 3.521 7.131 4.6 1.15.489 2.42.25 3.631.306 1.73-.002 3.462-.002 5.194-.002z"/>\n' +
    '    <path fill="url(#moonTexI)" d="M373.455 565.217c-4.316-5.397-10.018-14.621-15.699-20.777-7.159-7.098-12.23-15.824-16.479-24.879-4.563-6.491-8.19-18.667-13.455-21.897.493 4.86-6.327 7.824 1.599 10.093 8.236 3.605 4.666 14.505 11.801 18.858 3.832 8.027 8.782 15.603 14.185 22.722 3.734 4.487 14.175 12.303 13.378 15.56-3.523-8.799-13.891-13.574-22.835-13.885-7.023 3.297 7.115 6.92 10.555 5.572 4.524-.016 13.695 8.28 4.371 4.418-5.39 4.113-11.07-4.888-15.561-1.07 1.508 2.783 13.682 4.03 10.583 5.548-3.722.102-12.887-6.322-12.438.22 4.583 2.801 11.945.837 15.332 4.33-2.623 4.032-6.568 3.495-9.951 5.653-.913 6.981 13.314.464 5.872 6.471-8.121 7.939 8.998-.047 8.158.398-4.667 5.515 2.107 3.851 4.154 3.634-3.489 7.554-8.75 13.934-12.962 21.049-4.986 6.107-8.845 13.16-14.775 18.469-2.741 5.896 5.326-2.411 6.81-3.972 8.173-4.972 13.158-13.636 18.123-21.424 2.616-4.497 6.003-10.451 8.85-13.735 4.583 6.507-.388 14.563 1.308 22.51 6.655 4.747-1.721 13.139 1.792 17.423 11.602.562 7.348-12.153 6.991-19.07-1.169-4.422 3.129-8.365 4.655-2.367-.461 4.075 2.629 7.202 2.622 1.39-.144-3.896.439-6.142 1.581-.862 1.078 2.963 7.741 13.989 6.369 4.41.072-4.913-7.769-12.47-1.758-15.862 5.331 3.005 9.539 6.764 4.545 12.511-5.288 2.583 4.499 11.053 7.105 5.371 5.052.93 6.739-3.257 8.421-6.293 5.991 5.275 16.953-.198 20.431-5.247-2.796.368-10.577-3.297-3.191-2.022 3.104 1.261 11.182 2.746 4.858-1.71.83-3.892 10.751.864 14.756.332-.202-5.17-10.871-2.75-7.697-10.43-2.002-4.571-9.768 8.803-9.01-.601-2.658-5.854-5.344 2.594-3.904 5.215-5.221-2.824-4.908 8.758-6.052 1.19 1.559-3.828 5.711-10.9 2.582-14.261-3.253 3.744-10.401 3.083-13.718 1.502 8.132-.117 16.049-2.263 23.785.729 6.614-.073 9.467-4.812 13.354-8.667 5.094.361-2.2-12.731-3.979-5.342-2.277 8.2-9.052 5.462-14.514 2.953-2.063 1.805-10.935 3.871-10.124 1.87 6.525-2.202 15.669-1.415 20.138-5.873-1.257-2.099 4.24-6.322.477-5.848 3.941-5.113 7.074 5.084 10.749-2.155 8.792-2.792 18.548-3.572 26.755-7.573 4.661-4.087 17.271-5.891 17.156-11.707-8.136.648-14.74 10.289-24.09 9.906-8.271 4.286-17.212 8.172-26.747 7.99-3.194.202-12.309.304-4.155-1.848 6.773-.45 16.625.734 20.567-5.996-2.613-5.479-15.197 6.497-16.745.289 6.061-5.329 12.489-9.979 18.676-14.995 4.732-3.267 15.068-7.608 6.969-13.074 4.16-5.981 23.617-4.188 18.102-15.358-9.317-7.55-10.066 9.114-17.48 9.536-3.281-3.068-12.871 1.081-9.853-5.887-6.095-2.11-14.792 9.618-3.614 8.548-.075 4.166 4.531 11.933 7.839 8.251-1.849-6.804 7.676-2.562 1.857 1.445-4.11 2.974-8.808 8.805-13.833 5.026-5.759 2.589-5.865-2.12-2.439-5.144-5.338-2.836-11.563 1.985-11.294-7.315-4.44-.524-13.314 1.189-6.14-5.034 7.572-5.256 8.756-14.642 14.846-21.093 3.974-2.025 6.594-10.055-.321-5.849-4.291 5.386-4.664 18.162-11.975 18.858.365-7.921-6.521 5.819-3.848-2.689 1.883-3.568.389-7.582-1.155-1.804 1.155 6.112-10.096 11.594-5.518 16.134 4.831-.269-3.98 13.463-4.957 3.369-1-2.94-.437-10.446-4.618-4.618-1.328 7.509-8.202 2.664-5.31-3.066-1.424-5.445 4.407-11.603 3.691-15.551-6.803 6.341-5.097-6.776-10.504-4.893-1.978 7.084 10.751 8.551 5.762 16.771-1.917 9.655-2.975-7.609-7.614-.392-6.52 1.278-3.961 13.297-12.632 10.966-1.651-7.29-6.172-3.416-6.364 1.827-4.811.454-5.889-6.859-11.354-2.431-3.701-1.089-6.014-4.104-7.387 1.848-3.561 1.32-10.257-5.184-9.859 3.145.1 6.138 8.746 3.231 8.059 10.194 4.239 2.496 1.05.916.098 2.809 4.674 2.821 11.71 8.532 7.464 14.274-5.745-6.256-13.113-10.939-16.381-19.341-5.85-6.536-6.765-15.819-11.681-22.967-9.508-5.269-3.498-15.064-6.788-23.204-5.078-7.599-11.224 4.387-4.283 7.529 3.955 7.255 7.64 14.141 11.208 21.559 2.156 8.458 7.272 15.512 11.538 22.949 4.81 5.966 11.77 10.53 14.973 17.661-7.019-4.385-10.522-12.279-16.815-17.525-.833-1.891-6.791-11.134-6.224-6.273 4.879 7.839 11.931 13.896 17.221 21.428 1.239 4.169 7.359 6.715 7.009 11.163z"/>\n' +
    '    <path fill="#E3E3E3" fill-opacity=".4464" d="M519.107 237.189c.715 5.257-2.568 10.03-1.281 15.256.03 5.246 1.382 11.216-2.625 15.426-2.794 4.112-3.369 9.062-4.622 13.746-1.248 3.584-2.935 6.991-3.604 10.763-2 4.103-1.861 8.792-3.226 13.099-.713 3.797-.795 7.691-.996 11.54.996 2.47 1.943-3.74 2.55-4.81 1.124-4.575 3.916-8.569 4.741-13.198-.197-4.753 3.559-8.404 4.016-13.083 1.228-3.86 3.346-7.357 4.469-11.259 1.787-4.561 1.316-9.666 2.238-14.44.938-4.766 1.403-9.549 1.653-14.384.89-5.065 1.359-10.184 2.022-15.286 1.395-4.96.965-10.198 2.581-15.092.268-1.716 2.809-8.798.154-4.363-2.094 4.459-3.326 9.315-4.755 14.034-.412 1.262-4.57 6.272-3.315 12.051z"/>\n' +
    '    <path fill="#54535A" d="M379.572 526.432c.003 2.997-3.042 5.428-6.804 5.431s-6.813-2.422-6.817-5.419v-.012c-.004-2.995 3.042-5.427 6.803-5.43 3.761-.003 6.813 2.423 6.818 5.42v.01z"/>\n' +
    '    <path fill="#E7E6E8" stroke="#A9A9A9" stroke-width="3.6222" d="M510.741 397.824c0 1.782-1.447 3.227-3.23 3.227-1.785 0-3.231-1.445-3.231-3.227 0-1.782 1.446-3.227 3.231-3.227 1.783 0 3.23 1.445 3.23 3.227z"/>\n' +
    '    <path fill="#E7E6E8" stroke="#A9A9A9" stroke-width="4.12" d="M529.383 336.877c0 1.782-1.118 3.227-2.497 3.227s-2.496-1.445-2.496-3.227c0-1.782 1.117-3.227 2.496-3.227s2.497 1.445 2.497 3.227z"/>\n' +
    '    <path fill="#959595" stroke="#B9B9B9" stroke-width="3.8944" d="M386.624 289.018c-.025 2.311-2.724 4.087-6.027 3.971-3.302-.118-5.96-2.085-5.935-4.395v-.018c.025-2.31 2.724-4.087 6.026-3.971 3.303.118 5.96 2.085 5.935 4.395.001.006.001.012.001.018z" opacity=".658"/>\n' +
    '    <path fill="#94939A" fill-opacity=".6548" d="M365.321 496.652c0 2.494-1.94 4.517-4.333 4.517s-4.333-2.022-4.333-4.517 1.939-4.516 4.333-4.516 4.333 2.022 4.333 4.516zm-8.773-40.401c0 2.494-1.94 4.517-4.333 4.517s-4.333-2.022-4.333-4.517 1.939-4.516 4.333-4.516 4.333 2.022 4.333 4.516z"/>\n' +
    '    <path fill="#94939A" fill-opacity=".6548" d="M352.854 458.099c0 2.494-1.94 4.517-4.333 4.517-2.393 0-4.333-2.022-4.333-4.517 0-2.494 1.94-4.518 4.333-4.518 2.393.001 4.333 2.024 4.333 4.518zm5.541 33.243c0 2.494-1.94 4.517-4.333 4.517-2.393 0-4.333-2.022-4.333-4.517 0-2.495 1.94-4.516 4.333-4.516 2.393.001 4.333 2.021 4.333 4.516zm-61.871-19.392c.002 2.494-1.936 4.519-4.329 4.521-2.393.002-4.334-2.019-4.336-4.513v-.009c-.003-2.494 1.935-4.518 4.329-4.521 2.393-.002 4.334 2.018 4.337 4.512-.001.004-.001.007-.001.01zm280.096-26.232c.004 2.494-1.932 4.521-4.325 4.525-2.393.005-4.336-2.014-4.341-4.508v-.018c-.004-2.494 1.932-4.52 4.325-4.524 2.393-.004 4.336 2.014 4.341 4.508v.017z"/>\n' +
    '    <path fill="#FBFBFC" d="M186.503 478.218c.336 1.657 2.911 7.126 3.918 9.14 2.586 5.173 4.644-.799 5.224-1.958 1.404-2.809 7.409 4.797 7.835 5.224 2.256 2.256 5.928-.678 7.183-1.306 3.596-1.798 6.671-.725 2.612 1.306-3.13 1.565-2.631 3.88-1.305 6.53 1.324 2.647.993 5.904 1.958 7.835 1.101 2.202-3.293 2.612-5.876 2.612-2.952 0-4.978-2.265-7.183-3.918-1.302-.977-5.648 2.824-6.53 3.266-2.022 1.01-2.432 7.898-3.917 1.958-.461-1.845 3.947-4.253 5.224-4.571 3.885-.971 2.822-3.701-.652-4.57-4.059-1.015-.963-2.956.652-4.571 1.665-1.664-4.212-2.253-5.877-3.918-2.146-2.146-2.512-3.517-3.265-6.529-1.045-4.177 1.162-.718-.001-6.53zm12.406-31.996c-.037-.149 4.555 5.191 5.224 6.529 1.582 3.163 3.224 6.363 3.918 9.142 1.239 4.956-2.463-.504-3.264-1.306-2.799-2.798-4.125-2.509-6.53-1.306-5.555 2.777-1.204-3.367-.653-3.918 2.036-2.035 1.305-5.748 1.305-9.141zm309.007-280.959c53.808 22.229 94.997 60.462 120.806 103.914-7.328.682-12.859-4.829-17.37-10.025-4.231-4.591-3.708-15.087-11.049-15.413-5.378 4.057-.237 10.322 2.389 14.356 3.289 4.571-2.896 9.349-4.617 2.77-3.812-6.331-4.171-14.09-8.613-20.077-3.041-6.467-6.144-13.321-12.685-16.989-5.343-4.146-12.123-6.032-17.863-9.602-7.055-.726 1.502 9.369.023 13.078-3.572 3.954-4.031-11.074-6.256-3.017-.397 2.332-1.587 6.227-1.02 1.282.378-5.264 1.21-11.805 6.831-13.349-.974-8.455-11.815-1.467-15.166-8.363-4.106-4.271-10.546-3.044-14.748-2.38-.239 8.412-7.72-2.375-8.581-5.417-5.144-2.78-10.234-6.616-15.165-9.078-2.229 2.012-13.708 4.459-7.289-.62 2.959-2.251 9.731-6.23 1.975-5.063-6.459-.331-12.93.406-18.438 4.043 2.702-5.091 7.604-10.16 13.997-8.676 5.548.705 14.371 1.143 12.619-7.052.245-1.282-.046-3.044.22-4.322zm-222.751 11.459c48.054-26.008 114.539-42.72 188.796-22.775-6.058 1.171-17.435 8.7-22.853 3.741-4.847-2.704-13.789-1.609-9.842 5.761-4.727 2.558-11.692-5.187-15.875.458-1.48 2.819 6.371 6.957-.949 6.453-7.428 1.681-6.604-9.624-13.896-6.987-8-.567-3.049-9.083 2.776-8.467 4.713-.037 4.647-3.725-.155-3.75-3.809-.835-16.835-4.291-10.54 3.22-2.223 2.466-11.98.75-5.702 5.422 3.29 6.043-9.266 3.78-7.548-1.431-5.156.957-8.095-.94-4.288-4.906-6.471-.418-12.965 1.721-19.523 1.398-8.142 1.355-15.388 6.016-23.712 7.078-11.385-.107.801 12.665-7.663 16.553-5.29 3.269-12.004.393-17.66 2.706-6.664 1.358-13.528 3.116-17.948 8.737-4.112 3.117-15.449 6.67-12.772-2.682.178-2.843-.054-7.702-.646-10.529zM660.76 354.336c-5.235-30.978-17.148-60.346-29.331-80.61-1.081-3.775-9.069-2.529-9.471 1.08-1.463 3.384 4.039 6.424 1.672 9.153-2.737.406-4.576 2.387-1.525 4.358 2.738 2.833 6.504 4.178 9.677 6.376 2.541 1.795 3.982 6.084-.32 6.566-3.365 1.891-2.071 6.982 1.517 7.745 2.953 1.567 6.935 1.06 9.194 3.801 2.176 3.599.13 8.144 2.277 11.794 2.127 3.71 1.418 8.032 2.256 12.054.776 4.569 1.323 9.648 4.999 12.932 2.154 2.702 5.966 3.407 9.055 4.751zm-24.825 154.011c5.346-2.674-7.485 9.43-10.157 14.774-1.835 3.668-3.878 6.647-6.465 9.235-3.132 3.131-3.668 4.604-7.387 6.463-4.653 2.327.302-6.766.923-7.388 2.178-2.177 5.208-5.206 7.388-7.386 2.575-2.576 4.173-5.576 5.541-8.312 1.927-3.855 5.227-5.414 10.157-7.386zm-41.555 26.78c1.658-3.315-4.072 6.652-7.387 8.311-3.84 1.919-5.541 4.759-5.541-2.771 0-3.011 3.856-7.55 5.541-9.235 2.575-2.574 5.575-4.172 8.311-5.54 2.767-1.383.225 6.362-.924 9.235zm18.469-16.622c3.579-1.79-3.646 7.198-4.617 11.081-1.082 4.331-4.674 4.616-9.234 4.616-1.235 0-4.201 7.181-6.464 8.311-5.445 2.724-6.482 5.506-4.617 9.235 2.005 4.009 7.802-3.185 8.312-3.693 2.821-2.821 3.162-5.934 5.54-8.312 2.916-2.914 5.122-5.121 7.388-7.386 1.883-1.883 2.992-7.354 3.693-10.158.297-1.195-.001-2.462-.001-3.694zm-337.773 95.203c71.513 43.37 161.71 49.156 239.937 14.365-5.113-1.547-14.303-4.419-21.348-2.491-6.986.428-9.117 12.522-18.476 8.385-5.576-5.707-14.39-2.368-20.316-6.219-4.028 1.483-8.043 5.667-10.479.864-7.315.277-13.483 5.905-20.471.548-8.878-3.896-10.527 3.889-5.282 6.58-7.601 1.696-16.476-2.413-21.066-8.339 1.176-4.528 1.536-12.32-5.418-9.458.237 6.146-6.003 9.286-9.084 11.509-6.13-7.971-12.492-1.126-17.995 3.249-7.586 1.295-14.452-5.813-22.225-2.103-5.423 2.177-10.456-1.189-9.001-7.157-5.155-.314-17.277-4.928-8.267-10.059-7.488-1.817-15.834-.177-21.977-5.868-2.749-3.061-16.265-5.18-8.413.499 7.091 1.173 11.785 12.778 1.163 10.665-7.72 1.218-14.304-12.095-21.282-4.97zm305.166-201.441c-2.373-.593-5.666-2.42-6.529-5.877-.67-2.677.688-6.017 1.305-8.488.582-2.323-4.858.581-7.183 0-3.106-.777-2.602-3.303-3.917 1.958-.985 3.944.633 5.917-.652 8.489-.701 1.401-4.903 2.944-5.878 3.918-2.819 2.82-.723 5.154.653 6.529.139.14 6.243-3.703 6.53-3.917 2.78-2.086 3.779-1.684 5.223-4.571 1.084-2.167 6.405 4.447 6.53 4.571 2.769 2.768 3.918 2.5 3.918-2.612z"/>\n' +
    '    <path fill="#5F5E64" d="M551.838 202.665c.587-2.025-5.685-6.769-8.815-6.53-3.965.302-.596 4.079 0 4.571 6.393 5.278 9.033 3.047 8.815 1.959z"/>\n' +
    '    <path fill="#98989E" d="M587.922 325.585c.214.853 4.494 3.57 5.541 4.618.953.953 3.546 2.465 5.079 3.232 1.717.858 2.952 2.03 4.155 3.231 1.636 1.637 2.539 3.079 3.694 4.618.956 1.276.923 3.907.923 6.002 0 2.263-1.847 2.746-1.847 5.541 0 1.241 3.393-.742 3.693.462.403 1.611 1.681 3.361 2.309 4.617 1.271 2.54-.041 3.704-1.847 4.155-1.847.462-.039 4.195-1.386 5.542-1.527 1.528-2.389 1.846-5.079 1.846-3.579 0-1.067 2.893 0 3.694 1.635 1.225 1.848 3.043 1.848 4.155 0 3.537-6.742-2.804-6.927-3.232-1.155-2.699-4.133 2.266-4.155 2.309-1.353 2.707-1.944-1.651-1.385-2.77.429-.857 5.535-.692 6.464-.924 1.965-.491-.018-4.191-.924-6.002-.554-1.11 2.491-.763 3.694-.462 1.669.418 1.093-3.4 2.309-4.617 1.759-1.759 1.175-3.694-1.385-3.694-2.958 0-3.601-.549-4.155-2.771-.503-2.008-3.336-1.411-5.079-1.846-2.192-.548-3.532-.993-4.849-2.309-1.469-1.469-2.032-2.129-2.539-4.155-.494-1.979-.969-4.338-1.385-6.002-.698-2.792-.487-3.746-1.386-5.541-1.16-2.321-1.799-2.356 0-4.156 1.812-1.81 2.171-2.48 4.619-5.541z"/>\n' +
    '    <path fill="url(#moonTexJ)" d="M400.12 568.994c2.384 6.351-1.985 13.362-9.76 15.659s-16.009-.988-18.393-7.34c-.004-.012-.009-.023-.013-.035-2.385-6.351 1.985-13.362 9.759-15.66 7.775-2.297 16.01.988 18.394 7.34.004.01.008.024.013.036z" opacity=".5959"/>\n' +
    '    <path fill="#FFF" d="M392.64 571.715c1.175 3.137-.983 6.598-4.821 7.731-3.837 1.133-7.901-.492-9.076-3.629-.002-.005-.004-.011-.006-.015-1.176-3.137.982-6.6 4.82-7.731 3.838-1.133 7.901.491 9.077 3.628.002.007.005.01.006.016z" opacity=".8497"/>\n' +
    '    <path fill="#A8A7AA" fill-opacity=".8671" d="M366.069 322.158c-.101-7.974 2.144-15.792 1.306-23.833-.794-8.732 2.246-17.525.392-26.15-3.447-2.939-2.864 9.408-3.004 12.52 1.808 7.122-3.419 14.418-.05 20.842 2.216 6.096-2.128 14.039-5.705 18.586-10.24.542-2.794-12.763-.994-17.743.141-8.865-1.576-17.525-4.073-25.998-.225-4.173-5.456-16.781-4.401-5.674-.7 7.812 2.601 14.992 3.386 22.619.034 7.83.597 15.996-1.206 23.569-4.315 2.499-17.589-.041-14.093-5.722 9.806-.137-9.788-12.426 2.55-13.517 4.591-1.35 8.656 3.958 8.66-3.862 4.145-11.234-9.304-7.786-14.282-3.765-.887-4.987-.417-15.507-4.072-17.538-4.886 6.749 2.786 13.802.999 21.003-.737 3.133 4.931 6.549-1.324 5.944 1.022 5.643.728 10.97-5.989 12.677-1.973 9.116-11.084 1.424-16.299-.155-2.132-8.894-14.061-1.845-18.235-9.092-2.07-2.94-6.938-3.326-1.922.271 6.105 6.129 16.374 6.998 20.479 15.281-7.084 1.362-13.304-5.708-20.104-7.635-2.443-2.529-16.82-4.788-7.659-.699 7.984 4.779 16.977 7.97 24.228 13.928-2.523 4.07-13.71-.914-19.229-1.771-2.331 1.088 9.356 5.903 12.857 6.549-3.084 1.148-14.691 5.304-6.319 6.012 5.23 1.243 12.796-8.275 15.446-3.25-1.533 4.768-.064 8.5-1.756 12.666 1.465 4.146 14.88 7.849 4.288 8.899-4.387-.437-12.668 2.683-3.947 4.216 5.938-.328 14.508-.256 18.796-1.767-6.475 2.822-13.761 4.573-20.494 6.267-4.075-1.374-15.437-4.762-15.979-1.094 4.734 5.242 15.474 1.583 18.243 6.545-5.087-1.292-16.562-3.791-12.619 5.388-2.24 4.944-3.241 9.644 2.444 12.664.552 7.731 13.596 1.443 10.583 9.245 6.332 1.713 13.163 3.002 15.074 10.86 2.001 2.774 1.182 12.326 6.333 6.184-2.103-6.8-2.342-13.992-6.117-20.251-2.885-6.775 1.982 6.731 4.776 7.294 4.355 5.255 6.086-9.009 10.675-1.71 7.267 2.072-6.516-9.603 2.703-10.311 9.03-1.959 5.874 12.143 5.858 17.656.075 4.156-.144 9.876-5.577 5.346-7.309-2.336-2.103 6.228-6.041 8.826-1.68 6.347 3.607 13.45 8.809 6.546 2.75 7.214 8.295 12.412 14.542 16.293 5.011 4.626 7.007 10.501 4.933 17.075 4.417.285 5.345-7.754 11.027-7.137 3.052-6.285-.052-16.114-6.466-18.593-4.617-4.778 8.564-4.527 6.244-11.335 2.243-3.608.384-16.398-3.596-9.641 3.629 4.937-1.257 12.012-2.773 3.763 3.75-6.366-2.345-9.433-5.396-13.16 2.008-9.299-6.643-15.805-2.412-25.088.514-3.284 5.017 4.59 8.582 2.664 7.105 1.415 14.413.965 21.602 1.639 10.958-.899-5.771-8.514-9.772-7.789-6.451 2.604-13.207.323-18.396-3.808-9.538-5.479 6.425-8.231 10.674-5.043 5.138 1.982 8.301 9.355 12.184 10.359 4.783-4.349 2.034-13.19 8.881-14.702.029-4.161-12.529-8.869-1.787-9.716 7.928-5.463-7.248-6.135-10.589-8.448 1.034-4.571 11.025-9.338 3.633-14.749-5.59-.189-4.217-9.646-9.291-3.646-8.978 5.842-1.004-6.864-1.995-8.671-2.816-1.517-4.926 1.886-7.224 2.867z"/>\n' +
    '    <path fill="#B9B8BA" d="M347.786 338.482c-2.594-3.587-4.685-8.541-9.569-9.346-3.222-1.114-7.298-.535-8.279 3.238-1.469 3.767 5.416 2.5 7.505 3.84 1.777 1.917 4.677 4.635 4.558 7.035-3.301 1.624-6.812 3.212-10.594 3.05-3.709.957-5.428-2.973-6.712-5.66-1.663-3.442-5.334-5.834-5.586-9.906.175-2.566-1.832-8.638-3.936-3.617-1.774 3.098.216 6.314 2.174 8.714 1.981 3.424-4.609 2.916-5.089 5.861-1.692 3.738 1.558 8.062 5.474 8.242 2.031.331 9.141-.182 5.414 2.993-2.109.343-3.77 1.849-.604 2.287 3.204 1.562 10.07-.603 10.026 4.5-2.833 2.681-7.278 4.174-8.196 8.408-1.141 2.345-1.739 7.861 2.466 5.821 2.225-.297 4.1-6.956 3.968-1.924.22 3.356-1.201 7.594 1.715 10.147 2.015.743 5.596-3.708 4.602.835-1.203 2.518-.007 5.191 2.989 3.402 4.245-3.047 3.776 5.618 8.33 4.972 4.489.717 3.286-4.569 1.037-6.366-3.232-.63-4.969-3.314-4.889-6.573-.995-3.276-7.206.615-7.346-3.755.461-2.991 2.152-7.492-2.565-7.653-4.968-1.611 2.33-4.807 4.581-5.176 4.311-.872 9.186 1.527 13.079-1.313 3.555-1.832 6.793-4.991 11.082-4.655 3.079 1.369 6.578 1.161 9.578 2.565 2.193 1.803 3.806 4.736 6.973 4.913 2.049.629 6.736 1.528 4.248-2.037-1.303-3.136-4.521-4.315-7.315-5.718-1.778-1.227-6.668-4.289-1.61-4.056 3.569.98 6.216-.709 5.144-4.577.905-3.85-6.014-4.302-5.807-.642-.563 3.185-2.053 7.24-5.684 7.747-3.914.253-7.921-.377-11.625-1.6-2.141-1.611-5.679-6.542-.819-6.729 2.075-.608 6.959-1.417 3.547-4.175-1.832-2.686-6.145-3.137-6.82-6.608 1.231-3.57-3.101-7.573-4.624-2.74-.696 2.002-.804 4.152-.821 6.256z"/>\n' +
    '    <path fill="#E5E5E6" d="M348.438 346.97c.127-.992-1.024-1.296-1.781-1.01-2.464.577-4.666 2.061-7.213 2.313-1.595-.093-2.924 1.082-3.633 2.413-.715 1.362-1.287 2.877-1.261 4.435.021 1.361 1.103 2.427 2.317 2.874 1.675.635 3.449.959 5.178 1.412 2.701.62 5.518.796 8.269.462 1.403-.165 2.746-.916 3.467-2.155.933-1.396 1.513-3.188.913-4.832-.429-1.254-1.203-2.351-1.819-3.514-1.095-1.17-2.688-1.67-4.126-2.277-.104-.04-.207-.079-.311-.121z"/>\n' +
    '    <path fill="#A8A7AA" fill-opacity=".8671" d="M289.672 345.665c-3.799-9.733-15.49-13.356-7.183-25.466-17.721-2.755-1.496-14.282-12.713-24.162 9.281-.049 14.467 10.352 9.2-4.566 5.449-13.343 13.326 4.724 22.516-6.352 17.876-5.191 3.66-16.425-7.903-8.669-8.802 4.304-24.021-4.397-5.876-5.224 22.587-6.038-3.659-14.676-14.017-13.251-12.466-.04 7.284-29.521-8.037-16.27 5.373 23.653-31.869 10.015-29.53 20.379 12.253 6.314-20.371 14.74-24.16 25.466-7.971 7.404-21.553 21.264-3.266 7.836 15.817-4.687 37.554-37.432 49.523-20.666-8.168 13.179-16.109 27.464-32.458 15.189-10.44 8.039 21.756 7.535 7.026 21.437-1.286 19.069 13.227-16.987 11.026 5.283 4.083-16.801 5.188-3.548 10.203-1.47 18.637-11.022 5.721 10.833-4.784 14.333-23.411 12.521 24.183 16.628 3.173 26.611-2.395 6.775-44.562-.799-18.896 5.885 12.703-1.549 23.514 2.529 5.235 5.536-14.254 19.155 17.762-5.068 17.757 9.878 1.385 11.093 20.118 17.414 11.654.224 3.196-16.694 9.174 5.989 8.757 6.389 5.571-11.527 14.699-24.538 12.753-38.35z"/>\n' +
    '    <path fill="#B9B8BA" d="M287.06 352.847c-1.897.581-3.78 2.149-5.849 1.532-2-.69-.33-3.763-2.394-4.084-1.999-.616-3.666-2.441-3.511-4.63.021-1.633.071-4.693-2.35-4.356-1.796.075-4.31.803-3.78 3.136.094 1.872 1.161 3.632.927 5.514-1.316 1.702-3.72-1.926-4.779.382-.831 1.466-1.611 3.608-3.705 3.324-1.089.221-2.653-.682-3.417-.394 1.203 1.434 2.629 2.683 3.987 3.953.49 2.244-2.683 2.002-4.129 2.407-2.409.479-4.91.177-7.291.777-1.892.314-.597 1.692.641 1.497 3.809.373 7.591-.462 11.281-1.272 1.999.666 1.666 3.35 2.173 5.028.107 1.182.877 2.654 1.206 3.448-.28-2.205 3.487-1.7 3.925-.026.225 1.063 1.277 2.243 1.562.499.456-1.249.743-4.719 2.69-3.13 1.186 1.08 1.289 2.943 2.182 4.068 1.184-1.242 1.34-3.151 1.944-4.723.413-1.855 2.704-1.796 4.191-1.659 1.629-.067 3.747.957 5.077.13-1.184-1.698-3.183-2.626-4.729-3.967-.846-.516-1.517-1.25-.025-1.119 2.537-.271 5.155-.327 7.66-.515-2.453-.738-5.038-1.052-7.581-1.295.493-1.562 2.204-2.568 3.315-3.776.263-.247.537-.482.779-.749z"/>\n' +
    '    <path fill="#F3F3F4" d="M257.677 288.856c-3.461-.382-5.604.107-7.183 3.266-.08.158-5.378 3.418-5.877 3.917-3.365 3.365 1.602.357 2.612-.652 1.34-1.34 6.639-.653 9.142-.653 3.239-.001 2.352-3.26 1.306-5.878z"/>\n' +
    '    <path fill="#E5E5E6" d="M258.33 281.021c.893 0 2.553 6.025-3.265 4.571-2.349-.587-.084-6.361 0-6.53.567-1.135 2.176 1.306 3.265 1.959zM274 355.459c.143-.285-6.709 4.571.653 4.571 3.014 0 .307-2.971-.653-4.571z"/>\n' +
    '    <path fill="#CDCDCD" fill-opacity=".4345" d="M664.555 398.161c0 139.406-114.615 252.417-256 252.417-141.384 0-256-113.011-256-252.417s114.616-252.417 256-252.417c141.384 0 256 113.01 256 252.417z"/>\n' +
    '  </symbol>\n' +
    '';

  var MOON_TEXTURE_SYMBOL_ID = 'moonPhase16HighResMoon';

  function ensureMoonTextureSprite(){
    if (document.getElementById(MOON_TEXTURE_SYMBOL_ID)) return;
    var sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sprite.setAttribute('aria-hidden', 'true');
    sprite.style.position = 'absolute';
    sprite.style.width = '0';
    sprite.style.height = '0';
    sprite.style.overflow = 'hidden';
    var defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = MOON_TEXTURE_MARKUP;
    sprite.appendChild(defs);
    document.body.appendChild(sprite);
  }
  ensureMoonTextureSprite();

  // The moon disc as this card draws it (the textured moon, the unlit part
  // shaded for its phase, tilted as seen), shared with other cards: the
  // Evapotranspiration card's night sky. phasex is almanac.json's
  // almanac.moon.ecliptic_angle, tiltDeg its almanac.moon.parallactic_angle.
  function moonShadowX(phase, angle, radius, centerX){
    var f = Math.cos(phase * Math.PI / 180);
    var cosi = Math.cos(angle * Math.PI / 180);
    var x = f * radius * cosi + centerX;
    if ((phase <= 180 && cosi < 0) || (phase > 180 && cosi > 0)){
      x = radius * cosi + centerX;
    }
    return x;
  }

  // The unlit part of the moon is drawn in the colour behind it (the first
  // ancestor with a background), so the moon looks as it does in the sky:
  // only the lit part shows. Recoloured when the theme changes.
  function backgroundBehind(el){
    for (var n = el; n && n.nodeType === 1; n = n.parentElement){
      var m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(n).backgroundColor || '');
      if (!m) continue;
      var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
      if (p.length < 4 || p[3] > 0) return 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')';
    }
    return 'var(--card-bg, #111834)';
  }
  function recolourMoonShadows(){
    var list = document.querySelectorAll('path.divumwx-moon-shadow');
    for (var i = 0; i < list.length; i++) list[i].style.fill = backgroundBehind(list[i].parentNode);
  }
  if (!window.__divumwxMoonShadowListener){
    window.__divumwxMoonShadowListener = true;
    // again once the theme's colour transitions have finished
    window.addEventListener('themechange', function(){
      requestAnimationFrame(recolourMoonShadows);
      setTimeout(recolourMoonShadows, 450);
    });
  }
  window.DivumWXMoon = {
    draw: function(parent, cx, cy, R, phasex, tiltDeg){
      ensureMoonTextureSprite();
      var g = parent.append('g').attr('transform', 'rotate(' + (tiltDeg || 0) + ',' + cx + ',' + cy + ')');
      var useSize = (1.8 * R) / 0.91;
      g.append('use')
        .attr('xlink:href', '#' + MOON_TEXTURE_SYMBOL_ID)
        .attr('width', useSize).attr('height', useSize)
        .attr('x', cx - useSize / 2).attr('y', cy - useSize / 2);
      var d = 'M';
      for (var i = 0; i <= 360; i += 2){
        var x = moonShadowX(phasex || 0, i, R, cx);
        var y = R * Math.sin(i * Math.PI / 180) + cy;
        d += (i === 0 ? '' : 'L') + x.toFixed(2) + ',' + y.toFixed(2);
      }
      g.append('path').attr('d', d + 'Z').attr('class', 'divumwx-moon-shadow')
        .style('fill', backgroundBehind(parent.node())).style('pointer-events', 'none');
      return g;
    }
  };

  var mount = document.getElementById('moonPhaseCard16');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Current Moonphase');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: moon disc + phase name, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.height = '22px';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    labelEl.style.whiteSpace = 'nowrap';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap';
    valueEl.style.overflow = 'hidden';
    valueEl.style.textOverflow = 'ellipsis';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var riseText        = addChipRow('Moon Rise');
  var setText          = addChipRow('Moon Set');
  var distanceText     = addChipRow('Distance');
  var illumText        = addChipRow('Illumination');
  var fullMoonText     = addChipRow('Next Full Moon');
  var newMoonText      = addChipRow('Next New Moon');
  var meteorText       = addChipRow('Meteor Shower');
  meteorText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'modalCelestial.html';
  cardLink.setAttribute('data-modal', 'Celestial');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Celestial Data \u2013 Radio Aurora | Northern Lights - Meteor Showers - Moon Data');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '720px');
  cardLink.setAttribute('data-url', 'modalCelestial.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  var W = 180, H = 175, cx = 90, cy = 76, R = 56;

  function renderCard(v){
    // the moon-phase dial, the size of the other round instruments
    d3.select(leftPane).selectAll('svg').remove();
    var dialEl = d3.select(leftPane).append('svg').attr('class', 'brass').attr('width', '169.3').attr('height', '169.3')
      .attr('role', 'img').style('display', 'block').node();
    dialEl.setAttribute('aria-label', DivumWXI18N.t(v.phaseName) + ', ' + Math.round(v.luminancePct) + ' %');
    DivumWXBrass.moonDial(dialEl, { name: DivumWXI18N.t(v.phaseName), lit: v.luminancePct,
      draw: function(g, x, y, r){ window.DivumWXMoon.draw(g, x, y, r, v.phasex, v.tiltDeg); } });

    // ---- Right pane: 7 readouts as label/value chip rows ----
    riseText.textContent = v.moonRise;
    setText.textContent = v.moonSet;
    distanceText.textContent = v.distanceKm.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' km';
    illumText.textContent = v.luminancePct.toFixed(2) + ' %';
    fullMoonText.textContent = v.fullMoonLabel;
    newMoonText.textContent = v.newMoonLabel;
    meteorText.textContent = DivumWXI18N.t(v.meteorShower);

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      value: String(Math.round(v.luminancePct)), unit: '%',
      sub: DivumWXI18N.t(v.phaseName),
      bar: { bands: DivumWXMinimal.scales.moon, lo: 0, hi: 100, cur: v.luminancePct,
             loText: DivumWXI18N.t('New Moon'), hiText: DivumWXI18N.t('Full Moon') }
    });
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  function refresh(){
    fetch(ASTRO_JSON_URL + ((ASTRO_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(alm){
        function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }
        var now = stationNow();

        lastData = {
          moonRise: epochToHHMM(alm['almanac.moon.next_rising.unix_epoch.raw'], false),
          moonSet: epochToHHMM(alm['almanac.moon.next_setting.unix_epoch.raw'], false),

          phaseName: alm['almanac.moon.phase_name'] || '--',
          luminancePct: num(alm['almanac.moon.phase'], 0),
          tiltDeg: num(alm['almanac.moon.parallactic_angle'], 0),
          phasex: num(alm['almanac.moon.ecliptic_angle'], 0),

          distanceKm: num(alm['almanac.moon.earth_distance'], 0) * 149597870.7,
          fullMoonLabel: fmtEpochDate(alm['almanac.next_full_moon.unix_epoch.raw']) || '--',
          newMoonLabel: fmtEpochDate(alm['almanac.next_new_moon.unix_epoch.raw']) || '--',

          meteorShower: currentMeteorShowerKey(now)
        };
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
        console.warn('cardMoonPhase: refresh failed --', e.message);
        setStatus(false);
      });
  }
  refresh();
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardMoonPhase.js failed:", e);
}

/* ===== cardLightning.js ===== */
try {
/*
##############################################################################################
# cardLightning.js version 1.3.0
#  1.3.0: Brass and Enamel: a range dial, distance only, as the sensor
#         reports it (DivumWXBrass.rangeDial): the last strike's distance on the
#         needle and in the window, the strikes of the last hour along the scale
#         (older ones fainter, remembered in the browser), and a soft flash with
#         a ring from the centre when a new strike arrives.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardLightning.js =====================
(function(){
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return new Date(Date.UTC(+p.year, months.indexOf(p.month), +p.day, +p.hour, +p.minute, +p.second));
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function ordinalSuffix(day){
    if (day % 10 === 1 && day !== 11) return 'st';
    if (day % 10 === 2 && day !== 12) return 'nd';
    if (day % 10 === 3 && day !== 13) return 'rd';
    return 'th';
  }
  function dateLabelFor(epochMs){
    if (!epochMs) return '\u2014';
    var p = stationParts(new Date(epochMs));
    return (+p.day) + ordinalSuffix(+p.day) + ' ' + p.month + ' ' + p.hour + ':' + p.minute;
  }

  var mount = document.getElementById('lightningCard17');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Lightning');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: bolt graphic, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label, opts){
    var wrap = opts && opts.wrap;
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.boxSizing = 'border-box';
    row.style.borderBottom = '1px solid var(--bs-border-color)';
    if (wrap) {
      row.style.minHeight = '20px';
      row.style.padding = '2px 0';
    } else {
      row.style.height = '20px';
      row.style.overflow = 'hidden';
    }

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    if (wrap) {
      valueEl.style.whiteSpace = 'normal';
      valueEl.style.wordBreak = 'break-word';
      valueEl.style.lineHeight = '1.25';
    } else {
      valueEl.style.whiteSpace = 'nowrap';
      valueEl.style.overflow = 'hidden';
      valueEl.style.textOverflow = 'ellipsis';
    }
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var currentText   = addChipRow('Current');
  var todayText      = addChipRow('Today');
  var hourText        = addChipRow('Last Hour');
  var yearText          = addChipRow(String(stationNow().getUTCFullYear()) + ' Total');
  var alltimeText        = addChipRow('All-Time Total');
  var lastDetectedText     = addChipRow('Last Detected', { wrap: true });
  var lastDistanceText      = addChipRow('Last Distance');
  lastDistanceText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=lightning&embed=1';
  cardLink.setAttribute('data-modal', 'Lightning');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Lightning Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=lightning&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  // ---- the brass range dial ----
  leftPane.style.display = 'flex'; leftPane.style.alignItems = 'center'; leftPane.style.justifyContent = 'center';
  var dialEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dialEl.setAttribute('class', 'brass');
  dialEl.setAttribute('width', '169.3'); dialEl.setAttribute('height', '169.3');
  dialEl.setAttribute('role', 'img');
  dialEl.style.display = 'block';
  leftPane.appendChild(dialEl);
  // The sensor gives only the last strike, so the strikes of the last hour
  // are the ones this browser has seen arrive.
  var LOG_KEY = 'divumwxLightningLog', LOG_MS = 3600 * 1000;
  var strikeLog = [];
  try { strikeLog = JSON.parse(localStorage.getItem(LOG_KEY) || '[]') || []; } catch (e) {}
  var prevTime = null, prevDay = null, shownKm = null;
  function noteStrike(v){
    var fresh = prevTime !== null && (v.lastTime !== prevTime || v.dayStrikes > prevDay);
    if (v.lastTime && v.lastDistance >= 0 && !strikeLog.some(function(s){ return s.t === v.lastTime; })) strikeLog.push({ t: v.lastTime, km: v.lastDistance });
    var now = Date.now();
    strikeLog = strikeLog.filter(function(s){ return now - s.t < LOG_MS; }).slice(-12);
    try { localStorage.setItem(LOG_KEY, JSON.stringify(strikeLog)); } catch (e) {}
    prevTime = v.lastTime; prevDay = v.dayStrikes;
    v.fresh = fresh;
  }
  // the scale in the dashboard's distance unit: 40 km, 25 mi or 20 NM
  function scale(){
    var u = distUnitNow;
    return u === 'mi' ? { f: 0.621371, max: 25, major: 5, minor: 1, unit: 'mi' }
      : u === 'nm' ? { f: 0.539957, max: 20, major: 5, minor: 1, unit: 'NM' }
      : { f: 1, max: 40, major: 10, minor: 2, unit: 'km' };
  }

  // ---- Distance units: data arrives in km; show it in the dashboard's unit ----
  function distUnit(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key] && SYSTEMS[key].dist) return SYSTEMS[key].dist;
    } catch (e) {}
    return 'km';
  }
  var distUnitNow = distUnit();
  function fmtDistKm(km){
    var u = distUnitNow;
    var v = u === 'mi' ? km * 0.621371 : u === 'nm' ? km * 0.539957 : km;
    return v.toFixed(1) + ' ' + (u === 'nm' ? 'NM' : u === 'mi' ? 'mi' : 'km');
  }

  function renderCard(v){
    var sc = scale(), today = v.dayStrikes > 0, now = Date.now();
    var dial = window.DivumWXBrass && DivumWXBrass.rangeDial ? DivumWXBrass.rangeDial(dialEl, {
      max: sc.max, major: sc.major, minor: sc.minor, unit: sc.unit,
      bands: [[0, 10 * sc.f, '#D9645E'], [10 * sc.f, 20 * sc.f, '#E0955A'], [20 * sc.f, sc.max, '#5F8FD9']],
      strikes: strikeLog.map(function(s){ return { v: s.km * sc.f, age: (now - s.t) / LOG_MS }; }),
      value: today ? v.lastDistance * sc.f : null,
      text: today ? (v.lastDistance * sc.f).toFixed(v.lastDistance * sc.f < 10 ? 1 : 0) + ' ' + sc.unit : '\u2014',
      sub: v.dayStrikes.toLocaleString() + ' ' + DivumWXI18N.t('Today'),
      from: shownKm === null ? null : shownKm * sc.f
    }) : null;
    shownKm = today ? v.lastDistance : null;
    dialEl.setAttribute('aria-label', DivumWXI18N.t('Last Distance') + ' ' + (today ? fmtDistKm(v.lastDistance) : '\u2014') + ', ' + v.dayStrikes + ' ' + DivumWXI18N.t('Today'));
    if (dial && v.fresh) { dial.flash(); v.fresh = false; }

    // ---- Right pane: 7 readouts as label/value chip rows ----
    currentText.textContent = v.currentStrikes.toLocaleString();
    todayText.textContent = v.dayStrikes.toLocaleString();
    hourText.textContent = v.hourStrikes.toLocaleString();
    yearText.textContent = v.yearStrikes.toLocaleString();
    alltimeText.textContent = v.alltimeStrikes.toLocaleString();
    lastDetectedText.textContent = v.lastDetected;
    lastDistanceText.textContent = fmtDistKm(v.lastDistance);

    // ---- Minimal mode: the hero value in place of the graphic ----
    // the bar: how far off the last strike was (only while there are strikes today)
    if (mmHero) mmHero.update({
      value: v.dayStrikes.toLocaleString(), unit: DivumWXI18N.t('Today'),
      sub: v.lastDetected + ' \u00B7 ' + fmtDistKm(v.lastDistance),
      bar: v.dayStrikes > 0 ? { bands: DivumWXMinimal.scales.strikeKm, lo: 0, hi: Math.max(40, v.lastDistance), cur: v.lastDistance,
             loText: fmtDistKm(0), hiText: fmtDistKm(Math.max(40, v.lastDistance)) } : null,
      spark: { series: 'lightCountHourly', kind: 'bars' }
    });
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  window.addEventListener('unitsystemchange', function(e){
    var cfg = e.detail && e.detail.config;
    distUnitNow = (cfg && cfg.dist) || distUnit();
    if (lastData) renderCard(lastData);
  });
  window.addEventListener('storage', function(e){
    if (e.key === 'dashboardUnitSystem') { distUnitNow = distUnit(); if (lastData) renderCard(lastData); }
  });
  function refresh(){
    fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(arch){
        var l = arch.lightning || {};
        function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

        lastData = {
          currentStrikes: num(l.current_strike_count, 0),
          dayStrikes: num(l.day_strike_count, 0),
          hourStrikes: num(l.hour_strike_count, 0),
          yearStrikes: num(l.year_strike_count, 0),
          alltimeStrikes: num(l.alltime_strike_count, 0),
          lastDetected: dateLabelFor(num(l.last_time, 0)),
          lastDistance: num(l.last_distance, 0),
          lastTime: num(l.last_time, 0),
          year: stationNow().getUTCFullYear()
        };
        noteStrike(lastData);
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
        console.warn('cardLightning: refresh failed --', e.message);
        setStatus(false);
      });
  }
  refresh();
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardLightning.js failed:", e);
}
/* ===== cardBoltekLightning.js ===== */
try {
/*
##############################################################################################
# cardBoltekLightning.js version 1.3.0
#  1.3.0: Brass and Enamel: a storm compass (DivumWXBrass.stormCompass): the
#         strikes of the last two hours plotted by bearing and distance on range
#         rings, older ones fainter, a steel needle on the last strike's bearing,
#         and a soft flash when a new strike arrives.
#  Copyright (C) 2026 Ian Millard, Mike Isaac
#  GPLv3
##############################################################################################
*/

// ===================== cardBoltekLightning.js =====================
// Boltek lightning detector card: the same readouts as the Lightning card,
// plus the bearing of the last strike, from jsondata/boltek.json. That file
// is written by user.divumwx_boltek.BoltekLightningService from NSD Bridge's
// NSDRealtime.json or NexStorm's ngxarchive.json (or supplied ready-made)
// and the Boltek database it keeps. Distances arrive in km.
// Clicking the card opens modalBoltekLightning.html (chart & records from
// the Boltek database).
(function(){
  var BOLTEK_JSON_URL = './jsondata/boltek.json';
  var POLL_MS = 15 * 1000;

  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return new Date(Date.UTC(+p.year, months.indexOf(p.month), +p.day, +p.hour, +p.minute, +p.second));
  }
  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function ordinalSuffix(day){
    if (day % 10 === 1 && day !== 11) return 'st';
    if (day % 10 === 2 && day !== 12) return 'nd';
    if (day % 10 === 3 && day !== 13) return 'rd';
    return 'th';
  }
  var COMPASS = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  function bearingLabel(deg){
    if (typeof deg !== 'number' || isNaN(deg)) return '\u2014';
    var d = ((deg % 360) + 360) % 360;
    return Math.round(d) + '\u00b0 ' + COMPASS[Math.round(d / 22.5) % 16];
  }
  function dateLabelFor(epochMs){
    if (!epochMs) return '\u2014';
    var p = stationParts(new Date(epochMs));
    return (+p.day) + ordinalSuffix(+p.day) + ' ' + p.month + ' ' + p.hour + ':' + p.minute;
  }

  var mount = document.getElementById('boltekLightningCard27');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Boltek Lightning');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';
  // Above the whole-card link, so hovering the dot shows why it's red.
  statusWrap.style.position = 'relative';
  statusWrap.style.zIndex = '2';
  statusWrap.style.cursor = 'help';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: bolt graphic, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label, opts){
    var wrap = opts && opts.wrap;
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.boxSizing = 'border-box';
    row.style.borderBottom = '1px solid var(--bs-border-color)';
    if (wrap) {
      row.style.minHeight = '20px';
      row.style.padding = '2px 0';
    } else {
      row.style.height = '20px';
      row.style.overflow = 'hidden';
    }

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    if (wrap) {
      valueEl.style.whiteSpace = 'normal';
      valueEl.style.wordBreak = 'break-word';
      valueEl.style.lineHeight = '1.25';
    } else {
      valueEl.style.whiteSpace = 'nowrap';
      valueEl.style.overflow = 'hidden';
      valueEl.style.textOverflow = 'ellipsis';
    }
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var currentText   = addChipRow('Current');
  var todayText      = addChipRow('Today');
  var hourText        = addChipRow('Last Hour');
  var yearText          = addChipRow(String(stationNow().getUTCFullYear()) + ' Total');
  var alltimeText        = addChipRow('All-Time Total');
  var lastDetectedText     = addChipRow('Last Detected', { wrap: true });
  var lastDistanceText      = addChipRow('Last Distance');
  var bearingText            = addChipRow('Bearing');
  bearingText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'modalBoltekLightning.html';
  cardLink.setAttribute('data-modal', 'Boltek Lightning');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Boltek Lightning Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '820px');
  cardLink.setAttribute('data-url', 'modalBoltekLightning.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  // ---- the brass storm compass ----
  leftPane.style.display = 'flex'; leftPane.style.alignItems = 'center'; leftPane.style.justifyContent = 'center';
  var dialEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dialEl.setAttribute('class', 'brass');
  dialEl.setAttribute('width', '169.3'); dialEl.setAttribute('height', '169.3');
  dialEl.setAttribute('role', 'img');
  dialEl.style.display = 'block';
  leftPane.appendChild(dialEl);
  var MAP_S = 2 * 3600, prevNewest = null, shownBearing = null;
  // a new strike: the newest in recent_strikes wasn't there at the last poll
  function noteStrike(v){
    var newest = v.strikes.reduce(function(m, st){ return st.t > m ? st.t : m; }, 0);
    v.fresh = prevNewest !== null && newest > prevNewest;
    prevNewest = newest;
  }
  // the outer ring: the next round distance past the furthest strike shown
  function outerKm(v){
    var far = v.strikes.reduce(function(m, st){ return st.km > m ? st.km : m; }, v.lastDistance || 0);
    var steps = [25, 50, 75, 100, 150, 200, 300, 500, 1000];
    for (var i = 0; i < steps.length; i++) if (far <= steps[i]) return steps[i];
    return steps[steps.length - 1];
  }

  // ---- Distance units: data arrives in km; show it in the dashboard's unit ----
  function distUnit(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key] && SYSTEMS[key].dist) return SYSTEMS[key].dist;
    } catch (e) {}
    return 'km';
  }
  var distUnitNow = distUnit();
  function fmtDistKm(km){
    var u = distUnitNow;
    var v = u === 'mi' ? km * 0.621371 : u === 'nm' ? km * 0.539957 : km;
    return v.toFixed(1) + ' ' + (u === 'nm' ? 'NM' : u === 'mi' ? 'mi' : 'km');
  }

  function renderCard(v){
    var max = outerKm(v), nowS = Date.now() / 1000;
    var f = distUnitNow === 'mi' ? 0.621371 : distUnitNow === 'nm' ? 0.539957 : 1;
    var dial = window.DivumWXBrass && DivumWXBrass.stormCompass ? DivumWXBrass.stormCompass(dialEl, {
      max: max,
      rings: [.25, .5, .75, 1].map(function(q){ return [max * q, String(Math.round(max * q * f))]; }),
      strikes: v.strikes.map(function(st){ return { km: st.km, bng: st.bng, age: (nowS - st.t) / MAP_S }; }),
      deg: typeof v.bearing === 'number' && !isNaN(v.bearing) ? v.bearing : null,
      from: shownBearing,
      text: bearingLabel(v.bearing)
    }) : null;
    shownBearing = typeof v.bearing === 'number' && !isNaN(v.bearing) ? v.bearing : null;
    dialEl.setAttribute('aria-label', DivumWXI18N.t('Bearing') + ' ' + bearingLabel(v.bearing) + ', ' + DivumWXI18N.t('Last Distance') + ' ' + (v.lastDistance === null ? '\u2014' : fmtDistKm(v.lastDistance)));
    if (dial && v.fresh) { dial.flash(); v.fresh = false; }

    // ---- Right pane: 8 readouts as label/value chip rows ----
    currentText.textContent = v.current === null ? '\u2014' : v.current.toLocaleString() + ' /min';
    todayText.textContent = v.dayStrikes.toLocaleString();
    hourText.textContent = v.hourStrikes === null ? '\u2014' : v.hourStrikes.toLocaleString();
    yearText.textContent = v.yearStrikes.toLocaleString();
    alltimeText.textContent = v.alltimeStrikes.toLocaleString();
    lastDetectedText.textContent = v.lastDetected;
    lastDistanceText.textContent = v.lastDistance === null ? '\u2014' : fmtDistKm(v.lastDistance);
    bearingText.textContent = bearingLabel(v.bearing);

    // ---- Minimal mode: the hero value in place of the graphic ----
    // the bar: how far off the last strike was (only while there are strikes today)
    var mmFar = v.lastDistance === null ? 100 : Math.max(100, v.lastDistance);
    if (mmHero) mmHero.update({
      value: v.dayStrikes.toLocaleString(), unit: DivumWXI18N.t('Today'),
      sub: v.lastDetected + (v.lastDistance === null ? '' : ' \u00B7 ' + fmtDistKm(v.lastDistance) + ' ' + bearingLabel(v.bearing)),
      bar: (v.dayStrikes > 0 && v.lastDistance !== null) ? { bands: DivumWXMinimal.scales.strikeKm, lo: 0, hi: mmFar, cur: v.lastDistance,
             loText: fmtDistKm(0), hiText: fmtDistKm(mmFar) } : null
    });
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  window.addEventListener('unitsystemchange', function(e){
    var cfg = e.detail && e.detail.config;
    distUnitNow = (cfg && cfg.dist) || distUnit();
    if (lastData) renderCard(lastData);
  });
  window.addEventListener('storage', function(e){
    if (e.key === 'dashboardUnitSystem') { distUnitNow = distUnit(); if (lastData) renderCard(lastData); }
  });
  function refresh(){
    fetch(BOLTEK_JSON_URL + '?_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(b){
        var rt = b.realtime || {};
        var t = b.totals || {};
        function num(x){ return (typeof x === 'number' && !isNaN(x)) ? x : null; }
        function count(x){ var n = num(x); return n === null ? 0 : n; }

        // Today: NexStorm's own StrikeCount, the day total Boltek itself shows,
        // while the file is from today (station time) -- a file NexStorm
        // stopped writing yesterday would carry yesterday's count over.
        // Otherwise DivumWX's own count of today's listed strikes.
        function stationDay(ms){
          return new Intl.DateTimeFormat('en-CA', { timeZone: StationTime.getTZ(),
            year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
        }
        var fileTime = num(rt.file_time) || num(b.file_time);
        var nexstormToday = (num(rt.strike_count) !== null && fileTime && stationDay(fileTime * 1000) === stationDay(Date.now()))
          ? num(rt.strike_count) : null;

        lastData = {
          current: num(rt.strikes_per_minute),     // strikes in the last minute
          dayStrikes: nexstormToday !== null ? nexstormToday : count(t.today),
          // NexStorm's own last-60-minutes count if the file has one,
          // else the Boltek database's
          hourStrikes: num(rt.strikes_60min) !== null ? num(rt.strikes_60min) : num(t.last_hour),
          yearStrikes: count(t.year),
          alltimeStrikes: count(t.alltime),
          lastDetected: dateLabelFor(num(rt.last_strike_time) ? rt.last_strike_time * 1000 : 0),
          lastDistance: num(rt.last_distance_km),
          bearing: num(rt.last_bearing),
          // [time s, km, bearing, lat, lon, type]: the last two hours' strikes
          strikes: (Array.isArray(rt.recent_strikes) ? rt.recent_strikes : []).map(function(a){
            return { t: num(a[0]), km: num(a[1]), bng: num(a[2]) };
          }).filter(function(st){ return st.t !== null && Date.now() / 1000 - st.t < MAP_S; }),
          year: stationNow().getUTCFullYear()
        };
        noteStrike(lastData);
        renderCard(lastData);
        // Green only while boltek.json's source is updating; red when it's missing
        // or hasn't changed for a while (see stale_after in [BoltekLightning]).
        setStatus(!b.stale);
        statusWrap.title = b.error || (b.stale ? 'No recent lightning data' : 'Receiving lightning data');
      }).catch(function(e){
        console.warn('cardBoltekLightning: refresh failed --', e.message);
        setStatus(false);
        statusWrap.title = "Can't load jsondata/boltek.json (" + e.message + ')';
      });
  }
  refresh();
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardBoltekLightning.js failed:", e);
}

/* ===== cardPollen.js ===== */
try {
/*
##############################################################################################
# cardPollen.js version 1.3.0
#  1.3.0: Brass and Enamel: three glass specimen vials with brass caps in a
#         brass rack (DivumWXBrass.vials), each filled to its pollen's risk in
#         the risk's colour, the plant engraved on the glass. The three traced
#         plant drawings are gone.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardPollen.js =====================
(function(){
  var LOOP_JSON_URL = './jsondata/loop.json';
  var POLL_MS = 30 * 1000;

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }

  var GRASS_BANDS = [
    [0,        'None',      '#59C239'],
    [4,        'Low',       '#FFE000'],
    [19,       'Moderate',  '#F19E38'],
    [200,      'High',      '#EA3323'],
    [Infinity, 'Very High', '#621e2f']
  ];
  var TREE_WEED_BANDS = [
    [0,        'None',      '#59C239'],
    [9,        'Low',       '#FFE000'],
    [49,       'Moderate',  '#F19E38'],
    [500,      'High',      '#EA3323'],
    [Infinity, 'Very High', '#621e2f']
  ];
  function pollenRisk(value, bands){
    if (value === null || typeof value === 'undefined') return { risk: 'No Data', color: 'var(--bs-secondary-color)' };
    for (var i = 0; i < bands.length; i++){
      if (value <= bands[i][0]) return { risk: bands[i][1], color: bands[i][2] };
    }
    var last = bands[bands.length - 1];
    return { risk: last[1], color: last[2] };
  }

  var mount = document.getElementById('pollenCard18');
  if (!mount) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Current Pollen Risk');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: 3 pollen icons, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'stretch';
  leftPane.style.justifyContent = 'space-around';
  leftPane.style.padding = '10px 6px';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.gap = '1px';
    row.style.padding = '3px 0';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '8.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var ICONS = [
    { key: 'grass', label: 'Grass Pollen', shortKey: 'Grass' },
    { key: 'tree',  label: 'Tree Pollen',  shortKey: 'Tree' },
    { key: 'weed',  label: 'Weed Pollen',  shortKey: 'Weed' }
  ];

  // the vials: one drawing in the left pane
  var vialsEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  vialsEl.setAttribute('class', 'brass');
  vialsEl.setAttribute('width', '100%'); vialsEl.setAttribute('height', '100%');
  vialsEl.setAttribute('role', 'img');
  vialsEl.style.display = 'block';
  leftPane.appendChild(vialsEl);
  var columnEls = ICONS.map(function(icon){ return { riskLabel: addChipRow(icon.label), icon: icon }; });
  // how full a vial is for each risk
  var LEVEL = { 'None': .06, 'Low': .28, 'Moderate': .52, 'High': .78, 'Very High': 1 };

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=pollen&embed=1';
  cardLink.setAttribute('data-modal', 'Pollen');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Pollen Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=pollen&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  function renderCard(v){
    columnEls.forEach(function(c){
      c.riskLabel.textContent = DivumWXI18N.t('Risk') + ' ' + DivumWXI18N.t(v[c.icon.key].risk);
    });
    if (window.DivumWXBrass && DivumWXBrass.vials) DivumWXBrass.vials(vialsEl, { items: columnEls.map(function(c){
      var r = v[c.icon.key];
      return { key: c.icon.key, label: DivumWXI18N.t(c.icon.shortKey), risk: DivumWXI18N.t(r.risk),
               level: LEVEL[r.risk] || 0, colour: /^#/.test(r.color) ? r.color : '#8A8F9A' };
    }) });
    vialsEl.setAttribute('aria-label', columnEls.map(function(c){ return DivumWXI18N.t(c.icon.label) + ' ' + DivumWXI18N.t(v[c.icon.key].risk); }).join(', '));

    // ---- Minimal mode: the hero value in place of the graphic ----
    // the highest risk of the three, which pollen(s) it is, and the risk
    // levels as segments with that one lit
    var mmLevels = GRASS_BANDS.map(function(b){ return b[1]; }), mmIdx = -1, mmWho = [];
    [['grass', 'Grass Pollen'], ['tree', 'Tree Pollen'], ['weed', 'Weed Pollen']].forEach(function(k){
      var i = mmLevels.indexOf(v[k[0]].risk);
      if (i > mmIdx) { mmIdx = i; mmWho = []; }
      if (i === mmIdx && i >= 0) mmWho.push(DivumWXI18N.t(k[1]));
    });
    if (mmHero) mmHero.update(mmIdx < 0 ? { value: DivumWXI18N.t('No Data'), wrap: true } : {
      value: DivumWXI18N.t(mmLevels[mmIdx]), wrap: true,
      sub: mmWho.join(' \u00B7 '),
      bar: { segments: GRASS_BANDS.map(function(b){ return b[2]; }), index: mmIdx,
             loText: DivumWXI18N.t(mmLevels[0]), hiText: DivumWXI18N.t(mmLevels[mmLevels.length - 1]) }
    });
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  function refresh(){
    fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(loop){
        var o = loop.observations || {};
        function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

        var grass = num(o.grass_pollen, 0);
        var tree = Math.max(num(o.alder_pollen, 0), num(o.birch_pollen, 0), num(o.olive_pollen, 0));
        var weed = Math.max(num(o.mugwort_pollen, 0), num(o.ragweed_pollen, 0));

        lastData = {
          grass: pollenRisk(grass, GRASS_BANDS),
          tree: pollenRisk(tree, TREE_WEED_BANDS),
          weed: pollenRisk(weed, TREE_WEED_BANDS)
        };
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
        console.warn('cardPollen: refresh failed --', e.message);
        setStatus(false);
      });
  }
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardPollen.js failed:", e);
}

/* ===== cardGreenhouseGas.js ===== */
try {
/*
##############################################################################################
# cardGreenhouseGas.js version 1.4.0
#  1.4.0: Brass and Enamel: a bank of glass manometer tubes between brass
#         bars (DivumWXBrass.manometer), one per gas, each filled against a red
#         line at half height: the WHO 2021 guideline for NO2, SO2, CO and
#         ozone, and a reference level for aerosol optical depth (0.5) and
#         ammonia (100 ug/m3). The gas-bubble drawing is gone.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardGreenhouseGas.js =====================
(function(){
  var LOOP_JSON_URL = './jsondata/loop.json';
  var POLL_MS = 30 * 1000;

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }

  var mount = document.getElementById('greenhouseGasCard19');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Greenhouse Gas');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: gas-bubble illustration, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.height = '20px';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '6.5px';
    labelEl.style.fontVariantCaps = 'small-caps';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    labelEl.style.whiteSpace = 'nowrap';
    labelEl.style.overflow = 'hidden';
    labelEl.style.textOverflow = 'ellipsis';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '8.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var no2Text = addChipRow('Nitrogen Dioxide');
  var coText   = addChipRow('Carbon Monoxide');
  var o3Text    = addChipRow('Ozone');
  var so2Text    = addChipRow('Sulphur Dioxide');
  var aodText     = addChipRow('Aerosol Optical Depth');
  var nh3Text      = addChipRow('Ammonia');
  nh3Text.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=gases&embed=1';
  cardLink.setAttribute('data-modal', 'Greenhouse Gases');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Greenhouse Gases Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=gases&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  var W = 180, H = 175;
  var gasColors = {
    no2: 'rgba(255,99,71,1)',
    so2: 'rgba(97,88,132,1)',
    co:  'rgba(46,139,87,1)',
    o3:  'rgba(0,127,255,1)',
    aod: 'rgba(233,0,118,1)',
    nh3: 'rgba(207,40,72,1)'
  };
  // the red line on the tubes: WHO 2021 (24-hour; ozone 8-hour), or a reference level
  var GUIDE = { no2: 25, co: 4000, o3: 100, so2: 40, aod: 0.5, nh3: 100 };
  var GASES = [['no2', 'NO\u2082'], ['co', 'CO'], ['o3', 'O\u2083'], ['so2', 'SO\u2082'], ['aod', 'AOD'], ['nh3', 'NH\u2083']];
  leftPane.style.display = 'flex'; leftPane.style.alignItems = 'center'; leftPane.style.justifyContent = 'center';
  var bankEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  bankEl.setAttribute('class', 'brass');
  bankEl.setAttribute('width', '100%'); bankEl.setAttribute('height', '100%');
  bankEl.setAttribute('role', 'img');
  bankEl.style.display = 'block';
  leftPane.appendChild(bankEl);

  function renderCard(v){
    if (window.DivumWXBrass && DivumWXBrass.manometer) DivumWXBrass.manometer(bankEl, { guide: 'WHO',
      items: GASES.map(function(g){ return { label: g[1], frac: v[g[0]] / (2 * GUIDE[g[0]]), colour: gasColors[g[0]] }; }) });
    bankEl.setAttribute('aria-label', GASES.map(function(g){ return g[1] + ' ' + (+v[g[0]].toFixed(2)); }).join(', '));

    // ---- Right pane: 6 readouts as label/value chip rows ----
    no2Text.textContent = v.no2.toFixed(1) + ' \u00B5g/m\u00B3';
    coText.textContent = Math.round(v.co) + ' \u00B5g/m\u00B3';
    o3Text.textContent = Math.round(v.o3) + ' \u00B5g/m\u00B3';
    so2Text.textContent = v.so2.toFixed(1) + ' \u00B5g/m\u00B3';
    aodText.textContent = v.aod.toFixed(2);
    nh3Text.textContent = v.nh3.toFixed(1) + ' \u00B5g/m\u00B3';

    // ---- Minimal mode: the hero value in place of the graphic ----
    // The gas furthest above its WHO 2021 air-quality guideline (24-hour
    // means; 8-hour for ozone), as a guide only: these are current readings.
    var MM_GUIDE = [['no2', 'NO\u2082', 25], ['so2', 'SO\u2082', 40], ['co', 'CO', 4000], ['o3', 'O\u2083', 100]];
    var mmG = MM_GUIDE[0], mmR = -1;
    MM_GUIDE.forEach(function(g){ var r = v[g[0]] / g[2]; if (r > mmR) { mmR = r; mmG = g; } });
    if (mmHero) mmHero.update({
      value: v[mmG[0]] >= 100 ? String(Math.round(v[mmG[0]])) : v[mmG[0]].toFixed(1), unit: '\u00B5g/m\u00B3',
      sub: mmG[1] + ' \u00B7 ' + Math.round(mmR * 100) + '% WHO',
      bar: { bands: [[0, 0.5, '#2e8b57'], [0.5, 1, '#f8d747'], [1, 2, '#ff6347'], [2, 1000, '#b8125f']],
             lo: 0, hi: Math.max(2, mmR), cur: mmR, loText: '0', hiText: 'WHO \u00D72' },
      spark: { series: mmG[0] + 'Hourly', now: v[mmG[0]], zero: true,
               bands: [[0, 0.5, '#2e8b57'], [0.5, 1, '#f8d747'], [1, 2, '#ff6347'], [2, 1000, '#b8125f']]
                 .map(function(b){ return [b[0] * mmG[2], b[1] * mmG[2], b[2]]; }) }
    });
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  function refresh(){
    fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(loop){
        var o = loop.observations || {};
        function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

        lastData = {
          no2: num(o.no2, 0),
          so2: num(o.so2, 0),
          co: num(o.co, 0),
          o3: num(o.o3, 0),
          aod: num(o.aerosol_optical_depth, 0),
          nh3: num(o.nh3, 0)
        };
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
        console.warn('cardGreenhouseGas: refresh failed --', e.message);
        setStatus(false);
      });
  }
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardGreenhouseGas.js failed:", e);
}

/* ===== cardAirquality.js ===== */
try {
/*
##############################################################################################
# cardAirquality.js version 1.6.0
#  1.6.0: Brass and Enamel: a particle dial (DivumWXBrass.dial) for PM2.5, or
#         the first pollutant the station has, with the index's bands in their
#         colours under the scale, the overall rating engraved on the face, and
#         the needle swinging to each new reading. The readings stay on the right.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardAirquality.js =====================

(function(){
  var LOOP_JSON_URL = './jsondata/loop.json';
  // No particle sensor: fall back to Open-Meteo's modelled PM2.5/PM10 for
  // the station's location, which WeatherAPIService already fetches into
  // airquality.txt (the gases and pollen cards read the same file). Not
  // used if its "current" hour is more than FALLBACK_MAX_AGE_H old.
  var FALLBACK_URL = './jsondata/airquality.txt';
  var FALLBACK_MAX_AGE_H = 3;
  var POLL_MS = 30 * 1000;

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }

  var STANDARD_BANDS = [
    { max: 11,  band: 1,  desc: 'Low' },
    { max: 22,  band: 2,  desc: 'Low' },
    { max: 33,  band: 3,  desc: 'Low' },
    { max: 44,  band: 4,  desc: 'Moderate' },
    { max: 55,  band: 5,  desc: 'Moderate' },
    { max: 66,  band: 6,  desc: 'Moderate' },
    { max: 77,  band: 7,  desc: 'High' },
    { max: 88,  band: 8,  desc: 'High' },
    { max: 100, band: 9,  desc: 'High' },
    { max: Infinity, band: 10, desc: 'Very High' }
  ];
  var PM10_BANDS = [
    { max: 16, band: 1,  desc: 'Low' },
    { max: 33, band: 2,  desc: 'Low' },
    { max: 50, band: 3,  desc: 'Low' },
    { max: 58, band: 4,  desc: 'Moderate' },
    { max: 66, band: 5,  desc: 'Moderate' },
    { max: 75, band: 6,  desc: 'Moderate' },
    { max: 83, band: 7,  desc: 'High' },
    { max: 91, band: 8,  desc: 'High' },
    { max: 100, band: 9,  desc: 'High' },
    { max: Infinity, band: 10, desc: 'Very High' }
  ];
  // European Air Quality Index (EEA, bands revised 2024 to the WHO 2021
  // guidelines), hourly concentrations in µg/m³.
  var EAQI_PM25 = [
    { max: 5,   band: 1, desc: 'Good' },
    { max: 15,  band: 2, desc: 'Fair' },
    { max: 50,  band: 3, desc: 'Moderate' },
    { max: 90,  band: 4, desc: 'Poor' },
    { max: 140, band: 5, desc: 'Very poor' },
    { max: Infinity, band: 6, desc: 'Extremely poor' }
  ];
  var EAQI_PM10 = [
    { max: 15,  band: 1, desc: 'Good' },
    { max: 45,  band: 2, desc: 'Fair' },
    { max: 120, band: 3, desc: 'Moderate' },
    { max: 195, band: 4, desc: 'Poor' },
    { max: 270, band: 5, desc: 'Very poor' },
    { max: Infinity, band: 6, desc: 'Extremely poor' }
  ];
  // US EPA AQI (PM2.5 breakpoints as revised in May 2024). lo/hi are the
  // concentration range, ilo/ihi the index range it maps onto.
  var EPA_PM25 = [
    { max: 9.0,   band: 1, desc: 'Good',      lo: 0,     hi: 9.0,   ilo: 0,   ihi: 50 },
    { max: 35.4,  band: 2, desc: 'Moderate',  lo: 9.1,   hi: 35.4,  ilo: 51,  ihi: 100 },
    { max: 55.4,  band: 3, desc: 'Unhealthy for sensitive groups', lo: 35.5, hi: 55.4, ilo: 101, ihi: 150 },
    { max: 125.4, band: 4, desc: 'Unhealthy', lo: 55.5,  hi: 125.4, ilo: 151, ihi: 200 },
    { max: 225.4, band: 5, desc: 'Very unhealthy', lo: 125.5, hi: 225.4, ilo: 201, ihi: 300 },
    { max: Infinity, band: 6, desc: 'Hazardous', lo: 225.5, hi: 325.4, ilo: 301, ihi: 500 }
  ];
  var EPA_PM10 = [
    { max: 54,  band: 1, desc: 'Good',      lo: 0,   hi: 54,  ilo: 0,   ihi: 50 },
    { max: 154, band: 2, desc: 'Moderate',  lo: 55,  hi: 154, ilo: 51,  ihi: 100 },
    { max: 254, band: 3, desc: 'Unhealthy for sensitive groups', lo: 155, hi: 254, ilo: 101, ihi: 150 },
    { max: 354, band: 4, desc: 'Unhealthy', lo: 255, hi: 354, ilo: 151, ihi: 200 },
    { max: 424, band: 5, desc: 'Very unhealthy', lo: 355, hi: 424, ilo: 201, ihi: 300 },
    { max: Infinity, band: 6, desc: 'Hazardous', lo: 425, hi: 604, ilo: 301, ihi: 500 }
  ];

  var ICON_BASE = './svg/aqi/';
  var ICON_VER = '?ver=1.4';
  // Which index the card uses: archive.json meta.aq_scheme, set from the
  // station's country -- "daqi" for the UK, "eaqi" for the countries
  // Meteoalarm covers, "epa" everywhere else. PM1.0/PM4.0 have no bands of
  // their own in any of them, so they're rated on the PM2.5 scale.
  var SCHEMES = {
    daqi: {
      title: 'Airquality (UK DAQI)',
      bands: { pm1_0: STANDARD_BANDS, pm2_5: STANDARD_BANDS, pm4_0: STANDARD_BANDS, pm10_0: PM10_BANDS },
      colors: {
        1: '#98fb98', 2: '#bfff00', 3: '#008000', 4: '#ffff00', 5: '#ffbf00',
        6: '#bfff00', 7: '#fa8072', 8: '#ff0000', 9: '#800000', 10: '#800080'
      },
      icons: {
        1: 'goodair', 2: 'goodair', 3: 'goodair',
        4: 'modair',  5: 'modair',  6: 'modair',
        7: 'uhfsair',
        8: 'uhair',   9: 'uhair',
        10: 'vhair'
      }
    },
    eaqi: {
      title: 'Airquality (EU EAQI)',
      bands: { pm1_0: EAQI_PM25, pm2_5: EAQI_PM25, pm4_0: EAQI_PM25, pm10_0: EAQI_PM10 },
      colors: { 1: '#50f0e6', 2: '#50ccaa', 3: '#f0e641', 4: '#ff5050', 5: '#960032', 6: '#7d2181' },
      icons: { 1: 'goodair', 2: 'modair', 3: 'uhfsair', 4: 'uhair', 5: 'vhair', 6: 'hazair' }
    },
    epa: {
      title: 'Airquality (US EPA AQI)',
      bands: { pm1_0: EPA_PM25, pm2_5: EPA_PM25, pm4_0: EPA_PM25, pm10_0: EPA_PM10 },
      colors: { 1: '#00e400', 2: '#ffff00', 3: '#ff7e00', 4: '#ff0000', 5: '#8f3f97', 6: '#7e0023' },
      icons: { 1: 'goodair', 2: 'modair', 3: 'uhfsair', 4: 'uhair', 5: 'vhair', 6: 'hazair' }
    }
  };
  var schemeKey = 'daqi';
  function scheme(){ return SCHEMES[schemeKey]; }

  function rate(value, pollutant){
    var bands = scheme().bands[pollutant];
    for (var i = 0; i < bands.length; i++){
      if (value <= bands[i].max) return bands[i];
    }
    return bands[bands.length - 1];
  }
  // The EPA index number for a reading (EPA truncates PM2.5 to one decimal
  // and PM10 to a whole number first); null for the other schemes.
  function epaIndex(value, pollutant){
    if (schemeKey !== 'epa') return null;
    var c = pollutant === 'pm10_0' ? Math.floor(value) : Math.floor(value * 10) / 10;
    var b = rate(c, pollutant);
    if (c >= b.hi) return b.ihi;
    return Math.round((b.ihi - b.ilo) / (b.hi - b.lo) * (c - b.lo) + b.ilo);
  }
  function iconUrl(band){
    return ICON_BASE + (scheme().icons[band] || 'goodair') + '.svg' + ICON_VER;
  }
  // Dark text on light band colours, white on the dark ones.
  function textOn(hex){
    var n = parseInt(hex.slice(1), 16);
    var l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return l < 0.5 ? '#ffffff' : '#111111';
  }

  // The scheme from archive.json; kept between visits so the title doesn't
  // flick from the default on the next load.
  var SCHEME_CACHE_KEY = 'divumwxAqScheme';
  try {
    var cachedScheme = localStorage.getItem(SCHEME_CACHE_KEY);
    if (SCHEMES[cachedScheme]) schemeKey = cachedScheme;
  } catch (e) {}

  // `alt`: other names drivers publish the same reading under, tried in
  // order when the WeeWX name isn't in loop.json (e.g. Ecowitt's WH41/WH43
  // channel 1 as pm25_1). Then the last archive record's value
  // (archive_<key>), which also carries a [StdCalibrate] mapping such as
  // pm2_5 = pm25_1 -- loop.json is written before calibration runs.
  var POLLUTANTS = [
    { key: 'pm2_5',  label: 'PM2.5', alt: ['pm25_1', 'pm25_ch1', 'pm2_5_1', 'pm2_51_0'] },
    { key: 'pm10_0', label: 'PM10.0', alt: ['pm10', 'pm10_1', 'pm10_ch1'] },
    { key: 'pm1_0',  label: 'PM1.0', alt: ['pm1', 'pm1_1'] },
    { key: 'pm4_0',  label: 'PM4.0', alt: ['pm4', 'pm4_1'] }
  ];
  function reading(o, p){
    var names = [p.key].concat(p.alt || [], 'archive_' + p.key);
    for (var i = 0; i < names.length; i++) {
      var v = o[names[i]];
      if (typeof v === 'string' && v.trim() !== '' && !isNaN(+v)) v = +v;
      if (typeof v === 'number' && !isNaN(v)) return v;
    }
    return null;
  }

  var mount = document.getElementById('airqualityCard20');
  if (!mount) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, scheme().title);
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: pollutant icons, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.flexDirection = 'column';
  leftPane.style.padding = '8px 10px';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gap = '4px';
  grid.style.width = '100%';
  grid.style.flex = '1 1 auto';
  grid.style.minHeight = '0';
  leftPane.appendChild(grid);

  var overallCaption = document.createElement('div');
  overallCaption.style.flex = '0 0 auto';
  overallCaption.style.textAlign = 'center';
  overallCaption.style.marginTop = '4px';
  leftPane.appendChild(overallCaption);
  // Brass and Enamel: the particle dial in place of the icons and the pill;
  // the grid stays for the "no sensor" note
  var dialEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dialEl.setAttribute('class', 'brass');
  dialEl.setAttribute('width', '169.3'); dialEl.setAttribute('height', '169.3');
  dialEl.setAttribute('role', 'img');
  dialEl.style.display = 'block'; dialEl.style.flex = '0 0 auto';
  leftPane.insertBefore(dialEl, grid);
  leftPane.style.alignItems = 'center'; leftPane.style.justifyContent = 'center'; leftPane.style.padding = '0';
  overallCaption.style.display = 'none';
  var shownAq = null;
  // a round top for the scale: the last band's start, rounded up
  function niceMax(x){
    var steps = [50, 100, 150, 200, 250, 300, 400, 500, 600, 800, 1000];
    for (var i = 0; i < steps.length; i++) if (x <= steps[i]) return steps[i];
    return Math.ceil(x / 500) * 500;
  }

  var overallLabel = document.createElement('div');
  DivumWXI18N.applyLabel(overallLabel, 'Overall');
  overallLabel.style.fontSize = '7px';
  overallLabel.style.fontVariantCaps = 'small-caps';
  // One line only: a long translation ends in "…" instead of wrapping
  // and pushing the value out of its fixed-height row.
  overallLabel.style.whiteSpace = 'nowrap'; overallLabel.style.overflow = 'hidden'; overallLabel.style.textOverflow = 'ellipsis'; overallLabel.style.maxWidth = '100%';
  overallLabel.style.letterSpacing = '.06em';
  overallLabel.style.color = overlayTextColor;
  overallLabel.style.opacity = '0.85';
  overallCaption.appendChild(overallLabel);

  var overallValue = document.createElement('div');
  overallValue.style.display = 'inline-block';
  overallValue.style.fontSize = '12px';
  overallValue.style.fontWeight = '700';
  overallValue.style.color = '#111111';
  overallValue.style.padding = '1px 10px';
  overallValue.style.borderRadius = '9px';
  // One line: "Unhealthy for sensitive groups" is long for the pill.
  overallValue.style.whiteSpace = 'nowrap'; overallValue.style.overflow = 'hidden'; overallValue.style.textOverflow = 'ellipsis'; overallValue.style.maxWidth = '100%'; overallValue.style.boxSizing = 'border-box'; overallValue.style.verticalAlign = 'top';
  overallCaption.appendChild(overallValue);

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=airquality&embed=1';
  cardLink.setAttribute('data-modal', 'Air Quality');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Air Quality Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=airquality&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  function gridTemplateFor(count){
    if (count <= 1) return { columns: '1fr', rows: '1fr' };
    if (count === 2) return { columns: 'repeat(2, 1fr)', rows: '1fr' };
    return { columns: 'repeat(2, 1fr)', rows: 'repeat(2, 1fr)' };
  }
  function sizeFor(count){
    if (count <= 1) return { circle: 84, icon: 111, label: 11 };
    if (count === 2) return { circle: 60, icon: 79.5, label: 9.5 };
    return { circle: 44, icon: 58.5, label: 8 };
  }

  function buildIconCell(size){
    var cell = document.createElement('div');
    cell.style.display = 'flex';
    cell.style.flexDirection = 'column';
    cell.style.alignItems = 'center';
    cell.style.justifyContent = 'center';
    cell.style.gap = '4px';
    cell.style.minWidth = '0';
    cell.style.minHeight = '0';
    cell.style.overflow = 'hidden';

    var circle = document.createElement('div');
    circle.style.width = size.circle + 'px';
    circle.style.height = size.circle + 'px';
    circle.style.flexShrink = '0';
    circle.style.borderRadius = '50%';

    circle.style.overflow = 'hidden';
    circle.style.display = 'flex';
    circle.style.alignItems = 'center';
    circle.style.justifyContent = 'center';
    cell.appendChild(circle);

    var icon = document.createElement('img');
    icon.style.width = size.icon + 'px';
    icon.style.height = size.icon + 'px';
    icon.style.objectFit = 'contain';
    circle.appendChild(icon);

    var label = document.createElement('div');
    label.style.fontSize = size.label + 'px';
    label.style.fontWeight = '700';
    label.style.color = '#111111';
    label.style.whiteSpace = 'nowrap';
    label.style.padding = '1px 6px';
    label.style.borderRadius = '8px';
    cell.appendChild(label);

    return { cell: cell, circle: circle, icon: icon, label: label };
  }

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.height = '20px';
    row.style.boxSizing = 'border-box';
    row.style.overflow = 'hidden';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    labelEl.textContent = label;
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var pollutantPills = [];
  var currentLayoutKey = undefined;

  function ensureGrid(available, source){
    var layoutKey = available.map(function(p){ return p.key; }).join(',') + '|' + (source || '');
    if (layoutKey === currentLayoutKey) return;
    currentLayoutKey = layoutKey;

    grid.innerHTML = '';
    rightPane.innerHTML = '';
    pollutantPills = [];

    if (available.length === 0){
      grid.style.gridTemplateColumns = '1fr';
      grid.style.gridTemplateRows = '1fr';
      var placeholder = document.createElement('div');
      placeholder.style.display = 'flex';
      placeholder.style.alignItems = 'center';
      placeholder.style.justifyContent = 'center';
      placeholder.style.textAlign = 'center';
      placeholder.style.fontSize = '10px';
      placeholder.style.color = overlayTextColor;
      placeholder.style.opacity = '0.7';

      DivumWXI18N.applyLabel(placeholder, 'No particle sensor data available');
      grid.appendChild(placeholder);
      return;
    }

    var tmpl = gridTemplateFor(available.length);
    grid.style.gridTemplateColumns = tmpl.columns;
    grid.style.gridTemplateRows = tmpl.rows;
    var size = sizeFor(available.length);

    pollutantPills = available.map(function(p){
      var built = buildIconCell(size);
      built.label.textContent = p.label;
      grid.appendChild(built.cell);
      var chipValue = addChipRow(p.label);
      return { key: p.key, els: built, chipValue: chipValue };
    });
    if (source === 'openmeteo') {
      // Modelled, not measured: say where the figures come from.
      var sourceValue = addChipRow(DivumWXI18N.t('Source:').replace(/:\s*$/, ''));
      sourceValue.textContent = DivumWXI18N.t('Open\u2011Meteo');
      sourceValue.style.color = 'var(--bs-body-color)';
    } else if (source && source.indexOf('mixed:') === 0) {
      // Sensor readings with some filled in from Open-Meteo: name those.
      var filledLabels = source.slice(6).split(',').map(function(k){
        var pol = POLLUTANTS.filter(function(p){ return p.key === k; })[0];
        return pol ? pol.label : k;
      });
      var mixedValue = addChipRow(DivumWXI18N.t('Source:').replace(/:\s*$/, ''));
      mixedValue.textContent = filledLabels.join(', ') + ' \u00B7 ' + DivumWXI18N.t('Open\u2011Meteo');
      mixedValue.title = mixedValue.textContent;
      mixedValue.style.color = 'var(--bs-body-color)';
    }
    rightPane.lastElementChild.style.borderBottom = 'none';
  }

  function renderCard(v){
    var available = POLLUTANTS.filter(function(p){
      return Object.prototype.hasOwnProperty.call(v, p.key);
    });
    ensureGrid(available, v._source);

    grid.style.display = available.length === 0 ? 'grid' : 'none';
    dialEl.style.display = available.length === 0 ? 'none' : 'block';
    if (available.length === 0){
      overallLabel.style.color = overlayTextColor;
      overallValue.textContent = DivumWXI18N.t('No Data');
      overallValue.style.background = 'transparent';
      overallValue.style.color = overlayTextColor;
      if (mmHero) mmHero.update({ value: DivumWXI18N.t('No Data'), wrap: true });
      return;
    }

    var colors = scheme().colors;
    var worst = null, worstIndex = null;
    pollutantPills.forEach(function(p){
      var value = v[p.key];
      var rating = rate(value, p.key);
      var color = colors[rating.band];

      p.els.circle.style.background = color;
      p.els.icon.src = iconUrl(rating.band);
      p.els.label.style.background = color;
      p.els.label.style.color = textOn(color);
      p.chipValue.textContent = value.toFixed(1) + ' \u00B5g/m\u00B3';
      var idx = epaIndex(value, p.key);
      if (idx !== null) {
        p.chipValue.textContent += ' \u00B7 ' + idx;
        if (worstIndex === null || idx > worstIndex) worstIndex = idx;
      }
      if (!worst || rating.band > worst.band) worst = rating;
    });

    // The overall rating is the worst pollutant's (all three schemes).
    var desc = DivumWXI18N.t(worst.desc);
    var overallColor = colors[worst.band];
    overallLabel.style.color = overlayTextColor;
    overallValue.textContent = worstIndex !== null ? worstIndex + ' \u00B7 ' + desc : desc;
    overallValue.title = overallValue.textContent;
    overallValue.style.background = overallColor;
    overallValue.style.color = textOn(overallColor);
    // A long rating ("Unhealthy for sensitive groups") is fitted before it's
    // cut short with "…": smaller, then without the index number (which is
    // still beside each reading on the right).
    overallValue.style.fontSize = '12px';
    function tooWide(){ return overallValue.scrollWidth > overallValue.clientWidth; }
    if (tooWide()) overallValue.style.fontSize = '10px';
    if (tooWide() && worstIndex !== null) { overallValue.textContent = desc; }
    // ---- the dial: PM2.5 if there is one, else the first pollutant ----
    var main = available.filter(function(p){ return p.key === 'pm2_5'; })[0] || available[0];
    var mv = v[main.key], mb = scheme().bands[main.key];
    var last = mb.filter(function(x){ return isFinite(x.max); }).pop().max, top = niceMax(last);
    var major = top / 5, minor = major / (top % 250 === 0 && top >= 250 ? 5 : 4);
    if (window.DivumWXBrass && DivumWXBrass.dial) DivumWXBrass.dial(dialEl, {
      min: 0, max: top, major: major, minor: minor, value: mv, from: shownAq,
      text: mv >= 100 ? String(Math.round(mv)) : mv.toFixed(1), unit: main.label + ' \u00B5g/m\u00B3',
      bands: mb.map(function(x, i){ return [i ? mb[i - 1].max : 0, isFinite(x.max) ? x.max : top, colors[x.band]]; }),
      label: desc
    });
    shownAq = mv;
    dialEl.setAttribute('aria-label', main.label + ' ' + mv.toFixed(1) + ' \u00B5g/m\u00B3, ' + desc);
    if (tooWide()) overallValue.style.fontSize = '9px';

    // ---- Minimal mode: the hero value in place of the graphic ----
    var mmKeys = Object.keys(colors).map(Number).sort(function(x, y){ return x - y; });
    if (mmHero) mmHero.update({
      value: String(worstIndex !== null ? worstIndex : worst.band),
      unit: (scheme().title.match(/(\w+)\)$/) || ['', ''])[1],
      sub: desc,
      bar: { segments: mmKeys.map(function(k){ return colors[k]; }), index: mmKeys.indexOf(worst.band) }
    });
  }

  // meta.aq_scheme from archive.json (through the shared data layer, so no
  // extra request when another card has just read it).
  function loadScheme(){
    return fetch('./jsondata/archive.json', {cache:'no-store'})
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(a){
        var fill = !!(a && a.meta && a.meta.aq_fill_online === true);
        if (fill !== fillOnline) {
          fillOnline = fill;
          try { localStorage.setItem(FILL_CACHE_KEY, fill ? '1' : '0'); } catch (e) {}
          refresh();
        }
        var key = a && a.meta && a.meta.aq_scheme;
        if (!SCHEMES[key] || key === schemeKey) return;
        schemeKey = key;
        try { localStorage.setItem(SCHEME_CACHE_KEY, key); } catch (e) {}
        DivumWXI18N.applyLabel(titleLabel, scheme().title);
        if (lastData) renderCard(lastData);
      })
      .catch(function(){});
  }

  // Open-Meteo's PM2.5/PM10 from airquality.txt, or {} if missing or stale.
  // "current.time" is the station's local time (timezone=auto), so it's
  // compared with the station clock.
  function fallbackReadings(){
    return fetch(FALLBACK_URL + '?_=' + Date.now(), {cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(aq){
        var cur = (aq && aq.current) || {};
        var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(cur.time || '');
        if (!m) return {};
        var at = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
        if ((stationNow().getTime() - at) / 3600000 > FALLBACK_MAX_AGE_H) return {};
        var out = {};
        if (typeof cur.pm2_5 === 'number' && !isNaN(cur.pm2_5)) out.pm2_5 = cur.pm2_5;
        if (typeof cur.pm10 === 'number' && !isNaN(cur.pm10)) out.pm10_0 = cur.pm10;
        if (out.pm2_5 !== undefined || out.pm10_0 !== undefined) out._source = 'openmeteo';
        return out;
      })
      .catch(function(){ return {}; });
  }

  // [DivumWXCards] aq_fill_online (archive.json meta.aq_fill_online): with
  // a particle sensor that doesn't report PM2.5 or PM10, take the missing
  // one(s) from Open-Meteo. Open-Meteo has no PM1.0/PM4.0, so those can
  // only come from a sensor. Off by default: the sensor's figures alone.
  var FILL_CACHE_KEY = 'divumwxAqFillOnline';
  var fillOnline = false;
  try { fillOnline = localStorage.getItem(FILL_CACHE_KEY) === '1'; } catch (e) {}
  var FILLABLE = ['pm2_5', 'pm10_0'];

  function withOnlineFill(raw){
    if (!fillOnline) return raw;
    var missing = FILLABLE.filter(function(k){ return !(k in raw); });
    if (!missing.length) return raw;
    return fallbackReadings().then(function(online){
      var filled = missing.filter(function(k){ return k in online; });
      filled.forEach(function(k){ raw[k] = online[k]; });
      if (filled.length) raw._source = 'mixed:' + filled.join(',');
      return raw;
    });
  }

  var lastData = null;
  function refresh(){
    fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(loop){
        var o = loop.observations || {};
        var raw = {};
        POLLUTANTS.forEach(function(p){
          var val = reading(o, p);
          if (val !== null) raw[p.key] = val;
        });
        // A particle sensor always wins; otherwise Open-Meteo's figures.
        // With aq_fill_online, a sensor's missing PM2.5/PM10 come from
        // Open-Meteo too.
        return Object.keys(raw).length ? withOnlineFill(raw) : fallbackReadings();
      })
      .then(function(raw){
        lastData = raw;
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
        console.warn('cardAirquality: refresh failed --', e.message);
        setStatus(false);
      });
  }
  loadScheme();
  refresh();
  // Refresh as often as WeeWX writes loop.json, with the other live cards
  // (sharedData.js); POLL_MS without it.
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);
  setInterval(loadScheme, 10 * 60 * 1000);

  window.addEventListener('themechange', function(){
    if (lastData) renderCard(lastData);
  });
  window.addEventListener('i18nready', function(){
    if (lastData) renderCard(lastData);
  });
})();
} catch (e) {
  console.error("cardsBundle: cardAirquality.js failed:", e);
}

/* ===== cardVapourPressureDeficit.js ===== */
try {
/*
##############################################################################################
# cardVapourPressureDeficit.js version 1.4.0
#  1.4.0: Brass and Enamel: a growing-zone dial (DivumWXBrass.dial), 0 to 2.5
#         kPa, with the zones as enamel bands (low, ideal, high, very high), the
#         zone engraved on the face and the needle swinging to each reading.
#         The breathing leaf is gone.
#  1.3.2: the veins near the leaf tip shortened to stay inside the leaf.
#  1.3.1: the leaf, its vapour and the reading centred vertically in their pane.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardVapourPressureDeficit.js =====================
(function(){
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }

  var mount = document.getElementById('vpdCard21');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';
  var units = 'kPa';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Vapour Pressure Deficit (kPa)');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.gap = '1px';
    row.style.padding = '2px 0';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var dayMinText   = addChipRow('Day Min');
  var dayMaxText    = addChipRow('Day Max');
  var monthMinText   = addChipRow('Month Min');
  var monthMaxText    = addChipRow('Month Max');
  var yearMinText       = addChipRow('Year Min');
  var yearMaxText        = addChipRow('Year Max');
  yearMaxText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'records.html';
  cardLink.setAttribute('data-modal', 'Vapour Pressure Deficit');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'records.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  leftPane.style.display = 'flex'; leftPane.style.alignItems = 'center'; leftPane.style.justifyContent = 'center';
  var dialEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dialEl.setAttribute('class', 'brass');
  dialEl.setAttribute('width', '169.3'); dialEl.setAttribute('height', '169.3');
  dialEl.setAttribute('role', 'img');
  dialEl.style.display = 'block';
  leftPane.appendChild(dialEl);
  var shownVpd = null;
  function renderCard(v){
    // the zones: below 0.4 kPa too damp, 0.4-1.2 ideal for growth, then
    // high (plants begin to close their stomata) and very high above 1.6
    var zone = v.current < 0.4 ? ['Low', '#5F8FD9'] : v.current < 1.2 ? ['Ideal', '#5FA37A'] : v.current < 1.6 ? ['High', '#E0955A'] : ['Very High', '#D9645E'];
    if (window.DivumWXBrass && DivumWXBrass.dial) DivumWXBrass.dial(dialEl, {
      min: 0, max: 2.5, major: 0.5, minor: 0.1, value: v.current, from: shownVpd,
      text: v.current.toFixed(2), unit: units,
      bands: [[0, 0.4, '#5F8FD9'], [0.4, 1.2, '#5FA37A'], [1.2, 1.6, '#E0955A'], [1.6, 2.5, '#D9645E']],
      label: DivumWXI18N.t(zone[0]), labelColour: zone[1]
    });
    shownVpd = v.current;
    dialEl.setAttribute('aria-label', v.current.toFixed(2) + ' ' + units + ', ' + DivumWXI18N.t(zone[0]));

    // ---- Right pane: 6 readouts as label/value chip rows ----
    dayMinText.textContent = v.dayMin.toFixed(2) + ' ' + units;
    dayMaxText.textContent = v.dayMax.toFixed(2) + ' ' + units;
    monthMinText.textContent = v.monthMin.toFixed(2) + ' ' + units;
    monthMaxText.textContent = v.monthMax.toFixed(2) + ' ' + units;
    yearMinText.textContent = v.yearMin.toFixed(2) + ' ' + units;
    yearMaxText.textContent = v.yearMax.toFixed(2) + ' ' + units;

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      value: v.current.toFixed(2), unit: units,
      bar: { bands: DivumWXMinimal.scales.vpd, lo: v.dayMin, hi: v.dayMax, cur: v.current,
             loText: DivumWXI18N.t('Min') + ' ' + v.dayMin.toFixed(2), hiText: DivumWXI18N.t('Max') + ' ' + v.dayMax.toFixed(2) },
      spark: { series: 'vpdHourly', bands: DivumWXMinimal.scales.vpd, now: v.current }
    });
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  function refresh(){
    fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(arch){
        var vpd = arch.vpd || {};
        function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

        lastData = {
          current: num(vpd.current, 0),
          dayMin: num(vpd.day_min, 0),
          dayMax: num(vpd.day_max, 0),
          monthMin: num(vpd.month_min, 0),
          monthMax: num(vpd.month_max, 0),
          yearMin: num(vpd.year_min, 0),
          yearMax: num(vpd.year_max, 0)
        };
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
        console.warn('cardVapourPressureDeficit: refresh failed --', e.message);
        setStatus(false);
      });
  }
  refresh();
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardVapourPressureDeficit.js failed:", e);
}

/* ===== cardEvapoTranspiration.js ===== */
try {
/*
##############################################################################################
# cardEvapoTranspiration.js version 1.5.0
#  1.5.0: Brass and Enamel: a Piche evaporimeter seen at eye level
#         (DivumWXBrass.piche): the tube hangs from a brass bracket, the water
#         resting on its paper disc, the air gap at the top the last 24 hours'
#         ET, read off the etched scale by a brass pointer. The current rate
#         moves to the readings on the right.
#  1.4.1: at night, the Moon phase card's moon in place of the moon icon.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardEvapoTranspiration.js =====================
(function(){
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var ALMANAC_JSON_URL = './jsondata/almanac.json';
  var LOOP_JSON_URL = './jsondata/loop.json';
  var POLL_MS = 30 * 1000;

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23', month: 'long',
      year: 'numeric', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return new Date(Date.UTC(+p.year, months.indexOf(p.month), +p.day, +p.hour, +p.minute, +p.second));
  }

  var mount = document.getElementById('etCard22');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Evapotranspiration (mm)');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label){
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.gap = '1px';
    row.style.padding = '3px 0';
    row.style.borderBottom = '1px solid var(--bs-border-color)';

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    // One line only: a long translation ends in "…" instead of wrapping
    // and pushing the value out of its fixed-height row.
    labelEl.style.whiteSpace = 'nowrap'; labelEl.style.overflow = 'hidden'; labelEl.style.textOverflow = 'ellipsis'; labelEl.style.maxWidth = '100%';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    valueEl.style.whiteSpace = 'nowrap'; valueEl.style.overflow = 'hidden'; valueEl.style.textOverflow = 'ellipsis'; valueEl.style.display = 'block'; valueEl.style.width = '100%'; valueEl.style.minWidth = '0';
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var currentText = addChipRow('Current');
  var hourText  = addChipRow('Last Hour');
  var last24hText = addChipRow('Last 24 Hours');
  var monthText     = addChipRow('This Month');
  var yearText          = addChipRow('This Year');
  yearText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'records.html';
  cardLink.setAttribute('data-modal', 'Evapotranspiration');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  cardLink.setAttribute('data-url', 'records.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  var W = 180, H = 175;

  leftPane.style.display = 'flex'; leftPane.style.alignItems = 'center'; leftPane.style.justifyContent = 'center';
  var tubeEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  tubeEl.setAttribute('class', 'brass');
  tubeEl.setAttribute('width', '100%'); tubeEl.setAttribute('height', '100%');
  tubeEl.setAttribute('role', 'img');
  tubeEl.style.display = 'block';
  leftPane.appendChild(tubeEl);

  function renderCard(v){
    // the tube's scale: 8 mm, or 0.3 in
    var inch = /^in/i.test(v.units);
    if (window.DivumWXBrass && DivumWXBrass.piche) DivumWXBrass.piche(tubeEl, inch
      ? { value: v.last24h, max: 0.3, major: 0.1, minor: 0.02, text: v.last24h.toFixed(2) + ' ' + v.units, sub: DivumWXI18N.t('Last 24hr') }
      : { value: v.last24h, max: 8, major: 2, minor: 0.5, text: v.last24h.toFixed(1) + ' ' + v.units, sub: DivumWXI18N.t('Last 24hr') });
    tubeEl.setAttribute('aria-label', DivumWXI18N.t('Last 24hr') + ' ' + v.last24h.toFixed(2) + ' ' + v.units);
    currentText.textContent = v.current.toFixed(2) + ' ' + v.units;

    // ---- Right pane: 4 readouts as label/value chip rows ----
    hourText.textContent = v.hour.toFixed(2) + ' ' + v.units;
    last24hText.textContent = v.last24h.toFixed(2) + ' ' + v.units;
    monthText.textContent = v.month.toFixed(2) + ' ' + v.units;
    yearText.textContent = v.yearTotal.toFixed(2) + ' ' + v.units;

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      value: v.last24h.toFixed(2), unit: v.units,
      sub: DivumWXI18N.t('Last 24hr') + ' \u00B7 ' + DivumWXI18N.t('Current') + ' ' + v.current.toFixed(2) + ' ' + v.units,
      spark: { series: 'evtHourly', kind: 'bars' }
    });
  }

  var lastData = null;
  ['i18nready', 'themechange'].forEach(function(ev){
    window.addEventListener(ev, function(){ if (lastData) renderCard(lastData); });
  });
  function getJSON(url){
    return fetch(url + '?_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); });
  }
  function refresh(){
    // the almanac (day or night, moon phase) and loop.json (its isDay, if
    // the almanac has no sun altitude) are extras: without them it's the sun
    Promise.allSettled([getJSON(ARCHIVE_JSON_URL), getJSON(ALMANAC_JSON_URL), getJSON(LOOP_JSON_URL)])
      .then(function(res){
        if (res[0].status !== 'fulfilled') throw res[0].reason;
        var arch = res[0].value;
        var alm = res[1].status === 'fulfilled' ? (res[1].value || {}) : {};
        var o = res[2].status === 'fulfilled' ? ((res[2].value || {}).observations || {}) : {};
        var sunAlt = alm['almanac.sun.alt'];
        var isDay = (typeof sunAlt === 'number' && !isNaN(sunAlt)) ? sunAlt > 0 : (o.isDay === 0 ? false : true);
        var et = arch.et || {};
        var meta = arch.meta || {};
        function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

        var now = stationNow();
        var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

        lastData = {
          units: meta.rain_units || 'mm',
          current: num(et.current, 0),
          hour: num(et.hour, 0),
          last24h: num(et.last24h, 0),
          month: num(et.month, 0),
          yearTotal: num(et.year, 0),
          monthLabel: months[now.getUTCMonth()],
          year: now.getUTCFullYear(),
          isDay: isDay,
          moonPhase: alm['almanac.moon.phase_name'],
          moonPhasex: num(alm['almanac.moon.ecliptic_angle'], 0),
          moonTilt: num(alm['almanac.moon.parallactic_angle'], 0)
        };
        renderCard(lastData);
        setStatus(true);
      }).catch(function(e){
        console.warn('cardEvapoTranspiration: refresh failed --', e.message);
        setStatus(false);
      });
  }
  refresh();
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardEvapoTranspiration.js failed:", e);
}

/* ===== cardEarthquake.js ===== */
try {
/*
##############################################################################################
# cardEarthquake.js version 2.0.0
#  2.0.0: a brass seismometer (DivumWXBrass.seismometer, brassInstruments.js):
#         magnitude 0-10 with the category colours under the scale, the
#         pulsing rings in the centre of the face in the quake's colour, the
#         reading in a window and the category below it, and a steel needle
#         that swings to each new quake. 167px across, as the Sun & Moon dial.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardEarthquake.js =====================
(function(){
  var EQ_JSON_URL = './jsondata/eq.txt';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: '2-digit', month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; });
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function eventTimeLabel(isoString){
    if (!isoString) return '\u2014';
    var d = new Date(isoString);
    if (isNaN(d.getTime())) return '\u2014';
    var p = stationParts(d);
    return p.hour + ':' + p.minute + ':' + p.second + ' ' + (+p.day) + ' ' + p.month + ' ' + p.year;
  }

  // ---- Distance units: distances arrive in km; show them in the dashboard's
  // unit (km / mi / NM). Depth is in mi for 'mi', otherwise km. ----
  function distUnit(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key] && SYSTEMS[key].dist) return SYSTEMS[key].dist;
    } catch (e) {}
    return 'km';
  }
  var distUnitNow = distUnit();
  function fmtDistKm(km){
    var u = distUnitNow;
    var v = u === 'mi' ? km * 0.621371 : u === 'nm' ? km * 0.539957 : km;
    return v.toFixed(1) + ' ' + (u === 'nm' ? 'NM' : u === 'mi' ? 'mi' : 'km');
  }
  function fmtDepthKm(km){
    return distUnitNow === 'mi' ? (km * 0.621371).toFixed(1) + ' mi' : km.toFixed(1) + ' km';
  }

  function haversineKm(lat1, lon1, lat2, lon2){
    var R = 6371;
    var toRad = function(d){ return d * Math.PI / 180; };
    var dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  var MAG_CATEGORIES = [
    { max: 4.0, label: 'Minor', color: '#2e8b57' },
    { max: 5.0, label: 'Light', color: '#fde396' },
    { max: 6.0, label: 'Moderate', color: '#ff964f' },
    { max: 7.0, label: 'Strong', color: '#ff6181' },
    { max: 8.0, label: 'Great', color: '#be688b' },
    { max: Infinity, label: 'Major', color: '#007FFF' }
  ];
  function categoryFor(mag){
    for (var i = 0; i < MAG_CATEGORIES.length; i++){
      if (mag < MAG_CATEGORIES[i].max) return MAG_CATEGORIES[i];
    }
    return MAG_CATEGORIES[MAG_CATEGORIES.length - 1];
  }

  var mount = document.getElementById('earthquakeCard23');
  if (!mount || !window.d3) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Earthquake');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label, opts){
    var wrap = opts && opts.wrap;
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.boxSizing = 'border-box';
    row.style.borderBottom = '1px solid var(--bs-border-color)';
    if (wrap) {
      row.style.minHeight = '20px';
      row.style.padding = '3px 0';
    } else {
      row.style.height = '20px';
      row.style.overflow = 'hidden';
    }

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = 'var(--bs-body-color)';
    labelEl.style.opacity = '0.85';
    labelEl.style.whiteSpace = 'nowrap';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    if (wrap) {
      valueEl.style.whiteSpace = 'normal';
      valueEl.style.wordBreak = 'break-word';
      valueEl.style.lineHeight = '1.25';
    } else {
      valueEl.style.whiteSpace = 'nowrap';
      valueEl.style.overflow = 'hidden';
      valueEl.style.textOverflow = 'ellipsis';
    }
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var locationText = addChipRow('Location', { wrap: true });
  var timeText       = addChipRow('Time');
  var depthText         = addChipRow('Depth');
  var epicenterText        = addChipRow('Epicenter', { wrap: true });
  var categoryText            = addChipRow('Category');
  categoryText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'modalEarthquakeMap.html';
  cardLink.setAttribute('data-modal', 'Earthquakes');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Earthquake Map');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '900px');
  cardLink.setAttribute('data-modal-height', '620px');
  cardLink.setAttribute('data-url', 'modalEarthquakeMap.html');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  // the seismometer: 167px across, as the Sun & Moon dial
  var BANDS = MAG_CATEGORIES.map(function(c, i){ return [i ? MAG_CATEGORIES[i - 1].max : 0, Math.min(c.max, 10), c.color]; });
  var dialEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  dialEl.setAttribute('class', 'brass');
  dialEl.setAttribute('width', '169.3'); dialEl.setAttribute('height', '169.3');
  dialEl.setAttribute('role', 'img');
  dialEl.style.display = 'block';
  leftPane.appendChild(dialEl);
  var dial = null, dialMag = null;
  function drawDial(){
    dial = window.DivumWXBrass && DivumWXBrass.seismometer ? DivumWXBrass.seismometer(dialEl, { bands: BANDS }) : null;
    dialMag = null;
  }
  drawDial();

  function renderCard(v){
    if (dial){
      var changed = dialMag !== null && dialMag !== v.magnitude;
      dial.update(v.magnitude, v.magnitude.toFixed(1), v.cat.label, dialMag === null || changed, v.cat.color);
      dialMag = v.magnitude;
    }
    dialEl.setAttribute('aria-label', DivumWXI18N.t('Magnitude') + ' ' + v.magnitude.toFixed(1) + ', ' + DivumWXI18N.t(v.cat.label));

    // ---- Right pane: 5 readouts as label/value chip rows ----
    locationText.textContent = v.location;
    timeText.textContent = v.time;
    depthText.textContent = fmtDepthKm(v.depth);
    epicenterText.textContent = fmtDistKm(v.distanceKm) + (v.station ? ' (from ' + v.station + ')' : '');
    categoryText.textContent = DivumWXI18N.t(v.cat.label);

    // ---- Minimal mode: the hero value in place of the graphic ----
    if (mmHero) mmHero.update({
      value: v.magnitude.toFixed(1), unit: 'M',
      sub: v.location + ' \u00B7 ' + fmtDistKm(v.distanceKm),
      bar: { bands: MAG_CATEGORIES.map(function(c, i){ return [i ? MAG_CATEGORIES[i - 1].max : 0, Math.min(c.max, 10), c.color]; }),
             lo: 2, hi: 9, cur: v.magnitude, loText: '2', hiText: '9' }
    });
  }

  var lastData = null;
  window.addEventListener('i18nready', function(){
    if (lastData) renderCard(lastData);
  });
  window.addEventListener('themechange', function(){
    drawDial();
    if (lastData && dial) { dial.update(lastData.magnitude, lastData.magnitude.toFixed(1), lastData.cat.label, false, lastData.cat.color); dialMag = lastData.magnitude; }
  });
  window.addEventListener('unitsystemchange', function(e){
    var cfg = e.detail && e.detail.config;
    distUnitNow = (cfg && cfg.dist) || distUnit();
    if (lastData) renderCard(lastData);
  });
  window.addEventListener('storage', function(e){
    if (e.key === 'dashboardUnitSystem') { distUnitNow = distUnit(); if (lastData) renderCard(lastData); }
  });
  function refresh(){
    Promise.allSettled([
      fetch(EQ_JSON_URL + ((EQ_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      var eqResult = results[0], archResult = results[1];
      if (eqResult.status === 'rejected') console.warn('cardEarthquake: eq.txt fetch failed --', eqResult.reason.message);
      if (archResult.status === 'rejected') console.warn('cardEarthquake: archive.json fetch failed --', archResult.reason.message);

      var eq = eqResult.status === 'fulfilled' ? eqResult.value : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var props = (eq.features && eq.features[0] && eq.features[0].properties) || {};
      var meta = arch.meta || {};
      function num(x, fallback){ return (typeof x === 'number' && !isNaN(x)) ? x : (fallback || 0); }

      var stationLat = num(meta.latitude, 51.94), stationLon = num(meta.longitude, -0.987);
      var quakeLat = num(props.lat, 0), quakeLon = num(props.lon, 0);
      var magnitude = num(props.mag, 0);

      lastData = {
        location: props.flynn_region || DivumWXI18N.t('Unknown location'),
        time: eventTimeLabel(props.time),
        depth: num(props.depth, 0),
        distanceKm: haversineKm(stationLat, stationLon, quakeLat, quakeLon),
        station: meta.station_location || '',
        magnitude: magnitude,
        cat: categoryFor(magnitude)
      };
      renderCard(lastData);
      setStatus(eqResult.status === 'fulfilled' && archResult.status === 'fulfilled');
    }).catch(function(e){
      console.warn('cardEarthquake: refresh failed --', e.message);
      setStatus(false);
    });
  }
  refresh();
  setInterval(refresh, POLL_MS);
})();
} catch (e) {
  console.error("cardsBundle: cardEarthquake.js failed:", e);
}

/* ===== cardWebcam.js ===== */
try {
/*
##############################################################################################
# cardWebcam.js version 1.3.0
#  1.3.0: 'daylight' is from first light to last light (was sunrise to sunset).
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardWebcam.js =====================
// Up to four webcam cards: cardWebcam (webcam 1, #webcamCard24) and
// cardWebcam2..4 (#webcam2Card28, #webcam3Card29, #webcam4Card30). Each
// one's title, image and display come from archive.json meta.webcams
// (written from [DivumWXCards] by the installer; webcam 1 also falls back to
// meta.webcam_title / meta.webcam_image):
//   'daylight' - the live image from first light to last light (the sun less
//                than 6 degrees below the horizon), and its night-time
//                image after dark (night_image, set by the installer;
//                img/nightTime.svg when there isn't one or it won't load);
//   '24hr'     - the live image all the time.
// Webcam 1's card opens the timelapse (made from its image); the others open
// modalWebcam.html?cam=N, a larger live view.
(function(){
  var LOOP_JSON_URL = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var ASTRO_JSON_URL = './jsondata/almanac.json';
  var POLL_MS = 30 * 1000;
  var IMAGE_STALE_S = 600;   // a live image older than this turns the dot red
  var FIRST_LIGHT_ALT = -6;  // degrees: civil twilight, as the Sun & Moon card's first and last light
  var MOUNTS = { 1: 'webcamCard24', 2: 'webcam2Card28', 3: 'webcam3Card29', 4: 'webcam4Card30' };

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }
  function cacheBustToken(){
    var p = stationParts(new Date());
    return p.year + p.month + p.day + p.hour + p.minute + p.second;
  }
  function getJson(url){
    return fetch(url + (url.indexOf('?') > -1 ? '&' : '?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  // Fresh if the file changed within maxAge seconds (or the server doesn't say).
  function checkFresh(url, maxAge){
    return fetch(url, { method: 'HEAD', cache: 'no-store' }).then(function(r){
      var lm = r.headers.get('Last-Modified');
      if (!lm) return true;
      var age = (Date.now() - new Date(lm).getTime()) / 1000;
      return isNaN(age) ? true : age <= maxAge;
    }).catch(function(){ return true; });
  }

  // Between first and last light at the station or not, shared by all the webcam cards each poll.
  var dayPromise = null, dayAt = 0;
  function isDayNow(){
    if (dayPromise && Date.now() - dayAt < POLL_MS / 2) return dayPromise;
    dayAt = Date.now();
    dayPromise = Promise.allSettled([getJson(LOOP_JSON_URL), getJson(ASTRO_JSON_URL)]).then(function(res){
      var o = res[0].status === 'fulfilled' ? (res[0].value.observations || {}) : {};
      var alm = res[1].status === 'fulfilled' ? res[1].value : {};
      if (res[0].status === 'rejected') console.warn('cardWebcam: loop.json fetch failed --', res[0].reason.message);
      if (res[1].status === 'rejected') console.warn('cardWebcam: almanac.json fetch failed --', res[1].reason.message);
      var alt = alm['almanac.sun.alt'];
      if (typeof alt === 'number' && !isNaN(alt)) return alt > FIRST_LIGHT_ALT;
      // without the almanac, the nearest thing known: sunrise to sunset
      if (o.isDay === 0 || o.isDay === 1) return o.isDay === 1;
      return null;   // unknown
    });
    return dayPromise;
  }

  function makeCard(n, mount){
    var cam = { title: null, description: null,
                image: n === 1 ? 'img/picam.jpg' : 'img/webcam' + n + '.jpg', mode: 'daylight',
                nightImage: null };
    var dayLabel = function(){ return DivumWXI18N.t('Webcam') + (n > 1 ? ' ' + n : ''); };
    // The card's label: the webcamN_title set in [DivumWXCards], or
    // "Webcam N" when there isn't one.
    var camLabel = function(){ return cam.title || dayLabel(); };

    mount.innerHTML = '';
    mount.style.position = 'relative';
    mount.style.display = 'flex';
    mount.style.flexDirection = 'column';
    mount.style.borderBottom = '0';

    var titleBar = document.createElement('div');
    titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
      'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;background:transparent;';
    titleBar.style.color = 'var(--bs-body-color)';
    var titleLabel = document.createElement('span');
    titleLabel.textContent = camLabel();
    titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    var statusWrap = document.createElement('span');
    statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
    var statusDot = document.createElement('span');
    statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
    var statusTime = document.createElement('span');
    statusWrap.appendChild(statusDot); statusWrap.appendChild(statusTime);
    titleBar.appendChild(titleLabel); titleBar.appendChild(statusWrap);
    mount.appendChild(titleBar);

    function setStatus(ok){
      statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
      var t = stationNow();
      statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
    }

    var body = document.createElement('div');
    body.style.cssText = 'height:175px;width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;';
    mount.appendChild(body);

    var imgLink = document.createElement('a');
    imgLink.className = 'card-whole-link';
    imgLink.setAttribute('data-type', 'iframe');
    imgLink.style.cssText = 'display:block;width:100%;height:100%;';
    body.appendChild(imgLink);
    function setLink(){
      if (n === 1) {
        imgLink.href = 'modalTimelapse.html';
        imgLink.setAttribute('data-modal', 'Timelapse');
        imgLink.setAttribute('data-title', DivumWXI18N.t('Timelapse') + ' - ' + camLabel());
        imgLink.setAttribute('data-modal-width', '760px');
        imgLink.setAttribute('data-modal-height', '460px');
        imgLink.setAttribute('data-url', 'modalTimelapse.html');
      } else {
        var url = 'modalWebcam.html?cam=' + n;
        imgLink.href = url;
        imgLink.setAttribute('data-modal', 'Webcam');
        imgLink.setAttribute('data-title', camLabel());
        imgLink.setAttribute('data-modal-width', '1000px');
        imgLink.setAttribute('data-modal-height', '680px');
        imgLink.setAttribute('data-url', url);
      }
      // Hover text: the title, then the webcamN_description if there is one.
      var tip = cam.description ? camLabel() + '\n' + cam.description : camLabel();
      titleBar.title = tip;
      imgLink.title = tip;
      if (img) img.alt = camLabel();
    }
    setLink();

    var img = document.createElement('img');
    img.alt = 'weathercam';
    img.style.cssText = 'display:block;width:100%;height:100%;object-fit:cover;border-radius:5px;';
    imgLink.appendChild(img);

    var lastIsDay = null;
    function refresh(){
      isDayNow().then(function(day){
        lastIsDay = day;
        // Daylight webcams show their night-time image after dark, or the
        // night-time page if it isn't set or won't load. (If day or night
        // can't be told, show the live image.)
        if (cam.mode !== '24hr' && day === false){
          titleLabel.textContent = n === 1 ? DivumWXI18N.t('Timelapse') + ' - ' + camLabel() : camLabel();
          img.onload = null;
          img.onerror = function(){ img.onerror = null; img.src = 'img/nightTime.svg'; };
          img.src = cam.nightImage || 'img/nightTime.svg';
          setStatus(false);
          return;
        }
        titleLabel.textContent = camLabel();
        var imageOk = null, fresh = null;
        function done(){ if (imageOk !== null && fresh !== null) setStatus(imageOk && fresh); }
        img.onload = function(){ imageOk = true; done(); };
        img.onerror = function(){ imageOk = false; done(); };
        img.src = cam.image + '?v=' + cacheBustToken();
        // Webcam 1 in daylight is judged by its timelapse, as before;
        // otherwise by how recently the image itself changed.
        var check = (n === 1 && cam.mode !== '24hr')
          ? checkFresh('./webcam-timelapse/day.mp4?v=' + cacheBustToken(), 300)
          : checkFresh(cam.image + '?v=' + cacheBustToken(), IMAGE_STALE_S);
        check.then(function(f){ fresh = f; done(); });
      }).catch(function(e){
        console.warn('cardWebcam ' + n + ': refresh failed --', e.message);
        setStatus(false);
      });
    }
    var configured = n === 1;
    function configure(meta){
      var list = (meta && Array.isArray(meta.webcams)) ? meta.webcams : [];
      var c = list.filter(function(w){ return w && w.n === n; })[0];
      if (c) configured = true;
      if (c) {
        if (c.title) cam.title = c.title;
        if (c.description) cam.description = c.description;
        if (c.image) cam.image = c.image;
        if (c.mode === '24hr' || c.mode === 'daylight') cam.mode = c.mode;
        if (c.night_image) cam.nightImage = c.night_image;
      } else if (n === 1 && meta) {   // before meta.webcams existed
        if (meta.webcam_title) cam.title = meta.webcam_title;
        if (meta.webcam_image) cam.image = meta.webcam_image;
      }
      setLink();
      // A webcam 2-4 card with no settings stays hidden, even on a page
      // that shows every card (no enabled_cards list).
      if (!configured && !mount.classList.contains('card-not-enabled')) {
        mount.classList.add('card-not-enabled');
        if (typeof window.hideIncompleteRow === 'function') window.hideIncompleteRow();
      }
    }
    window.addEventListener('i18nready', function(){
      setLink();
      if (lastIsDay !== null) refresh();
    });
    return {
      configure: configure,
      // Webcams 2-4 only run once set up, and no hidden card polls.
      refresh: function(){ if (configured && !mount.classList.contains('card-not-enabled')) refresh(); }
    };
  }

  var cards = [];
  Object.keys(MOUNTS).forEach(function(k){
    var el = document.getElementById(MOUNTS[k]);
    if (el) cards.push(makeCard(+k, el));
  });
  if (!cards.length) return;
  getJson(ARCHIVE_JSON_URL).then(function(data){ return data && data.meta; })
    .catch(function(e){ console.warn('cardWebcam: config fetch failed --', e.message); return null; })
    .then(function(meta){
      cards.forEach(function(c){ c.configure(meta); c.refresh(); });
      setInterval(function(){ cards.forEach(function(c){ c.refresh(); }); }, POLL_MS);
    });
})();
} catch (e) {
  console.error("cardsBundle: cardWebcam.js failed:", e);
}
/* ===== cardStationImage.js ===== */
try {
/*
##############################################################################################
# cardStationImage.js version 1.0.0
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardStationImage.js =====================

(function(){
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var STATION_IMAGE_TITLE = DivumWXI18N.t('Station Image');
  var STATION_IMAGE_PATH = 'img/stationImage.jpg';
  var POLL_MS = 30 * 1000;

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }

  var mount = document.getElementById('stationImageCard25');
  if (!mount) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  titleLabel.textContent = 'Station Image';
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  var body = document.createElement('div');
  body.style.height = '175px';
  body.style.width = '100%';
  body.style.boxSizing = 'border-box';
  body.style.display = 'flex';
  body.style.alignItems = 'center';
  body.style.justifyContent = 'center';
  mount.appendChild(body);

  var img = document.createElement('img');
  img.alt = STATION_IMAGE_TITLE;
  img.style.display = 'block';
  img.style.width = '100%';
  img.style.height = '100%';
  img.style.objectFit = 'cover';
  img.style.borderRadius = '5px';
  body.appendChild(img);

  var titleOverriddenByConfig = false;
  window.addEventListener('i18nready', function(){

    if (!titleOverriddenByConfig) {
      STATION_IMAGE_TITLE = DivumWXI18N.t('Station Image');
      img.alt = STATION_IMAGE_TITLE;
    }
  });

  function refresh(){
    img.onload = function(){ setStatus(true); };
    img.onerror = function(){ setStatus(false); };
    img.src = STATION_IMAGE_PATH;
  }
  function fetchStationImageConfig(){
    return fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(data){
        var m = data && data.meta;
        if (m && m.station_image_title) { STATION_IMAGE_TITLE = m.station_image_title; img.alt = STATION_IMAGE_TITLE; titleOverriddenByConfig = true; }
        if (m && m.station_image_path) STATION_IMAGE_PATH = m.station_image_path;
      })
      .catch(function(e){
        console.warn('cardStationImage: config fetch failed --', e.message);
      });
  }

  fetchStationImageConfig().then(function(){
    refresh();
    setInterval(refresh, POLL_MS);
  });
})();
} catch (e) {
  console.error("cardsBundle: cardStationImage.js failed:", e);
}
/* ===== cardWindyRadar.js ===== */
try {
/*
##############################################################################################
# cardWindyRadar.js version 3.1.0
#  3.1.0: no strip across the dashboard: a click opens the modal.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardWindyRadar.js =====================
// Live Windy.com weather radar centred on the station, laid out like the
// webcam card. The radar plays through once on each load, then stops on a
// still map. The map here is look-only: like other cards, clicking
// anywhere on the card opens the larger, interactive map
// (modalWindyRadar.html), and hovering says so. Station latitude/longitude
// come from archive.json meta (weewx.conf [Station]). If archive.json can't
// be read as the page loads (busy server, file being rewritten), the card
// keeps trying until it can, and meanwhile uses the position it last read
// in this browser.
// 3.0.0: Windy only; the LibreWXR radar source (2.0.0-2.8.0) is removed.
(function(){
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var MODAL_URL = 'modalWindyRadar.html';
  var CARD_ZOOM = 7;
  var RELOAD_MS = 15 * 60 * 1000;   // refresh (and play once again) every 15 minutes
  // How long the radar plays before the card swaps to a still map, counted
  // from the moment Windy's page loads. Windy's speed can't be set from
  // the dashboard, so time one run of the loop on your site and adjust.
  var PLAY_ONCE_SECONDS = 15;

  var lat = null, lon = null, stationName = '';

  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationParts(date){
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(date).forEach(function(p){ parts[p.type] = p.value; });
    return parts;
  }
  function stationNow(){
    var p = stationParts(new Date());
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }

  // The Windy link is kept to exactly the parameters confirmed to centre
  // on the station. Left out on purpose:
  //  - product: radar is imagery, not a forecast model; with product=radar
  //    Windy ignored lat/lon and centred on the viewer's IP location;
  //  - metricRain/metricTemp/metricWind: the map went back off-centre
  //    when these were sent, so Windy picks its own units;
  //  - marker=true marks the *viewer's* own location (from their IP
  //    address), not the station; the card draws its own station dot;
  //  - detailLat/detailLon only matter for Windy's forecast panel.
  // play=true starts Windy's radar animation by itself. Windy then loops
  // it, so the card stops it by swapping in the same map without play.
  function windyUrl(play){
    var q = [
      'type=map', 'location=coordinates',
      'zoom=' + CARD_ZOOM,
      'overlay=radar', 'level=surface',
      'lat=' + lat, 'lon=' + lon,
      'message=true'
    ];
    if (play) q.push('play=true');
    return 'https://embed.windy.com/embed.html?' + q.join('&');
  }

  var mount = document.getElementById('windyRadarCard26');
  if (!mount) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  // One line whatever the page's styles: the title shortens, the time stays.
  titleBar.style.flexDirection = 'row';
  titleBar.style.flexWrap = 'nowrap';
  titleBar.style.whiteSpace = 'nowrap';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  titleLabel.textContent = DivumWXI18N.t('Windy Radar');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';
  titleLabel.style.minWidth = '0';
  titleLabel.style.flex = '1 1 auto';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.whiteSpace = 'nowrap';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  var body = document.createElement('div');
  body.style.position = 'relative';
  body.style.height = '175px';
  body.style.width = '100%';
  body.style.boxSizing = 'border-box';
  body.style.borderRadius = '5px';
  body.style.overflow = 'hidden';
  body.style.background = 'var(--bs-tertiary-bg)';
  mount.appendChild(body);

  // The map. Look-only on the card (the whole-card link below sits over
  // it); the larger map is the interactive one. Frames are created per
  // load (see loadNow), so this starts empty.
  var frame = null;
  function newFrame(){
    var f = document.createElement('iframe');
    f.title = 'Windy weather radar';
    f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    f.style.position = 'absolute';
    f.style.inset = '0';
    f.style.width = '100%';
    f.style.height = '100%';
    f.style.border = '0';
    // look-only, on the card and in the strip: a click opens the larger,
    // live map
    f.style.pointerEvents = 'none';
    f.setAttribute('tabindex', '-1');
    return f;
  }

  var message = document.createElement('div');
  message.style.position = 'absolute';
  message.style.inset = '0';
  message.style.display = 'flex';
  message.style.alignItems = 'center';
  message.style.justifyContent = 'center';
  message.style.padding = '12px';
  message.style.textAlign = 'center';
  message.style.fontSize = '11px';
  message.style.color = 'var(--bs-secondary-color, var(--bs-body-color))';
  message.style.pointerEvents = 'none';
  message.textContent = '…';
  body.appendChild(message);

  // Station pin. Windy centres the map on the station's coordinates, and
  // the card's map can't be moved, so the station is always at the middle.
  // Drawn as an amber pin, not a dot: Windy's own pulsing blue dot marks
  // the *viewer's* guessed location, and red/orange blobs are rain on
  // the radar, so a pin shape can't be mistaken for either. The pin's
  // tip sits exactly on the station (the middle of the map).
  var stationDot = document.createElement('div');
  stationDot.title = 'Weather station';
  stationDot.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="28" viewBox="0 0 20 28" aria-hidden="true"><path d="M10 27C10 27 1.5 16.6 1.5 10.2A8.5 8.5 0 0 1 18.5 10.2C18.5 16.6 10 27 10 27Z" fill="#F59E0B" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="10" r="3.2" fill="#fff"/></svg>';
  stationDot.style.position = 'absolute';
  stationDot.style.left = '50%';
  stationDot.style.top = '50%';
  stationDot.style.width = '20px';
  stationDot.style.height = '28px';
  stationDot.style.margin = '-27px 0 0 -10px';
  stationDot.style.lineHeight = '0';
  stationDot.style.filter = 'drop-shadow(0 1px 2px rgba(0,0,0,.7))';
  stationDot.style.zIndex = '2';
  stationDot.style.pointerEvents = 'none';
  stationDot.style.display = 'none';
  body.appendChild(stationDot);

  // Whole-card link to the larger map, over the title bar and the map,
  // like other cards. data-type="iframe" makes the dashboard's own modal
  // handler open it.
  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = MODAL_URL;
  cardLink.setAttribute('data-modal', 'Windy Radar');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1350px');
  cardLink.setAttribute('data-modal-height', '900px');
  cardLink.setAttribute('data-url', MODAL_URL);
  cardLink.setAttribute('aria-label', 'Open the larger Windy map');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  cardLink.style.zIndex = '3';
  mount.appendChild(cardLink);

  // ---- Tooltip ----
  // The dashboard's generic card tooltip would say "open Windy Radar
  // charts", so this card sets its own text in the same #cardHoverTip,
  // keeping the dashboard's drag hint. Falls back to the browser's own
  // tooltip on pages without #cardHoverTip.
  function cardTip(){
    return 'Click to open the larger Windy map.<br>' +
      'The amber pin marks the weather station.<br>' +
      'Click and hold to drag and drop cards into preferred position';
  }
  var CARD_TIP = cardTip();
  var tipTimer = null;
  function hoverTip(){ return document.getElementById('cardHoverTip'); }
  if (!hoverTip()) cardLink.title = CARD_TIP.replace(/<br>/g, '\n');
  function placeTip(tip, e){
    tip.style.left = (e.clientX + 14) + 'px';
    tip.style.top = (e.clientY + 14) + 'px';
  }
  cardLink.addEventListener('mouseenter', function(e){
    var tip = hoverTip();
    if (!tip) return;
    // Defer a tick so this wins over the dashboard's own card tooltip,
    // which it sets on the same mouseenter.
    setTimeout(function(){
      tip.innerHTML = cardTip();
      placeTip(tip, e);
      tip.classList.add('visible');
      clearTimeout(tipTimer);
      tipTimer = setTimeout(function(){ tip.classList.remove('visible'); }, 10000);
    }, 0);
  });
  function hideTip(){
    var tip = hoverTip();
    clearTimeout(tipTimer);
    if (tip) tip.classList.remove('visible');
  }
  cardLink.addEventListener('mouseleave', hideTip);
  // The modal covers the card, so mouseleave won't fire once it opens.
  cardLink.addEventListener('click', function(){ setTimeout(hideTip, 0); });

  function modalTitle(){
    var base = DivumWXI18N.t('Windy Radar');
    return stationName ? base + ' - ' + stationName : base;
  }

  // Windy centres its map in the wrong place if it loads while its frame
  // is off screen or not yet laid out, so only (re)load once the card is
  // visible, sized, and the tab is in the foreground.
  var onScreen = false, pendingLoad = false;
  function ready(){
    return onScreen && !document.hidden && body.clientWidth > 0 && body.clientHeight > 0;
  }
  function load(){
    if (lat === null || lon === null) return;
    if (!ready()) { pendingLoad = true; return; }
    pendingLoad = false;
    requestAnimationFrame(function(){ requestAnimationFrame(loadNow); });
  }
  function flushPending(){ if (pendingLoad && ready()) load(); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function(entries){
      onScreen = entries[entries.length - 1].isIntersecting;
      flushPending();
    }).observe(body);
  } else {
    onScreen = true;
  }
  document.addEventListener('visibilitychange', flushPending);

  // Play once, then stop. Windy's frame comes from another site, so the
  // dashboard can't pause it. Instead it loads the map with play=true,
  // and after PLAY_ONCE_SECONDS loads the same map without it underneath
  // the playing one, removing the playing one once the still map is
  // ready, so there's no flash. Each new frame loads behind the current
  // one, on screen and full size, which keeps Windy's centring right.
  var loadTimer = null, stopTimer = null, generation = 0;
  function showFrame(f, playing, gen){
    f.onload = function(){
      if (gen !== generation) { f.remove(); return; }
      clearTimeout(loadTimer);
      if (frame && frame !== f) frame.remove();
      frame = f;
      message.style.display = 'none';
      stationDot.style.display = 'block';
      stationDot.style.transition = 'none';
      stationDot.style.opacity = '1';
      setStatus(true);
      // The radar plays once, on the card and in the strip.
      if (playing) stopTimer = setTimeout(function(){ stopPlaying(gen); }, PLAY_ONCE_SECONDS * 1000);
    };
    f.src = windyUrl(playing);
    body.insertBefore(f, body.firstChild);
  }
  function loadNow(){
    var gen = ++generation;
    clearTimeout(loadTimer);
    clearTimeout(stopTimer);
    // Drop any half-loaded frame from an earlier load.
    Array.prototype.forEach.call(body.querySelectorAll('iframe'), function(f){ if (f !== frame) f.remove(); });
    // Windy gives no error event for a blocked or failed embed, so treat
    // "no load event within 20 s" as a failure for the status dot.
    loadTimer = setTimeout(function(){ setStatus(false); }, 20000);
    showFrame(newFrame(), true, gen);
  }
  function stopPlaying(gen){
    if (gen !== generation || !frame) return;
    if (!ready()) { setTimeout(function(){ stopPlaying(gen); }, 1000); return; }
    showFrame(newFrame(), false, gen);
  }

  // The last position read, kept in this browser so a failed first read
  // doesn't leave the card blank.
  var COORDS_KEY = 'divumwxWindyStationCoords';
  function cachedCoords(){
    try {
      var c = JSON.parse(localStorage.getItem(COORDS_KEY) || 'null');
      if (c && isFinite(parseFloat(c.lat)) && isFinite(parseFloat(c.lon))) return c;
    } catch (e) {}
    return null;
  }
  function saveCoords(){
    try { localStorage.setItem(COORDS_KEY, JSON.stringify({ lat: lat, lon: lon, name: stationName })); } catch (e) {}
  }

  var configError = '';
  // Resolves true once archive.json gave a position.
  function fetchConfig(){
    return fetch(ARCHIVE_JSON_URL + '?_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(data){
        var m = (data && data.meta) || {};
        if (m.station_location) stationName = String(m.station_location);
        var la = parseFloat(m.latitude), lo = parseFloat(m.longitude);
        if (!isFinite(la) || !isFinite(lo)) throw new Error('no latitude/longitude in archive.json');
        var changed = lat !== la.toFixed(3) || lon !== lo.toFixed(3);
        lat = la.toFixed(3); lon = lo.toFixed(3);
        saveCoords();
        return changed;
      })
      .then(function(changed){ configError = ''; return { ok: true, changed: changed }; })
      .catch(function(e){
        configError = e.message;
        console.warn('cardWindyRadar: config fetch failed --', e.message);
        return { ok: false };
      });
  }

  var started = false, retryMs = 5000;
  function begin(){
    if (started) return;
    started = true;
    load();
    setInterval(load, RELOAD_MS);
  }
  function attempt(){
    fetchConfig().then(function(res){
      cardLink.setAttribute('data-title', modalTitle());
      if (res.ok) {
        if (started && res.changed) load();   // was showing a remembered position
        begin();
        return;
      }
      if (!started) {
        var c = cachedCoords();
        if (c) {
          lat = String(c.lat); lon = String(c.lon);
          if (!stationName && c.name) stationName = c.name;
          cardLink.setAttribute('data-title', modalTitle());
          begin();
        } else {
          message.textContent = 'Waiting for the station location\u2026';
          message.style.display = 'flex';
          setStatus(false);
        }
      }
      statusDot.title = "Can't read the station location from jsondata/archive.json (" + configError + '); trying again';
      // Keep trying, less often each time, until archive.json can be read.
      setTimeout(attempt, retryMs);
      retryMs = Math.min(retryMs * 2, 60000);
    });
  }
  attempt();

  window.addEventListener('i18nready', function(){
    titleLabel.textContent = DivumWXI18N.t('Windy Radar');
    cardLink.setAttribute('data-title', modalTitle());
  });
})();
} catch (e) {
  console.error("cardsBundle: cardWindyRadar.js failed:", e);
}

/* ===== cardSolarEnergy.js ===== */
try {
/*
##############################################################################################
# cardSolarEnergy.js version 1.2.0
#  1.2.0: Brass and Enamel: a brass wattmeter for the panels' output, 0 to the
#         array's rating, with the battery as a brass-cased accumulator below it
#         filled to its charge (DivumWXBrass.wattmeter). The needle follows the
#         power. The panel picture, its bolts and weather icon are gone.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardSolarEnergy.js =====================
(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var SOLAR_JSON_URL   = './jsondata/solar_data.json';
  var POLL_MS = 10 * 1000;


  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationNow(){
    var p = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; });
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }



  var mount = document.getElementById('solarEnergyCard26');
  if (!mount) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Solar Energy');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: PV icon + hero power value, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.flexDirection = 'column';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;

  // the wattmeter and its battery
  var meterEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  meterEl.setAttribute('class', 'brass');
  meterEl.setAttribute('width', '100%'); meterEl.setAttribute('height', '100%');
  meterEl.setAttribute('role', 'img');
  meterEl.style.display = 'block';
  leftPane.appendChild(meterEl);
  var shownKw = null;
  // the meter's top: the array's rating (archive.json meta.solar_array_watts), rounded up; else 5 kW
  function meterScale(watts){
    var kw = watts ? watts / 1000 : 5, steps = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50];
    var max = steps.filter(function(x){ return x >= kw; })[0] || Math.ceil(kw / 10) * 10;
    var major = max <= 6 ? 1 : max <= 12 ? 2 : max <= 30 ? 5 : 10;
    return { max: max, major: major, minor: major / (major === 2 ? 4 : 5) };
  }

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.overflow = 'hidden';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label, opts){
    var wrap = opts && opts.wrap;
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.boxSizing = 'border-box';
    row.style.borderBottom = '1px solid var(--bs-border-color)';
    if (wrap) {
      row.style.minHeight = '20px';
      row.style.padding = '3px 0';
    } else {
      row.style.height = '20px';
      row.style.overflow = 'hidden';
    }

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = overlayTextColor;
    labelEl.style.opacity = '0.85';
    labelEl.style.whiteSpace = 'nowrap';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    if (wrap) {
      valueEl.style.whiteSpace = 'normal';
      valueEl.style.wordBreak = 'break-word';
      valueEl.style.lineHeight = '1.25';
    } else {
      valueEl.style.whiteSpace = 'nowrap';
      valueEl.style.overflow = 'hidden';
      valueEl.style.textOverflow = 'ellipsis';
    }
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var gridText      = addChipRow('Grid', { wrap: true });
  var batteryText    = addChipRow('Battery', { wrap: true });
  var loadText          = addChipRow('Total Load');
  var dailyEnergyText       = addChipRow('Solar Daily Energy');
  var dailyExportText          = addChipRow('Grid Daily Export');
  var efficiencyText              = addChipRow('PV Efficiency');
  efficiencyText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=solar&embed=1';
  cardLink.setAttribute('data-modal', 'Solar Energy');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Solar Energy Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=solar&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  function fmtPower(w){
    return (typeof w === 'number' && !isNaN(w)) ? Math.round(Math.abs(w)) + ' W' : '\u2014';
  }
  function fmtEnergy(kwh){
    return (typeof kwh === 'number' && !isNaN(kwh)) ? kwh.toFixed(2) + ' kWh' : '\u2014';
  }

  function renderCard(v){
    var sc = meterScale(v.arrayWatts), kw = typeof v.pvPower === 'number' && !isNaN(v.pvPower) ? Math.max(0, v.pvPower) / 1000 : null;
    var idle = typeof v.batteryPower !== 'number' || Math.abs(v.batteryPower) < 1;
    if (window.DivumWXBrass && DivumWXBrass.wattmeter) DivumWXBrass.wattmeter(meterEl, {
      value: kw || 0, max: sc.max, major: sc.major, minor: sc.minor, from: shownKw,
      text: kw === null ? '\u2014' : kw.toFixed(kw < 10 ? 2 : 1) + ' kW',
      soc: typeof v.batterySOC === 'number' ? v.batterySOC : null,
      state: idle ? DivumWXI18N.t('Idle') : v.batteryState
    });
    shownKw = kw;
    meterEl.setAttribute('aria-label', DivumWXI18N.t('PV Array Generating') + ' ' + fmtPower(v.pvPower));
    gridText.textContent = v.gridState + ' ' + fmtPower(v.gridPower);
    batteryText.textContent = v.batteryState + ' ' + fmtPower(v.batteryPower) + ', ' +
      (typeof v.batterySOC === 'number' ? v.batterySOC.toFixed(0) : '\u2014') + '%';
    loadText.textContent = fmtPower(v.totalLoadPower);
    dailyEnergyText.textContent = fmtEnergy(v.solarDailyEnergy);
    dailyExportText.textContent = fmtEnergy(v.gridDailyExport);
    efficiencyText.textContent = (typeof v.pvEfficiency === 'number' && !isNaN(v.pvEfficiency))
      ? v.pvEfficiency.toFixed(1) + '%' : '\u2014';

    // ---- Minimal mode: the hero value in place of the graphic ----
    // the bar: 0 to the array's rated watts (archive.json meta.solar_array_watts), else 4.5 kW
    var mmPvMax = v.arrayWatts || 4500, mmPvOk = typeof v.pvPower === 'number' && !isNaN(v.pvPower);
    if (mmHero) mmHero.update({
      text: mmPvOk ? fmtPower(v.pvPower) : '\u2014',
      sub: dailyEnergyText.textContent,
      bar: mmPvOk ? { bands: [[0, 1, 'silver'], [1, 1500, '#FFD700'], [1500, 3000, '#ffa242'], [3000, 1e6, '#ff7400']],
             lo: 0, hi: mmPvMax, cur: v.pvPower, loText: '0', hiText: fmtPower(mmPvMax) } : null
    });
  }

  function num(x){ return (typeof x === 'number' && !isNaN(x)) ? x : null; }

  function topicValue(solarData, topic){
    var entry = solarData && solarData.data && solarData.data[topic];
    return entry ? entry.value : null;
  }

  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      window.DivumWXOptional.fetchJson(SOLAR_JSON_URL)
    ]).then(function(results){
      var loopResult = results[0], archResult = results[1], solarResult = results[2];
      if (loopResult.status === 'rejected') console.warn('cardSolarEnergy: loop.json fetch failed --', loopResult.reason.message);
      if (archResult.status === 'rejected') console.warn('cardSolarEnergy: archive.json fetch failed --', archResult.reason.message);
      if (solarResult.status === 'rejected' && !solarResult.reason.skipped) console.warn('cardSolarEnergy: solar_data.json fetch failed --', solarResult.reason.message);


      var o = loopResult.status === 'fulfilled' ? (loopResult.value.observations || {}) : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var solarData = solarResult.status === 'fulfilled' ? solarResult.value : {};

      var pvPower       = num(topicValue(solarData, 'solar_assistant/inverter_1/pv_power/state'));
      var gridPowerRaw   = num(topicValue(solarData, 'solar_assistant/inverter_1/grid_power/state'));
      // Solar Assistant's load_power_non-essential reading is the TOTAL (house + UPS) on this
      // inverter; load_power is the house load without the UPS (non-essential = load_power + essential).
      var totalLoadPower  = num(topicValue(solarData, 'solar_assistant/inverter_1/load_power_non-essential/state'));
      var batteryPowerRaw   = num(topicValue(solarData, 'solar_assistant/total/battery_power/state'));
      var batterySOC             = num(topicValue(solarData, 'solar_assistant/total/battery_state_of_charge/state'));
      var pvEnergyToday               = num(topicValue(solarData, 'solar_assistant/total/pv_energy/state'));
      var gridEnergyOutToday               = num(topicValue(solarData, 'solar_assistant/total/grid_energy_out/state'));


      var batteryState = (batteryPowerRaw !== null && batteryPowerRaw < 0) ? DivumWXI18N.t('Discharging') : DivumWXI18N.t('Charging');

      var gridState = (gridPowerRaw !== null && gridPowerRaw < 0) ? DivumWXI18N.t('Exporting') : DivumWXI18N.t('Importing');

      // The array's rated watts, from the installer (archive.json meta.solar_array_watts).
      // Not set: no efficiency figure.
      var arrayWatts = (arch.meta && typeof arch.meta.solar_array_watts === 'number' && arch.meta.solar_array_watts > 0)
        ? arch.meta.solar_array_watts : null;
      var pvEfficiency = (pvPower !== null && arrayWatts !== null) ? (pvPower / arrayWatts * 100) : null;

      renderCard({
        pvPower: pvPower,
        pvEfficiency: pvEfficiency,
        arrayWatts: arrayWatts,
        batteryState: batteryState,
        batteryPower: batteryPowerRaw,
        batterySOC: batterySOC,
        gridState: gridState,
        gridPower: gridPowerRaw,
        totalLoadPower: totalLoadPower,
        solarDailyEnergy: pvEnergyToday,
        gridDailyExport: gridEnergyOutToday
      });

      var solarConnected = solarResult.status === 'fulfilled' && solarData.connected === true;
      setStatus(loopResult.status === 'fulfilled' && archResult.status === 'fulfilled' && solarConnected);
    }).catch(function(e){
      console.warn('cardSolarEnergy: refresh failed --', e.message);
      setStatus(false);
    });
  }
  refresh();
  setInterval(refresh, POLL_MS);

  window.addEventListener('i18nready', refresh);
})();
} catch (e) {
  console.error("cardsBundle: cardSolarEnergy.js failed:", e);
}

/* ===== cardSolarEnergyFlow.js ===== */
try {
/*
##############################################################################################
# cardSolarEnergyFlow.js version 1.2.1
#  1.2.1: the moving dashes coloured by where the power comes from, as the
#         charts modal's Flow Diagram: PV orange, grid red, battery green,
#         and the inverter's own blue for what it sends out.
#  1.2.0: Brass and Enamel: brass gauge housings joined by brass pipes
#         (DivumWXBrass.flowPanel), in the same places as before: PV into the
#         inverter, the grid above, the battery below, and on the right the
#         Essential and Non-Essential circuits. The Non-Essential gauge and its
#         pipe appear only when the inverter reports both circuits (an EV
#         charger, say); otherwise one Total Load gauge. Gold dashes run along
#         each pipe the way the power moves, faster for more power.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== cardSolarEnergyFlow.js =====================
(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var SOLAR_JSON_URL   = './jsondata/solar_data.json';
  var POLL_MS = 10 * 1000;


  function pad2(n){ return n < 10 ? '0' + n : String(n); }
  function stationNow(){
    var p = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; });
    return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second));
  }



  var mount = document.getElementById('solarEnergyFlowCard27');
  if (!mount) return;
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';

  mount.style.borderBottom = '0';

  var overlayTextColor = 'var(--bs-body-color)';

  var titleBar = document.createElement('div');
  titleBar.style.position = 'absolute';
  titleBar.style.top = '-20px';
  titleBar.style.left = '0';
  titleBar.style.right = '0';
  titleBar.style.height = '20px';
  titleBar.style.boxSizing = 'border-box';
  titleBar.style.display = 'flex';
  titleBar.style.alignItems = 'center';
  titleBar.style.justifyContent = 'space-between';
  titleBar.style.gap = '8px';
  titleBar.style.padding = '0 14px';
  titleBar.style.fontSize = '9px';
  titleBar.style.color = overlayTextColor;
  titleBar.style.background = 'transparent';

  var titleLabel = document.createElement('span');
  DivumWXI18N.applyLabel(titleLabel, 'Solar Power Flow');
  DivumWXI18N.applyAttr(titleLabel, 'title', 'Solar Power Flow');
  titleLabel.style.fontWeight = '600';
  titleLabel.style.whiteSpace = 'nowrap';
  titleLabel.style.overflow = 'hidden';
  titleLabel.style.textOverflow = 'ellipsis';

  var statusWrap = document.createElement('span');
  statusWrap.style.display = 'flex';
  statusWrap.style.alignItems = 'center';
  statusWrap.style.gap = '4px';
  statusWrap.style.flexShrink = '0';
  statusWrap.style.opacity = '0.85';

  var statusDot = document.createElement('span');
  statusDot.style.width = '6px';
  statusDot.style.height = '6px';
  statusDot.style.borderRadius = '50%';
  statusDot.style.background = '#999';
  statusDot.style.flexShrink = '0';

  var statusTime = document.createElement('span');

  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var t = stationNow();
    statusTime.textContent = pad2(t.getUTCHours()) + ':' + pad2(t.getUTCMinutes()) + ':' + pad2(t.getUTCSeconds());
  }

  // ---- 60:40 content split (left: PV icon + hero power value, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.height = '175px';
  contentWrap.style.width = '100%';
  contentWrap.style.boxSizing = 'border-box';
  contentWrap.style.overflow = 'hidden';
  contentWrap.style.display = 'flex';
  contentWrap.style.alignItems = 'stretch';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.position = 'absolute';
  divider.style.left = '60%';
  divider.style.top = '6px';
  divider.style.bottom = '6px';
  divider.style.width = '1px';
  divider.style.background = 'var(--bs-border-color)';
  divider.style.pointerEvents = 'none';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.flex = '0 0 60%';
  leftPane.style.width = '60%';
  leftPane.style.height = '175px';
  leftPane.style.boxSizing = 'border-box';
  leftPane.style.overflow = 'hidden';
  leftPane.style.display = 'flex';
  leftPane.style.flexDirection = 'column';
  leftPane.style.alignItems = 'center';
  leftPane.style.justifyContent = 'center';
  contentWrap.appendChild(leftPane);

  var graphicWrap = document.createElement('div');
  graphicWrap.style.position = 'relative';
  graphicWrap.style.width = '100%';
  graphicWrap.style.height = '100%';
  graphicWrap.style.flex = '1 1 auto';
  graphicWrap.style.boxSizing = 'border-box';
  leftPane.appendChild(graphicWrap);

  // ---- Brass and Enamel: the flow panel ----
  // PV feeds the inverter from the left, the grid from the top, the battery
  // from the bottom; the inverter feeds the Essential and Non-Essential
  // circuits on the right (one Total Load gauge when there's no such split).
  var FLOW_MIN_W = 1;
  var flowEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  flowEl.setAttribute('class', 'brass');
  flowEl.setAttribute('width', '100%'); flowEl.setAttribute('height', '100%');
  flowEl.setAttribute('role', 'img');
  flowEl.style.display = 'block';
  graphicWrap.appendChild(flowEl);
  // seconds per dash: quicker for more power
  function flowDur(w){
    var a = Math.min(Math.abs(w || 0), 5000);
    return +(2.4 - 1.8 * Math.sqrt(a / 5000)).toFixed(2);
  }

  var rightPane = document.createElement('div');
  rightPane.style.flex = '0 0 40%';
  rightPane.style.width = '40%';
  rightPane.style.boxSizing = 'border-box';
  rightPane.style.overflow = 'hidden';
  rightPane.style.display = 'flex';
  rightPane.style.flexDirection = 'column';
  rightPane.style.justifyContent = 'center';
  rightPane.style.padding = '0 10px 0 14px';
  contentWrap.appendChild(rightPane);

  function addChipRow(label, opts){
    var wrap = opts && opts.wrap;
    var row = document.createElement('div');
    row.style.display = 'flex';
    row.style.flexDirection = 'column';
    row.style.justifyContent = 'center';
    row.style.boxSizing = 'border-box';
    row.style.borderBottom = '1px solid var(--bs-border-color)';
    if (wrap) {
      row.style.minHeight = '20px';
      row.style.padding = '3px 0';
    } else {
      row.style.height = '20px';
      row.style.overflow = 'hidden';
    }

    var labelEl = document.createElement('span');
    DivumWXI18N.applyLabel(labelEl, label);
    labelEl.style.fontSize = '7px';
    labelEl.style.fontVariantCaps = 'small-caps';
    labelEl.style.letterSpacing = '.06em';
    labelEl.style.color = overlayTextColor;
    labelEl.style.opacity = '0.85';
    labelEl.style.whiteSpace = 'nowrap';
    row.appendChild(labelEl);

    var valueEl = document.createElement('span');
    valueEl.style.fontSize = '9.5px';
    valueEl.style.fontFamily = '"IBM Plex Mono", ui-monospace, monospace';
    valueEl.style.color = 'var(--bw-accent)';
    if (wrap) {
      valueEl.style.whiteSpace = 'normal';
      valueEl.style.wordBreak = 'break-word';
      valueEl.style.lineHeight = '1.25';
    } else {
      valueEl.style.whiteSpace = 'nowrap';
      valueEl.style.overflow = 'hidden';
      valueEl.style.textOverflow = 'ellipsis';
    }
    row.appendChild(valueEl);

    rightPane.appendChild(row);
    return valueEl;
  }

  var gridText      = addChipRow('Grid', { wrap: true });
  var batteryText    = addChipRow('Battery', { wrap: true });
  var loadText          = addChipRow('Total Load');
  var dailyEnergyText       = addChipRow('Solar Daily Energy');
  var dailyExportText          = addChipRow('Grid Daily Export');
  var efficiencyText              = addChipRow('PV Efficiency');
  efficiencyText.parentElement.style.borderBottom = 'none';

  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'charts-d3.html?type=solar&embed=1';
  DivumWXI18N.applyAttr(cardLink, 'data-modal', 'Solar Power Flow');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Solar Power Flow Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-url', 'charts-d3.html?type=solar&embed=1');
  cardLink.style.position = 'absolute';
  cardLink.style.top = '-20px';
  cardLink.style.left = '0';
  cardLink.style.right = '0';
  cardLink.style.bottom = '0';
  cardLink.style.display = 'block';
  mount.appendChild(cardLink);

  function fmtPower(w){
    return (typeof w === 'number' && !isNaN(w)) ? Math.round(Math.abs(w)) + ' W' : '\u2014';
  }
  function fmtEnergy(kwh){
    return (typeof kwh === 'number' && !isNaN(kwh)) ? kwh.toFixed(2) + ' kWh' : '\u2014';
  }

  function renderDiagram(v){
    var T = function(k){ return DivumWXI18N.t(k); };
    var pvOn   = v.pvPower !== null && v.pvPower > FLOW_MIN_W;
    // Grid: + import (grid -> inverter), - export (inverter -> grid)
    var gIn    = v.gridPower !== null && v.gridPower >  FLOW_MIN_W;
    var gOut   = v.gridPower !== null && v.gridPower < -FLOW_MIN_W;
    // Battery: - discharging (battery -> inverter), + charging (inverter -> battery)
    var bDis   = v.batteryPower !== null && v.batteryPower < -FLOW_MIN_W;
    var bChg   = v.batteryPower !== null && v.batteryPower >  FLOW_MIN_W;
    var loadOn = v.totalLoadPower !== null && v.totalLoadPower > FLOW_MIN_W;
    var essOn  = v.upsLoadPower !== null && v.upsLoadPower > FLOW_MIN_W;
    var nonOn  = v.houseLoadPower !== null && v.houseLoadPower > FLOW_MIN_W;

    var gridMode = v.gridPower === null ? '' : gIn ? T('Import') : gOut ? T('Export') : T('Idle');
    var battMode = v.batteryPower === null ? '' : bDis ? T('Discharging') : bChg ? T('Charging') : T('Idle');
    var soc = (typeof v.batterySOC === 'number' && !isNaN(v.batterySOC)) ? Math.round(v.batterySOC) + '%' : '—';

    var split = v.upsLoadPower !== null && v.houseLoadPower !== null;
    var sunny = '#E8A33A', green = '#5FA37A', red = '#D9645E';
    if (window.DivumWXBrass && DivumWXBrass.flowPanel) DivumWXBrass.flowPanel(flowEl, {
      nodes: {
        pv: { label: T('PV Solar'), value: fmtPower(v.pvPower), colour: sunny, idle: !pvOn },
        grid: { label: T('Grid'), value: fmtPower(v.gridPower), sub: gridMode, colour: gIn ? red : gOut ? green : null, idle: !gIn && !gOut },
        inv: { label: T('Inverter'), value: fmtPower(v.totalLoadPower), sub: v.online === false ? T('Offline') : T('Online'), idle: v.online === false },
        batt: { label: T('Battery'), value: soc, sub: battMode, colour: green, idle: v.batterySOC === null && !bDis && !bChg },
        ess: split ? { label: T('Essential'), value: fmtPower(v.upsLoadPower), idle: !essOn }
                   : { label: T('Total Load'), value: fmtPower(v.totalLoadPower), idle: !loadOn },
        non: split ? { label: T('Non-Essential'), value: fmtPower(v.houseLoadPower), colour: '#E0955A', idle: !nonOn } : null
      },
      flows: { pv: pvOn ? 1 : 0, grid: gIn ? 1 : gOut ? -1 : 0, batt: bChg ? 1 : bDis ? -1 : 0,
               ess: (split ? essOn : loadOn) ? 1 : 0, non: nonOn ? 1 : 0 },
      // as the Flow Diagram: each tracer the colour of where the power comes from
      tracers: { pv: '#F28C1B', grid: gIn ? '#E53935' : '#2B8CEB', batt: bDis ? '#2EA043' : '#2B8CEB', ess: '#2B8CEB', non: '#2B8CEB' },
      durs: { pv: flowDur(v.pvPower), grid: flowDur(v.gridPower), batt: flowDur(v.batteryPower),
              ess: flowDur(split ? v.upsLoadPower : v.totalLoadPower), non: flowDur(v.houseLoadPower) }
    });
    flowEl.setAttribute('aria-label', T('PV Solar') + ' ' + fmtPower(v.pvPower) + ', ' + T('Grid') + ' ' + fmtPower(v.gridPower) + ' ' + gridMode + ', ' + T('Battery') + ' ' + soc);
  }

  function renderCard(v){
    renderDiagram(v);

    gridText.textContent = v.gridState + ' ' + fmtPower(v.gridPower);
    batteryText.textContent = v.batteryState + ' ' + fmtPower(v.batteryPower) + ', ' +
      (typeof v.batterySOC === 'number' ? v.batterySOC.toFixed(0) : '\u2014') + '%';
    loadText.textContent = fmtPower(v.totalLoadPower);
    dailyEnergyText.textContent = fmtEnergy(v.solarDailyEnergy);
    dailyExportText.textContent = fmtEnergy(v.gridDailyExport);
    efficiencyText.textContent = (typeof v.pvEfficiency === 'number' && !isNaN(v.pvEfficiency))
      ? v.pvEfficiency.toFixed(1) + '%' : '\u2014';
  }

  function num(x){ return (typeof x === 'number' && !isNaN(x)) ? x : null; }

  function topicValue(solarData, topic){
    var entry = solarData && solarData.data && solarData.data[topic];
    return entry ? entry.value : null;
  }

  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + ((LOOP_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + ((ARCHIVE_JSON_URL).indexOf('?')>-1?'&':'?') + '_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      window.DivumWXOptional.fetchJson(SOLAR_JSON_URL)
    ]).then(function(results){
      var loopResult = results[0], archResult = results[1], solarResult = results[2];
      if (loopResult.status === 'rejected') console.warn('cardSolarEnergyFlow: loop.json fetch failed --', loopResult.reason.message);
      if (archResult.status === 'rejected') console.warn('cardSolarEnergyFlow: archive.json fetch failed --', archResult.reason.message);
      if (solarResult.status === 'rejected' && !solarResult.reason.skipped) console.warn('cardSolarEnergyFlow: solar_data.json fetch failed --', solarResult.reason.message);


      var o = loopResult.status === 'fulfilled' ? (loopResult.value.observations || {}) : {};
      var arch = archResult.status === 'fulfilled' ? archResult.value : {};
      var solarData = solarResult.status === 'fulfilled' ? solarResult.value : {};

      var pvPower       = num(topicValue(solarData, 'solar_assistant/inverter_1/pv_power/state'));
      var gridPowerRaw   = num(topicValue(solarData, 'solar_assistant/inverter_1/grid_power/state'));
      // Solar Assistant's load_power_non-essential reading is the TOTAL (house + UPS) on this
      // inverter; load_power is the house load without the UPS (non-essential = load_power + essential).
      var totalLoadPower  = num(topicValue(solarData, 'solar_assistant/inverter_1/load_power_non-essential/state'));
      var batteryPowerRaw   = num(topicValue(solarData, 'solar_assistant/total/battery_power/state'));
      var batterySOC             = num(topicValue(solarData, 'solar_assistant/total/battery_state_of_charge/state'));
      var pvEnergyToday               = num(topicValue(solarData, 'solar_assistant/total/pv_energy/state'));
      var gridEnergyOutToday               = num(topicValue(solarData, 'solar_assistant/total/grid_energy_out/state'));

      var houseLoadPower  = num(topicValue(solarData, 'solar_assistant/inverter_1/load_power/state'));
      var upsLoadPower       = num(topicValue(solarData, 'solar_assistant/inverter_1/load_power_essential/state'));


      var batteryState = (batteryPowerRaw !== null && batteryPowerRaw < 0) ? DivumWXI18N.t('Discharging') : DivumWXI18N.t('Charging');

      var gridState = (gridPowerRaw !== null && gridPowerRaw < 0) ? DivumWXI18N.t('Exporting') : DivumWXI18N.t('Importing');

      // The array's rated watts, from the installer (archive.json meta.solar_array_watts).
      // Not set: no efficiency figure.
      var arrayWatts = (arch.meta && typeof arch.meta.solar_array_watts === 'number' && arch.meta.solar_array_watts > 0)
        ? arch.meta.solar_array_watts : null;
      var pvEfficiency = (pvPower !== null && arrayWatts !== null) ? (pvPower / arrayWatts * 100) : null;

      renderCard({
        pvPower: pvPower,
        pvEfficiency: pvEfficiency,
        batteryState: batteryState,
        batteryPower: batteryPowerRaw,
        batterySOC: batterySOC,
        gridState: gridState,
        gridPower: gridPowerRaw,
        totalLoadPower: totalLoadPower,
        houseLoadPower: houseLoadPower,
        upsLoadPower: upsLoadPower,
        solarDailyEnergy: pvEnergyToday,
        gridDailyExport: gridEnergyOutToday,
        online: solarResult.status === 'fulfilled' && solarData.connected === true
      });

      var solarConnected = solarResult.status === 'fulfilled' && solarData.connected === true;
      setStatus(loopResult.status === 'fulfilled' && archResult.status === 'fulfilled' && solarConnected);
    }).catch(function(e){
      console.warn('cardSolarEnergyFlow: refresh failed --', e.message);
      setStatus(false);
    });
  }
  refresh();
  setInterval(refresh, POLL_MS);

  window.addEventListener('i18nready', refresh);
  window.addEventListener('themechange', refresh);
})();
} catch (e) {
  console.error("cardsBundle: cardSolarEnergyFlow.js failed:", e);
}

/* ===== cardSoil.js ===== */
try {
/*
##############################################################################################
# cardSoil.js version 1.5.0
#  1.5.0: Brass and Enamel: the probe in turned brass with copper electrodes,
#         its head a brass case with an enamel window whose lamp shows the
#         moisture band's colour, and the moisture gauge a glass tube with
#         brass caps. The soil cross-section is unchanged.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardSoil.js =====================
// Soil: an Ecowitt WH52 (3-in-1 soil sensor: moisture, temperature and
// electrical conductivity) drawn in a cross-section of soil, the soil as
// dark as it is wet, with today's highs and lows alongside.
// Live values from loop.json, for the fields archive.json meta.soil names
// ([DivumWXCards] soil_channels / soil_names / soil_*_field, default one
// sensor: soilMoist1, soilTemp1, soilEC1); today's highs and lows from
// archive.json "soil", keyed by channel. With more than one sensor the
// channel numbers sit in the title bar: click one to show that sensor (the
// choice is remembered, and the expanded chart follows it).
// 1.4.0: a sensor that reports in loop.json (soilMoist<n> with a value) but
// isn't in soil_channels is shown too, with its number in the title bar, so
// the numbers appear without editing weewx.conf. Its highs and lows are from
// the page's live readings only, and the chart has its history only once
// its channel is in [DivumWXCards] soil_channels (the installer asks).
// Temperatures in loop.json and archive.json are degree_C, EC in uS/cm.
// Until there are any soil figures at all (no WH52 yet, or its fields not
// found), it shows sample data, labelled as such, so its look can be seen.
// Each sensor shows only what its fields in loop.json carry: a WH52 gives
// moisture, temperature and EC; a WH51 only moisture, so it gets just the
// moisture readouts and is drawn as a flat blade without the temperature
// tip and EC electrodes. A field once seen stays shown, so one missing
// packet doesn't change the card.

(function(){
  var LOOP_JSON_URL    = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  var mount = document.getElementById('soilCard33');
  if (!mount || !window.d3) return;

  var currentUnits = loadStoredUnits();
  function loadStoredUnits(){
    try {
      var key = localStorage.getItem('dashboardUnitSystem') || 'uk';
      if (typeof SYSTEMS !== 'undefined' && SYSTEMS[key]) return SYSTEMS[key];
    } catch (e) {}
    return { temp: 'C', wind: 'mph', rain: 'mm' };
  }
  function T(s){ return DivumWXI18N.t(s); }

  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  // ---- Title bar (same as the other cards) ----
  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
  var titleLabel = document.createElement('span');
  titleLabel.textContent = T('Soil');
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.append(statusDot, statusTime);
  var pillWrap = document.createElement('span');
  pillWrap.style.cssText = 'display:none;align-items:center;gap:3px;margin-left:auto;position:relative;z-index:3;';
  titleBar.append(titleLabel, pillWrap, statusWrap);
  mount.appendChild(titleBar);

  // ---- Which sensor is shown (when there is more than one) ----
  var CH_KEY = 'divumwxSoilChannel';
  var sensors = [];
  var channel = null;
  try { channel = localStorage.getItem(CH_KEY); } catch (e) {}
  function chartUrl(compact){
    return 'charts-d3.html?type=soil&embed=1' + (compact ? '&compact=1' : '') + (channel ? '&ch=' + encodeURIComponent(channel) : '');
  }
  function drawPills(){
    pillWrap.innerHTML = '';
    pillWrap.style.display = sensors.length > 1 ? 'flex' : 'none';
    if (sensors.length < 2) return;
    sensors.forEach(function(sn){
      var on = String(sn.channel) === String(channel);
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = sn.channel;
      b.title = (sn.name || (T('Channel') + ' ' + sn.channel)) +
        (sn.detected ? ' (' + T('found in the live data') + ')' : '');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.cssText = 'all:unset;cursor:pointer;min-width:13px;height:13px;line-height:13px;padding:0 3px;box-sizing:border-box;' +
        'border-radius:7px;text-align:center;font-size:8px;font-weight:600;font-family:inherit;' +
        'border:1px solid ' + (on ? 'var(--bw-accent)' : 'var(--bs-border-color)') + ';' +
        'background:' + (on ? 'var(--bw-accent)' : 'transparent') + ';color:' + (on ? 'var(--bs-body-bg,#fff)' : 'var(--bs-body-color)') + ';';
      ['mousedown', 'pointerdown', 'dragstart'].forEach(function(ev){ b.addEventListener(ev, function(e){ e.stopPropagation(); }); });
      b.addEventListener('click', function(e){
        e.preventDefault(); e.stopPropagation();
        if (String(sn.channel) === String(channel)) return;
        selectChannel(String(sn.channel));
      });
      pillWrap.appendChild(b);
    });
  }
  function selectChannel(ch){
    channel = ch;
    try { localStorage.setItem(CH_KEY, ch); } catch (e) {}
    setLinks();
    drawPills();
    // an expanded card follows the sensor chosen
    var row = mount.closest('.card-expand-row');
    var ifr = row && row.querySelector('iframe');
    if (ifr) ifr.src = chartUrl(true);
    if (lastArch) show();
  }

  function setStatus(ok, sample){
    statusDot.style.background = sample ? '#f39c12' : (ok ? '#2ecc71' : '#e74c3c');
    var parts = {};
    new Intl.DateTimeFormat('en-GB', {
      timeZone: StationTime.getTZ(), hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(new Date()).forEach(function(p){ parts[p.type] = p.value; });
    statusTime.textContent = parts.hour + ':' + parts.minute + ':' + parts.second;
  }

  // ---- 60:40 content split (left: the soil, right: readouts) ----
  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
  mount.appendChild(contentWrap);
  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);
  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;display:flex;align-items:center;justify-content:center;';
  contentWrap.appendChild(leftPane);
  // Minimal mode (minimalHero.js): the hero value over the left pane
  var mmHero = window.DivumWXMinimal ? DivumWXMinimal.attach(mount, leftPane) : null;
  var rightPane = document.createElement('div');
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;height:175px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:0 10px 0 14px;';
  contentWrap.appendChild(rightPane);

  function addChipRow(){
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-direction:column;justify-content:center;box-sizing:border-box;overflow:hidden;border-bottom:1px solid var(--bs-border-color);';
    var labelEl = document.createElement('span');
    labelEl.style.cssText = 'font-size:7px;line-height:1;font-variant-caps:small-caps;letter-spacing:.06em;color:var(--bs-body-color);opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    var valueEl = document.createElement('span');
    valueEl.style.cssText = 'font-size:9.5px;line-height:1.2;color:var(--bw-accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:"IBM Plex Mono", ui-monospace, monospace;';
    row.append(labelEl, valueEl);
    rightPane.appendChild(row);
    return { row: row, label: labelEl, value: valueEl };
  }
  var readoutRows = [];
  for (var ri = 0; ri < 6; ri++) readoutRows.push(addChipRow());

  var placeholder = document.createElement('div');
  placeholder.style.cssText = 'position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-size:10px;color:var(--bs-body-color);opacity:.7;text-align:center;padding:0 20px;';
  mount.appendChild(placeholder);

  // Moisture, as a general guide (the right figures depend on the soil).
  var BANDS = [
    [15, 'Very dry', '#e67e22'],
    [30, 'Dry', '#f1c40f'],
    [60, 'Moist', '#2ecc71'],
    [80, 'Wet', '#3498db'],
    [101, 'Saturated', '#2c63c9']
  ];
  function band(m){ for (var i = 0; i < BANDS.length; i++) if (m < BANDS[i][0]) return BANDS[i]; return BANDS[BANDS.length - 1]; }
  // soil colour: dry and sandy at 0%, dark and wet at 100%
  var soilColour = d3.interpolateRgb('#c9a56b', '#3f2a1b');

  // the same scatter every time: stones and water drops placed by a seeded LCG
  function scatter(n, seed, x0, x1, y0, y1){
    var out = [], s = seed;
    function r(){ s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }
    for (var i = 0; i < n; i++) out.push([x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), r()]);
    return out;
  }

  function render(v){
    var unitsTemp = currentUnits.temp;
    function tc(c){ return c === null ? null : (unitsTemp === 'F' ? (c * 9 / 5 + 32) : c); }
    function fmtT(c){ return c === null ? '—' : tc(c).toFixed(1) + '°' + unitsTemp; }
    function fmtEC(e){ return e === null ? '—' : Math.round(e).toLocaleString() + ' µS/cm'; }

    var who = v.name || (sensors.length > 1 ? T('Channel') + ' ' + v.channel : '');
    titleLabel.textContent = T('Soil') + (who ? ' · ' + who : '') + (v.sample ? ' · ' + T('Sample data') : '');
    titleLabel.title = titleLabel.textContent;

    var has = v.has || { moist: true, temp: true, ec: true };
    var full = has.temp || has.ec;           // a WH52; a WH51 has moisture only
    var hasData = v.moist !== null || v.temp !== null || v.ec !== null;
    placeholder.style.display = hasData ? 'none' : 'flex';
    contentWrap.style.visibility = hasData ? 'visible' : 'hidden';
    divider.style.visibility = hasData ? 'visible' : 'hidden';
    if (!hasData){
      if (mmHero) mmHero.update(null);
      placeholder.textContent = T('No Data') + ' — ' + v.fields;
      return;
    }

    var m = v.moist === null ? null : Math.max(0, Math.min(100, v.moist));
    var b = m === null ? null : band(m);
    var wet = m === null ? 0.35 : m / 100;

    // ---- Left pane: a cross-section of soil with the sensor in it ----
    var svg = d3.select(leftPane).select('svg');
    if (svg.empty()) svg = d3.select(leftPane).append('svg').attr('viewBox', '0 0 210 175').attr('width', '100%').attr('height', '100%');
    svg.selectAll('*').remove();
    var ground = 50, bottom = 168, left = 6, right = 204;
    var grey = '#999999';

    var defs = svg.append('defs');
    var k = DivumWXBrass.partsFor(svg.node());
    var sg = defs.append('linearGradient').attr('id', 'soilGrad').attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 1);
    sg.append('stop').attr('offset', '0%').attr('stop-color', soilColour(Math.min(1, wet * 0.85)));
    sg.append('stop').attr('offset', '100%').attr('stop-color', soilColour(Math.min(1, wet * 0.85 + 0.25)));
    var clip = defs.append('clipPath').attr('id', 'soilClip');
    clip.append('rect').attr('x', left).attr('y', ground).attr('width', right - left).attr('height', bottom - ground).attr('rx', 8);

    // the soil, its stones and its water
    svg.append('rect').attr('x', left).attr('y', ground).attr('width', right - left).attr('height', bottom - ground)
      .attr('rx', 8).attr('fill', 'url(#soilGrad)').attr('stroke', grey).attr('stroke-width', 0.75).attr('stroke-opacity', 0.6);
    var inside = svg.append('g').attr('clip-path', 'url(#soilClip)');
    scatter(18, 7, left + 4, right - 4, ground + 6, bottom - 4).forEach(function(p){
      inside.append('ellipse').attr('cx', p[0]).attr('cy', p[1]).attr('rx', 1.5 + p[2] * 2.5).attr('ry', 1 + p[2] * 1.6)
        .attr('fill', '#ffffff').attr('opacity', 0.10 + p[2] * 0.08);
    });
    var drops = m === null ? 0 : Math.round(m / 4);
    scatter(drops, 11, left + 6, right - 6, ground + 8, bottom - 6).forEach(function(p){
      inside.append('path').attr('transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ') scale(' + (0.7 + p[2] * 0.6).toFixed(2) + ')')
        .attr('d', 'M0,-3.2 C1.6,-0.9 2.2,0.4 2.2,1.2 A2.2,2.2 0 1 1 -2.2,1.2 C-2.2,0.4 -1.6,-0.9 0,-3.2 Z')
        .attr('fill', '#6fc3ff').attr('opacity', 0.55 + p[2] * 0.3);
    });

    // grass along the ground
    var grass = svg.append('g').attr('stroke', '#5fae4a').attr('stroke-width', 1.1).attr('stroke-linecap', 'round').attr('fill', 'none');
    for (var gx = left + 4; gx < right - 2; gx += 5.5){
      if (gx > 136 && gx < 172) continue;   // clear of the sensor
      var h = 4 + ((gx * 7) % 5);
      grass.append('path').attr('d', 'M' + gx + ',' + ground + ' q-1,-' + (h / 2) + ' -2,-' + h + ' M' + gx + ',' + ground + ' q1,-' + (h / 2) + ' 2.5,-' + (h - 1));
    }
    svg.append('line').attr('x1', left).attr('x2', right).attr('y1', ground).attr('y2', ground)
      .attr('stroke', '#5fae4a').attr('stroke-width', 1.5).attr('stroke-linecap', 'round');

    // the sensor: its head above the ground, the probe in the soil, two
    // electrodes (EC) and the thermistor at the tip
    var sx = 154, tipY = 146;
    // the head: a brass case, an enamel window with a lamp in the moisture band's colour
    svg.append('rect').attr('x', sx - 12).attr('y', 14).attr('width', 24).attr('height', ground - 10).attr('rx', 5)
      .attr('fill', k.url('bz')).attr('stroke', k.p.brass2).attr('stroke-width', 1);
    svg.append('rect').attr('x', sx - 8).attr('y', 19).attr('width', 16).attr('height', 11).attr('rx', 2)
      .attr('fill', k.p.face1).attr('stroke', k.p.brass1).attr('stroke-width', 1.2);
    svg.append('circle').attr('cx', sx).attr('cy', 24.5).attr('r', 3).attr('fill', b ? b[2] : k.p.inkSoft)
      .attr('stroke', k.p.brass2).attr('stroke-width', .5);
    svg.append('path').attr('d', 'M' + (sx - 7) + ',19.8 h14').attr('stroke', '#fff').attr('stroke-opacity', .25).attr('stroke-width', 1.5);
    if (full){
      svg.append('path').attr('d', 'M' + (sx - 7) + ',' + (ground + 4) + ' V' + (tipY - 6) + ' Q' + sx + ',' + (tipY + 4) + ' ' + (sx + 7) + ',' + (tipY - 6) + ' V' + (ground + 4) + ' Z')
        .attr('fill', k.url('cy')).attr('stroke', k.p.brass2).attr('stroke-width', .8);
      if (has.ec) [-3, 3].forEach(function(dx){
        svg.append('line').attr('x1', sx + dx).attr('x2', sx + dx).attr('y1', ground + 14).attr('y2', tipY - 16)
          .attr('stroke', '#C9773F').attr('stroke-width', 1.8).attr('stroke-linecap', 'round');
      });
      if (has.temp) svg.append('ellipse').attr('cx', sx).attr('cy', tipY - 6).attr('rx', 3.3).attr('ry', 4).attr('fill', '#222');
    } else {
      // a WH51: a flat blade, moisture only
      svg.append('path').attr('d', 'M' + (sx - 9) + ',' + (ground + 4) + ' V' + (tipY - 12) + ' L' + sx + ',' + tipY + ' L' + (sx + 9) + ',' + (tipY - 12) + ' V' + (ground + 4) + ' Z')
        .attr('fill', k.url('cy')).attr('stroke', k.p.brass2).attr('stroke-width', .8).attr('stroke-linejoin', 'round');
      svg.append('rect').attr('x', sx - 4.5).attr('y', ground + 14).attr('width', 9).attr('height', tipY - ground - 34).attr('rx', 2)
        .attr('fill', 'none').attr('stroke', k.p.brass2).attr('stroke-width', 0.75).attr('opacity', 0.7);
    }

    // the soil temperature, from the tip
    if (has.temp && v.temp !== null){
      svg.append('line').attr('x1', sx - 5).attr('x2', sx - 26).attr('y1', tipY - 6).attr('y2', tipY - 6)
        .attr('stroke', '#fff').attr('stroke-width', 0.75).attr('opacity', 0.8);
      svg.append('text').attr('x', sx - 28).attr('y', tipY - 3).attr('text-anchor', 'end')
        .style('font-family', 'inherit').style('font-size', '10px').style('font-weight', '600').style('fill', '#fff')
        .style('paint-order', 'stroke').style('stroke', 'rgba(0,0,0,.35)').style('stroke-width', '2px')
        .text(fmtT(v.temp));
    }

    // the moisture: a gauge down the left of the soil and the figure above
    var gx0 = 18, gTop = ground + 10, gBot = bottom - 10;
    svg.append('rect').attr('x', gx0 - 4).attr('y', gTop).attr('width', 8).attr('height', gBot - gTop).attr('rx', 4)
      .attr('fill', 'rgba(255,255,255,.18)').attr('stroke', k.p.brass1).attr('stroke-width', 1);
    // brass caps on the glass
    [gTop - 5, gBot + 1].forEach(function(y){
      svg.append('rect').attr('x', gx0 - 6).attr('y', y).attr('width', 12).attr('height', 4).attr('rx', 1).attr('fill', k.url('cy')).attr('stroke', k.p.brass2).attr('stroke-width', .4);
    });
    if (m !== null){
      var gy = gBot - (gBot - gTop) * m / 100;
      svg.append('rect').attr('x', gx0 - 3).attr('y', gy).attr('width', 6).attr('height', gBot - gy).attr('rx', 3).attr('fill', b[2]);
    }
    [0, 50, 100].forEach(function(t){
      var y = gBot - (gBot - gTop) * t / 100;
      svg.append('text').attr('x', gx0 + 8).attr('y', y + 2.5).style('font-family', 'inherit').style('font-size', '6.5px')
        .style('fill', '#fff').style('opacity', 0.8).text(t + '%');
    });
    svg.append('text').attr('x', 62).attr('y', 38).attr('text-anchor', 'middle')
      .style('font-family', 'inherit').style('font-size', '26px').style('font-weight', '700').style('fill', 'var(--bw-accent)')
      .text(m === null ? '—' : Math.round(m) + '%');
    if (b) svg.append('text').attr('x', 62).attr('y', 82).attr('text-anchor', 'middle')
      .style('font-family', 'inherit').style('font-size', '10px').style('font-weight', '600').style('fill', '#fff')
      .style('paint-order', 'stroke').style('stroke', 'rgba(0,0,0,.35)').style('stroke-width', '2px')
      .text(T(b[1]));

    // ---- Right pane ----
    function mm(hi, lo, f){ return (hi === null && lo === null) ? '—' : f(hi) + ' | ' + f(lo); }
    function pct(x){ return x === null ? '—' : Math.round(x) + '%'; }
    var rows = [];
    if (has.moist) rows.push(
      { label: 'Soil Moisture', value: m === null ? '—' : Math.round(m) + '% · ' + T(b[1]), color: b ? b[2] : null },
      { label: 'Max | Min', value: mm(v.moistMax, v.moistMin, pct) });
    if (has.temp) rows.push(
      { label: 'Soil Temperature', value: fmtT(v.temp) },
      { label: 'Max | Min', value: mm(v.tempMax, v.tempMin, fmtT) });
    if (has.ec) rows.push(
      { label: 'Conductivity (EC)', value: fmtEC(v.ec) },
      { label: 'Max | Min', value: mm(v.ecMax, v.ecMin, function(e){ return e === null ? '—' : Math.round(e).toLocaleString(); }) });
    // the rows keep the height they have with three values (six rows) or,
    // with fewer, share the height of four
    var rowHeight = 175 / Math.max(rows.length, 4);
    readoutRows.forEach(function(r, i){ r.row.style.display = i < rows.length ? 'flex' : 'none'; });
    rows.forEach(function(d, i){
      var r = readoutRows[i];
      r.row.style.height = rowHeight + 'px';
      r.row.style.borderBottom = i === rows.length - 1 ? 'none' : '1px solid var(--bs-border-color)';
      r.label.textContent = T(d.label);
      r.value.textContent = d.value;
      r.value.style.color = d.color || 'var(--bw-accent)';
    });

    // ---- Minimal mode: the hero value in place of the graphic ----
    var mmBands = BANDS.map(function(x, i){ return [i ? BANDS[i - 1][0] : 0, Math.min(x[0], 100), x[2]]; });
    if (mmHero) mmHero.update(m === null ? { value: '\u2014' } : {
      value: String(Math.round(m)), unit: '%',
      sub: T(b[1]) + (has.temp && v.temp !== null ? ' \u00B7 ' + fmtT(v.temp) : ''),
      bar: { bands: mmBands, lo: v.moistMin !== null ? v.moistMin : m, hi: v.moistMax !== null ? v.moistMax : m, cur: m,
             loText: T('Min') + ' ' + pct(v.moistMin), hiText: T('Max') + ' ' + pct(v.moistMax) }
    });
  }

  // The whole card opens its charts: on the dashboard it expands into a row
  // with the soil chart and Records; on other pages the same chart page
  // opens in the modal.
  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  function setLinks(){
    cardLink.href = chartUrl(false);
    cardLink.setAttribute('data-url', chartUrl(false));
  }
  cardLink.setAttribute('data-modal', 'Soil');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Soil Chart & Records');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1400px');
  cardLink.setAttribute('data-modal-height', '700px');
  setLinks();
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;';
  mount.appendChild(cardLink);

  // Sample data: a moist bed drying slowly through the day, the soil a
  // little warmer in the afternoon (it changes with the time, so the
  // drawing can be seen at different moistures over a few hours). Each
  // sensor gets its own, so switching between them can be seen too.
  function sample(f, k){
    var now = new Date(), h = now.getHours() + now.getMinutes() / 60;
    var moist = Math.max(3, Math.min(95, 42 - 22 * ((h % 12) / 12) + k * 23 - (k > 1 ? 70 : 0)));
    var temp = 9.5 - k * 1.2 + 1.6 * Math.sin((h - 10) / 24 * 2 * Math.PI);
    var ec = 300 + moist * 4 + k * 60;
    return {
      sample: true, channel: f.channel, name: f.name || null, fields: [f.moisture, f.temp, f.ec].join(', '),
      has: { moist: true, temp: true, ec: true },
      moist: moist, temp: temp, ec: ec,
      moistMax: Math.min(100, moist + 4), moistMin: Math.max(0, moist - 18),
      tempMax: temp + 1.7, tempMin: temp - 1.7,
      ecMax: ec + 60, ecMin: ec - 80
    };
  }

  function num(){
    for (var i = 0; i < arguments.length; i++){
      var x = arguments[i];
      if (typeof x === 'string' && x.trim() !== '' && !isNaN(+x)) x = +x;
      if (typeof x === 'number' && !isNaN(x)) return x;
    }
    return null;
  }
  function hi(x, d){ return x === null ? d : (d === null ? x : Math.max(x, d)); }
  function lo(x, d){ return x === null ? d : (d === null ? x : Math.min(x, d)); }

  // the sensors archive.json lists ({"sensors":[...]}, or one sensor as it
  // was before 3.0.0's channels), and each one's figures
  function readSensors(arch, loop){
    var ms = arch.meta && arch.meta.soil;
    var list = ms && Array.isArray(ms.sensors) ? ms.sensors : (ms && ms.moisture ? [ms] : []);
    if (!list.length) list = [{ channel: 1, moisture: 'soilMoist1', temp: 'soilTemp1', ec: 'soilEC1', name: null }];
    list = list.map(function(f, k){ return { channel: f.channel != null ? f.channel : k + 1, moisture: f.moisture, temp: f.temp, ec: f.ec, name: f.name || null }; });
    return list.concat(liveSensors(list, loop)).map(function(f){ return wh52Temp(f, loop); });
  }
  // weewx-ecowittGateway names a WH52's soil temperature soilmTemp<n>, not
  // WeeWX's soilTemp<n>: use that name when it is the one with a reading
  // (a soil_temp_field set in weewx.conf arrives as a different name, and
  // is left alone). Remembered once seen, like the other fields.
  var mTempSeen = {};
  function wh52Temp(f, loop){
    var o = (loop && loop.observations) || {};
    var alt = 'soilmTemp' + f.channel;
    if (num(o[alt]) !== null) mTempSeen[alt] = 1;
    if (f.temp === 'soilTemp' + f.channel && mTempSeen[alt] && num(o[f.temp]) === null) f.temp = alt;
    return f;
  }
  // Sensors reporting in loop.json that soil_channels doesn't list: a
  // soilMoist<n> with a value (moisture is what every WH51/WH52 sends, so
  // a soilTemp<n> from some other probe doesn't count). Remembered once
  // seen, so a missed packet doesn't take a number away.
  var liveSeen = {};
  function liveSensors(list, loop){
    var o = (loop && loop.observations) || {};
    var used = {};
    list.forEach(function(f){ used['ch' + f.channel] = 1; used[f.moisture] = 1; });
    Object.keys(o).forEach(function(k){
      var m = /^soilMoist(\d{1,2})$/.exec(k);
      if (m && num(o[k]) !== null && +m[1] >= 1 && +m[1] <= 16) liveSeen[+m[1]] = 1;
    });
    return Object.keys(liveSeen).map(Number).sort(function(a, b){ return a - b; })
      .filter(function(n){ return !used['ch' + n] && !used['soilMoist' + n]; })
      .map(function(n){ return { channel: n, moisture: 'soilMoist' + n, temp: 'soilTemp' + n, ec: 'soilEC' + n, name: null, detected: true }; });
  }
  // which of a sensor's fields have been in loop.json (since the page
  // opened): a WH51 only ever sends moisture, a WH52 all three
  var seen = {};
  function fieldsSeen(f, o){
    var k = String(f.channel), s = seen[k] || (seen[k] = { moist: false, temp: false, ec: false });
    if (num(o[f.moisture]) !== null) s.moist = true;
    if (num(o[f.temp]) !== null) s.temp = true;
    if (num(o[f.ec]) !== null) s.ec = true;
    return { moist: s.moist, temp: s.temp, ec: s.ec };
  }
  function figures(f, o, all){
    var s = (all && (all[String(f.channel)] || (all.moist_current !== undefined || all.temp_current !== undefined ? all : null))) || {};
    var has = fieldsSeen(f, o);
    // nothing in the loop yet (loop.json not read): show what archive.json has
    if (!has.moist && !has.temp && !has.ec)
      has = { moist: num(s.moist_current) !== null, temp: num(s.temp_current) !== null, ec: num(s.ec_current) !== null };
    var moist = has.moist ? num(o[f.moisture], s.moist_current) : null;
    var temp = has.temp ? num(o[f.temp], s.temp_current) : null;
    var ec = has.ec ? num(o[f.ec], s.ec_current) : null;
    return {
      channel: f.channel, name: f.name, fields: [f.moisture, f.temp, f.ec].join(', '),
      has: has,
      moist: moist, temp: temp, ec: ec,
      moistMax: hi(moist, num(s.moist_day_max)), moistMin: lo(moist, num(s.moist_day_min)),
      tempMax: hi(temp, num(s.temp_day_max)), tempMin: lo(temp, num(s.temp_day_min)),
      ecMax: hi(ec, num(s.ec_day_max)), ecMin: lo(ec, num(s.ec_day_min))
    };
  }
  function empty(v){ return v.moist === null && v.temp === null && v.ec === null; }

  var lastData = null, lastArch = null, lastLoop = null, lastOk = false;
  function show(){
    var o = (lastLoop && lastLoop.observations) || {};
    var all = sensors.map(function(f){ return figures(f, o, lastArch.soil); });
    var none = all.every(empty);
    var k = 0;
    sensors.forEach(function(f, i){ if (String(f.channel) === String(channel)) k = i; });
    // until any sensor reports, every sensor shows sample data; after that a
    // sensor with nothing to show says so
    lastData = none ? sample(sensors[k], k) : all[k];
    render(lastData);
    setStatus(lastOk, none);
  }

  function refresh(){
    Promise.allSettled([
      fetch(LOOP_JSON_URL + '?_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }),
      fetch(ARCHIVE_JSON_URL + '?_=' + Date.now(), {cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    ]).then(function(results){
      lastLoop = results[0].status === 'fulfilled' ? results[0].value : {};
      lastArch = results[1].status === 'fulfilled' ? results[1].value : {};
      lastOk = results[0].status === 'fulfilled' && results[1].status === 'fulfilled';
      sensors = readSensors(lastArch, lastLoop);
      if (!sensors.some(function(f){ return String(f.channel) === String(channel); })){
        var keep = channel;
        channel = String(sensors[0].channel);
        setLinks();
        // keep a remembered choice the sensors no longer include out of storage
        if (keep !== null) { try { localStorage.setItem(CH_KEY, channel); } catch (e) {} }
      }
      drawPills();
      show();
    }).catch(function(e){
      console.warn('cardSoil: refresh failed --', e.message);
      setStatus(false);
    });
  }
  refresh();
  if (window.DivumWXData && window.DivumWXData.live) window.DivumWXData.live(refresh, POLL_MS);
  else setInterval(refresh, POLL_MS);

  window.addEventListener('unitsystemchange', function(e){
    if (e.detail && e.detail.config) { currentUnits = e.detail.config; if (lastData) render(lastData); }
  });
  window.addEventListener('i18nready', function(){ if (lastData) render(lastData); });
  window.addEventListener('themechange', function(){ if (lastData) render(lastData); });
})();
} catch (e) {
  console.error("cardsBundle: cardSoil.js failed:", e);
}

/* ===== cardEcowittBatteries.js ===== */
try {
/*
##############################################################################################
# cardEcowittBatteries.js version 1.3.2
#  1.3.2: the WS68 is always shown as the WS68, never by its gateway field
#         name wh68 (wh68 in battery_sensors or battery_names still works).
#  1.3.1: a soil channel with an EC reading is shown as a WH52 (3-in-1);
#         wh51_ch<n> and wh52_ch<n> in battery_sensors stand for each other.
#  1.3.0: sensors that send only a voltage (no _batt) are shown with it;
#         WS68 in battery_sensors matches the gateway's wh68 fields.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
*/

// ===================== cardEcowittBatteries.js =====================
// Battery state of the Ecowitt sensors in use, from the weewx-ecowittGateway
// driver or service (loop.json). Image zone: a battery per sensor, filled to
// its level. Text zone: each sensor's name and reading, low ones first.
//
// Fields (driver 2.1.x), in loop.json's "observations": <sensor>_batt with <sensor>_sig (0-4) and, for some,
// <sensor>_volt, e.g. wh40_batt, wh51_ch2_batt, ws90_volt.
// WH51 soil moisture sensors may come as WeeWX-style fields instead (the
// Ecowitt custom-server upload, some drivers): soilMoistBatt<n>s, a level
// 0-5, with soilMoistBatt<n> its voltage. Shown as wh51_ch<n>.
//   - wh25, wh26, wn31, wn32, wn32p, wh65, wh69: 0 = OK, 1 = low.
//   - every other sensor: a level 0-5 (0 or 1 low), 6 = on DC power.
// With the driver's use_station_columns, some are renamed to WeeWX's
// standard columns: inTempBatteryStatus (WH25/WN32), outTempBatteryStatus
// (WH26/WN32P/WH69), batteryStatus1-8 (WN31 ch1-8, signals signal1-8), all
// 0/1. rain-, hail- and windBatteryStatus are left out: the level stays in
// the driver's own field (wh40_batt ...), which is shown instead.
// Which sensors: archive.json meta.battery_sensors, the list the installer
// works out from what the station has reported ([DivumWXCards]
// battery_sensors, e.g. wh40, wh51_ch2), with names from meta.battery_names
// for the channel sensors. A listed sensor that isn't heard (signal 0, no
// battery value) is shown as "No signal". Without a list, every sensor in
// use is shown: a battery value that is a number (not None, not 9) and a
// signal that isn't 0.

(function(){
  var LOOP_JSON_URL = './jsondata/loop.json';
  var ARCHIVE_JSON_URL = './jsondata/archive.json';
  var POLL_MS = 30 * 1000;

  var mount = document.getElementById('ecowittBatteryCard32');
  if (!mount) return;

  var T = function(s){ try { return DivumWXI18N.t(s); } catch (e) { return s; } };

  // ---- What each sensor is ----
  var BINARY = { wh25: 1, wh26: 1, wn31: 1, wn32: 1, wn32p: 1, wh65: 1, wh69: 1 };
  var KIND = {
    wh25: 'Indoor', wn32: 'Indoor', wh26: 'Outdoor', wn32p: 'Outdoor',
    wh65: 'Sensor array', wh69: 'Sensor array', ws90: 'Sensor array',
    ws85: 'Wind & rain', ws80: 'Wind', wh68: 'Wind', ws68: 'Wind',
    wh40: 'Precipitation', wh57: 'Lightning', wh45: 'CO2', wh41: 'PM2.5', wh43: 'PM2.5',
    wn31: 'Temp/Humidity', wn34: 'Temperature probe', wn35: 'Leaf wetness',
    wh51: 'Soil moisture', wh52: 'Soil (3-in-1)', wh54: 'Distance', wh55: 'Leak'
  };
  // Order on the card: the outdoor array and gauges, then indoor, then channels.
  var ORDER = ['wh69', 'wh65', 'ws90', 'ws85', 'ws80', 'wh68', 'ws68', 'wh40', 'wh57', 'wh26', 'wn32p',
               'wh25', 'wn32', 'wh45', 'wh41', 'wh43', 'wn31', 'wn34', 'wn35', 'wh51', 'wh52', 'wh54', 'wh55'];
  var FIELD_RE = /^(w[hns]\d+p?)(?:_ch(\d+))?_batt$/;
  var SOIL_BATT_RE = /^soilMoistBatt(\d+)s$/;
  var COLOURS = { ok: '#2ecc71', mid: '#f39c12', low: '#e74c3c', dc: '#3498db', none: '#999999' };
  // Sensors that send only a voltage, no battery level or signal (an early
  // WH40, WH51 soil channels on some gateways): their cell is 1.5 V, so the
  // level is read from the voltage, low below 1.2 V.
  var VOLT_RE = /^(w[hns]\d+p?)(?:_ch(\d+))?_volt$/;
  var CELL_VOLT = { wh40: 1, wh51: 1, wh68: 1 };
  // Names typed in battery_sensors that the gateway reports under another
  // one: a WH52 3-in-1 soil sensor comes as a
  // soil channel, wh51_ch<n>, and is told from a WH51 by its EC reading
  // (soilEC<n>), so wh51_ch<n> and wh52_ch<n> stand for each other.
  function aliasesFor(k){
    var m = /^wh5([12])(?:_ch(\d+))?$/.exec(k);
    if (m) return ['wh5' + (m[1] === '1' ? '2' : '1') + '_ch' + (m[2] || '1'), 'wh5' + m[1] + '_ch' + (m[2] || '1')];
    return [];
  }
  // The gateway names the WS68's fields wh68_*: it is shown as the WS68.
  function markWs68(out){
    out.forEach(function(s){ if (s.model === 'wh68'){ s.model = 'ws68'; s.key = s.key.replace('wh68', 'ws68'); } });
  }
  // A soil channel with an EC reading is a WH52 (3-in-1), not a WH51.
  function markWh52(out, loop){
    out.forEach(function(s){
      if (s.model === 'wh51' && s.ch && num(loop['soilEC' + s.ch]) !== null){
        s.model = 'wh52'; s.key = 'wh52_ch' + s.ch;
      }
    });
  }
  function voltOnly(s){
    var v = s.volt;
    s.dc = false; s.binary = false;
    s.low = v < 1.2;
    s.fill = Math.max(0.05, Math.min(1, (v - 1.0) / 0.6));
    s.colour = s.low ? COLOURS.low : v < 1.3 ? COLOURS.mid : COLOURS.ok;
  }

  function num(v){
    if (v === null || v === undefined || v === '' || v === 'None') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  // One entry per sensor in use: {model, ch, kind, binary, value, volt}
  function sensorsFrom(loop){
    var out = [], seen = {};
    function add(model, ch, value, sig, volt, binary){
      var key = model + (ch ? '_ch' + ch : '');
      if (seen[key]) return;
      if (value === null || value === 9 || value < 0 || value > 6) return;
      if (binary && value !== 0 && value !== 1) return;
      if (sig !== null && sig <= 0) return;                 // not heard: not in use
      seen[key] = 1;
      out.push({ key: key, model: model, ch: ch ? Number(ch) : 0, binary: binary, value: value, volt: volt });
    }
    Object.keys(loop).forEach(function(k){
      var m = FIELD_RE.exec(k);
      if (!m) return;
      var base = k.slice(0, -('_batt'.length));
      add(m[1], m[2], num(loop[k]), num(loop[base + '_sig']), num(loop[base + '_volt']), !!BINARY[m[1]]);
    });
    // WH51s as soilMoistBatt<n>s (level) / soilMoistBatt<n> (volts)
    Object.keys(loop).forEach(function(k){
      var m = SOIL_BATT_RE.exec(k);
      if (!m) return;
      add('wh51', m[1], num(loop[k]), num(loop['wh51_ch' + m[1] + '_sig']), num(loop['soilMoistBatt' + m[1]]), false);
    });

    // Voltage only (no <sensor>_batt): shown with its voltage.
    Object.keys(loop).forEach(function(k){
      var m = VOLT_RE.exec(k);
      if (!m || !CELL_VOLT[m[1]]) return;
      var base = k.slice(0, -('_volt'.length));
      if (num(loop[base + '_batt']) !== null) return;
      var key = m[1] + (m[2] ? '_ch' + m[2] : ''), v = num(loop[k]), sg = num(loop[base + '_sig']);
      if (seen[key] || v === null || v <= 0 || (sg !== null && sg <= 0)) return;
      seen[key] = 1;
      out.push({ key: key, model: m[1], ch: m[2] ? Number(m[2]) : 0, binary: false, value: null, volt: v,
                 sig: sg, voltonly: true });
    });
    // The driver's standard WeeWX columns, only alongside other Ecowitt fields
    // (another station's own battery columns aren't Ecowitt sensors).
    var ecowitt = out.length > 0 || Object.keys(loop).some(function(k){ return /^w[hns]\d+p?(_ch\d+)?_sig$/.test(k); });
    if (ecowitt) {
      var sig = function(){ for (var i = 0; i < arguments.length; i++) { var s = num(loop[arguments[i]]); if (s !== null) return s; } return null; };
      if ('inTempBatteryStatus' in loop) {
        var inModel = ('wn32_sig' in loop && !('wh25_sig' in loop)) ? 'wn32' : 'wh25';
        add(inModel, null, num(loop.inTempBatteryStatus), sig(inModel + '_sig'), null, true);
      }
      if ('outTempBatteryStatus' in loop) {
        var outModel = 'wn32p_sig' in loop ? 'wn32p' : ('wh69_sig' in loop ? 'wh69' : 'wh26');
        add(outModel, null, num(loop.outTempBatteryStatus), sig(outModel + '_sig'), null, true);
      }
      for (var n = 1; n <= 8; n++) {
        if (('batteryStatus' + n) in loop)
          add('wn31', String(n), num(loop['batteryStatus' + n]), sig('signal' + n, 'wn31_ch' + n + '_sig'), null, true);
      }
    }
    markWh52(out, loop);
    markWs68(out);
  out.forEach(state);
    return sortSensors(out);
  }

  function state(s){
      if (s.voltonly) return voltOnly(s);
      s.dc = !s.binary && s.value === 6;
      s.low = s.binary ? s.value === 1 : (!s.dc && s.value <= 1);
      s.fill = s.binary ? (s.low ? 0.2 : 1) : (s.dc ? 1 : s.value / 5);
      s.colour = s.dc ? COLOURS.dc : s.low ? COLOURS.low : (!s.binary && s.value === 2) ? COLOURS.mid : COLOURS.ok;
  }

  function sortSensors(out){
    out.sort(function(a, b){
      var ia = ORDER.indexOf(a.model), ib = ORDER.indexOf(b.model);
      ia = ia < 0 ? 99 : ia; ib = ib < 0 ? 99 : ib;
      return ia - ib || a.model.localeCompare(b.model) || a.ch - b.ch;
    });
    return out;
  }

  // The installer's list: exactly those sensors; one not heard is "No signal".
  function applySettings(heard, meta){
    var keys = meta && Array.isArray(meta.battery_sensors) ? meta.battery_sensors : null;
    var names = (meta && meta.battery_names && typeof meta.battery_names === 'object') ? meta.battery_names : {};
    var list = heard;
    if (keys && keys.length) {
      var byKey = {};
      heard.forEach(function(s){ byKey[s.key] = s; });
      list = [];
      keys.forEach(function(k){
        k = String(k).toLowerCase().replace(/^wh68\b/, 'ws68');   // the sensor is the WS68
        var m = /^(w[hns]\d+p?)(?:_ch(\d+))?$/.exec(k);
        if (!m) return;
        var found = byKey[k] || null;
        aliasesFor(k).forEach(function(a){
          // the sensor heard under the other name
          if (!found && byKey[a]) found = Object.assign({}, byKey[a], { key: k, model: byKey[a].model });
        });
        list.push(found || { key: k, model: m[1], ch: m[2] ? Number(m[2]) : 0, nosignal: true,
                                fill: 0, colour: COLOURS.none, low: false, dc: false, binary: !!BINARY[m[1]] });
      });
      sortSensors(list);
    }
    list.forEach(function(s){ s.name = names[s.key] ? String(names[s.key]) : names[s.key.replace('ws68', 'wh68')] ? String(names[s.key.replace('ws68', 'wh68')]) : ''; });
    return list;
  }

  function codeOf(s){ return s.model.toUpperCase() + (s.ch ? ' #' + s.ch : ''); }
  function kindOf(s){ return KIND[s.model] ? T(KIND[s.model]) : ''; }
  function nameOf(s){ return s.name || kindOf(s); }
  function readingOf(s){
    if (s.nosignal) return T('No signal');
    if (s.voltonly) return s.volt.toFixed(2) + ' V';
    if (s.binary) return s.low ? T('Low') : T('OK');
    if (s.dc) return T('DC power');
    var t = s.value + '/5';
    if (s.volt !== null && s.volt > 0) t += ' · ' + s.volt.toFixed(2) + ' V';
    return t;
  }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---- Layout: title bar, then 60:40 image zone / text zone ----
  mount.innerHTML = '';
  mount.style.position = 'relative';
  mount.style.display = 'flex';
  mount.style.flexDirection = 'column';
  mount.style.borderBottom = '0';

  var titleBar = document.createElement('div');
  titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
    'align-items:center;justify-content:space-between;gap:8px;padding:0 14px;font-size:9px;' +
    'color:var(--bs-body-color);background:transparent;';
  var titleLabel = document.createElement('span');
  titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  var statusWrap = document.createElement('span');
  statusWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;opacity:.85;';
  var statusDot = document.createElement('span');
  statusDot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#999;flex-shrink:0;';
  var statusTime = document.createElement('span');
  statusWrap.appendChild(statusDot);
  statusWrap.appendChild(statusTime);
  titleBar.appendChild(titleLabel);
  titleBar.appendChild(statusWrap);
  mount.appendChild(titleBar);

  // The whole card opens the sensors in detail (batteries.html): on the
  // dashboard it expands into a row; on other pages it opens in the modal.
  var cardLink = document.createElement('a');
  cardLink.className = 'card-whole-link';
  cardLink.href = 'batteries.html?embed=1';
  cardLink.setAttribute('data-modal', 'Sensor Batteries');
  DivumWXI18N.applyAttr(cardLink, 'data-title', 'Sensor Batteries');
  cardLink.setAttribute('data-type', 'iframe');
  cardLink.setAttribute('data-modal-width', '1100px');
  cardLink.setAttribute('data-modal-height', '600px');
  cardLink.setAttribute('data-url', 'batteries.html?embed=1');
  cardLink.style.cssText = 'position:absolute;top:-20px;left:0;right:0;bottom:0;display:block;z-index:2;';
  mount.appendChild(cardLink);

  function setStatus(ok){
    statusDot.style.background = ok ? '#2ecc71' : '#e74c3c';
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', {
        timeZone: StationTime.getTZ(), hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).formatToParts(new Date()).forEach(function(p){ parts[p.type] = p.value; });
      statusTime.textContent = parts.hour + ':' + parts.minute + ':' + parts.second;
    } catch (e) { statusTime.textContent = ''; }
  }

  var contentWrap = document.createElement('div');
  contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;';
  mount.appendChild(contentWrap);

  var divider = document.createElement('div');
  divider.style.cssText = 'position:absolute;left:60%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
  mount.appendChild(divider);

  var leftPane = document.createElement('div');
  leftPane.style.cssText = 'flex:0 0 60%;width:60%;height:175px;box-sizing:border-box;overflow:hidden;display:flex;' +
    'align-items:center;justify-content:center;padding:6px 8px;';
  contentWrap.appendChild(leftPane);

  var rightPane = document.createElement('div');
  // The text zone as on the other cards: chip rows (a small-caps label over
  // a monospaced value in the theme's accent), filling the pane.
  rightPane.style.cssText = 'flex:0 0 40%;width:40%;height:175px;box-sizing:border-box;display:flex;flex-direction:column;' +
    'padding:0 10px 0 14px;overflow-y:auto;scrollbar-width:thin;';
  contentWrap.appendChild(rightPane);

  // ---- Image zone: one battery per sensor ----
  function batteryIcon(x, y, s){
    // A 24 x 40 upright cell with a cap, filled from the bottom.
    var w = 24, h = 40, pad = 3, inner = h - 2 * pad;
    var fh = Math.max(s.fill > 0 ? 3 : 0, Math.round(inner * Math.min(1, s.fill)));
    var g = '<g transform="translate(' + x + ',' + y + ')">' +
      '<title>' + esc(codeOf(s) + (s.name ? ' \u00b7 ' + s.name : '') + (kindOf(s) ? ' \u00b7 ' + kindOf(s) : '') +
        ': ' + readingOf(s)) + '</title>' +
      // brass: the positive terminal and the case outline (low batteries
      // keep their red fill and "!", and a lost sensor its dashed outline)
      '<rect x="8" y="-4" width="8" height="5" rx="1.5" fill="url(#ecoBattBrassCap)" stroke="#7A5220" stroke-opacity=".55" stroke-width=".5"/>' +
      '<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="4" fill="none" ' +
        'stroke="url(#ecoBattBrass)" stroke-width="2"' +
        (s.nosignal ? ' stroke-dasharray="3 2" opacity=".6"' : '') + '/>' +
      '<rect x="' + pad + '" y="' + (h - pad - fh) + '" width="' + (w - 2 * pad) + '" height="' + fh + '" rx="2" fill="' + s.colour + '"/>';
    if (s.dc) {   // a lightning bolt: on mains/DC power
      g += '<path d="M14 9 L8 21 L12 21 L10 31 L17 17 L13 17 L15 9 Z" fill="#fff" opacity=".9"/>';
    } else if (s.nosignal) {
      g += '<text x="12" y="25" text-anchor="middle" font-size="13" font-weight="700" fill="' + COLOURS.none + '">?</text>';
    } else if (s.low) {
      g += '<text x="12" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="' + COLOURS.low + '">!</text>';
    }
    g += '<text x="12" y="' + (h + 11) + '" text-anchor="middle" font-size="8" fill="var(--bs-body-color)">' +
      esc(s.model.toUpperCase()) + '</text>';
    if (s.ch) g += '<text x="12" y="' + (h + 20) + '" text-anchor="middle" font-size="7" opacity=".7" fill="var(--bs-body-color)">#' + s.ch + '</text>';
    return g + '</g>';
  }

  // the brass gradients the batteries use (one set per drawing)
  var BRASS_DEFS = '<defs>' +
    '<linearGradient id="ecoBattBrass" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#F8DC93"/><stop offset=".35" stop-color="#D9A84A"/>' +
      '<stop offset=".65" stop-color="#A9762C"/><stop offset="1" stop-color="#E9C46F"/></linearGradient>' +
    '<linearGradient id="ecoBattBrassCap" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#F8DC93"/><stop offset=".6" stop-color="#C9963E"/><stop offset="1" stop-color="#8F6220"/></linearGradient>' +
    '</defs>';

  function drawImage(list){
    if (!list.length) {
      leftPane.innerHTML = '<svg viewBox="-4 -8 40 64" width="40%" height="70%" role="img" aria-label="' + esc(T('Battery')) + '">' + BRASS_DEFS +
        batteryIcon(4, 0, { fill: 0, colour: COLOURS.none, model: '', ch: 0, low: false, dc: false, binary: true, value: 0 })
          .replace(/<title>[\s\S]*?<\/title>/, '').replace(/<text[\s\S]*?<\/text>/g, '') + '</svg>';
      return;
    }
    var n = list.length;
    var cols = n <= 4 ? n : n <= 8 ? 4 : n <= 15 ? 5 : n <= 24 ? 6 : 8;
    var rows = Math.ceil(n / cols);
    var cw = 34, ch = 66;
    var vbW = cols * cw, vbH = rows * ch;
    var out = '<svg viewBox="-5 -8 ' + (vbW + 4) + ' ' + (vbH + 4) + '" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" ' +
      'role="img" aria-label="' + esc(T('Sensor Batteries')) + '">' + BRASS_DEFS;
    list.forEach(function(s, i){
      var r = Math.floor(i / cols), c = i % cols;
      var inRow = Math.min(cols, n - r * cols);                 // centre a short last row
      var x = (c + (cols - inRow) / 2) * cw;
      out += batteryIcon(x, r * ch, s);
    });
    leftPane.innerHTML = out + '</svg>';
  }

  // ---- Text zone: a status row, then a chip row per sensor ----
  var MAX_ROWS = 6;      // rows the pane shows at once; more scroll
  function chipRow(label, value, colour, last, height){
    return '<div style="display:flex;flex-direction:column;justify-content:center;box-sizing:border-box;overflow:hidden;' +
        'flex:0 0 auto;height:' + height + 'px;border-bottom:' + (last ? 'none' : '1px solid var(--bs-border-color)') + '">' +
      '<span style="font-size:7px;line-height:1;font-variant-caps:small-caps;letter-spacing:.06em;color:var(--bs-body-color);' +
        'opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(label) + '</span>' +
      '<span style="font-size:9.5px;line-height:1.2;color:' + (colour || 'var(--bw-accent)') + ';white-space:nowrap;overflow:hidden;' +
        'text-overflow:ellipsis;font-family:&quot;IBM Plex Mono&quot;, ui-monospace, monospace">' + esc(value) + '</span>' +
    '</div>';
  }

  function drawText(list){
    if (!list.length) {
      rightPane.style.justifyContent = 'center';
      rightPane.innerHTML = chipRow(T('Battery'), T('No Ecowitt sensor batteries reported'), 'var(--bs-body-color)', true, 175 / MAX_ROWS);
      return;
    }
    var low = list.filter(function(s){ return s.low; });
    var lost = list.filter(function(s){ return s.nosignal; });
    var status = [], colour = COLOURS.ok;
    if (low.length) { status.push(low.length + ' ' + T('Low')); colour = COLOURS.low; }
    if (lost.length) { status.push(lost.length + ' ' + T('No signal')); if (!low.length) colour = 'var(--bs-secondary-color,#888)'; }
    // Low ones first, then those not heard, then the rest in card order.
    var rank = function(s){ return s.low ? 2 : s.nosignal ? 1 : 0; };
    var sensors = list.slice().sort(function(a, b){ return rank(b) - rank(a); });
    var total = sensors.length + 1;
    var height = 175 / Math.min(total, MAX_ROWS);
    var rows = [chipRow(T('Battery'), status.length ? status.join(' \u00b7 ') : T('All OK'), colour, false, height)];
    sensors.forEach(function(s, i){
      var label = codeOf(s) + (nameOf(s) ? ' \u00b7 ' + nameOf(s) : '');
      var c = s.low ? COLOURS.low : s.dc ? COLOURS.dc : s.nosignal ? 'var(--bs-secondary-color,#888)' : null;
      rows.push(chipRow(label, readingOf(s), c, i === sensors.length - 1, height));
    });
    rightPane.style.justifyContent = total > MAX_ROWS ? 'flex-start' : 'center';
    rightPane.innerHTML = rows.join('');
  }

  function refresh(){
    titleLabel.textContent = T('Sensor Batteries');
    var getJson = function(url){
      return fetch(url + '?_=' + Date.now(), { cache: 'no-store' })
        .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    };
    var meta = getJson(ARCHIVE_JSON_URL).then(function(d){ return (d && d.meta) || {}; }, function(){ return {}; });
    return Promise.all([getJson(LOOP_JSON_URL), meta])
      .then(function(res){
        // loop.json keeps its readings under "observations" (as the other cards read it)
        var doc = res[0] || {};
        var list = applySettings(sensorsFrom(doc.observations || doc), res[1]);
        drawImage(list);
        drawText(list);
        setStatus(true);
      })
      .catch(function(e){
        console.warn('cardEcowittBatteries: refresh failed --', e.message);
        setStatus(false);
      });
  }

  // Exposed for tests.
  window.DivumWXEcowittBatteries = { sensorsFrom: sensorsFrom, applySettings: applySettings };

  refresh();
  // Battery levels change over days, so the 30 s timer is plenty (not the
  // live cards' loop interval); loop.json comes from sharedData.js's copy.
  setInterval(refresh, POLL_MS);
  window.addEventListener('i18nready', refresh);
})();
} catch (e) {
  console.error("cardsBundle: cardEcowittBatteries.js failed:", e);
}
