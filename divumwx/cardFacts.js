/*
##############################################################################################
#  Copyright (C) 2026 Ian Millard
#  GPLv3: see the LICENSE file
# cardFacts.js version 1.3.0
#  1.3.0: its own file (it was in cardsBundleNew.js), loaded by both
#         dashboards: Brass and Enamel, with its still icons, and DivumWX
#         Classic, which names its own icon folder in the script tag's
#         data-icons (index.html); then the Snow card shows that folder's
#         snowflake, not the drawn one.
#  1.2.0: seven more cards (fourteen); the random choice is drawn again every 30 minutes.
#  1.1.1: the snowflake is still (no turning or glints).
#  1.1.0: the Snow card's snowflake drawn with D3 (a stellar dendrite crystal).
#  1.0.1: full card height (no bottom border, as on the other cards).
#  Weather fact cards: fourteen cards (#factCard1 to #factCard14), each a
#  theme (lightning, rain, snow, wind, clouds, sunshine, rainbows, fog, hail,
#  frost, hurricanes, tornadoes, pressure, temperature) with an icon and a
#  weather fact, two facts a theme, taking turns day by day. They
#  aren't cards to choose: the dashboard (index.html, fillLastRow) shows as
#  many as the last row of cards needs to be full, none when it already is,
#  chosen at random, drawn again every 30 minutes. Not draggable, no charts.
##############################################################################################
*/
(function () {
  'use strict';
  var T = function (k) { return window.DivumWXI18N ? DivumWXI18N.t(k) : k; };
  // the icons: Brass and Enamel's still ones, or the folder the page names
  // in this script tag's data-icons (DivumWX Classic)
  var me = document.currentScript;
  var ICONS = (me && me.getAttribute('data-icons')) || './brass/still/';
  var DRAWN = !(me && me.getAttribute('data-icons'));
  var FACTS = [
    { theme: 'Lightning', icon: 'lightning-bolt', facts: [
      'A lightning bolt heats the air around it to about 30,000 °C (54,000 °F), some five times hotter than the surface of the Sun.',
      'Thunder is the sound of air heated by lightning expanding. Count the seconds from flash to rumble: divide by 3 for the distance in kilometres, or by 5 for miles.'] },
    { theme: 'Rain', icon: 'raindrops', facts: [
      'Raindrops are not tear-shaped. Small drops are round, and larger ones flatten as they fall, like the top of a bread bun.',
      'The smell of rain on dry ground has a name, petrichor. Much of it comes from geosmin, made by bacteria in the soil.'] },
    { theme: 'Snow', icon: 'snowflake', draw: 'snowflake', facts: [
      'Nearly every snowflake has six sides, because ice crystals grow on a six-sided frame of water molecules.',
      'Fresh snow is about 90 to 95 per cent air, which is why a snowfall makes everything so quiet.'] },
    { theme: 'Wind', icon: 'wind', facts: [
      'A wind is named after the direction it comes from: a westerly blows from the west, towards the east.',
      'The Beaufort scale was devised in 1805 by Francis Beaufort of the Royal Navy, first to describe the sails a ship could carry.'] },
    { theme: 'Clouds', icon: 'cloudy', facts: [
      'A fair-weather cumulus cloud can hold about 500 tonnes of water, spread as tiny droplets through a huge volume of air.',
      'Cloud droplets are so small that it takes about a million of them to make a single raindrop.'] },
    { theme: 'Sunshine', icon: 'clear-day', facts: [
      'Sunlight takes about 8 minutes 20 seconds to reach the Earth.',
      'The Earth is closest to the Sun in early January. The seasons come from the tilt of the Earth, not its distance from the Sun.'] },
    { theme: 'Rainbows', icon: 'rainbow', facts: [
      'A rainbow is always opposite the Sun: with your back to the Sun, it is centred on the shadow of your head.',
      'No two people see the same rainbow: each sees light from a different set of raindrops.'] },
    { theme: 'Fog', icon: 'fog', facts: [
      'Fog is a cloud touching the ground. It forms when moist air near the surface cools to its dew point.',
      'Radiation fog forms on clear, calm nights, when the ground loses its heat to the sky and cools the air above it.'] },
    { theme: 'Hail', icon: 'hail', facts: [
      'Hailstones grow as strong updraughts carry them up and down inside a storm cloud, adding a layer of ice on each trip.',
      'The heaviest hailstone on record fell in Bangladesh in 1986 and weighed about 1 kg (2.25 lb).'] },
    { theme: 'Frost', icon: 'thermometer-snow', facts: [
      'Hoar frost forms when water vapour turns straight into ice on a cold surface, without becoming liquid first.',
      'Ground frost can form while the air at head height stays above freezing, because the ground cools fastest on a clear night.'] },
    { theme: 'Hurricanes', icon: 'hurricane', facts: [
      'Hurricanes, typhoons and cyclones are the same kind of storm, named differently in different oceans.',
      'The calm eye at the centre of a hurricane is usually 30 to 65 km (20 to 40 miles) across.'] },
    { theme: 'Tornadoes', icon: 'tornado', facts: [
      'The United States has more tornadoes than any other country, well over 1,000 in a typical year.',
      'The UK has around 30 to 50 tornadoes a year, one of the highest numbers for its size, though most are weak and short-lived.'] },
    { theme: 'Pressure', icon: 'barometer', facts: [
      'Air pressure falls with height: at the top of Mount Everest it is only about a third of the pressure at sea level.',
      'The highest sea-level pressure on record is 1083.8 hPa, measured at Agata in Siberia in 1968.'] },
    { theme: 'Temperature', icon: 'thermometer-mercury-cold', facts: [
      'The lowest temperature measured at the Earth\'s surface is −89.2 °C (−128.6 °F), at Vostok Station in Antarctica in 1983.',
      'On a calm, clear night the air near the ground can be several degrees colder than the air a few metres higher: a temperature inversion.'] }
  ];
  // The day, counted from 1970 in local time: each card's two facts take
  // turns day by day.
  function today(){ var d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); }
  window.DivumWXFacts = { count: FACTS.length, day: today };

  // A snow crystal drawn with D3 (the Snow card): a stellar dendrite, six
  // tapered arms with side branches and plates at the tips around a ridged
  // hexagonal centre, in an ice gradient with a blue edge (it shows on the
  // light and dark themes). It's still: no movement.
  var flakeId = 0;
  function snowflakeSvg(){
    var id = 'dwxFlake' + (++flakeId);
    var svg = d3.create('svg').attr('viewBox', '-60 -60 120 120').attr('aria-hidden', 'true')
      .style('width', '100%').style('max-width', '120px').style('height', 'auto').style('overflow', 'visible');
    var defs = svg.append('defs');
    var g = defs.append('linearGradient').attr('id', id + 'ice').attr('x1', '0').attr('y1', '0').attr('x2', '1').attr('y2', '1');
    g.append('stop').attr('offset', '0%').attr('stop-color', '#FFFFFF');
    g.append('stop').attr('offset', '55%').attr('stop-color', '#D8EEFF');
    g.append('stop').attr('offset', '100%').attr('stop-color', '#8EC5F0');
    var glow = defs.append('filter').attr('id', id + 'glow').attr('x', '-30%').attr('y', '-30%').attr('width', '160%').attr('height', '160%');
    glow.append('feGaussianBlur').attr('stdDeviation', 1.6).attr('result', 'b');
    var fm = glow.append('feMerge');
    fm.append('feMergeNode').attr('in', 'b');
    fm.append('feMergeNode').attr('in', 'SourceGraphic');

    // a tapered bar from (x1,y1) to (x2,y2), w1 wide at the start, w2 at the end
    function bar(x1, y1, x2, y2, w1, w2){
      var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      return [[x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x2 + nx * w2 / 2, y2 + ny * w2 / 2],
              [x2 - nx * w2 / 2, y2 - ny * w2 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2]];
    }
    function hex(r, rot){
      return d3.range(6).map(function(k){ var a = (rot || 0) + k * Math.PI / 3; return [r * Math.sin(a), -r * Math.cos(a)]; });
    }
    var poly = function(pts){ return 'M' + pts.map(function(p){ return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join('L') + 'Z'; };
    var line = d3.line();

    // one arm, pointing up; the six are this turned by 60 degrees
    var arm = [];
    arm.push(bar(0, -7, 0, -49, 4.2, 1.6));                       // the spine
    [[15, 13, 2.6], [25, 15, 2.4], [35, 11, 2.0], [43, 6.5, 1.6]].forEach(function(b){
      var r = b[0], len = b[1], w = b[2];
      [-1, 1].forEach(function(side){
        var a = side * Math.PI / 3;                                  // 60 degrees off the spine
        var ex = Math.sin(a) * len, ey = -r - Math.cos(a) * len;
        arm.push(bar(0, -r, ex, ey, w, 0.9));
        if (len > 10){
          // a twig off the longer branches, outwards and parallel to the spine
          var mx = ex * 0.55, my = -r + (ey + r) * 0.55, bl = len * 0.32;
          arm.push(bar(mx, my, mx, my - bl, 1.3, 0.6));
        }
      });
    });
    var tip = hex(3.4, Math.PI / 6).map(function(p){ return [p[0], p[1] - 51]; });

    var body = svg.append('g').attr('filter', 'url(#' + id + 'glow)');
    d3.range(6).forEach(function(k){
      var a = body.append('g').attr('transform', 'rotate(' + (k * 60) + ')');
      a.selectAll('path.b').data(arm).join('path').attr('class', 'b').attr('d', poly)
        .attr('fill', 'url(#' + id + 'ice)').attr('stroke', '#4F8FC7').attr('stroke-width', 0.55).attr('stroke-linejoin', 'round');
      a.append('path').attr('d', poly(tip)).attr('fill', 'url(#' + id + 'ice)').attr('stroke', '#4F8FC7').attr('stroke-width', 0.55);
      // a bright ridge down the middle of the arm
      a.append('path').attr('d', line([[0, -9], [0, -47]])).attr('stroke', '#FFFFFF').attr('stroke-width', 0.8).attr('stroke-linecap', 'round').attr('opacity', 0.9);
    });
    // the hexagonal centre, with ridges to its corners
    body.append('path').attr('d', poly(hex(10))).attr('fill', 'url(#' + id + 'ice)').attr('stroke', '#4F8FC7').attr('stroke-width', 0.7);
    body.append('path').attr('d', poly(hex(5.5))).attr('fill', 'none').attr('stroke', '#7FB4E2').attr('stroke-width', 0.6);
    hex(10).forEach(function(p){
      body.append('path').attr('d', line([[0, 0], p])).attr('stroke', '#FFFFFF').attr('stroke-width', 0.6).attr('opacity', 0.85);
    });
    return svg.node();
  }

  function build(mount, i){
    var f = FACTS[i];
    mount.innerHTML = '';
    mount.style.position = 'relative';
    // like every card: the 175px content area in place of the bottom border
    mount.style.borderBottom = '0';
    var titleBar = document.createElement('div');
    titleBar.style.cssText = 'position:absolute;top:-20px;left:0;right:0;height:20px;box-sizing:border-box;display:flex;' +
      'align-items:center;gap:8px;padding:0 14px;font-size:9px;color:var(--bs-body-color);background:transparent;';
    var titleLabel = document.createElement('span');
    titleLabel.style.cssText = 'font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
    titleBar.appendChild(titleLabel);
    mount.appendChild(titleBar);

    var contentWrap = document.createElement('div');
    contentWrap.style.cssText = 'height:175px;width:100%;box-sizing:border-box;overflow:hidden;display:flex;align-items:stretch;position:relative;';
    mount.appendChild(contentWrap);
    var divider = document.createElement('div');
    divider.style.cssText = 'position:absolute;left:38%;top:6px;bottom:6px;width:1px;background:var(--bs-border-color);pointer-events:none;';
    contentWrap.appendChild(divider);
    var leftPane = document.createElement('div');
    leftPane.style.cssText = 'flex:0 0 38%;width:38%;height:175px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:4px;';
    if (DRAWN && f.draw === 'snowflake' && window.d3) {
      leftPane.appendChild(snowflakeSvg());
    } else {
      var img = document.createElement('img');
      img.src = ICONS + f.icon + '.svg';
      img.alt = '';
      img.draggable = false;
      img.style.cssText = 'width:100%;max-width:120px;height:auto;';
      leftPane.appendChild(img);
    }
    contentWrap.appendChild(leftPane);
    var rightPane = document.createElement('div');
    rightPane.style.cssText = 'flex:0 0 62%;width:62%;height:175px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:8px 12px 8px 14px;';
    var label = document.createElement('div');
    label.style.cssText = 'font-size:8px;line-height:1.2;font-variant-caps:small-caps;letter-spacing:.03em;opacity:.8;margin-bottom:4px;';
    var text = document.createElement('div');
    text.className = 'fact-text';
    text.style.cssText = 'font-size:12px;line-height:1.38;color:var(--bw-accent);';
    rightPane.append(label, text);
    contentWrap.appendChild(rightPane);

    var shown = null;
    function show(){
      var key = f.facts[today() % f.facts.length];
      var lang = window.DivumWXI18N && DivumWXI18N.getLanguage ? DivumWXI18N.getLanguage() : '';
      // only when the card is showing: a hidden one has no size to fit to
      if (mount.offsetParent === null) { shown = null; return; }
      if (shown === key + '|' + lang) return;
      shown = key + '|' + lang;
      titleLabel.textContent = T('Weather fact') + ' · ' + T(f.theme);
      label.textContent = T('Did you know?');
      text.textContent = T(key);
      // the longer translations: smaller type until the fact fits
      var size = 12;
      text.style.fontSize = size + 'px';
      while (size > 8.5 && rightPane.scrollHeight > rightPane.clientHeight + 1){
        size -= 0.5;
        text.style.fontSize = size + 'px';
      }
    }
    mount.divumwxFactShow = show;
    show();
    // again when it's shown (the dashboard turns fact cards on and off), the
    // language changes, or a new day starts
    if (window.ResizeObserver) new ResizeObserver(show).observe(mount);
    window.addEventListener('i18nready', function(){ shown = null; show(); });
    setInterval(show, 600000);
  }

  function start(){
    for (var i = 0; i < FACTS.length; i++){
      var m = document.getElementById('factCard' + (i + 1));
      if (m) build(m, i);
    }
    if (typeof window.fillLastRow === 'function') window.fillLastRow();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
