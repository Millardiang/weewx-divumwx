/*
##############################################################################################
# siteHeader.js version 1.4.0
#  1.4.0: on pages whose <body> has data-climate-span (the dashboard and the
#         Climate Report), "<Y> Years and <M> Months of Climate Data" on the
#         title line, counted from archive.json's station_since.
#  1.3.0: the DivumWX logo in front of the station name (img/divumwxLogo2.svg),
#         or just its round emblem (img/divumwxLogoRound.svg) at one or two
#         cards per row (header.css switches them).
#  1.2.2: the menu button (and the menu it opens) only with one or two cards per row; with three or more the links are in the header.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
*/

// ===================== siteHeader.js =====================

// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
function includeHTML(callback) {
  var elements = document.querySelectorAll('[w3-include-html]');
  var pending = elements.length;
  if (pending === 0) { if (callback) callback(); return; }
  elements.forEach(function(el){
    var file = el.getAttribute('w3-include-html');
    fetch(file, { cache: 'no-store' })
      .then(function(res){ if (!res.ok) throw new Error('HTTP ' + res.status); return res.text(); })
      .then(function(html){ el.innerHTML = html; el.removeAttribute('w3-include-html'); })
      .catch(function(e){ console.warn('siteHeader: include failed for', file, '\u2014', e.message); el.innerHTML = ''; })
      .finally(function(){
        pending--;
        if (pending === 0) { addSiteLogo(); addStationFlag(); if (callback) callback(); }
      });
  });
}

// ---------------------------------------------------------------------
// The station's country flag after the site title: img/flags/<cc>.svg for
// archive.json meta.country_code ([DivumWXCards] country_code, else the
// station's time zone). Nothing is shown when there's no code or no flag.
// ---------------------------------------------------------------------
// Pages in skyfield/ and celestial/ sit one folder down.
function siteBase(){
  var dirs = window.location.pathname.split('/').filter(Boolean);
  if (dirs.length && dirs[dirs.length - 1].indexOf('.') !== -1) dirs.pop();
  return (dirs.length && ['skyfield', 'celestial'].indexOf(dirs[dirs.length - 1]) !== -1) ? '../' : './';
}

// ---------------------------------------------------------------------
// The DivumWX logo in front of the station name: the full logo, and its
// round emblem alone, which header.css shows instead at one or two cards
// per row. Both are decorative: the link already reads as the station name.
// ---------------------------------------------------------------------
function addSiteLogo(){
  var title = document.querySelector('.site-title');
  if (!title || title.querySelector('.site-logo')) return;
  var base = siteBase();
  var wrap = document.createElement('span');
  wrap.className = 'site-logo';
  wrap.setAttribute('aria-hidden', 'true');
  [['site-logo-full', 'divumwxLogo2.svg'], ['site-logo-round', 'divumwxLogoRound.svg']].forEach(function(l){
    var img = document.createElement('img');
    img.className = l[0];
    img.src = base + 'img/' + l[1];
    img.alt = '';
    img.decoding = 'async';
    wrap.appendChild(img);
  });
  title.insertBefore(wrap, title.firstChild);
}

