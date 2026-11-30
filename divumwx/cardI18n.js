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
