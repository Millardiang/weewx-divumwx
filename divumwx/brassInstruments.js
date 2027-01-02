/*
##############################################################################################
# brassInstruments.js version 1.5.3
#  1.5.3: the moon-phase window a full circle of night sky in a turned
#         brass ring, the moon larger in it, its name and illumination below.
#  1.5.2: the moon-phase window without the clock's two brass humps: the
#         moon is drawn in its true phase, so there is nothing to hide; a
#         plain arched window of night sky on a brass sill.
#  1.5.1: the power flow's gauges: an idle one stays solid (its figures in the
#         soft ink) so the pipe doesn't show through, and each line of
#         lettering is fitted to the face's width where it sits.
#  1.5.0: the rest of the Brass and Enamel cards (4.1.0): a moon-phase
#         window (moonDial), a lightning range dial that works on distance
#         alone (rangeDial), a storm compass for the Boltek (stormCompass),
#         specimen vials (vials), a manometer bank (manometer), a Piche
#         evaporimeter (piche), a wattmeter with its battery (wattmeter),
#         brass pipework for the power flow (flowPanel), and parts for the
#         cards that keep their own drawing (partsFor, armillary, plate).
#         A strike lights the face with a soft flash, at most once a
#         second; Reduce Motion turns that and the moving parts off.
#         dial() can name its band on the face and swing its needle from
#         the last reading (o.label, o.from).
#  1.4.0: a seismometer dial for the Earthquake card: magnitude 0-10 with the
#         card's category colours under the scale, rings pulsing out from the
#         centre in the quake's colour, the reading in a window, the category
#         below it, and a steel needle that swings to each new quake.
#  1.3.2: a wider centre on the Sun & Moon dial, so its words have room; the
#         sun and moon ride a little further out to clear it.
#  1.3.1: the Sun & Moon dial's countdown can be updated in place (.b-count).
#  1.3.0: the Sun & Moon card is a 24-hour dial (solarDial), in place of the
#         arched scene, which showed nothing when the sun and moon were
#         both down.
#  1.2.0: the clock's seconds as a sweep hand on the main face, in place of
#         the small seconds dial at six o'clock.
#  1.1.0: the Sun & Moon card's arched scene; a plain dial and a compass, for the
#         METAR modal; a thermometer without high and low marks.
#  The DivumWX Brass and Enamel instruments that aren't round dials: the
#  clock, the wall thermometer (and, in a gabled case, the indoor
#  one), the piezo and tipping bucket rain gauges and the piezo wind sensor.
#  The cards in cardsBundleNew.js own the readings; this file only draws.
#  Colours are the aneroid dial's (DivumWXAneroid.palette in aneroidDial.js,
#  loaded first), so the instruments follow the light and dark themes: a card
#  draws again on 'themechange'.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
#
#  DivumWXBrass.clock(svg)        -> { set(h, m, s) }: s sweeps on smoothly
#  DivumWXBrass.thermometer(svg, { c, minC, maxC, unit:'C'|'F', indoor })
#  DivumWXBrass.piezoRain(svg)    -> { update(r) }
#  DivumWXBrass.tippingRain(svg)  -> { update(r), tilt(deg, animate), fill(side, 0-1), drip(side) }
#       r = { total, label, raining } with total in the unit shown, and unit 'mm'|'in'
#  DivumWXBrass.piezoWind(svg)    -> { streaks: <g>, direction(text, deg|null) }
#  DivumWXBrass.solarDial(svg, o): a 24-hour dial, noon at the top. Local
#       hours: o = { now, moon: where the moon is on the dial, rise, set,
#       dawn, dusk, noon (each null where there is none), up: the sun is up
#       all day (polar day), moon: ..., lit: 0-1, waxing, tilt,
#       label, count: the countdown at the centre }
#  DivumWXBrass.dial(svg, { min, max, major, minor, value, text, unit, bands })
#  DivumWXBrass.compass(svg, { deg|null, text })
#  DivumWXBrass.seismometer(svg, { bands: [[from, to, colour], ...] })
#  (the 1.5.0 instruments describe their options where they are drawn)
#       -> { update(mag, text, label, animate) }: the needle swings to mag
#  Movement is only ever live: drops fall while it rains, the bucket tips at
#  the rain's rate, and the wind card moves its own streaks.
*/
(function(){
'use strict';
if (window.DivumWXBrass || !window.DivumWXAneroid) return;

var SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
var count = 0;

function f(v){ return (+v).toFixed(2); }
function pol(r, deg, cx, cy){ var a = deg * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
function line(a, b, w, c){ return '<line x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '" stroke="' + c + '" stroke-width="' + w + '"/>'; }
function rect(x, y, w, h, rx, fill, stroke, sw){ return '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(Math.max(0, h)) + '" rx="' + rx + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + sw + '"' : '') + '/>'; }
function text(x, y, size, s, c, more){ return '<text x="' + f(x) + '" y="' + f(y) + '" font-size="' + size + '" fill="' + c + '" text-anchor="middle" dominant-baseline="central" ' + (more || 'font-weight="700"') + '>' + s + '</text>'; }
function minus(v){ return String(v).replace('-', '\u2212'); }
function grad(id, stops, v){
  v = v || [0, 0, 1, 0];
  return '<linearGradient id="' + id + '" x1="' + v[0] + '" y1="' + v[1] + '" x2="' + v[2] + '" y2="' + v[3] + '">' + stops.map(function(s){
    return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] == null ? '' : ' stop-opacity="' + s[2] + '"') + '/>'; }).join('') + '</linearGradient>';
}
// One set of gradients per drawing: ids can't be shared between SVGs.
function kit(svg, viewBox){
  var i = 'brs' + (++count) + '-', p = DivumWXAneroid.palette();
  svg.setAttribute('viewBox', viewBox);
  var url = function(n){ return 'url(#' + i + n + ')'; };
  var defs = '<defs>' +
    grad(i + 'bz', [[0, p.brass0], [.45, p.brass1], [.7, p.brass2], [1, p.brass0]], [0, 0, 1, 1]) +
    grad(i + 'bi', [[0, p.brass2], [.5, p.brass1], [1, p.brass0]], [0, 0, 1, 1]) +
    // turned brass and copper: the light falls across, as on a cylinder
    grad(i + 'cy', [[0, p.brass2], [.22, p.brass1], [.4, p.brass0], [.62, p.brass1], [1, p.brass2]]) +
    grad(i + 'cu', [[0, '#5E2C16'], [.22, '#A65C36'], [.4, '#EBAA80'], [.62, '#A65C36'], [1, '#5E2C16']]) +
    grad(i + 'st', [[0, p.steel0], [1, p.steel1]]) +
    grad(i + 'gl', [[0, '#fff', p.glass], [.55, '#fff', 0]], [.15, .05, .6, .7]) +
    grad(i + 'gt', [[0, '#8FA6C8', .42], [.25, '#fff', .34], [.5, '#8FA6C8', .1], [1, '#8FA6C8', .42]]) +
    grad(i + 'wa', [[0, '#1D5FB4'], [.3, '#6FB2F2'], [1, '#1D5FB4']]) +
    grad(i + 'sp', [[0, '#8E1F16'], [.35, '#EE7C6C'], [1, '#8E1F16']]) +
    '<radialGradient id="' + i + 'fl"><stop offset="0" stop-color="#FFF6D8" stop-opacity=".95"/><stop offset=".55" stop-color="#F3D58A" stop-opacity=".55"/><stop offset="1" stop-color="#F3C65E" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="' + i + 'fa"><stop offset="0" stop-color="' + p.face0 + '"/><stop offset=".78" stop-color="' + p.face0 + '"/><stop offset="1" stop-color="' + p.face1 + '"/></radialGradient>' +
    '<radialGradient id="' + i + 'bo" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="' + p.brass0 + '"/><stop offset=".6" stop-color="' + p.brass1 + '"/><stop offset="1" stop-color="' + p.brass2 + '"/></radialGradient>' +
    '<filter id="' + i + 'sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="3" dy="5" stdDeviation="2.6" flood-opacity=".38"/></filter></defs>';
  return { p: p, url: url, defs: defs, id: i };
}
function turned(k, x, y, w, h, rx){ return rect(x, y, w, h, rx, k.url('cy'), k.p.brass2, .6); }
function frame(k, x, y, w, h){ return rect(x, y, w, h, 3, k.p.face1, k.p.brass1, 1.4); }
function serif(s){ return '<g style="font-family:' + SERIF.replace(/"/g, '') + '">' + s + '</g>'; }
// text in a window: smaller when it is too long for it
function fitText(el, str, size, chars){
  el.textContent = str;
  el.setAttribute('font-size', f(size * Math.min(1, chars / Math.max(1, String(str).length))));
}
function q(svg, sel){ return svg.querySelector(sel); }

if (!document.getElementById('brass-instruments-style')){
  var st = document.createElement('style');
  st.id = 'brass-instruments-style';
  st.textContent = '@keyframes brassDrop{0%{opacity:0;transform:translateY(-6px)}30%{opacity:1}100%{opacity:0;transform:translateY(12px)}}' +
    '.brass-drop{animation:brassDrop 1.1s linear infinite}' +
    '@keyframes brassFlow{from{stroke-dashoffset:16}to{stroke-dashoffset:0}}' +
    '.b-flow{stroke-dasharray:6 10;animation:brassFlow var(--dur,1.6s) linear infinite}.b-flow.b-rev{animation-direction:reverse}' +
    '@media(prefers-reduced-motion:reduce){.brass-drop,.b-flow{animation:none}}';
  document.head.appendChild(st);
}

// ---- the clock: a sweep seconds hand on the main face ----
function clock(svg){
  var k = kit(svg, '0 0 600 600'), p = k.p, C = 300, n, d, s = k.defs;
  s += '<circle cx="300" cy="300" r="296" fill="' + k.url('bz') + '"/><circle cx="300" cy="300" r="284" fill="none" stroke="' + p.brass2 + '" stroke-width="1.2" opacity=".6"/>' +
    '<circle cx="300" cy="300" r="272" fill="' + k.url('bi') + '"/><circle cx="300" cy="300" r="264" fill="' + k.url('fa') + '"/><circle cx="300" cy="300" r="263" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>' +
    '<circle cx="300" cy="300" r="250" fill="none" stroke="' + p.ink + '" stroke-width="2"/>';
  for (n = 0; n < 60; n++) s += line(pol(236, n * 6, C, C), pol(250, n * 6, C, C), n % 5 ? 2 : 6, p.ink);
  var figures = '';
  for (n = 0; n < 12; n++){
    d = n * 30;
    if (n % 3 === 0){ var at = pol(194, d, C, C); figures += text(at[0], at[1], 74, n || 12, p.ink); }
    else s += line(pol(176, d, C, C), pol(218, d, C, C), 11, p.ink);
  }
  s += serif(figures) +
    '<g filter="' + k.url('sh') + '"><g class="b-h"><path fill="' + k.url('st') + '" d="M289 330L292 182L300 150L308 182L311 330Z"/></g></g>' +
    '<g filter="' + k.url('sh') + '"><g class="b-m"><path fill="' + k.url('st') + '" d="M292 338L294.500 94L300 62L305.500 94L308 338Z"/></g></g>' +
    '<circle cx="300" cy="300" r="22" fill="' + k.url('bo') + '" stroke="' + p.brass2 + '"/><circle cx="300" cy="300" r="8" fill="' + p.brass2 + '"/>' +
    // the sweep seconds hand: long and slender, with a counterweight, over the others
    '<g filter="' + k.url('sh') + '"><g class="b-s"><path fill="' + p.red + '" d="M296 376L297.600 70L300 44L302.400 70L304 376Z"/>' +
    '<circle cx="300" cy="354" r="14" fill="' + p.red + '"/><circle cx="300" cy="300" r="10" fill="' + p.red + '"/><circle cx="300" cy="300" r="3.500" fill="' + p.brass2 + '"/></g></g>' +
    '<path pointer-events="none" fill="' + k.url('gl') + '" d="M50 300A250 250 0 0 1 460 108Q280 180 50 300Z"/>';
  svg.innerHTML = s;
  // The seconds sweep: the hand runs on smoothly from the last second the
  // card gave, counted from the start of that second (a time zone is whole
  // minutes, so the station's seconds turn with the computer's). A tick a
  // second where people ask for less motion. It stops when the clock is
  // drawn again or taken away.
  var hand = q(svg, '.b-s'), given = null, from = 0;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function place(){ hand.setAttribute('transform', 'rotate(' + f(((given + (still ? 0 : Math.min(2, (Date.now() - from) / 1000))) % 60) * 6) + ' 300 300)'); }
  function sweep(){
    if (!hand.isConnected) return;
    if (given !== null) place();
    requestAnimationFrame(sweep);
  }
  if (!still) requestAnimationFrame(sweep);
  return { set: function(h, m, sec){
    q(svg, '.b-h').setAttribute('transform', 'rotate(' + ((h % 12) * 30 + m / 2) + ' 300 300)');
    q(svg, '.b-m').setAttribute('transform', 'rotate(' + (m * 6 + sec / 10) + ' 300 300)');
    var now = Date.now();
    given = sec; from = now - now % 1000;
    place();
  } };
}

// ---- thermometer: enamel plate in both units, glass tube, brass frame ----
function thermometer(svg, o){
  var k = kit(svg, '0 0 189 175'), p = k.p, s = k.defs, X = 94.5;
  var marks = o.minC != null && o.maxC != null;         // the day's low and high, if known
  var lo = marks ? Math.min(o.minC, o.c) : o.c, hi = marks ? Math.max(o.maxC, o.c) : o.c, major = o.indoor ? 5 : 10;
  // the plate's range in deg C: 40 (20 indoors), with the day near its
  // middle, and longer if the day needs it
  var span = o.indoor ? 20 : 40, spare = o.indoor ? 1 : 2;
  var base = Math.round(((lo + hi) / 2 - span * .55) / major) * major, top = base + span;
  while (base > lo - spare) base -= major;
  while (top < hi + spare) top += major;
  var y0 = o.indoor ? 125 : 113, y1 = o.indoor ? 68 : 30, tubeTop = o.indoor ? 57 : 17, bulbY = o.indoor ? 138 : 127, winY = o.indoor ? 149.5 : 143;
  var y = function(c){ return y0 - (Math.max(base, Math.min(top, c)) - base) / (top - base) * (y0 - y1); };
  var screw = function(x, yy){ return '<circle cx="' + x + '" cy="' + yy + '" r="2.600" fill="' + k.url('bo') + '" stroke="' + p.brass2 + '" stroke-width=".4"/>' + line([x - 1.6, yy + 1], [x + 1.6, yy - 1], .7, p.brass2); };
  if (o.indoor){
    // a gabled case, for the thermometer indoors
    s += '<path d="M128 8H139V32L128 23Z" fill="' + k.url('cy') + '" stroke="' + p.brass2 + '" stroke-width=".8"/>' + turned(k, 125.5, 5, 16, 4.5, 1) +
      '<path d="M39 44V172H150V44L94.500 6Z" fill="' + k.url('bz') + '" stroke="' + p.brass2 + '" stroke-width=".8" stroke-linejoin="round"/>' +
      '<path d="M45 47.500V166.500H144V47.500L94.500 13.500Z" fill="' + p.face0 + '" stroke="' + p.brass2 + '" stroke-width="1.200" stroke-linejoin="round"/>' +
      '<path d="M28 50L94.500 4.500L161 50" fill="none" stroke="' + p.brass2 + '" stroke-width="7.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 50L94.500 4.500L161 50" fill="none" stroke="' + p.brass1 + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.500 48.500L94.500 3.300L160.500 48.500" fill="none" stroke="' + p.brass0 + '" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/>' +
      // the attic window, lit
      '<circle cx="94.500" cy="38" r="9" fill="#F3C65E" stroke="' + k.url('bz') + '" stroke-width="3"/>' + line([X, 29.5], [X, 46.5], 1.3, p.brass2) + line([86, 38], [103, 38], 1.3, p.brass2) +
      turned(k, 33, 170, 123, 4.5, 1.5) + screw(50.5, 161) + screw(138.5, 161);
  } else {
    s += rect(36, 3, 117, 169, 9, k.url('bz')) + rect(36.8, 3.8, 115.4, 167.4, 8.4, 'none', p.brass2, .8) + rect(42, 9, 105, 157, 5, p.face0, p.brass2, 1.2) +
      screw(47.5, 14.5) + screw(141.5, 14.5) + screw(47.5, 160.5) + screw(141.5, 160.5);
  }
  var isF = o.unit === 'F', labelY = o.indoor ? 57 : 16.5, g = '';
  g += text(64, labelY, 9, isF ? '°F' : '°C', p.ink, 'font-weight="700" font-style="italic"') + text(124, labelY, 9, isF ? '°C' : '°F', p.inkSoft, 'font-weight="700" font-style="italic"');
  // each side: minor, mid and major steps of its unit
  function scale(unit, side){
    var F = unit === 'F', col = side < 0 ? p.ink : p.inkSoft;
    var M = F ? (o.indoor ? 10 : 20) : major, mid = M / 2, min = F ? (o.indoor ? 1 : 2) : 1;
    var a = F ? base * 1.8 + 32 : base, b = F ? top * 1.8 + 32 : top;
    for (var v = Math.ceil(a / min) * min; v <= b + 1e-6; v += min){
      var yy = y(F ? (v - 32) / 1.8 : v), big = v % M === 0, half = v % mid === 0;
      g += line([X + side * 8.5, yy], [X + side * (big ? 17.5 : half ? 14.5 : 12.5), yy], big ? 1.2 : .6, col);
      if (big) g += text(X + side * (side < 0 ? 30 : 28.5), yy + .4, side < 0 ? 11 : 9.5, minus(v), col, side < 0 ? null : 'font-weight="600"');
    }
  }
  scale(isF ? 'F' : 'C', -1); scale(isF ? 'C' : 'F', 1);
  s += serif(g);
  s += rect(89, tubeTop, 11, bulbY - 6 - tubeTop, 5.5, k.url('gt'), p.inkSoft, .7) + rect(92, y(o.c), 5, bulbY - y(o.c), 0, k.url('sp')) +
    '<circle cx="94.500" cy="' + bulbY + '" r="' + (o.indoor ? 9 : 10.5) + '" fill="#B7352A" stroke="' + p.inkSoft + '" stroke-width=".8"/><ellipse cx="91" cy="' + (bulbY - 4) + '" rx="3" ry="2.200" fill="#fff" opacity=".55"/>' +
    '<path d="M91.200 ' + (tubeTop + 4) + 'V' + (y0 - 1) + '" stroke="#fff" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>' +
    (o.indoor ? '' : rect(85, 22, 19, 3.6, 1, k.url('cy'))) + rect(85, y0 + 2.4, 19, 3.6, 1, k.url('cy')) +
    // the day's high and low, as on the dials
    (!marks ? '' : '<path class="b-hi" d="M88 ' + f(y(o.maxC)) + 'l-6.500 -3v6Z" fill="' + p.red + '"/><path class="b-lo" d="M88 ' + f(y(o.minC)) + 'l-6.500 -3v6Z" fill="' + p.blue + '"/>');
  var shown = isF ? o.c * 1.8 + 32 : o.c;
  s += frame(k, 69.5, winY, 50, o.indoor ? 15.5 : 18) + serif(text(X, winY + (o.indoor ? 8.2 : 9.5), o.indoor ? 13 : 14, minus(shown.toFixed(1)) + '°', p.ink, 'class="b-value" font-weight="700"'));
  svg.innerHTML = s;
}

// ---- rain: what both gauges share ----
function drops(x, y){
  var s = '<g class="b-drops" style="display:none">';
  for (var n = 0; n < 5; n++) s += '<path class="brass-drop" style="animation-delay:-' + (n * .37).toFixed(2) + 's" d="M' + (x + n * 13) + ' ' + (y + (n % 2) * 5) + 'c0 0 -2.600 4 -2.600 6a2.600 2.600 0 0 0 5.200 0c0 -2 -2.600 -6 -2.600 -6Z" fill="#5FA3E6"/>';
  return s + '</g>';
}
var FULL = { mm: [2, 5, 10, 20, 50, 100, 200, 500], in: [.1, .2, .5, 1, 2, 5, 10, 20] };
// the glass measure: an enamel scale that steps up as the day's rain grows
function measure(k, x, y, w, h, r){
  var p = k.p, full = FULL[r.unit] || FULL.mm;
  var max = full.filter(function(m){ return m >= r.total * 1.02; })[0] || full[full.length - 1];
  var at = function(v){ return y + h - 3 - Math.min(1, v / max) * (h - 12); }, s = rect(x, y, w, h, 0, p.face1) .replace('/>', ' opacity=".35"/>'), n;
  if (r.total > 0) s += rect(x + 2, at(r.total), w - 4, y + h - 2 - at(r.total), 0, k.url('wa')) + '<ellipse cx="' + (x + w / 2) + '" cy="' + f(at(r.total)) + '" rx="' + (w / 2 - 2) + '" ry="1.800" fill="#A8D2F8"/>';
  s += rect(x, y, w, h, 0, k.url('gt'), p.inkSoft, .8) + rect(x - 33, y + 2, 29, h - 3, 2.5, p.face0, p.brass1, 1.3);
  var g = '', label = function(v){ return String(+v.toFixed(2)); }, size = label(max / 2).length > 3 || label(max).length > 3 ? 8 : 9.5;
  for (n = 0; n <= 10; n++){
    var yy = at(max * n / 10);
    g += line([x - (n % 5 ? 9.5 : 12.5), yy], [x - 5, yy], n % 5 ? .6 : 1.1, p.ink);
    if (n % 5 === 0) g += text(x - 22.5, yy + (n ? (n === 10 ? 1 : 0) : -1.5), size, label(max * n / 10), p.ink);
  }
  return s + serif(g);
}
function gauge(svg, k, x, y, w, h, size){
  return function(r){
    q(svg, '.b-drops').style.display = r.raining ? '' : 'none';
    fitText(q(svg, '.b-label'), r.label, size, 8);
    q(svg, '.b-measure').innerHTML = measure(k, x, y, w, h, r);
  };
}

// ---- the piezo gauge: the sensor's own shape in turned brass ----
function piezoRain(svg){
  var k = kit(svg, '0 0 189 175'), p = k.p, s = k.defs + drops(68, 2);
  s += '<path d="M56 29Q94.500 11 133 29L131 53H58Z" fill="' + k.url('cy') + '" stroke="' + p.brass2 + '" stroke-width=".8"/><path d="M59 28.500Q94.500 14.500 130 28.500" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.200"/>' +
    frame(k, 67, 31, 55, 18) + serif(text(94.5, 40.6, 12.5, '', p.ink, 'class="b-label" font-weight="700"')) + rect(80, 53, 29, 8, 0, k.url('cy')) +
    turned(k, 60, 61, 69, 5.6, 2.4) + turned(k, 64, 68, 61, 5.6, 2.4) + turned(k, 67, 75, 55, 5.6, 2.4) + '<g class="b-measure"></g>' + turned(k, 71, 164, 47, 7, 2.5);
  svg.innerHTML = s;
  return { update: gauge(svg, k, 77, 82, 35, 82, 12.5) };
}

// ---- the tipping bucket gauge: copper funnel, the bucket in a window ----
function tippingRain(svg){
  var k = kit(svg, '0 0 189 175'), p = k.p, cu = k.url('cu'), s = k.defs + drops(70, 0);
  s += turned(k, 52, 12, 85, 6, 2.5) + '<path d="M55 18H134V30L101 47V51H88V47L55 30Z" fill="' + cu + '" stroke="#4A2110" stroke-width=".7"/>' +
    frame(k, 67, 20.5, 55, 15.5) + serif(text(94.5, 28.8, 11.5, '', p.ink, 'class="b-label" font-weight="700"')) +
    '<path d="M60 50H129V81H60Z" fill="' + cu + '" stroke="#4A2110" stroke-width=".7"/>' + rect(65, 54, 59, 23.5, 2, p.face1, p.brass1, 1.4) +
    '<defs><clipPath id="' + k.id + 'l"><path d="M-1 -11L-21 -8L-17 0H-1Z"/></clipPath><clipPath id="' + k.id + 'r"><path d="M1 -11L21 -8L17 0H1Z"/></clipPath></defs>' +
    '<g transform="translate(94.500 72.500)"><g class="b-beam"><path d="M0 -13L-22 -8.500L-17.500 1H17.500L22 -8.500Z" fill="' + k.url('cy') + '" stroke="' + p.brass2 + '" stroke-width=".7"/>' +
    '<g clip-path="url(#' + k.id + 'l)"><rect class="b-fill0" x="-22" y="0" width="22" height="0" fill="#5FA3E6"/></g><g clip-path="url(#' + k.id + 'r)"><rect class="b-fill1" x="0" y="0" width="22" height="0" fill="#5FA3E6"/></g>' +
    line([0, -14], [0, 1], 1.8, p.brass2) + '</g><circle r="2.600" fill="' + k.url('bo') + '" stroke="' + p.brass2 + '" stroke-width=".5"/></g>' +
    '<path d="M69 81H120L113 88H76Z" fill="' + k.url('cy') + '" stroke="' + p.brass2 + '" stroke-width=".6"/><g class="b-measure"></g><g class="b-drip"></g>' + turned(k, 71, 164, 47, 7, 2.5);
  svg.innerHTML = s;
  var beam = d3.select(q(svg, '.b-beam'));
  return {
    update: gauge(svg, k, 77, 88, 35, 76, 11.5),
    tilt: function(deg, animate){ (animate ? beam.transition().duration(220).ease(d3.easeCubicInOut) : beam).attr('transform', 'rotate(' + deg + ')'); },
    fill: function(side, frac){ var h = 8 * Math.max(0, Math.min(1, frac)), r = q(svg, '.b-fill' + side); r.setAttribute('y', f(-h)); r.setAttribute('height', f(h)); },
    drip: function(side){
      var d = d3.select(q(svg, '.b-drip')).append('circle').attr('cx', side ? 100 : 89).attr('cy', 90).attr('r', 2.2).attr('fill', '#5FA3E6');
      d.transition().duration(450).ease(d3.easeCubicIn).attr('cy', 106).style('opacity', 0).on('end', function(){ d.remove(); });
    }
  };
}

// ---- the piezo wind sensor: the wind blows through its gap ----
// In the drawing's own units (the gap is 30-120 by 29.3-38.4), which the
// card's streaks use.
function piezoWind(svg){
  var k = kit(svg, '30 -4 90 84'), p = k.p, cy = k.url('cy'), s = k.defs, e = p.brass2;
  s += '<defs><clipPath id="' + k.id + 'g"><rect x="30" y="29.300" width="90" height="9.100"/></clipPath></defs><g class="b-streaks" clip-path="url(#' + k.id + 'g)"></g>' +
    rect(69.5, 28, 11, 11.5, 0, cy, e, .3) + rect(48, 28, 2.6, 11.5, 0, cy, e, .25) + rect(99.4, 28, 2.6, 11.5, 0, cy, e, .25) +
    '<path d="M40 12.500Q75 -5.500 110 12.500L107.700 28.600H42.300Z" fill="' + cy + '" stroke="' + e + '" stroke-width=".45"/><path d="M42 12.200Q75 -3.800 108 12.200" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7"/><path d="M40.300 13.600H109.700" stroke="' + e + '" stroke-width=".4" opacity=".7"/>' +
    '<rect x="47.500" y="14.200" width="55" height="11.600" rx="1.800" fill="' + p.face1 + '" stroke="' + p.brass1 + '" stroke-width=".8"/>' +
    '<g transform="translate(54.500 20)"><circle r="4.300" fill="' + p.face0 + '" stroke="' + p.brass1 + '" stroke-width=".5"/><g class="b-arrow" style="display:none"><path d="M0 -3.700L2.100 2.900L0 1.700L-2.100 2.900Z" fill="' + p.steel0 + '"/></g></g>' +
    serif(text(80.5, 20.2, 8, '', p.ink, 'class="b-dir wp-dir" font-weight="700"')) +
    '<path d="M42.300 39.200H107.700L103.400 53.400H46.600Z" fill="' + cy + '" stroke="' + e + '" stroke-width=".45"/><path d="M42.800 40.500H107.200" stroke="#fff" stroke-opacity=".4" stroke-width=".6"/>';
  [[47.3, 55.4], [48.7, 52.6], [50.3, 49.4], [51.6, 46.8]].forEach(function(r, n){ s += rect(r[0], 54.4 + n * 5.6, r[1], 4.5, 1.9, cy, e, .35); });
  svg.innerHTML = s;
  return {
    streaks: q(svg, '.b-streaks'),
    direction: function(label, deg){
      fitText(q(svg, '.b-dir'), label, 8, 7);
      var a = q(svg, '.b-arrow');
      a.style.display = deg == null ? 'none' : '';
      if (deg != null) a.setAttribute('transform', 'rotate(' + deg + ')');       // at the wind's bearing, as elsewhere
    }
  };
}

// ---- round dials: a plain one, and a compass ----
function roundCase(k){
  var p = k.p;
  return '<circle cx="300" cy="300" r="296" fill="' + k.url('bz') + '"/><circle cx="300" cy="300" r="284" fill="none" stroke="' + p.brass2 + '" stroke-width="1.2" opacity=".6"/>' +
    '<circle cx="300" cy="300" r="272" fill="' + k.url('bi') + '"/><circle cx="300" cy="300" r="264" fill="' + k.url('fa') + '"/><circle cx="300" cy="300" r="263" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>';
}
function roundTop(k){
  return '<circle cx="300" cy="300" r="22" fill="' + k.url('bo') + '" stroke="' + k.p.brass2 + '"/><circle cx="300" cy="300" r="8" fill="' + k.p.brass2 + '"/><path pointer-events="none" fill="' + k.url('gl') + '" d="M50 300A250 250 0 0 1 460 108Q280 180 50 300Z"/>';
}
function steelNeedle(k, deg){
  return '<g filter="' + k.url('sh') + '"><g transform="translate(300 300) rotate(' + f(deg) + ')" fill="' + k.url('st') + '"><path d="M-5.500 0L-1.600 -196L0 -252L1.600 -196L5.500 0L4.400 34L-4.400 34Z"/><circle cy="-168" r="11" fill="none" stroke="' + k.url('st') + '" stroke-width="5"/><circle cy="42" r="10.500" fill="none" stroke="' + k.url('st') + '" stroke-width="5"/></g></g>';
}
function arcPath(r, a, b, w, c){
  return '<path d="M' + pol(r, a, 300, 300).map(f).join(' ') + 'A' + r + ' ' + r + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + pol(r, b, 300, 300).map(f).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>';
}
function turnedText(r, deg, size, str, c){
  var at = pol(r, deg, 300, 300);
  return '<g transform="rotate(' + (Math.abs(deg) > 95 ? deg + 180 : deg) + ' ' + f(at[0]) + ' ' + f(at[1]) + ')">' + text(at[0], at[1], size, str, c) + '</g>';
}
function windowed(k, y, w, h, str, size){
  var fit = size * Math.min(1, 7 / Math.max(1, String(str).length));
  return '<rect x="' + (300 - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + k.p.face1 + '" stroke="' + k.p.brass1 + '" stroke-width="4"/>' + text(300, y + h / 2 + 1, f(fit), str, k.p.ink);
}
function dial(svg, o){
  var k = kit(svg, '0 0 600 600'), p = k.p, s = k.defs + roundCase(k), g = '', v;
  var at = function(x){ return -150 + (Math.max(o.min, Math.min(o.max, x)) - o.min) / (o.max - o.min) * 300; };
  var n = Math.round((o.max - o.min) / o.minor), per = Math.round(o.major / o.minor);
  for (var i = 0; i <= n; i++){
    v = o.min + i * o.minor;
    var big = i % per === 0;
    s += line(pol(big ? 222 : 238, at(v), 300, 300), pol(250, at(v), 300, 300), big ? 3.6 : 1.5, p.ink);
    if (big) g += turnedText(192, at(v), 42, minus(+v.toFixed(2)), p.ink);
  }
  s += arcPath(250, -150, 150, 2, p.ink);
  (o.bands || []).forEach(function(b){ if (b[0] < o.max) s += arcPath(152, at(b[0]), at(Math.min(b[1], o.max)), 10, b[2]); });
  if (o.label) g += text(300, 236, 32, o.label, o.labelColour || p.inkSoft, 'class="b-label" font-weight="700" letter-spacing="3"');
  s += serif(g + text(300, 512, 40, o.unit, p.ink, 'class="b-unit" font-weight="600" font-style="italic"') + windowed(k, 362, 184, 76, o.text, 56)) + '<g class="b-needle">' + steelNeedle(k, at(o.value)) + '</g>' + roundTop(k);
  svg.innerHTML = s;
  if (o.label) fitAll(svg, '.b-label', 230);
  fitAll(svg, '.b-unit', 150);     // between the numbers at each end
  if (o.from != null) swingNeedle(svg, at(o.from), at(o.value));
}
function compass(svg, o){
  var k = kit(svg, '0 0 600 600'), p = k.p, s = k.defs + roundCase(k), g = '', d;
  for (d = 0; d < 360; d += 5) s += line(pol(d % 30 ? (d % 10 ? 240 : 234) : 226, d, 300, 300), pol(250, d, 300, 300), d % 30 ? 1.6 : 3.6, p.ink);
  s += '<circle cx="300" cy="300" r="250" fill="none" stroke="' + p.ink + '" stroke-width="2"/>';
  ['N', 'E', 'S', 'W'].forEach(function(c, i){ var a = pol(188, i * 90, 300, 300); g += text(a[0], a[1], 58, c, i ? p.ink : p.red); });
  for (d = 30; d < 360; d += 30) if (d % 90) g += turnedText(200, d > 180 ? d - 360 : d, 36, d, p.inkSoft);
  // a compass rose, engraved on the enamel
  for (d = 0; d < 360; d += 45){
    var R = d % 90 ? 84 : 128, t = pol(R, d, 300, 300), l = pol(24, d - 45, 300, 300), r = pol(24, d + 45, 300, 300);
    s += '<path d="M300 300L' + l.map(f).join(' ') + 'L' + t.map(f).join(' ') + 'Z" fill="' + p.inkSoft + '" opacity=".28"/><path d="M300 300L' + r.map(f).join(' ') + 'L' + t.map(f).join(' ') + 'Z" fill="' + p.inkSoft + '" opacity=".14"/>';
  }
  s += serif(g) + serif(windowed(k, 362, 200, 62, o.text, 42));
  if (o.deg != null) s += steelNeedle(k, o.deg);
  svg.innerHTML = s + roundTop(k);
}

// ---- the Earthquake card: a seismometer, magnitude 0 to 10 ----
function seismometer(svg, o){
  var k = kit(svg, '0 0 600 600'), p = k.p, s = k.defs + roundCase(k), g = '', v;
  var MAX = 10, at = function(x){ return -150 + Math.max(0, Math.min(MAX, x)) / MAX * 300; };
  for (v = 0; v <= MAX * 2; v++){
    var big = v % 2 === 0, m = v / 2;
    s += line(pol(big ? 222 : 238, at(m), 300, 300), pol(250, at(m), 300, 300), big ? 3.6 : 1.5, p.ink);
    if (big) g += turnedText(192, at(m), 42, m, p.ink);
  }
  s += arcPath(250, -150, 150, 2, p.ink);
  (o.bands || []).forEach(function(b){ s += arcPath(152, at(b[0]) + .6, at(Math.min(b[1], MAX)) - .6, 12, b[2]); });
  // the quake's rings, spreading from the centre in its category's colour:
  // four still ones and one that pulses out (the card is live)
  var still0 = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  s += '<g class="b-rings" fill="none" stroke="' + p.inkSoft + '">' +
    [[40, 5], [62, 4], [84, 2.6], [106, 1.6]].map(function(r){ return '<circle cx="300" cy="300" r="' + r[0] + '" stroke-width="' + r[1] + '" opacity=".55"/>'; }).join('') +
    (still0 ? '' : '<circle class="b-pulse" cx="300" cy="300" r="40" stroke-width="5">' +
      '<animate attributeName="r" values="40;128" dur="3s" repeatCount="indefinite" calcMode="spline" keySplines=".37 0 .63 1"/>' +
      '<animate attributeName="stroke-width" values="5;0" dur="3s" repeatCount="indefinite" calcMode="spline" keySplines=".37 0 .63 1"/>' +
      '<animate attributeName="opacity" values=".95;0" dur="3s" repeatCount="indefinite"/></circle>') + '</g>';
  s += serif(g + text(300, 470, 30, '', p.ink, 'class="b-cat" font-weight="600" font-style="italic"') +
    text(300, 524, 26, 'MAGNITUDE', p.inkSoft, 'font-weight="600" letter-spacing="3"') +
    '<rect x="208" y="352" width="184" height="80" rx="8" fill="' + p.face1 + '" stroke="' + p.brass1 + '" stroke-width="4"/>' +
    text(300, 393, 58, '\u2014', p.ink, 'class="b-read" font-weight="700"')) +
    '<g class="b-needle">' + steelNeedle(k, at(0)) + '</g>' + roundTop(k);
  svg.innerHTML = s;
  var needle = q(svg, '.b-needle g g'), shown = null;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function place(deg){ needle.setAttribute('transform', 'translate(300 300) rotate(' + f(deg) + ')'); }
  return {
    update: function(mag, reading, label, animate, colour){
      if (colour) q(svg, '.b-rings').setAttribute('stroke', colour);
      fitText(q(svg, '.b-read'), reading, 58, 4);
      // the category between the 0 and 10 at the foot of the scale
      var cat = q(svg, '.b-cat');
      fitText(cat, label || '', 30, 8);
      try { var w = cat.getComputedTextLength(); if (w > 112) cat.setAttribute('font-size', f(+cat.getAttribute('font-size') * 112 / w)); } catch (e) {}
      var to = at(mag || 0), from = shown == null ? at(0) : shown;
      shown = to;
      if (!animate || still || !window.d3) { place(to); return; }
      d3.select(needle).interrupt().transition().duration(1400).ease(d3.easeElasticOut.amplitude(1).period(.55))
        .attrTween('transform', function(){ var i = d3.interpolateNumber(from, to); return function(t){ return 'translate(300 300) rotate(' + f(i(t)) + ')'; }; });
    }
  };
}

function sunRose(x, y, R, k){
  var s = '<g transform="translate(' + f(x) + ' ' + f(y) + ')">';
  [[22.5, .76, '#D9B45F', '#94702B'], [0, 1, '#F8DC93', '#B98F3E']].forEach(function(q){
    for (var n = 0; n < 8; n++){
      var d = n * 45 + q[0], t = pol(R * q[1], d, 0, 0).map(f).join(' ');
      s += '<path d="M0 0L' + pol(R * .44, d - 15, 0, 0).map(f).join(' ') + 'L' + t + 'Z" fill="' + q[2] + '"/><path d="M0 0L' + pol(R * .44, d + 15, 0, 0).map(f).join(' ') + 'L' + t + 'Z" fill="' + q[3] + '"/>';
    }
  });
  return s + '<circle r="' + f(R * .42) + '" fill="' + k.url('bo') + '" stroke="#7A5A20" stroke-width=".5"/></g>';
}
function moonDisc(x, y, r, m){
  var c = 1 - 2 * Math.max(0, Math.min(1, m.lit)), sw = m.waxing ? 1 : 0;
  return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(m.tilt || 0) + ')"><circle r="' + r + '" fill="#4A5878" stroke="#B38A3A" stroke-width="1.600"/>' +
    '<path d="M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 ' + sw + ' 0 ' + r + 'A' + f(Math.abs(c) * r) + ' ' + r + ' 0 0 ' + (c >= 0 ? 1 - sw : sw) + ' 0 ' + -r + 'Z" fill="#FBF3DC"/></g>';
}
// ---- the Sun & Moon card: a 24-hour dial, noon at the top ----
var NIGHT_STARS = [[-60, 60], [-95, 20], [70, 45], [100, 10], [-30, 100], [40, 112], [-120, 70], [125, 66], [85, 95], [-78, 112]];
function sector(r, a, b, fill){
  if (b <= a) b += 360;
  if (b - a >= 359.9) return '<circle cx="300" cy="300" r="' + r + '" fill="' + fill + '"/>';
  return '<path d="M300 300L' + pol(r, a, 300, 300).map(f).join(' ') + 'A' + r + ' ' + r + ' 0 ' + (b - a > 180 ? 1 : 0) + ' 1 ' + pol(r, b, 300, 300).map(f).join(' ') + 'Z" fill="' + fill + '"/>';
}
function solarDial(svg, o){
  var k = kit(svg, '-10 -10 620 620'), p = k.p, R = 184, h, g = '';
  var A = function(t){ return (t - 12) * 15; };
  var s = k.defs + roundCase(k).replace('r="250"', 'r="252"');
  for (h = 0; h < 24; h += .5) s += line(pol(h % 1 ? 245 : h % 3 ? 240 : 234, A(h), 300, 300), pol(252, A(h), 300, 300), h % 1 ? 1.4 : h % 3 ? 3 : 5, p.ink);
  for (h = 0; h < 24; h += 3) g += turnedText(211, A(h) > 180 ? A(h) - 360 : A(h), 36, h || 24, p.ink);
  // the sky: night, then twilight, then day
  s += '<circle cx="300" cy="300" r="' + R + '" fill="#17224F"/>' + NIGHT_STARS.map(function(t, n){ return '<circle cx="' + (300 + t[0]) + '" cy="' + (330 + t[1]) + '" r="' + (n % 3 ? 2.2 : 3.4) + '" fill="#F6E6B4"/>'; }).join('');
  if (o.up) s += sector(R, 0, 360, '#8EC3EA');
  else {
    if (o.dawn != null && o.dusk != null) s += sector(R, A(o.dawn), A(o.dusk), '#7C6FA8');
    if (o.rise != null && o.set != null) s += sector(R, A(o.rise), A(o.set), '#8EC3EA') +
      line([300, 300], pol(R, A(o.rise), 300, 300), 4, p.brass0) + line([300, 300], pol(R, A(o.set), 300, 300), 4, p.brass0);
  }
  if (o.noon != null) s += line(pol(R - 24, A(o.noon), 300, 300), pol(R, A(o.noon), 300, 300), 4, '#FF6347');
  s += '<circle cx="300" cy="300" r="' + R + '" fill="none" stroke="' + p.brass1 + '" stroke-width="6"/>';
  // the sun and the moon ride round, each with a pointer to the hours
  var ptr = function(a, fill, w, y){ return '<path transform="rotate(' + f(a) + ' 300 300)" d="M' + (300 - w) + ' 150L300 ' + y + 'L' + (300 + w) + ' 150Z" fill="' + fill + '"/>'; };
  if (o.moonAt != null){
    var m = A(o.moonAt), mp = pol(150, m, 300, 300);
    s += '<g filter="' + k.url('sh') + '">' + ptr(m, p.brass1, 5, 108) + moonDisc(mp[0], mp[1], 24, o.moon).replace('stroke-width="1.600"', 'stroke-width="4"') + '</g>';
  }
  var u = A(o.now), up = pol(148, u, 300, 300);
  s += '<g filter="' + k.url('sh') + '">' + ptr(u, k.url('st'), 6, 52) + sunRose(up[0], up[1], 40, k) + '</g>';
  // the countdown, on a boss at the centre; long names shrink to fit
  var c = String(o.count);
  s += '<circle cx="300" cy="300" r="106" fill="' + k.url('bz') + '"/><circle cx="300" cy="300" r="98" fill="' + p.face0 + '" stroke="' + p.brass2 + '" stroke-width="1.500"/>' +
    serif(g + text(300, 278, 30, o.label, p.inkSoft, 'font-weight="600" class="b-label"') + text(300, 326, 42, c, p.ink, 'font-weight="700" class="b-count" font-variant-numeric="tabular-nums"')) +
    '<path pointer-events="none" fill="' + k.url('gl') + '" d="M50 300A250 250 0 0 1 460 108Q280 180 50 300Z"/>';
  svg.innerHTML = s;
  fitCentre(svg, o.label);
  // again once the page's lettering has loaded, as it measures differently
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function(){ fitCentre(svg, o.label); });
}
// The centre's words fitted to the circle, by their measured width: a long
// label goes onto two lines before it is made smaller.
function fitCentre(svg, label){
  var lab = q(svg, '.b-label'), cnt = q(svg, '.b-count'), W = 172;
  if (!lab || !lab.isConnected || !lab.getComputedTextLength) return;
  lab.textContent = label; lab.setAttribute('font-size', '30'); cnt.setAttribute('y', '326'); cnt.setAttribute('font-size', '42');
  var shrink = function(el, w, size){ var n = el.getComputedTextLength(); if (n > w) el.setAttribute('font-size', f(size * w / n)); };
  var words = lab.textContent.split(' ');
  if (lab.getComputedTextLength() > W * 1.25 && words.length > 1){   // a slight shrink reads better than a break
    // the break that leaves the two lines nearest equal
    var best = 1, diff = 1e9;
    for (var b = 1; b < words.length; b++){
      var d = Math.abs(words.slice(0, b).join(' ').length - words.slice(b).join(' ').length);
      if (d < diff){ diff = d; best = b; }
    }
    var lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
    lab.textContent = '';
    lines.forEach(function(t, n){
      var sp = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      sp.setAttribute('x', '300'); sp.setAttribute('y', n ? '284' : '254'); sp.textContent = t;
      lab.appendChild(sp);
    });
    lab.setAttribute('font-size', '27');
    var widest = Math.max.apply(null, [].map.call(lab.childNodes, function(sp){ return sp.getComputedTextLength(); }));
    if (widest > W) lab.setAttribute('font-size', f(27 * W / widest));
    cnt.setAttribute('y', '332');
  } else shrink(lab, W, 30);
  shrink(cnt, 178, 42);
}


// ---- shared by the 4.1.0 instruments ----
function still(){ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
// The steel needle (in a .b-needle group) swung from one angle to another.
function swingNeedle(svg, from, to){
  var n = q(svg, '.b-needle g g');
  if (!n) return;
  var place = function(d){ n.setAttribute('transform', 'translate(300 300) rotate(' + f(d) + ')'); };
  if (from == null || still() || !window.d3 || Math.abs(from - to) < .2){ place(to); return; }
  place(from);
  d3.select(n).interrupt().transition().duration(1200).ease(d3.easeElasticOut.amplitude(1).period(.6))
    .attrTween('transform', function(){ var i = d3.interpolateNumber(from, to); return function(t){ return 'translate(300 300) rotate(' + f(i(t)) + ')'; }; });
}
// A strike's flash: a soft warm light over the face, at most once a second,
// and not at all with Reduce Motion.
function flashLayer(k, cx, cy, r){
  return '<circle class="b-flash" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + k.url('fl') + '" opacity="0" pointer-events="none"/>';
}
function flashOn(svg){
  var el = q(svg, '.b-flash'), now = Date.now();
  if (!el || still() || !el.animate || now - (svg.__brassFlash || 0) < 1000) return;
  svg.__brassFlash = now;
  el.animate([{ opacity: 0 }, { opacity: .9, offset: .12 }, { opacity: .3, offset: .4 }, { opacity: 0 }], { duration: 800, easing: 'ease-out' });
}
// A ring that spreads once from the centre (a new strike).
function pingOn(svg){
  var el = q(svg, '.b-ping');
  if (!el || still() || !el.animate) return;
  el.animate([{ transform: 'scale(.18)', opacity: .95 }, { transform: 'scale(1)', opacity: 0 }], { duration: 1600, easing: 'cubic-bezier(.37,0,.63,1)' });
}
// a text element's lettering made to fit a width, once it's on the page
function fitWidth(el, w){
  if (!el || !el.getComputedTextLength) return;
  try { var n = el.getComputedTextLength(); if (n > w) el.setAttribute('font-size', f(+el.getAttribute('font-size') * w / n)); } catch (e) {}
}
function fitAll(svg, sel, w){
  var run = function(){ [].forEach.call(svg.querySelectorAll(sel), function(el){ fitWidth(el, w); }); };
  run();
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(run);
}
function bolt(x, y, s, fill, stroke, op){
  return '<path transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(s) + ')" d="M2 -12L-6 1H-1L-4 12L6 -2H1Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1" opacity="' + f(op) + '"/>';
}

// ---- the Moon Phase card: the moon through a clock's moon-phase window ----
// o = { name, lit (0-100), draw(g, cx, cy, R): draws the moon into g }
var MOON_STARS = [[224, 170], [262, 136], [352, 132], [392, 178], [206, 250], [402, 286], [238, 330], [368, 340], [300, 110]];
function moonDial(svg, o){
  var k = kit(svg, '0 0 600 600'), p = k.p, sky = '#1D2F63', cx = 300, cy = 236, r = 150;
  var s = k.defs + roundCase(k) +
    // a round window of night sky in a turned brass ring
    '<clipPath id="' + k.id + 'mw"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath>' +
    '<g clip-path="url(#' + k.id + 'mw)"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + sky + '"/>' +
    MOON_STARS.map(function(t, n){ return '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="' + (n % 3 ? 2.4 : 3.6) + '" fill="#FBF3DC"/>'; }).join('') +
    '<g class="b-moon"></g></g>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 7) + '" fill="none" stroke="' + k.url('bz') + '" stroke-width="14"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.brass2 + '" stroke-width="2"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 14) + '" fill="none" stroke="' + p.brass2 + '" stroke-width="1.5" opacity=".7"/>' +
    serif(text(300, 448, 44, o.name || '', p.ink, 'class="b-name" font-weight="600" font-style="italic"') +
      text(300, 502, 32, o.lit == null ? '' : Math.round(o.lit) + ' %', p.inkSoft, 'font-weight="700" letter-spacing="3"')) +
    '<path pointer-events="none" fill="' + k.url('gl') + '" d="M50 300A250 250 0 0 1 460 108Q280 180 50 300Z"/>';
  svg.innerHTML = s;
  if (o.draw && window.d3){
    o.draw(d3.select(q(svg, '.b-moon')), cx, cy, 96);
    // the moon's dark side in the window's sky, not the card's colour
    [].forEach.call(svg.querySelectorAll('.b-moon path.divumwx-moon-shadow'), function(el){
      el.classList.remove('divumwx-moon-shadow'); el.style.fill = sky;
    });
  }
  fitAll(svg, '.b-name', 300);
}

// ---- the Lightning card: distance only, as the sensor reports it ----
// o = { max, major, minor, unit, bands: [[from, to, colour]], strikes:
//   [{ v, age 0-1 }], value (null: none today), text, sub, from }
// -> { flash() }: a soft flash, a ring from the centre
function rangeDial(svg, o){
  var k = kit(svg, '0 0 600 600'), p = k.p, s = k.defs + roundCase(k), g = '', v;
  var at = function(x){ return -150 + Math.max(0, Math.min(o.max, x)) / o.max * 300; };
  var n = Math.round(o.max / o.minor), per = Math.round(o.major / o.minor);
  for (var i = 0; i <= n; i++){
    v = i * o.minor;
    var big = i % per === 0;
    s += line(pol(big ? 222 : 238, at(v), 300, 300), pol(250, at(v), 300, 300), big ? 3.6 : 1.5, p.ink);
    if (big) g += turnedText(192, at(v), 42, +v.toFixed(1), p.ink);
  }
  s += arcPath(250, -150, 150, 2, p.ink);
  (o.bands || []).forEach(function(b){ if (b[0] < o.max) s += arcPath(152, at(b[0]) + .6, at(Math.min(b[1], o.max)) - .6, 10, b[2]); });
  // the ring a new strike sends out
  s += '<circle class="b-ping" cx="300" cy="300" r="200" fill="none" stroke="#F3C65E" stroke-width="5" opacity="0" style="transform-origin:300px 300px;transform-box:view-box"/>';
  // recent strikes along the scale, the older ones fainter
  (o.strikes || []).forEach(function(t){
    var a = pol(128, at(t.v), 300, 300);
    s += bolt(a[0], a[1], 1.8, '#F3C65E', p.brass2, 1 - .8 * Math.max(0, Math.min(1, t.age)));
  });
  s += flashLayer(k, 300, 300, 264);
  // the unit in the window with the reading; the day's count below it
  s += serif(g + windowed(k, 336, 212, 76, o.text, 56) +
    text(300, 460, 28, o.sub || '', p.inkSoft, 'class="b-sub" font-weight="700" letter-spacing="1"')) +
    '<g class="b-needle">' + steelNeedle(k, at(o.value || 0)) + '</g>' + roundTop(k);
  svg.innerHTML = s;
  fitAll(svg, '.b-sub', 150);
  swingNeedle(svg, o.from == null ? null : at(o.from), at(o.value || 0));
  return { flash: function(){ flashOn(svg); pingOn(svg); } };
}

// ---- the Boltek card: the strikes by bearing and distance ----
// o = { max (km at the outer ring), rings: [[km, label]], strikes:
//   [{ km, bng, age 0-1 }], deg (null: none), text } -> { flash() }
function stormCompass(svg, o){
  var k = kit(svg, '0 0 600 600'), p = k.p, s = k.defs + roundCase(k), g = '', d;
  for (d = 0; d < 360; d += 5) s += line(pol(d % 30 ? (d % 10 ? 240 : 234) : 226, d, 300, 300), pol(250, d, 300, 300), d % 30 ? 1.6 : 3.6, p.ink);
  s += '<circle cx="300" cy="300" r="250" fill="none" stroke="' + p.ink + '" stroke-width="2"/>';
  ['N', 'E', 'S', 'W'].forEach(function(c, i){ var a = pol(196, i * 90, 300, 300); g += text(a[0], a[1], 50, c, i ? p.ink : p.red); });
  var R = function(km){ return Math.max(0, Math.min(1, km / o.max)) * 166; };
  (o.rings || []).forEach(function(r){
    s += '<circle cx="300" cy="300" r="' + f(R(r[0])) + '" fill="none" stroke="' + p.inkSoft + '" stroke-width="1.6" opacity=".5"/>';
    var a = pol(R(r[0]) - 12, 45, 300, 300);
    g += text(a[0], a[1], 20, r[1], p.inkSoft, 'font-weight="600"');
  });
  (o.strikes || []).forEach(function(t){
    if (t.km == null || t.bng == null) return;
    var a = pol(R(t.km), t.bng, 300, 300);
    s += '<circle cx="' + f(a[0]) + '" cy="' + f(a[1]) + '" r="8" fill="#F3C65E" stroke="' + p.brass2 + '" stroke-width="1.5" opacity="' + f(1 - .8 * Math.max(0, Math.min(1, t.age))) + '"/>';
  });
  s += flashLayer(k, 300, 300, 264);
  s += serif(g) + serif(windowed(k, 396, 200, 62, o.text, 42));
  if (o.deg != null) s += '<g class="b-needle">' + steelNeedle(k, o.deg) + '</g>';
  svg.innerHTML = s + roundTop(k);
  if (o.deg != null && o.from != null){
    var to = o.deg, from = o.from;
    if (to - from > 180) from += 360; else if (from - to > 180) from -= 360;
    swingNeedle(svg, from, to);
  }
  return { flash: function(){ flashOn(svg); } };
}

// ---- rectangular instruments: 324 x 300, the left pane's shape ----
function paneKit(svg){ return kit(svg, '0 0 324 300'); }
function tube(k, x, top, bot, w, frac, colour){
  var p = k.p, lvl = bot - (bot - top - 6) * Math.max(0, Math.min(1, frac)) - 3;
  return rect(x - w / 2 - 4, top - 14, w + 8, 12, 2, k.url('cy'), p.brass2, .6) +
    rect(x - w / 2, top, w, bot - top, w / 2, p.face1, p.brass1, 1.2) +
    (frac > 0 ? rect(x - w / 2 + 3, lvl, w - 6, bot - 3 - lvl, (w - 6) / 2, colour) : '') +
    rect(x - w / 2, top, w, bot - top, w / 2, k.url('gt')) +
    rect(x - w / 2 - 4, bot + 2, w + 8, 12, 2, k.url('cy'), p.brass2, .6);
}
// ---- the Pollen card: three specimen vials in a brass rack ----
// o = { items: [{ key: 'grass'|'tree'|'weed', label, risk, level 0-1, colour }] }
var MOTIF = {
  grass: 'M-8 40Q-3 8 0 -4M0 40Q5 14 9 4M8 40Q6 22 3 14',
  tree: 'M0 44V12M0 -6L-14 22H14ZM0 6L-11 30H11Z',
  weed: 'M0 44V10M0 10m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M-6 30Q-14 24 -12 18M6 24Q14 18 12 12'
};
function vials(svg, o){
  var k = paneKit(svg), p = k.p, s = k.defs, g = '';
  s += turned(k, 18, 248, 288, 14, 3);
  (o.items || []).forEach(function(it, i){
    var x = 62 + i * 100;
    s += tube(k, x, 60, 234, 46, it.level, it.colour);
    s += '<path transform="translate(' + x + ' 118)" d="' + (MOTIF[it.key] || '') + '" fill="none" stroke="' + p.ink + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/>';
    g += text(x, 30, 17, it.risk, p.ink, 'class="b-fit" font-weight="700"') + text(x, 284, 19, it.label, p.ink, 'class="b-fit" font-weight="600"');
  });
  svg.innerHTML = s + serif(g);
  fitAll(svg, '.b-fit', 92);
}
// ---- the Greenhouse Gas card: a bank of manometer tubes ----
// o = { items: [{ label, frac 0-1, colour }], guide: the line's label, at half height }
function manometer(svg, o){
  var k = paneKit(svg), p = k.p, s = k.defs, g = '', n = (o.items || []).length || 1;
  var step = 276 / n, top = 62, bot = 236;
  s += turned(k, 14, 44, 296, 10, 2) + turned(k, 14, 252, 296, 12, 2);
  (o.items || []).forEach(function(it, i){
    var x = 24 + step * (i + .5);
    s += tube(k, x, top, bot, 24, it.frac, it.colour);
    g += text(x, 24, 18, it.label, p.ink, 'font-weight="700"');
  });
  var mid = bot - (bot - top - 6) * .5 - 3;
  s += '<line x1="18" y1="' + f(mid) + '" x2="306" y2="' + f(mid) + '" stroke="' + p.red + '" stroke-width="1.6" stroke-dasharray="6 5" opacity=".8"/>';
  g += text(12, mid, 12, o.guide || '', p.red, 'font-weight="700" text-anchor="start" transform="rotate(-90 12 ' + f(mid) + ')"').replace('text-anchor="middle" ', '');
  svg.innerHTML = s + serif(g);
}
// ---- the Evapotranspiration card: a Piche evaporimeter, at eye level ----
// o = { value, max, major, minor, text, sub }
function piche(svg, o){
  var k = paneKit(svg), p = k.p, s = k.defs, g = '';
  var top = 78, bot = 236, y = function(v){ return top + (bot - top) * Math.max(0, Math.min(1, v / o.max)); }, lvl = y(o.value || 0);
  // the wall bracket and its hook
  s += rect(52, 20, 14, 40, 3, k.url('cy'), p.brass2, .6) + rect(60, 30, 104, 8, 3, k.url('bz')) +
    '<path d="M162 38V46A6 6 0 1 1 156 52" fill="none" stroke="' + p.brass1 + '" stroke-width="3.5"/>';
  // the tube, closed end up; the water resting on the paper disc
  s += '<path d="M148 ' + bot + 'V72A14 14 0 0 1 176 72V' + bot + 'Z" fill="' + p.face1 + '" opacity=".7"/>' +
    rect(149, lvl, 26, bot - lvl, 0, k.url('wa')) +
    '<ellipse cx="162" cy="' + f(lvl) + '" rx="13" ry="2.2" fill="#BFDDF7" stroke="#E8F2FB" stroke-width=".8"/>';
  for (var v = 0; v <= o.max + 1e-9; v += o.minor){
    var big = Math.abs(v / o.major - Math.round(v / o.major)) < 1e-6;
    s += line([149, y(v)], [149 + (big ? 9 : 5), y(v)], 1.1, p.ink);
    if (big) g += text(134, y(v), 13, +v.toFixed(2), p.ink, 'font-weight="700"');
  }
  s += '<path d="M148 ' + bot + 'V72A14 14 0 0 1 176 72V' + bot + 'Z" fill="' + k.url('gt') + '" stroke="#8FA6C8" stroke-width="1.2"/>' +
    rect(145, 56, 34, 10, 3, k.url('cy'), p.brass2, .6) +
    '<path d="M128 238A34 4 0 0 0 196 238L196 242A34 4 0 0 1 128 242Z" fill="#D8D1BE"/><ellipse cx="162" cy="238" rx="34" ry="4" fill="#F2EDE0" stroke="#B9AE92" stroke-width=".8"/>' +
    '<path d="M152 236V250Q162 256 172 250V236" fill="none" stroke="' + p.brass1 + '" stroke-width="3"/>';
  // the brass pointer and the reading
  s += line([186, lvl], [204, lvl], 2.4, p.brass0) + '<path d="M180 ' + f(lvl) + 'L189 ' + f(lvl - 5) + 'L189 ' + f(lvl + 5) + 'Z" fill="' + p.brass0 + '"/>';
  g += text(256, lvl - 4, 21, o.text, p.ink, 'class="b-fit" font-weight="700"') + text(256, lvl + 18, 13, o.sub || '', p.inkSoft, 'class="b-fit" font-weight="600"');
  svg.innerHTML = s + serif(g);
  fitAll(svg, '.b-fit', 118);
}
// ---- the Solar Energy card: a wattmeter and the battery below it ----
// o = { value kW, max, major, minor, text, soc (0-100|null), state, from }
function wattmeter(svg, o){
  var k = paneKit(svg), p = k.p, s = k.defs, g = '', cx = 162, cy = 122;
  var at = function(v){ return -120 + Math.max(0, Math.min(o.max, v)) / o.max * 240; };
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="112" fill="' + k.url('bz') + '"/><circle cx="' + cx + '" cy="' + cy + '" r="100" fill="' + k.url('fa') + '"/>';
  var n = Math.round(o.max / o.minor), per = Math.round(o.major / o.minor);
  for (var i = 0; i <= n; i++){
    var v = i * o.minor, big = i % per === 0;
    s += line(pol(big ? 82 : 88, at(v), cx, cy), pol(94, at(v), cx, cy), big ? 2.4 : 1.1, p.ink);
    if (big){ var a = pol(68, at(v), cx, cy); g += text(a[0], a[1], 15, +v.toFixed(1), p.ink, 'font-weight="700"'); }
  }
  g += text(cx, cy + 38, 15, 'kW', p.inkSoft, 'font-weight="600" font-style="italic"') + text(cx, cy + 60, 20, o.text, p.ink, 'class="b-fit" font-weight="700"');
  var to = at(o.value || 0);
  s += serif(g) + '<g class="b-wneedle" transform="rotate(' + f(to) + ' ' + cx + ' ' + cy + ')">' + line([cx, cy + 12], [cx, cy - 88], 3, p.steel0) + '</g>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + k.url('bo') + '" stroke="' + p.brass2 + '"/>' +
    '<path pointer-events="none" fill="' + k.url('gl') + '" d="M60 122A102 102 0 0 1 236 52Q160 80 60 122Z"/>';
  // the battery: a brass-cased accumulator, filled to its charge
  var soc = o.soc == null ? null : Math.max(0, Math.min(100, o.soc));
  s += rect(64, 250, 180, 34, 6, p.face1, p.brass1, 4) + rect(246, 259, 9, 16, 2, k.url('bz')) +
    (soc === null ? '' : rect(71, 256, 166 * soc / 100, 22, 3, soc < 20 ? '#D9645E' : soc < 50 ? '#E3C35A' : '#5FA37A')) +
    serif(text(154, 268, 15, (soc === null ? '\u2014' : Math.round(soc) + ' %') + (o.state ? ' \u00B7 ' + o.state : ''), p.ink,
      'class="b-fit" font-weight="700" paint-order="stroke" stroke="' + p.face1 + '" stroke-width="3"'));
  svg.innerHTML = s;
  fitAll(svg, '.b-fit', 160);
  var nd = q(svg, '.b-wneedle');
  if (o.from != null && !still() && window.d3 && Math.abs(at(o.from) - to) > .2){
    var from = at(o.from);
    d3.select(nd).attr('transform', 'rotate(' + f(from) + ' ' + cx + ' ' + cy + ')').transition().duration(1000).ease(d3.easeCubicOut)
      .attrTween('transform', function(){ var i = d3.interpolateNumber(from, to); return function(t){ return 'rotate(' + f(i(t)) + ' ' + cx + ' ' + cy + ')'; }; });
  }
}
// ---- the Solar Energy Flow card: gauge housings joined by brass pipes ----
// o = { nodes: { pv, grid, batt, inv, ess, non }, each { label, value,
//   sub, colour, idle } (non: null when there's no such circuit), flows:
//   { pv, grid, batt, ess, non }: 1 along the pipe, -1 against it, 0 still;
//   durs: seconds per dash for each; tracers: each moving dash's colour }
function flowPanel(svg, o){
  var k = paneKit(svg), p = k.p, s = k.defs, N = o.nodes, split = !!N.non;
  var PIPES = {
    pv: 'M52 150H162', grid: 'M162 46V150', batt: 'M162 150V254',
    ess: split ? 'M162 150H222V92H274' : 'M162 150H274', non: 'M222 150V208H274'
  };
  var pipes = '', dashes = '';
  Object.keys(PIPES).forEach(function(key){
    if (key === 'non' && !split) return;
    var d = PIPES[key], dir = (o.flows || {})[key] || 0;
    pipes += '<path d="' + d + '" fill="none" stroke="' + p.brass2 + '" stroke-width="12" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + p.brass1 + '" stroke-width="9" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + p.brass0 + '" stroke-width="1.6" opacity=".55"/>';
    // the moving dashes in the colour of where the power comes from, on a dark core so they read on the brass
    if (dir) dashes += '<path d="' + d + '" fill="none" stroke="' + p.brass2 + '" stroke-width="5" opacity=".55"/>' +
      '<path class="b-flow' + (dir < 0 ? ' b-rev' : '') + '" d="' + d + '" fill="none" stroke="' + ((o.tracers || {})[key] || '#F3C65E') +
      '" stroke-width="3" stroke-linecap="round" style="--dur:' + ((o.durs || {})[key] || 1.6) + 's"/>';
  });
  s += pipes + dashes;
  if (split) s += '<circle cx="222" cy="150" r="8" fill="' + k.url('bo') + '" stroke="' + p.brass2 + '"/>';
  // each housing opaque (an idle one has its lettering dimmed, not the whole
  // gauge), its three lines fitted to the width of the face where they sit
  var node = function(x, y, r, n){
    if (!n) return '';
    var face = r - 6, w = function(dy){ return 2 * Math.sqrt(face * face - dy * dy) - 6; };
    var c = n.idle ? p.inkSoft : (n.colour || p.ink);
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + k.url('bz') + '"/><circle cx="' + x + '" cy="' + y + '" r="' + face + '" fill="' + k.url('fa') + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + face + '" fill="none" stroke="' + p.brass2 + '" stroke-width="1"/>' +
      serif(text(x, y - 11, 10.5, n.label, p.inkSoft, 'data-w="' + f(w(15)) + '" class="b-fit" font-weight="700"') +
        text(x, y + 4, 15, n.value, c, 'data-w="' + f(w(9)) + '" class="b-fit" font-weight="700"') +
        (n.sub ? text(x, y + 18, 9.5, n.sub, n.idle ? p.inkSoft : (n.colour || p.inkSoft), 'data-w="' + f(w(22)) + '" class="b-fit" font-weight="600"') : ''));
  };
  s += node(52, 150, 38, N.pv) + node(162, 46, 37, N.grid) + node(162, 254, 37, N.batt) + node(162, 150, 40, N.inv) +
    node(274, split ? 92 : 150, 37, N.ess) + (split ? node(274, 208, 37, N.non) : '');
  svg.innerHTML = s;
  var fit = function(){ [].forEach.call(svg.querySelectorAll('.b-fit'), function(el){ fitWidth(el, +el.getAttribute('data-w')); }); };
  fit();
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(fit);
}
// ---- parts drawn into a card's own chart (the Earth Daylight globe, the
//      Analemma's plate, the Soil probe) ----
// the brass gradients for an SVG the card has already made
function partsFor(svg){
  var k = kit(svg, svg.getAttribute('viewBox') || '0 0 100 100');
  svg.insertAdjacentHTML('afterbegin', k.defs);
  k.serif = serif; k.text = text; k.rect = rect; k.line = line; k.sunRose = function(x, y, R){ return sunRose(x, y, R, k); };
  return k;
}
// the globe's meridian ring, horizon ring and stand: back (behind the
// globe) and front (over it), the globe at cx, cy with radius R
function armillary(k, cx, cy, R){
  var p = k.p, hr = R + 24, m = R + 8, foot = cy + m + 2;
  return {
    back: '<path d="M' + f(cx - hr) + ' ' + f(cy) + 'A' + hr + ' 9 0 0 1 ' + f(cx + hr) + ' ' + f(cy) + '" fill="none" stroke="' + k.url('bz') + '" stroke-width="5"/>' +
      // the stand, seen from a little above: the base's top face shows
      '<path d="M' + f(cx - 34) + ' ' + f(cy + R + 30) + 'V' + f(cy + R + 36) + 'A34 5 0 0 0 ' + f(cx + 34) + ' ' + f(cy + R + 36) + 'V' + f(cy + R + 30) + 'Z" fill="' + k.url('cy') + '" stroke="' + p.brass2 + '" stroke-width=".6"/>' +
      '<ellipse cx="' + cx + '" cy="' + f(cy + R + 30) + '" rx="34" ry="5" fill="' + k.url('bz') + '" stroke="' + p.brass2 + '" stroke-width=".6"/>' +
      '<path d="M' + f(cx - 10) + ' ' + f(cy + R + 30) + 'Q' + f(cx - 3) + ' ' + f(cy + R + 27) + ' ' + f(cx - 3) + ' ' + f(cy + R + 20) + 'V' + f(foot) + 'H' + f(cx + 3) + 'V' + f(cy + R + 20) + 'Q' + f(cx + 3) + ' ' + f(cy + R + 27) + ' ' + f(cx + 10) + ' ' + f(cy + R + 30) + 'Z" fill="' + k.url('cy') + '" stroke="' + p.brass2 + '" stroke-width=".5"/>' +
      '<ellipse cx="' + cx + '" cy="' + f(cy + R + 20) + '" rx="6" ry="2.4" fill="' + k.url('bz') + '" stroke="' + p.brass2 + '" stroke-width=".5"/>',
    front: '<circle cx="' + cx + '" cy="' + cy + '" r="' + m + '" fill="none" stroke="' + k.url('bz') + '" stroke-width="5"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (m + 2.5) + '" fill="none" stroke="' + p.brass2 + '" stroke-width=".5" opacity=".7"/>' +
      [0, 90, 180, 270].map(function(d){ return line(pol(m - 2.5, d, cx, cy), pol(m + 2.5, d, cx, cy), 1.2, p.brass2); }).join('') +
      '<path d="M' + f(cx - hr) + ' ' + f(cy) + 'A' + hr + ' 9 0 0 0 ' + f(cx + hr) + ' ' + f(cy) + '" fill="none" stroke="' + k.url('bz') + '" stroke-width="5"/>' +
      '<circle cx="' + cx + '" cy="' + f(cy - m) + '" r="2.6" fill="' + k.url('bo') + '"/><circle cx="' + cx + '" cy="' + f(cy + m) + '" r="2.6" fill="' + k.url('bo') + '"/>'
  };
}
// a screwed brass frame round an enamel plate
function plate(k, x, y, w, h){
  var p = k.p, sc = function(a, b){ return '<circle cx="' + f(a) + '" cy="' + f(b) + '" r="2.2" fill="' + k.url('bo') + '"/>' + line([a - 1.4, b - 1.4], [a + 1.4, b + 1.4], .6, p.brass2); };
  return rect(x, y, w, h, 6, k.url('bz')) + rect(x + 6, y + 6, w - 12, h - 12, 2, k.url('fa'), p.brass2, .6) +
    sc(x + 3.5, y + 3.5) + sc(x + w - 3.5, y + 3.5) + sc(x + 3.5, y + h - 3.5) + sc(x + w - 3.5, y + h - 3.5);
}

window.DivumWXBrass = { clock: clock, thermometer: thermometer, piezoRain: piezoRain, tippingRain: tippingRain, piezoWind: piezoWind, dial: dial, compass: compass, solarDial: solarDial, seismometer: seismometer,
  moonDial: moonDial, rangeDial: rangeDial, stormCompass: stormCompass, vials: vials, manometer: manometer, piche: piche,
  wattmeter: wattmeter, flowPanel: flowPanel, partsFor: partsFor, armillary: armillary, plate: plate };
})();