// "<Y> Years and <M> Months of Climate Data", from the first record to now,
// in whole months, in the station's time zone.
function climateSpanText(sinceMs){
  var tz = (window.StationTime && StationTime.getTZ) ? StationTime.getTZ() : undefined;
  var ymd = function(ms){
    var p = {};
    try {
      new Intl.DateTimeFormat('en-GB', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(new Date(ms)).forEach(function(x){ p[x.type] = +x.value; });
    } catch (e) { var d = new Date(ms); p = { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; }
    return p;
  };
  var a = ymd(sinceMs), b = ymd(Date.now());
  var months = (b.year - a.year) * 12 + (b.month - a.month) - (b.day < a.day ? 1 : 0);
  if (!(months >= 0)) return '';
  var y = Math.floor(months / 12), m = months % 12;
  var T = function(k){ return window.DivumWXI18N ? DivumWXI18N.t(k) : k; };
  var lang = (window.DivumWXI18N && DivumWXI18N.getLanguage && DivumWXI18N.getLanguage()) || 'en';
  var one = function(n){
    try { return new Intl.PluralRules(String(lang).replace('_', '-')).select(n) === 'one'; } catch (e) { return n === 1; }
  };
  var years = T(one(y) ? '{N} Year' : '{N} Years').replace('{N}', y);
  var mons = T(one(m) ? '{N} Month' : '{N} Months').replace('{N}', m);
  if (y === 0) return T('{X} of Climate Data').replace('{X}', mons);
  return T('{Y} and {M} of Climate Data').replace('{Y}', years).replace('{M}', mons);
}

function addClimateSpan(title, data){
  if (!document.body || !document.body.hasAttribute('data-climate-span')) return;
  var since = data && data.meta && data.meta.station_since;
  if (typeof since !== 'number' || title.querySelector('.site-climate-span')) return;
  var text = climateSpanText(since);
  if (!text) return;
  var span = document.createElement('span');
  span.className = 'site-climate-span';
  span.textContent = text;
  title.appendChild(span);
  // reworded when the language strings arrive, or the language changes
  window.addEventListener('i18nready', function(){
    var t = climateSpanText(since);
    if (t) span.textContent = t;
  });
}

function addStationFlag(){
  var title = document.querySelector('.site-title');
  var brand = title && title.querySelector('.brand-text');
  if (!brand || title.querySelector('.site-flag')) return;
  var base = siteBase();
  fetch(base + 'jsondata/archive.json?_=' + Date.now(), { cache: 'no-store' })
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(data){
      addClimateSpan(title, data);
      var cc = data && data.meta && data.meta.country_code;
      if (typeof cc !== 'string' || !/^[a-z]{2}$/.test(cc) || title.querySelector('.site-flag')) return;
      var img = document.createElement('img');
      img.className = 'site-flag';
      img.src = base + 'img/flags/' + cc + '.svg';
      img.alt = '';
      try {
        var lang = (window.DivumWXI18N && DivumWXI18N.getLanguage && DivumWXI18N.getLanguage()) || undefined;
        img.title = new Intl.DisplayNames(lang ? [String(lang).replace('_', '-')] : undefined, { type: 'region' }).of(cc.toUpperCase());
      } catch (e) {}
      img.style.cssText = 'height:.85em;width:auto;aspect-ratio:4/3;margin-left:.5em;vertical-align:-.06em;' +
        'border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.18);';
      img.onerror = function(){ img.remove(); };
      brand.insertAdjacentElement('afterend', img);
    })
    .catch(function(e){ console.warn('siteHeader: no station flag \u2014', e.message); });
}

// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
function fixDivumwxNavLinks(navHost) {
  if (!navHost) return;
  var DEEP_DIRS = ['skyfield', 'celestial'];
  var segments = window.location.pathname.split('/').filter(Boolean);
  if (segments.length && segments[segments.length - 1].indexOf('.') !== -1) {
    segments.pop();
  }
  if (segments.length && DEEP_DIRS.indexOf(segments[segments.length - 1]) !== -1) {
    segments.pop();
  }
  var root = segments.length ? '/' + segments.join('/') : '';
  navHost.querySelectorAll('a[href^="/divumwx/"], a[href="/divumwx"]').forEach(function(a){
    var href = a.getAttribute('href');
    a.setAttribute('href', root + href.slice('/divumwx'.length));
  });
}

// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
function initSharedHeader(){
  fixDivumwxNavLinks(document.querySelector('.site-header-include') || document.querySelector('.site-navbar-include'));

  var navbar = document.getElementById('navbar');
  var navWrap = document.querySelector('.nav-wrap');
  var menuInner = document.querySelector('.menu-inner');
  var menuBtn = document.getElementById('menuBtn');

  function updateNavCollapse(){
    if (!navbar || !navWrap || !menuInner || !menuBtn) return;
    var collapsed = Math.max(1, Math.floor((window.innerWidth - 20) / 319)) <= 2;
    if (collapsed && navbar.parentElement !== menuInner) {
      navbar.classList.add('site-nav--menu');
      menuInner.appendChild(navbar);
    } else if (!collapsed && navbar.parentElement !== navWrap) {
      navbar.classList.remove('site-nav--menu');
      navWrap.insertBefore(navbar, menuBtn);
    }
    menuBtn.style.display = collapsed ? 'flex' : 'none';
  }
  updateNavCollapse();
  window.addEventListener('resize', updateNavCollapse);

  if (menuBtn) {
    menuBtn.onclick = function(){
      document.body.classList.toggle('menu-open');
    };
  }

  var here = normalizePath(window.location.pathname);
  document.querySelectorAll('.site-nav-link[href]').forEach(function(a){
    if (normalizePath(a.pathname) === here) a.style.display = 'none';
  });

  revealOptionalNavLinks(here);

  populateUnitSelector();
  translateNavbar();
  // after translateNavbar(), which would put "Select language" back over
  // the language's name in the selector's label
  populateLanguageSelector();
  translateThemeTitle();
}

// ---------------------------------------------------------------------
// Optional nav links (e.g. Skyfield / Celestial on astronomyNavbar.html)
// ship with the `hidden` attribute and data-astro-optional. Each one is
// only shown once its target (e.g. ./skyfield/index.html, already
// rewritten to the real DivumWX root by fixDivumwxNavLinks) is confirmed
// to exist on the server. The link for the page currently being viewed
// stays hidden, matching the rest of the navbar.
// ---------------------------------------------------------------------
function revealOptionalNavLinks(here) {
  document.querySelectorAll('a[data-astro-optional][href]').forEach(function(a){
    if (here && normalizePath(a.pathname) === here) return;
    var url = a.href;
    var show = function(){ a.hidden = false; };
    fetch(url, { method: 'HEAD', cache: 'no-store' })
      .then(function(res){
        if (res.ok) return show();
        // Some servers refuse HEAD; fall back to a GET before giving up.
        if (res.status === 405 || res.status === 501) {
          return fetch(url, { cache: 'no-store' }).then(function(r){ if (r.ok) show(); });
        }
      })
      .catch(function(){ /* not installed / unreachable -- keep hidden */ });
  });
}

function normalizePath(path) {
  path = path.replace(/\/+$/, '') || '/';
  if (!/\.[a-z0-9]+$/i.test(path)) path += '/index.html';
  return path.toLowerCase();
}

// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
var NAV_UNIT_KEY = 'dashboardUnitSystem';
var NAV_UNIT_LABELS = {
  uk: 'UK (\u00B0C, mph, hPa)',
  us: 'US (\u00B0F, mph, inHg)',
  metric: 'Metric (\u00B0C, km/h, hPa)',
  scandi: 'Scandinavian (\u00B0C, m/s, hPa)',
  canada: 'Canada (\u00B0C, km/h, kPa)',
  icao: 'ICAO (\u00B0C, kt, hPa, NM, ft)',
  beaufort: 'Beaufort (\u00B0C, Bft, hPa)'
};
function populateUnitSelector() {
  var select = document.getElementById('unitSystem');
  if (!select) return;
  if (typeof SYSTEMS === 'undefined') {
    console.warn('siteHeader: units.js not loaded \u2014 unit selector disabled');
    select.disabled = true;
    return;
  }
  if (!select.options.length) {
    Object.keys(SYSTEMS).forEach(function(key){
      var opt = document.createElement('option');
      opt.value = key;
      opt.textContent = NAV_UNIT_LABELS[key] || key;
      select.appendChild(opt);
    });
    select.value = localStorage.getItem(NAV_UNIT_KEY) || 'uk';
    select.onchange = function(){
      localStorage.setItem(NAV_UNIT_KEY, select.value);
      broadcastUnitSystem();
      if (typeof getThemeMode === 'function' && typeof applyDashboardTheme === 'function' && getThemeMode() === 'seasonal') applyDashboardTheme();
    };
  }
  broadcastUnitSystem();
}
function broadcastUnitSystem() {
  var select = document.getElementById('unitSystem');
  var system = select ? select.value : (localStorage.getItem(NAV_UNIT_KEY) || 'uk');
  window.dispatchEvent(new CustomEvent('unitsystemchange', {
    detail: { system: system, config: (typeof SYSTEMS !== 'undefined' ? SYSTEMS[system] : null) }
  }));
}

// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
function populateLanguageSelector() {
  var select = document.getElementById('languageSystem');
  var flagImg = document.getElementById('languageFlag');
  var label = document.getElementById('languageLabel');
  if (!select || typeof DivumWXI18N === 'undefined') return;
  if (!select.options.length) {
    DivumWXI18N.getAvailableLanguages().forEach(function(code){
      var opt = document.createElement('option');
      opt.value = code;
      var emoji = DivumWXI18N.getLanguageFlagEmoji(code);
      opt.textContent = (emoji ? emoji + ' ' : '') + DivumWXI18N.getLanguageName(code);
      select.appendChild(opt);
    });
    select.onchange = function(){
      DivumWXI18N.setLanguage(select.value);
    };
  }
  var current = DivumWXI18N.getLanguage();
  select.value = current;
  if (flagImg) {
    var url = DivumWXI18N.getLanguageFlagUrl(current);
    if (url) { flagImg.src = url; flagImg.style.display = ''; }
    else { flagImg.style.display = 'none'; }
  }
  if (label) label.textContent = DivumWXI18N.getLanguageName(current);
}
var _navbarTranslated = false;
function translateNavbar() {
  if (_navbarTranslated || typeof DivumWXI18N === 'undefined') return;
  // The strings can finish loading (firing i18nready) before the navbar
  // has been included; translating then would find nothing and latch, so
  // wait for initSharedHeader() to call this again once it's there.
  if (!document.getElementById('navbar')) return;
  _navbarTranslated = true;
  document.querySelectorAll('[data-i18n]').forEach(function(el){
    DivumWXI18N.applyLabel(el, el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-attr]').forEach(function(el){
    var spec = el.getAttribute('data-i18n-attr');
    var sep = spec.indexOf(':');
    if (sep === -1) return;
    var attrs = spec.slice(0, sep).split(',');
    var key = spec.slice(sep + 1);
    attrs.forEach(function(attr){ DivumWXI18N.applyAttr(el, attr.trim(), key); });
  });
}

window.addEventListener('i18nready', function(){
  translateNavbar();
  // after translateNavbar(), which would put "Select language" back over
  // the language's name in the selector's label
  populateLanguageSelector();
  translateThemeTitle();
});

// ---------------------------------------------------------------------
// The theme button's tooltip. Each page sets it in English ("Dark",
// "Auto (currently light)", ...); it is shown in the chosen language
// here, whenever a page sets it and when the language changes.
// ---------------------------------------------------------------------
var THEME_TITLE_KEYS = {
  'Dark': 'Dark theme',
  'Light': 'Light theme',
  'Auto (currently dark)': 'Auto theme (currently dark)',
  'Auto (currently light)': 'Auto theme (currently light)'
};
var _themeTitleObserved = null;
function translateThemeTitle() {
  var btn = document.getElementById('themeToggle');
  if (!btn || typeof DivumWXI18N === 'undefined') return;
  var apply = function(){
    var cur = btn.getAttribute('title') || '';
    if (Object.prototype.hasOwnProperty.call(THEME_TITLE_KEYS, cur)) btn.dataset.titleEn = cur;
    var en = btn.dataset.titleEn;
    if (!en) return;
    var want = DivumWXI18N.t(THEME_TITLE_KEYS[en]);
    if (cur !== want) btn.setAttribute('title', want);
  };
  apply();
  if (_themeTitleObserved !== btn && window.MutationObserver) {
    _themeTitleObserved = btn;
    new MutationObserver(apply).observe(btn, { attributes: true, attributeFilter: ['title'] });
  }
}

// ---------------------------------------------------------------------
// Full-screen toggle (#fullscreenToggle in navbar.html / astronomyNavbar.html)
//
// The choice is remembered in localStorage so that it applies to every
// page. Browsers always leave full screen when a new page loads, and only
// allow it to be entered from a user action, so on each new page the site
// returns to full screen on the visitor's first click, tap or key press.
// Pressing the button again, or leaving full screen with Esc, turns it off.
// ---------------------------------------------------------------------
(function(){
  var FS_KEY = 'dashboardFullscreen';
  var root = document.documentElement;
  var unloading = false;

  function fsSupported() {
    return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  }
  function fsActive() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  function enterFs() {
    try {
      if (root.requestFullscreen) {
        var p = root.requestFullscreen({ navigationUI: 'hide' });
        if (p && p.catch) p.catch(function(e){ console.warn('siteHeader: full screen refused —', e.message); });
      } else if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      }
    } catch (e) { console.warn('siteHeader: full screen refused —', e.message); }
  }
  function exitFs() {
    if (document.exitFullscreen) {
      var p = document.exitFullscreen();
      if (p && p.catch) p.catch(function(){});
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  }
  function getPref() {
    try { return localStorage.getItem(FS_KEY) === '1'; } catch (e) { return false; }
  }
  function setPref(on) {
    try { localStorage.setItem(FS_KEY, on ? '1' : '0'); } catch (e) {}
  }
  function syncButton() {
    var btn = document.getElementById('fullscreenToggle');
    if (btn) btn.setAttribute('aria-pressed', fsActive() ? 'true' : 'false');
  }

  if (!fsSupported()) {
    root.classList.add('no-fullscreen');
    return;
  }

  // Button: event delegation, because the navbar is injected after load
  document.addEventListener('click', function(e){
    var btn = e.target.closest && e.target.closest('#fullscreenToggle');
    if (!btn) return;
    if (fsActive()) {
      setPref(false);
      exitFs();
    } else {
      setPref(true);
      enterFs();
    }
  });

  // Keep the button in step, and treat leaving full screen (e.g. Esc)
  // as turning it off -- unless it happened because the page is unloading.
  function onFsChange() {
    syncButton();
    if (!fsActive() && !unloading) setPref(false);
  }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);
  window.addEventListener('pagehide', function(){ unloading = true; });
  window.addEventListener('beforeunload', function(){ unloading = true; });
  window.addEventListener('pageshow', function(){ unloading = false; syncButton(); });

  // Resume full screen on this page at the first user interaction
  function resume(e) {
    if (e.type === 'keydown' && e.key === 'Escape') return;
    if (e.target && e.target.closest && e.target.closest('#fullscreenToggle')) { stop(); return; }
    stop();
    if (getPref() && !fsActive()) enterFs();
  }
  function stop() {
    document.removeEventListener('click', resume, true);
    document.removeEventListener('keydown', resume, true);
    document.removeEventListener('touchend', resume, true);
  }
  if (getPref()) {
    document.addEventListener('click', resume, true);
    document.addEventListener('keydown', resume, true);
    document.addEventListener('touchend', resume, true);
  }

  window.addEventListener('i18nready', syncButton);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncButton);
  } else {
    syncButton();
  }
})();

