/*
##############################################################################################
# aneroidDial.js version 1.1.0
#  1.1.0: works: true (barometer.html) opens a window in the centre of the
#         face onto the movement: the vacuum capsule, its spring, the lever,
#         the sector arm, the chain and the hairspring, all moving with the
#         needle. The maker's name moves onto the movement's plate, and the
#         dial shows no digital reading (the page shows it beside the dial).
#         With Reduce Motion on, the needle and the works go straight to
#         each new reading.
#  1.0.3: the compact dial (card) shows the reading in a window below the centre.
#  1.0.2: palette() is shared, for the Wind Instrument card's dial.
#  1.0.1: the compact dial (card) has no maker's name.
#  The aneroid barometer dial, drawn with D3: brass bezel, enamel face, the
#  dashboard's pressure unit on the outer scale and a second unit inside it,
#  the weather words, today's high and low marks, a brass set hand and a
#  blued-steel needle. Used by barometer.html (full size) and the Aneroid
#  Barometer card (compact: the dial without the text too small to read at
#  card size). The dial is engraved in English in every language.
#  Copyright (C) 2026 Ian Millard
#  GPLv3
##############################################################################################
#
#  var dial = DivumWXAneroid.create(svgElement, {
#      compact: false,          // the card's version
#      interactive: false,      // knob and set-hand dragging (barometer.html)
#      works: false,            // the window onto the movement (full size only)
#      onKnob: function(){},    // the centre knob was tapped
#      onTurn: function(hpa){}  // the set hand was dragged to hpa (mode's own value)
#  });
#  dial.draw({ unit:'hpa', mode:'barometer', shift:0 });   // when any of these change
#  dial.update({ value:hPa, set:hPa|null, high:hPa|null, low:hPa|null, animate:true });
#  dial.resetNeedle();          // the next update swings the needle up from its stop
#
#  All pressures are hPa, in the mode shown (station pressure, sea level
#  pressure or altimeter). `shift` moves the scale and weather words with the
#  mode's difference from sea level, in hPa.
*/
(function(){
'use strict';
if (window.DivumWXAneroid) return;

var HPA_TO = { hpa:1, mbar:1, inhg:0.0295299830714, kpa:0.1, mmhg:0.750062 };
var UNIT = {
  hpa:  { label:'hPa',  dp:1, minor:1,    mid:5,   major:10,  ldp:0 },
  mbar: { label:'mbar', dp:1, minor:1,    mid:5,   major:10,  ldp:0 },
  inhg: { label:'inHg', dp:2, minor:0.05, mid:0.1, major:0.5, ldp:1 },
  kpa:  { label:'kPa',  dp:2, minor:0.1,  mid:0.5, major:1,   ldp:0 },
  mmhg: { label:'mmHg', dp:1, minor:1,    mid:5,   major:10,  ldp:0 }
};
// the inner scale is sparser
var INNER = {
  inhg: { minor:0.1, mid:0.5, major:0.5, ldp:1 },
  hpa:  { minor:5,   mid:10,  major:10,  ldp:0 }
};
var MODES = {
  pressure:  { name:'Station pressure',   dial:'STATION PRESSURE' },
  barometer: { name:'Sea level pressure', dial:'SEA LEVEL PRESSURE' },
  altimeter: { name:'Altimeter',          dial:'ALTIMETER' }
};
// The weather words at their usual sea level positions (28.5 to 30.5 inHg).
var WORDS = [ [965, 'Stormy'], [982, 'Rain'], [999, 'Change'], [1016, 'Fair'], [1033, 'Very Dry'] ];
var SL_RANGE = [950, 1050], SWEEP = 150;    // degrees each side of the top
var C = 300;

function unitKey(label){
  var s = String(label || '').toLowerCase().replace(/[^a-z]/g, '');
  return HPA_TO[s] ? s : (s === 'millibar' || s === 'mb' ? 'mbar' : 'hpa');
}
function toHpa(v, label){ return v == null || !isFinite(v) ? null : Number(v) / HPA_TO[unitKey(label)]; }
// Altimeter setting from station pressure, WeeWX's default (aaASOS) formula,
// for stations whose loop.json has no altimeter value.
function altimeterFrom(stationHpa, elevM){
  if (stationHpa == null || elevM == null || !isFinite(elevM)) return null;
  var inHg = stationHpa * 0.0295299830714, ft = elevM * 3.28084;
  return Math.pow(Math.pow(inHg, 0.1903) + 1.313e-5 * ft, 5.255) / 0.0295299830714;
}
// The scale moves in 5 hPa steps, so it stays still from one reading to the next.
function shiftFor(offsetHpa){ return Math.round((offsetHpa || 0) / 5) * 5; }

// Dark on the dashboard (body class) or on the other pages (data-bs-theme).
function isDark(){
  return (document.body && document.body.classList.contains('dark')) ||
    document.documentElement.getAttribute('data-bs-theme') === 'dark';
}
function palette(){
  var dark = isDark();
  return dark ? {
    face0:'#232741', face1:'#151829', ink:'#E8DDBF', inkSoft:'#B9AE92', red:'#D97A62', blue:'#7FA6D9',
    brass0:'#D9B66A', brass1:'#8C6A2A', brass2:'#5C4417', steel0:'#F6F3EC', steel1:'#9AA3B2', glass:.16
  } : {
    face0:'#FBF6E8', face1:'#E9DEC2', ink:'#2B2418', inkSoft:'#6B5E45', red:'#9E2B1E', blue:'#1F4E8C',
    brass0:'#F2D488', brass1:'#B38A3A', brass2:'#6E521D', steel0:'#2E4A7C', steel1:'#0E1A30', glass:.32
  };
}
function ticks(loU, hiU, step){
  var out = [], n0 = Math.ceil(loU / step - 1e-6), n1 = Math.floor(hiU / step + 1e-6);
  for (var n = n0; n <= n1; n++) out.push(+(n * step).toFixed(6));
  return out;
}
// radial numbers, turned to read from outside the dial on its lower part
function upright(deg){ return Math.abs(deg) > 95 ? deg + 180 : deg; }
function isMult(v, step){ var r = v / step; return Math.abs(r - Math.round(r)) < 1e-6; }
function pol(r, deg){ var a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }

var instances = 0;

function create(svgNode, opts){
  opts = opts || {};
  var compact = !!opts.compact;
  var id = 'anr' + (++instances) + '-';            // gradient and path ids, one set per dial
  var svg = d3.select(svgNode).attr('viewBox', '0 0 600 600')
    .style('font-family', "'Cormorant Garamond', Georgia, 'Times New Roman', serif");
  var angle = d3.scaleLinear().clamp(true);
  var needleDeg = null;
  var state = { unit:'hpa', mode:'barometer', shift:0 };
  var last = {};
  var url = function(name){ return 'url(#' + id + name + ')'; };
  var works = !!opts.works && !compact, W = null;    // W: the movement's moving parts
  function reduced(){ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  function defs(p){
    var d = svg.append('defs');
    function radial(name, stops, cx, cy, r){
      var g = d.append('radialGradient').attr('id', id + name).attr('cx', cx || '50%').attr('cy', cy || '50%').attr('r', r || '50%');
      stops.forEach(function(s){ g.append('stop').attr('offset', s[0]).attr('stop-color', s[1]).attr('stop-opacity', s[2] == null ? 1 : s[2]); });
    }
    function linear(name, stops, x1, y1, x2, y2){
      var g = d.append('linearGradient').attr('id', id + name).attr('x1', x1).attr('y1', y1).attr('x2', x2).attr('y2', y2);
      stops.forEach(function(s){ g.append('stop').attr('offset', s[0]).attr('stop-color', s[1]).attr('stop-opacity', s[2] == null ? 1 : s[2]); });
    }
    linear('bzl', [['0%', p.brass0], ['45%', p.brass1], ['70%', p.brass2], ['100%', p.brass0]], '0%', '0%', '100%', '100%');
    linear('bzlIn', [['0%', p.brass2], ['50%', p.brass1], ['100%', p.brass0]], '0%', '0%', '100%', '100%');
    radial('face', [['0%', p.face0], ['78%', p.face0], ['100%', p.face1]]);
    radial('boss', [['0%', p.brass0], ['60%', p.brass1], ['100%', p.brass2]], '38%', '35%', '70%');
    linear('steel', [['0%', p.steel0], ['100%', p.steel1]], '0%', '0%', '100%', '0%');
    linear('brassHand', [['0%', p.brass0], ['100%', p.brass2]], '0%', '0%', '100%', '0%');
    linear('glass', [['0%', '#fff', p.glass], ['55%', '#fff', 0]], '15%', '5%', '60%', '70%');
    var sh = d.append('filter').attr('id', id + 'handShadow').attr('x', '-50%').attr('y', '-50%').attr('width', '200%').attr('height', '200%');
    sh.append('feDropShadow').attr('dx', 3).attr('dy', 5).attr('stdDeviation', 2.6).attr('flood-color', '#000').attr('flood-opacity', .38);
    var tex = d.append('filter').attr('id', id + 'paper').attr('x', 0).attr('y', 0).attr('width', '100%').attr('height', '100%');
    tex.append('feTurbulence').attr('type', 'fractalNoise').attr('baseFrequency', .9).attr('numOctaves', 2).attr('seed', 7);
    tex.append('feColorMatrix').attr('values', '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .05 0');
    tex.append('feComposite').attr('in2', 'SourceGraphic').attr('operator', 'in');
    // arc paths for the weather words: centred on each word's angle, read left to right
    WORDS.forEach(function(w, i){ d.append('path').attr('id', id + 'wordArc' + i); });
  }

  function draw(s){
    s = s || {};
    state.unit = UNIT[s.unit] ? s.unit : 'hpa';
    state.mode = MODES[s.mode] ? s.mode : 'barometer';
    state.shift = s.shift || 0;
    var p = palette(), unitP = state.unit, uS = unitP === 'inhg' ? 'hpa' : 'inhg', shift = state.shift;
    var lo = SL_RANGE[0] + shift, hi = SL_RANGE[1] + shift;
    angle.domain([lo, hi]).range([-SWEEP, SWEEP]);

    svg.selectAll('*').remove();
    defs(p);

    // bezel: a turned brass ring with a lip, and the dial inside it
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 296).attr('fill', url('bzl'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 284).attr('fill', 'none').attr('stroke', p.brass2).attr('stroke-width', 1.2).attr('opacity', .6);
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 272).attr('fill', url('bzlIn'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 264).attr('fill', url('face'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 264).attr('fill', '#000').attr('filter', url('paper'));
    svg.append('circle').attr('cx', C).attr('cy', C).attr('r', 263).attr('fill', 'none').attr('stroke', '#000').attr('stroke-opacity', .25).attr('stroke-width', 2);
    if (opts.interactive){
      // the bezel turns the set hand, as the knob on a real barometer's glass does
      svg.append('circle').attr('class', 'bezel-grab').attr('cx', C).attr('cy', C).attr('r', 281)
        .attr('fill', 'none').attr('stroke', 'transparent').attr('stroke-width', 30).attr('pointer-events', 'stroke');
    }

    var g = svg.append('g').attr('class', 'scale');
    var line = function(r1, r2, deg, w, col){
      var a = pol(r1, deg), b = pol(r2, deg);
      g.append('line').attr('x1', a[0]).attr('y1', a[1]).attr('x2', b[0]).attr('y2', b[1]).attr('stroke', col || p.ink).attr('stroke-width', w).attr('stroke-linecap', 'butt');
    };
    var arc = function(r, w, col){
      g.append('path').attr('d', d3.arc()({ innerRadius:r - w / 2, outerRadius:r + w / 2, startAngle:-SWEEP * Math.PI / 180, endAngle:SWEEP * Math.PI / 180 }))
        .attr('transform', 'translate(' + C + ',' + C + ')').attr('fill', col || p.ink);
    };

    // outer scale, in the dashboard's unit; the card's numbers are larger, to read at its size
    var U = UNIT[unitP], f = HPA_TO[unitP];
    arc(250, compact ? 2 : 1.4); arc(226, compact ? 1.4 : 0.9);
    ticks(lo * f, hi * f, U.minor).forEach(function(v){
      var deg = angle(v / f);
      if (isMult(v, U.major)){
        line(250, 222, deg, compact ? 3.6 : 2.4);
        var pt = pol(compact ? 198 : 201, deg);
        g.append('text').attr('x', pt[0]).attr('y', pt[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
          .attr('transform', 'rotate(' + upright(deg) + ',' + pt[0] + ',' + pt[1] + ')')
          .attr('font-size', compact ? (unitP === 'inhg' ? 30 : 31) : (unitP === 'inhg' ? 21 : 22))
          .attr('font-weight', 700).attr('fill', p.ink).text(v.toFixed(U.ldp));
      } else if (isMult(v, U.mid)) line(250, 232, deg, compact ? 2.2 : 1.5);
      else line(250, 240, deg, compact ? 1.3 : 0.9);
    });

    // inner scale, the other unit (on the card: its ticks only)
    var I = INNER[uS], fS = HPA_TO[uS];
    arc(168, compact ? 1.4 : 0.9);
    ticks(lo * fS, hi * fS, I.minor).forEach(function(v){
      var deg = angle(v / fS);
      if (isMult(v, I.major)){
        line(168, 180, deg, compact ? 2.4 : 1.6, p.inkSoft);
        if (!compact){
          var pt = pol(155, deg);
          g.append('text').attr('x', pt[0]).attr('y', pt[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
            .attr('transform', 'rotate(' + upright(deg) + ',' + pt[0] + ',' + pt[1] + ')')
            .attr('font-size', 13.5).attr('font-weight', 600).attr('fill', p.inkSoft).text(v.toFixed(I.ldp));
        }
      } else line(168, 175, deg, compact ? 1.2 : 0.8, p.inkSoft);
    });
    // unit names at the foot of each scale
    var units = compact ? [[UNIT[unitP].label, 214, 24, p.ink]]
                        : [[UNIT[unitP].label, 214, 15, p.ink], [UNIT[uS].label, 158, 12, p.inkSoft]];
    units.forEach(function(u){
      var pt = pol(u[1], 180);
      g.append('text').attr('x', pt[0]).attr('y', pt[1]).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
        .attr('font-size', u[2]).attr('font-style', 'italic').attr('font-weight', 600).attr('fill', u[3]).text(u[0]);
    });

    // weather words, on an arc and spaced like engraving
    WORDS.forEach(function(w, i){
      var deg = angle(w[0] + shift), r = compact ? 122 : 118, span = 44;
      var a0 = (deg - span - 90) * Math.PI / 180, a1 = (deg + span - 90) * Math.PI / 180;
      svg.select('#' + id + 'wordArc' + i).attr('d', 'M' + (C + r * Math.cos(a0)) + ',' + (C + r * Math.sin(a0)) +
        ' A' + r + ',' + r + ' 0 0 1 ' + (C + r * Math.cos(a1)) + ',' + (C + r * Math.sin(a1)));
      var big = i === 0 || i === 4;
      g.append('text').attr('font-size', compact ? (big ? 20 : 22) : (big ? 19 : 21)).attr('font-weight', 700)
        .attr('letter-spacing', compact ? 0.8 : 2.2).attr('fill', i === 0 ? p.red : p.ink)
        .append('textPath').attr('href', '#' + id + 'wordArc' + i).attr('startOffset', '50%').attr('text-anchor', 'middle')
        .text(w[1].toUpperCase());
      line(168, 160, deg, compact ? 1.8 : 1.2, i === 0 ? p.red : p.ink);
    });

    // maker's plate (not on the card)
    var plate = svg.append('g').attr('class', 'plate');
    if (compact){
      // the reading, in a window below the centre (as on the other instrument cards)
      plate.append('rect').attr('x', C - 74).attr('y', C + 62).attr('width', 148).attr('height', 56).attr('rx', 8)
        .attr('fill', p.face1).attr('stroke', p.brass1).attr('stroke-width', 4);
      plate.append('text').attr('class', 'dial-reading').attr('x', C).attr('y', C + 91).attr('text-anchor', 'middle').attr('dominant-baseline', 'central')
        .attr('font-size', 38).attr('font-weight', 700).attr('fill', p.ink).style('font-variant-numeric', 'tabular-nums');
    } else if (works){
      // the maker's name is on the movement's plate; the reading is beside the dial
      plate.append('text').attr('class', 'dial-mode').attr('x', C).attr('y', C + 124).attr('text-anchor', 'middle').attr('font-size', 12).attr('letter-spacing', 1.4).attr('font-weight', 700).attr('fill', p.red)
        .text(MODES[state.mode].dial);
    } else {
      plate.append('text').attr('x', C).attr('y', C + 96).attr('text-anchor', 'middle')
        .attr('font-size', 26).attr('font-style', 'italic').attr('font-weight', 600).attr('fill', p.ink).text('DivumWX');
      plate.append('text').attr('x', C).attr('y', C + 116).attr('text-anchor', 'middle').attr('font-size', 11.5).attr('letter-spacing', 3).attr('font-weight', 600).attr('fill', p.inkSoft).text('ANEROID');
      plate.append('text').attr('class', 'dial-mode').attr('x', C).attr('y', C + 138).attr('text-anchor', 'middle').attr('font-size', 13).attr('letter-spacing', 1.6).attr('font-weight', 700).attr('fill', p.red)
        .text(MODES[state.mode].dial);
      plate.append('text').attr('class', 'dial-reading').attr('x', C).attr('y', C - 70).attr('text-anchor', 'middle').attr('font-size', 22).attr('font-weight', 700).attr('fill', p.ink).style('font-variant-numeric', 'tabular-nums');
    }

    // today's high and low: small markers just inside the rim
    var mk = compact ? 'M0,-263 L-10,-247 L10,-247 Z' : 'M0,-262 L-6,-252 L6,-252 Z';
    svg.append('path').attr('class', 'mark-high').attr('d', mk).attr('fill', p.red).attr('transform', 'translate(' + C + ',' + C + ')').style('display', 'none');
    svg.append('path').attr('class', 'mark-low').attr('d', mk).attr('fill', p.blue).attr('transform', 'translate(' + C + ',' + C + ')').style('display', 'none');

    if (works) drawWorks(p);

    // brass set hand, then the blued-steel needle, then the centre boss
    var hands = svg.append('g').attr('filter', url('handShadow'));
    var set = hands.append('g').attr('class', 'set-hand').style('display', 'none');
    set.append('path').attr('fill', url('brassHand')).attr('stroke', p.brass2).attr('stroke-width', .6)
      .attr('d', compact ? 'M-3.4,0 L-1.4,-212 L0,-226 L1.4,-212 L3.4,0 L3.8,30 L-3.8,30 Z'
                         : 'M-2.2,0 L-0.9,-212 L0,-226 L0.9,-212 L2.2,0 L2.6,30 L-2.6,30 Z');
    set.append('path').attr('fill', url('brassHand')).attr('stroke', p.brass2).attr('stroke-width', .6)
      .attr('d', compact ? 'M0,-244 L10,-220 L0,-227 L-10,-220 Z' : 'M0,-240 L7,-222 L0,-227 L-7,-222 Z');
    set.append('circle').attr('cy', 30).attr('r', 6).attr('fill', 'none').attr('stroke', url('brassHand')).attr('stroke-width', 3);
    if (opts.interactive)
      set.append('path').attr('class', 'set-grab').attr('d', 'M0,-30 L0,-242').attr('stroke', 'transparent').attr('stroke-width', 24).attr('pointer-events', 'stroke');
    set.attr('transform', 'translate(' + C + ',' + C + ') rotate(0)');

    var needle = hands.append('g').attr('class', 'needle');
    needle.append('path').attr('fill', url('steel'))
      .attr('d', compact ? 'M-5.5,0 L-1.6,-196 L0,-252 L1.6,-196 L5.5,0 L4.4,34 L-4.4,34 Z'
                         : 'M-3.8,0 L-1.1,-196 L0,-250 L1.1,-196 L3.8,0 L3,34 L-3,34 Z');
    needle.append('circle').attr('cy', -168).attr('r', compact ? 11 : 9).attr('fill', 'none').attr('stroke', url('steel')).attr('stroke-width', compact ? 5 : 3.6);
    needle.append('circle').attr('cy', 42).attr('r', 10.5).attr('fill', 'none').attr('stroke', url('steel')).attr('stroke-width', 5);
    needle.attr('transform', 'translate(' + C + ',' + C + ') rotate(' + (needleDeg == null ? -SWEEP : needleDeg) + ')');

    var knob = svg.append('g').attr('class', 'knob');
    if (opts.interactive){
      knob.attr('role', 'button').attr('tabindex', 0);
      knob.append('title');
      knob.append('circle').attr('cx', C).attr('cy', C).attr('r', 26).attr('fill', 'transparent');
    }
    knob.append('circle').attr('cx', C).attr('cy', C).attr('r', compact ? 22 : 17).attr('fill', url('boss')).attr('stroke', p.brass2).attr('stroke-width', 1);
    knob.append('circle').attr('cx', C).attr('cy', C).attr('r', compact ? 8 : 6).attr('fill', p.brass2);
    knob.append('line').attr('x1', C - 4.5).attr('y1', C).attr('x2', C + 4.5).attr('y2', C).attr('stroke', p.brass0).attr('stroke-width', 1.6);

    if (opts.interactive){
      svg.selectAll('.set-grab, .bezel-grab').call(d3.drag()
        .on('start', function(){ svg.classed('turning', true); })
        .on('drag', function(e){
          var pt = d3.pointer(e, svg.node());
          var deg = Math.atan2(pt[0] - C, C - pt[1]) * 180 / Math.PI;
          deg = Math.max(-SWEEP, Math.min(SWEEP, deg));
          if (opts.onTurn) opts.onTurn(angle.invert(deg));
        })
        .on('end', function(){ svg.classed('turning', false); }));
      knob.on('click', function(){ if (opts.onKnob) opts.onKnob(); })
        .on('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); if (opts.onKnob) opts.onKnob(); } });
    }

    // glass, with its reflection
    svg.append('path').attr('pointer-events', 'none').attr('fill', url('glass'))
      .attr('d', 'M' + (C - 250) + ',' + C + ' A250,250 0 0 1 ' + (C + 160) + ',' + (C - 192) + ' Q' + (C - 20) + ',' + (C - 120) + ' ' + (C - 250) + ',' + C + ' Z');

    update({ value:last.value, set:last.set, high:last.high, low:last.low, animate:false });
  }

  // ---- the window onto the movement (works: true) ----
  // Drawn at radius 100 and scaled to the window (84: the weather words start
  // just outside it). Pressure falling: the capsule swells, its stud lifts the
  // lever, the sector arm swings down and the chain lets the hairspring unwind.
  var WR = 84;
  function drawWorks(p){
    var d = svg.select('defs');
    function grad(kind, name, stops, a){
      var g = d.append(kind).attr('id', id + name);
      Object.keys(a || {}).forEach(function(k){ g.attr(k, a[k]); });
      stops.forEach(function(s){ g.append('stop').attr('offset', s[0]).attr('stop-color', s[1]).attr('stop-opacity', s[2] == null ? 1 : s[2]); });
    }
    grad('radialGradient', 'wkWell', [['0%', '#4a3a1c'], ['70%', '#2c210f'], ['100%', '#120c04']]);
    grad('radialGradient', 'wkPlate', [['0%', '#c9a55a'], ['100%', '#7d5f26']], { cx:'40%', cy:'35%', r:'75%' });
    grad('radialGradient', 'wkSilver', [['0%', '#fbfbf7'], ['55%', '#cfd2d4'], ['100%', '#8d9296']], { cx:'38%', cy:'32%', r:'75%' });
    grad('linearGradient', 'wkRing', [['0%', p.brass0], ['50%', p.brass1], ['100%', p.brass2]], { x1:'0%', y1:'0%', x2:'100%', y2:'100%' });
    grad('linearGradient', 'wkGlass', [['0%', '#fff', .55], ['40%', '#fff', .08], ['60%', '#fff', 0], ['100%', '#fff', .12]], { x1:'10%', y1:'0%', x2:'80%', y2:'100%' });
    grad('linearGradient', 'wkBlued', [['0%', '#3b5f9e'], ['100%', '#132449']], { x1:'0%', y1:'0%', x2:'100%', y2:'100%' });
    d.append('clipPath').attr('id', id + 'wkClip').append('circle').attr('cx', C).attr('cy', C).attr('r', WR);
    d.append('filter').attr('id', id + 'wkShadow').attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%')
      .append('feDropShadow').attr('dx', 1.5).attr('dy', 2.5).attr('stdDeviation', 1.6).attr('flood-color', '#000').attr('flood-opacity', .55);
    var sh = url('wkShadow');

    var g = svg.append('g').attr('class', 'works').attr('pointer-events', 'none');
    var w = g.append('g').attr('clip-path', url('wkClip'));
    w.append('circle').attr('cx', C).attr('cy', C).attr('r', WR).attr('fill', url('wkWell'));
    w.append('circle').attr('cx', C).attr('cy', C).attr('r', WR - 3).attr('fill', url('wkPlate'));
    for (var k = 6, n = 0; k < WR; k += 2.2, n++) w.append('circle').attr('cx', C).attr('cy', C).attr('r', k).attr('fill', 'none')
      .attr('stroke', n % 2 ? '#000' : '#fff').attr('stroke-opacity', .07);
    var m = w.append('g').attr('transform', 'translate(' + C + ',' + C + ') scale(' + (WR / 100) + ')');

    W = {};
    // the vacuum capsule, corrugated silver, face on
    W.cap = m.append('g').attr('filter', sh);
    W.cap.append('circle').attr('r', 46).attr('fill', url('wkSilver')).attr('stroke', '#50555a').attr('stroke-width', 1.4);
    for (var q = 40; q > 10; q -= 7){
      W.cap.append('circle').attr('r', q).attr('fill', 'none').attr('stroke', '#fff').attr('stroke-opacity', .9).attr('stroke-width', 1.6).attr('transform', 'translate(-1,-1)');
      W.cap.append('circle').attr('r', q).attr('fill', 'none').attr('stroke', '#454a50').attr('stroke-opacity', .6).attr('stroke-width', 1.1);
    }
    W.cap.append('circle').attr('r', 6).attr('fill', url('wkRing')).attr('stroke', '#3a2a0e').attr('stroke-width', .8);
    // its spring, on two pillars
    W.spring = m.append('path').attr('stroke', url('wkBlued')).attr('stroke-width', 6).attr('fill', 'none').attr('stroke-linecap', 'round').attr('filter', sh);
    [-60, 60].forEach(function(x){
      m.append('circle').attr('cx', x).attr('cy', 34).attr('r', 8).attr('fill', url('wkRing')).attr('stroke', '#3a2a0e').attr('stroke-width', .9).attr('filter', sh);
      screw(m, x, 34, 4.4);
    });
    // the lever up to the rocking arbor, under its bridge and jewel
    W.lever = m.append('path').attr('stroke', '#f3ecd8').attr('stroke-width', 2.6).attr('stroke-linecap', 'round').attr('fill', 'none').attr('filter', sh);
    m.append('path').attr('d', 'M-60,-58 L-24,-58 Q-14,-58 -16,-46 L-26,-32 L-60,-32 Z')
      .attr('fill', url('wkPlate')).attr('stroke', '#3e2d0c').attr('stroke-width', 1).attr('filter', sh);
    W.arm = m.append('line').attr('x1', -30).attr('y1', -38).attr('stroke', '#f6f0de').attr('stroke-width', 2.4).attr('stroke-linecap', 'round');
    m.append('circle').attr('cx', -30).attr('cy', -38).attr('r', 4.2).attr('fill', '#c4123a').attr('stroke', '#5c0a17').attr('stroke-width', .8);
    m.append('circle').attr('cx', -30.9).attr('cy', -39.1).attr('r', 1.2).attr('fill', '#ffd0da');
    screw(m, -52, -45, 4);
    // the chain from the arm round the needle's arbor, and the hairspring
    W.chain = m.append('path').attr('stroke', '#fff1bf').attr('stroke-width', 2.2).attr('fill', 'none').attr('stroke-dasharray', '1.8 1.2');
    var sp = [];
    for (var a = 0; a <= 3.5 * Math.PI * 2; a += 0.1){ var rr = 15 + a / (Math.PI * 2) * 4.6; sp.push([rr * Math.cos(a), rr * Math.sin(a)]); }
    W.coil = m.append('path').attr('d', d3.line()(sp)).attr('stroke', '#2d4f8f').attr('stroke-width', 1.9).attr('fill', 'none');
    m.append('circle').attr('r', 9).attr('fill', url('wkRing')).attr('stroke', '#3a2a0e').attr('stroke-width', .9);
    [[62, -46], [40, -78], [-74, 2]].forEach(function(pt){ screw(m, pt[0], pt[1], 5); });
    // the maker's name, engraved on the plate
    m.append('text').attr('x', 46).attr('y', -18).attr('text-anchor', 'middle').attr('font-size', 11).attr('font-style', 'italic').attr('font-weight', 700)
      .attr('fill', '#3d2c0c').attr('fill-opacity', .75).text('DivumWX');
    m.append('text').attr('x', 46).attr('y', -6).attr('text-anchor', 'middle').attr('font-size', 6).attr('letter-spacing', 1.6).attr('font-weight', 700)
      .attr('fill', '#3d2c0c').attr('fill-opacity', .7).text('ANEROID');
    // the glass and its ring
    w.append('circle').attr('cx', C).attr('cy', C).attr('r', WR).attr('fill', 'none').attr('stroke', '#000').attr('stroke-opacity', .55).attr('stroke-width', 8).attr('filter', sh);
    g.append('circle').attr('cx', C).attr('cy', C).attr('r', WR).attr('fill', url('wkGlass'));
    g.append('circle').attr('cx', C).attr('cy', C).attr('r', WR + 2.5).attr('fill', 'none').attr('stroke', url('wkRing')).attr('stroke-width', 5);
    g.append('circle').attr('cx', C).attr('cy', C).attr('r', WR + 5).attr('fill', 'none').attr('stroke', p.brass2).attr('stroke-width', .8).attr('opacity', .7);
    g.append('circle').attr('cx', C).attr('cy', C).attr('r', WR).attr('fill', 'none').attr('stroke', p.brass2).attr('stroke-width', .8);

    function screw(sel, x, y, r){
      var sg = sel.append('g').attr('transform', 'translate(' + x + ',' + y + ') rotate(' + ((x * 7 + y * 3) % 180) + ')');
      sg.append('circle').attr('r', r).attr('fill', url('wkSilver')).attr('stroke', '#3c3f42').attr('stroke-width', .7);
      sg.append('line').attr('x1', -r * .75).attr('x2', r * .75).attr('stroke', '#3c3f42').attr('stroke-width', Math.max(.8, r * .28));
    }
  }
  // Moves the works to the needle's angle (degrees from the top).
  function setWorks(deg){
    if (!W) return;
    var t = Math.max(0, Math.min(1, (deg + SWEEP) / (2 * SWEEP))), lo = 1 - t;
    W.cap.attr('transform', 'translate(0,36) scale(' + (1 + lo * 0.07) + ')');
    var stud = 32 - lo * 5;
    W.spring.attr('d', 'M-60,34 C-36,' + (22 - lo * 4) + ' 36,' + (22 - lo * 4) + ' 60,34');
    W.lever.attr('d', 'M0,' + stud + ' L-28,-28');
    var ang = -0.6 + t * 1.2, tip = [-30 + 32 * Math.cos(ang), -38 + 32 * Math.sin(ang)];
    W.arm.attr('x2', tip[0]).attr('y2', tip[1]);
    W.chain.attr('d', 'M' + tip[0] + ',' + tip[1] + ' L-3,-11 A11,11 0 1 1 -11,3');
    W.coil.attr('transform', 'rotate(' + (t * 170) + ')');
  }

  function rotTween(from, to){
    return function(){ var i = d3.interpolateNumber(from, to); return function(t){ return 'translate(' + C + ',' + C + ') rotate(' + i(t) + ')'; }; };
  }
  function update(u){
    u = u || {};
    last = { value:u.value, set:u.set, high:u.high, low:u.low };
    var v = u.value;
    if (v != null && isFinite(v)){
      var to = angle(v), from = needleDeg == null ? -SWEEP : needleDeg;
      needleDeg = to;
      var n = svg.select('.needle');
      if (u.animate && !reduced() && Math.abs(to - from) > 0.01){
        n.transition().duration(1400).ease(d3.easeCubicInOut).attrTween('transform', rotTween(from, to))
          .tween('works', function(){ var i = d3.interpolateNumber(from, to); return function(t){ setWorks(i(t)); }; });
      } else {
        n.interrupt().attr('transform', 'translate(' + C + ',' + C + ') rotate(' + to + ')');
        setWorks(to);
      }
      svg.select('.dial-reading').text((v * HPA_TO[state.unit]).toFixed(UNIT[state.unit].dp));
    } else {
      svg.select('.dial-reading').text('');
      setWorks(needleDeg == null ? -SWEEP : needleDeg);
    }

    var has = u.set != null && isFinite(u.set);
    svg.select('.set-hand').style('display', has ? null : 'none')
      .attr('transform', has ? 'translate(' + C + ',' + C + ') rotate(' + angle(u.set) + ')' : null);
    [['.mark-high', u.high], ['.mark-low', u.low]].forEach(function(m){
      var el = svg.select(m[0]);
      if (m[1] == null || !isFinite(m[1]) || v == null){ el.style('display', 'none'); return; }
      el.style('display', null).attr('transform', 'translate(' + C + ',' + C + ') rotate(' + angle(m[1]) + ')');
    });
  }

  return {
    draw: draw,
    update: update,
    resetNeedle: function(){ needleDeg = null; },
    state: function(){ return { unit:state.unit, mode:state.mode, shift:state.shift }; },
    knob: function(){ return svg.select('.knob'); },
    angle: angle
  };
}

window.DivumWXAneroid = {
  create: create,
  HPA_TO: HPA_TO, UNIT: UNIT, MODES: MODES, WORDS: WORDS,
  unitKey: unitKey, toHpa: toHpa, altimeterFrom: altimeterFrom, shiftFor: shiftFor, isDark: isDark, palette: palette
};
})();