// ---------------------------------------------------------------------
// Browser tab title: the station's location ($station.location in
// weewx.conf, published as archive.json meta.station_location) in place of
// the generic "DivumWX Weather" on the dashboard pages. Pages with their
// own title (Records, Astronomy, ...) keep it. If the location is missing
// or archive.json can't be read, the original title stays.
(function applyStationTitle(){
  if (!/^DivumWX Weather\b/.test(document.title)) return;
  fetch('./jsondata/archive.json?_=' + Date.now(), { cache: 'no-store' })
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(arch){
      var loc = arch && arch.meta && arch.meta.station_location;
      if (typeof loc !== 'string' || !loc.trim()) return;
      // Decode any HTML entities WeeWX may have written (e.g. &#233;).
      var t = document.createElement('textarea');
      t.innerHTML = loc.trim();
      document.title = t.value;
    })
    .catch(function(){});
})();

// ---------------------------------------------------------------------
// Site visitors: "Visits: N today · M in 30 days" in the footer, from
// jsondata/visitors.json (user.divumwx_visitors, Cloudflare Web Analytics).
// Clicking it loads visitorReport.js and opens the full report. Nothing is
// shown when the file is missing, i.e. the service isn't set up.
(function addVisitorFooter(){
  function run(){
    var centre = document.querySelector('footer .footer-center');
    if (!centre || centre.querySelector('.footer-visitors')) return;
    var dirs = window.location.pathname.split('/').filter(Boolean);
    if (dirs.length && dirs[dirs.length - 1].indexOf('.') !== -1) dirs.pop();
    var base = (dirs.length && ['skyfield', 'celestial'].indexOf(dirs[dirs.length - 1]) !== -1) ? '../' : './';
    fetch(base + 'jsondata/visitors.json?_=' + Date.now(), { cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function(doc){
        if (!doc || !doc.today || !doc.month || centre.querySelector('.footer-visitors')) return;
        var T = function(s){ return (window.DivumWXI18N && DivumWXI18N.t) ? DivumWXI18N.t(s) : s; };
        var a = document.createElement('a');
        a.href = '#';
        a.className = 'footer-visitors footer-version';
        a.style.cssText = 'color:inherit;text-decoration:none;border-bottom:1px dotted currentColor;cursor:pointer;';
        var label = function(){
          var lang;
          try { lang = (window.DivumWXI18N && DivumWXI18N.getLanguage && DivumWXI18N.getLanguage()) || undefined; } catch (e) {}
          var n = function(v){ try { return Number(v || 0).toLocaleString(lang ? [String(lang).replace('_', '-')] : undefined); } catch (e) { return String(v || 0); } };
          a.textContent = T('Visits') + ': ' + n(doc.today.visits) + ' ' + T('today') + ' · ' +
                          n(doc.month.visits) + ' ' + T('in 30 days');
          a.title = T('Site visitors');
        };
        label();
        window.addEventListener('i18nready', label);
        a.addEventListener('click', function(e){
          e.preventDefault();
          var go = function(){ window.DivumWXVisitorReport.open(doc, base); };
          if (window.DivumWXVisitorReport) return go();
          var s = document.createElement('script');
          // the report's version follows visitors.json's, so a new one isn't cached
          s.src = base + 'visitorReport.js?v=' + encodeURIComponent(doc.version || '1.0.0');
          s.onload = go;
          document.head.appendChild(s);
        });
        centre.appendChild(a);
      })
      .catch(function(){});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
