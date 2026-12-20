/*
##############################################################################################
# meteogram.js version 1.3.0
#  1.3.0: still Brass and Enamel icons; thunderstorm with heavy hail has its icon.
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
#
#  DivumWX-3 meteogram: an Open-Meteo forecast for the station as one D3
#  chart -- the meteogram (temperature, precipitation, pressure, weather
#  icons) drawn over the temperature and wind at altitudes (ground to
#  6,000 m: a cold/warm field, isotherms, the 0 degC line, wind arrows).
#  A model picker (opens on the station's own model, archive.json
#  meta.forecast_model) and a 3/5/7-day picker. Follows the DivumWX theme
#  (light/dark), the unit selector and the language selector.
#
#  Usage: DivumWXMeteogram.render(containerElement)
#    Call again to redraw (units, language, size); the forecast is
#    fetched once per model and refreshed every 30 minutes.
#  Needs: d3 (js/d3.7.9.0.min.js), units.js, cardI18n.js; stationTime.js
#  optional. Data: api.open-meteo.com straight from the browser, as the
#  location forecasts do.
##############################################################################################
*/
(function(){
'use strict';

// ===================== Settings =====================
const API = 'https://api.open-meteo.com/v1/forecast';
const REFRESH_MS = 30 * 60 * 1000;
const ICON_PATH = './brass/still/';   // a forecast: still icons
// Pressure levels fetched: 1000 hPa (near the ground) to 400 hPa (~7 km),
// enough to fill the chart's altitudes up to ALOFT_TOP_M.
const LEVELS = [1000, 975, 950, 925, 900, 850, 800, 700, 600, 500, 400];
const ALOFT_TOP_M = 6000;    // top of the temperature and wind at altitudes
const DAY_CHOICES = [3, 5, 7];
const LS_MODEL = 'divumwxMeteogramModel', LS_DAYS = 'divumwxMeteogramDays';

// Open-Meteo models: the same list the installer offers for the station's
// forecast ([WeatherAPI] [[Forecast]] forecast_model). '' = best match.
const MODELS = [
  ['', 'Best match (Open-Meteo blends the best models for here)'],
  ['ukmo_seamless', 'UK Met Office (UK 2 km, then global 10 km)'],
  ['ecmwf_ifs025', 'ECMWF IFS 0.25°'],
  ['icon_seamless', 'DWD ICON (Germany)'],
  ['gfs_seamless', 'NOAA GFS (USA)'],
  ['meteofrance_seamless', 'Météo-France'],
  ['knmi_seamless', 'KNMI (Netherlands)'],
  ['dmi_seamless', 'DMI (Denmark)'],
  ['metno_seamless', 'MET Norway Nordic (with ECMWF)'],
  ['meteoswiss_icon_seamless', 'MeteoSwiss ICON'],
  ['gem_seamless', 'GEM (Canada)'],
  ['jma_seamless', 'JMA (Japan)'],
  ['kma_seamless', 'KMA (South Korea)'],
  ['bom_access_global', 'BOM ACCESS-G (Australia)'],
  ['cma_grapes_global', 'CMA GRAPES (China)'],
];

// WMO weather code -> icon and description (as charts-d3.html had)
const WMO = {
  0:  ['clear-day', 'clear-night', 'Clear sky'],
  1:  ['mostly-clear-day', 'mostly-clear-night', 'Mainly clear'],
  2:  ['partly-cloudy-day', 'partly-cloudy-night', 'Partly cloudy'],
  3:  ['overcast-day', 'overcast-night', 'Overcast'],
  45: ['fog-day', 'fog-night', 'Fog'],
  48: ['fog-day', 'fog-night', 'Icy fog'],
  51: ['partly-cloudy-day-drizzle', 'partly-cloudy-night-drizzle', 'Light drizzle'],
  53: ['overcast-day-drizzle', 'overcast-night-drizzle', 'Drizzle'],
  55: ['overcast-day-drizzle', 'overcast-night-drizzle', 'Heavy drizzle'],
  56: ['partly-cloudy-day-sleet', 'partly-cloudy-night-sleet', 'Light freezing drizzle'],
  57: ['overcast-day-sleet', 'overcast-night-sleet', 'Freezing drizzle'],
  61: ['partly-cloudy-day-rain', 'partly-cloudy-night-rain', 'Light rain'],
  63: ['overcast-day-rain', 'overcast-night-rain', 'Rain'],
  65: ['extreme-day-rain', 'extreme-night-rain', 'Heavy rain'],
  66: ['partly-cloudy-day-sleet', 'partly-cloudy-night-sleet', 'Light freezing rain'],
  67: ['overcast-day-sleet', 'overcast-night-sleet', 'Freezing rain'],
  71: ['partly-cloudy-day-snow', 'partly-cloudy-night-snow', 'Light snow'],
  73: ['overcast-day-snow', 'overcast-night-snow', 'Snow'],
  75: ['extreme-day-snow', 'extreme-night-snow', 'Heavy snow'],
  77: ['overcast-day-snow', 'overcast-night-snow', 'Snow grains'],
  80: ['partly-cloudy-day-rain', 'partly-cloudy-night-rain', 'Light showers'],
  81: ['overcast-day-rain', 'overcast-night-rain', 'Showers'],
  82: ['extreme-day-rain', 'extreme-night-rain', 'Heavy showers'],
  85: ['partly-cloudy-day-snow', 'partly-cloudy-night-snow', 'Snow showers'],
  86: ['extreme-day-snow', 'extreme-night-snow', 'Heavy snow showers'],
  95: ['thunderstorms-day', 'thunderstorms-night', 'Thunderstorm'],
  96: ['thunderstorms-day-rain', 'thunderstorms-night-rain', 'Thunderstorm with hail'],
  99: ['thunderstorms-day-extreme', 'thunderstorms-night-extreme', 'Thunderstorm with heavy hail'],
};

// Temperature colours: the dashboard temperature cards' bands
// (bin/user/divumwx.py _calculate_temperature_color), limits inclusive, degC.
const TEMP_BANDS = [
  [-10, '#8781bd'], [0, '#487ea9'], [5, '#369cac'], [10, '#9aba2f'], [20, '#eba141'],
  [25, '#ec5a34'], [30, '#d05f2d'], [35, '#d65b4a'], [40, '#dc4953'], [Infinity, '#e26870'],
];

// ===================== Helpers =====================
const T = s => (window.DivumWXI18N ? DivumWXI18N.t(s) : s);
const TF = (s, v) => T(s).replace(/\{(\w+)\}/g, (m, k) => (v && k in v) ? v[k] : m);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
const cssVar = (name, fb) => (getComputedStyle(document.documentElement).getPropertyValue(name) || '').trim() || fb;
const isDark = () => document.documentElement.getAttribute('data-bs-theme') === 'dark';

function unitSet(){
  const k = lsGet('dashboardUnitSystem');
  return (typeof SYSTEMS !== 'undefined' && (SYSTEMS[k] || SYSTEMS.uk)) || { temp: 'C', wind: 'mph', pressure: 'hpa', rain: 'mm', alt: 'm' };
}
// value converters from the API's units (degC, m/s, hPa, mm, cm, m)
const U = {
  temp:  { f: c => unitSet().temp === 'F' ? C2F(c) : c, u: () => unitSet().temp === 'F' ? '°F' : '°C', dp: 1 },
  wind:  { f: ms => ({ mph: ms2mph, kmh: ms2kmh, kt: ms2kt, bf: x => beaufort(x).force }[unitSet().wind] || (x => x))(ms),
           u: () => ({ mph: 'mph', kmh: 'km/h', kt: 'kt', ms: 'm/s', bf: 'Bft' }[unitSet().wind] || 'm/s'), dp: 0 },
  rain:  { f: mm => unitSet().rain === 'in' ? mm2in(mm) : mm, u: () => unitSet().rain === 'in' ? 'in' : 'mm', dp: () => unitSet().rain === 'in' ? 2 : 1 },
  snow:  { f: cm => unitSet().rain === 'in' ? cm / 2.54 : cm, u: () => unitSet().rain === 'in' ? 'in' : 'cm', dp: 1 },
  press: { f: h => ({ inhg: hpa2inhg, kpa: hpa2kpa, mmhg: hpa2mmhg }[unitSet().pressure] || (x => x))(h),
           u: () => ({ inhg: 'inHg', kpa: 'kPa', mmhg: 'mmHg' }[unitSet().pressure] || 'hPa'),
           dp: () => ({ inhg: 2, kpa: 1, mmhg: 0 }[unitSet().pressure] ?? 0) },
  alt:   { f: m => unitSet().alt === 'ft' ? m2ft(m) : m, u: () => unitSet().alt === 'ft' ? 'ft' : 'm', dp: 0 },
};
const dpOf = k => typeof U[k].dp === 'function' ? U[k].dp() : U[k].dp;
const cv = (k, v) => v == null ? null : U[k].f(v);
const fmt = (k, v) => v == null ? '—' : cv(k, v).toFixed(dpOf(k));
const fmtU = (k, v) => v == null ? '—' : `${fmt(k, v)} ${U[k].u()}`;
const grp = n => Math.round(n).toLocaleString('en-US');

const tempScale = d3.scaleThreshold()
  .domain(TEMP_BANDS.slice(0, -1).map(b => b[0] + 1e-6)).range(TEMP_BANDS.map(b => b[1]));
// Temperature aloft: a cold/warm field pivoting at 0 degC.
const aloftColor = d3.scaleLinear()
  .domain([-45, -25, -10, 0, 8, 16, 25])
  .range(['#1f2f86', '#2f55c4', '#7fa3e0', '#eef2f7', '#f3e3b0', '#e8c46f', '#d99a3a'])
  .interpolate(d3.interpolateRgb).clamp(true);

const COMPASS = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const bearing = deg => COMPASS[Math.round(deg / 22.5) % 16];

// ===================== State =====================
const state = {
  meta: null,          // archive.json meta (lat, lon, elevation, model)
  model: null,         // chosen model id ('' = best match)
  days: 3,
  cache: {},           // model id -> {data, fetched}
  loading: null,
  inflight: {},        // model id -> pending fetch (one request per model at a time)
  error: null,
  container: null,
  timer: null,
};

function loadMeta(){
  if (state.meta) return Promise.resolve(state.meta);
  return fetch('./jsondata/archive.json?_=' + Date.now(), { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('archive.json HTTP ' + r.status); return r.json(); })
    .then(j => {
      const m = j.meta || {};
      if (m.latitude == null || m.longitude == null) throw new Error('no station latitude/longitude in archive.json');
      state.meta = m;
      return m;
    });
}

function initChoices(){
  if (state.model !== null) return;
  const saved = lsGet(LS_MODEL);
  const station = (state.meta && typeof state.meta.forecast_model === 'string') ? state.meta.forecast_model : '';
  state.model = (saved !== null && MODELS.some(m => m[0] === saved)) ? saved : station;
  const d = parseInt(lsGet(LS_DAYS), 10);
  state.days = DAY_CHOICES.includes(d) ? d : 3;
}

function fetchForecast(model){
  const m = state.meta;
  const hourly = ['temperature_2m', 'precipitation', 'weather_code', 'is_day',
    'wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m', 'pressure_msl', 'freezing_level_height'];
  LEVELS.forEach(L => ['temperature', 'wind_speed', 'wind_direction', 'geopotential_height']
    .forEach(v => hourly.push(`${v}_${L}hPa`)));
  const p = new URLSearchParams({
    latitude: m.latitude, longitude: m.longitude,
    hourly: hourly.join(','), timezone: 'auto', timeformat: 'unixtime',
    wind_speed_unit: 'ms', forecast_days: String(Math.max(...DAY_CHOICES) + 1),
  });
  if (model) p.set('models', model);
  return fetch(`${API}?${p.toString()}`)
    .then(r => r.json().then(j => { if (!r.ok || j.error) throw new Error(j.reason || ('HTTP ' + r.status)); return j; }));
}

// The hours to draw: from the current hour for state.days days.
function prepare(raw){
  const h = raw.hourly, now = Date.now() / 1000;
  const start = Math.floor(now / 3600) * 3600, end = start + state.days * 86400;
  const idx = [];
  h.time.forEach((t, i) => { if (t >= start && t <= end) idx.push(i); });
  const col = k => idx.map(i => (h[k] ? h[k][i] : null));
  const d = {
    tz: raw.timezone, elevation: raw.elevation,
    time: col('time'), temp: col('temperature_2m'), precip: col('precipitation'),
    code: col('weather_code'), isDay: col('is_day'),
    wind: col('wind_speed_10m'), gust: col('wind_gusts_10m'), dir: col('wind_direction_10m'),
    press: col('pressure_msl'), fzlApi: col('freezing_level_height'),
  };
  // one profile per hour: [{z, t, ws, wd}] sorted by height above the model ground
  d.profiles = idx.map((i, n) => {
    const pts = [];
    LEVELS.forEach(L => {
      const z = h[`geopotential_height_${L}hPa`] ? h[`geopotential_height_${L}hPa`][i] : null;
      if (z == null || z <= raw.elevation) return;
      pts.push({ z, t: h[`temperature_${L}hPa`] ? h[`temperature_${L}hPa`][i] : null,
                 ws: h[`wind_speed_${L}hPa`] ? h[`wind_speed_${L}hPa`][i] : null,
                 wd: h[`wind_direction_${L}hPa`] ? h[`wind_direction_${L}hPa`][i] : null });
    });
    return pts.sort((a, b) => a.z - b.z);
  });
  d.hasAloft = d.profiles.some(p => p.some(q => q.t != null));
  // Freezing level: the model's own where it gives one, otherwise where the
  // temperature profile (from 2 m up) first drops through 0 degC.
  d.fzl = d.time.map((t, n) => d.fzlApi[n] != null ? d.fzlApi[n] : profileFreezing(d, n));
  return d;
}

function profileFreezing(d, n){
  const pts = [{ z: d.elevation + 2, t: d.temp[n] }].concat(d.profiles[n].filter(p => p.t != null));
  if (pts[0].t == null) return null;
  if (pts[0].t <= 0) return d.elevation;
  for (let k = 1; k < pts.length; k++){
    const a = pts[k - 1], b = pts[k];
    if (a.t > 0 && b.t <= 0) return a.z + (b.z - a.z) * (a.t / (a.t - b.t));
  }
  return null;
}

// value of field at height z in hour n's profile (linear between levels)
function atHeight(d, n, z, field, surface){
  const pts = d.profiles[n].filter(p => p[field] != null);
  if (surface != null) pts.unshift({ z: d.elevation + 2, [field]: surface });
  if (!pts.length) return null;
  if (z <= pts[0].z) return pts[0][field];
  for (let k = 1; k < pts.length; k++){
    if (z <= pts[k].z){
      const a = pts[k - 1], b = pts[k], f = (z - a.z) / (b.z - a.z);
      return a[field] + (b[field] - a[field]) * f;
    }
  }
  return pts[pts.length - 1][field];
}

// ===================== Styles (injected once) =====================
function injectStyles(){
  if (document.getElementById('dvmMeteogramCss')) return;
  const css = `
.mg{font-family:var(--bs-font-sans-serif,'Lexend',sans-serif);color:var(--bs-body-color);position:relative;}
.mg-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 4px;}
.mg-bar label{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--bs-secondary-color);margin:0;}
.mg-bar select{font-family:inherit;font-size:14px;height:34px;padding:0 30px 0 10px;border-radius:8px;max-width:100%;
  border:1px solid var(--bs-border-color);background-color:var(--bs-card-bg,var(--bs-body-bg));color:var(--bs-body-color);}
.mg-days{display:inline-flex;border:1px solid var(--bs-border-color);border-radius:8px;overflow:hidden;}
.mg-days button{font-family:inherit;font-size:13px;border:0;background:transparent;color:var(--bs-body-color);padding:6px 12px;cursor:pointer;}
.mg-days button+button{border-left:1px solid var(--bs-border-color);}
.mg-days button.on{background:var(--bw-accent);color:#fff;font-weight:600;}
[data-bs-theme="dark"] .mg-days button.on{color:#0A0F22;}
.mg-host{position:relative;}
.mg-info{font-size:12px;color:var(--bs-secondary-color);margin:2px 0 10px;}
.mg-scroll{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;}
.mg-body{min-width:860px;}
.mg svg{display:block;width:100%;overflow:visible;font-family:inherit;}
.mg .ax text{font-size:10px;fill:var(--bs-secondary-color);}
.mg .ax-day{font-weight:700;fill:var(--bs-body-color) !important;}
.mg .cross{stroke:var(--bs-body-color);stroke-width:1;stroke-dasharray:3 3;pointer-events:none;}
.mg .mg-alt{font-size:9.5px;font-weight:600;fill:#1D2C4E;fill-opacity:.75;paint-order:stroke;stroke:rgba(255,255,255,.75);stroke-width:2.5px;}
.mg-key-h{font-weight:600;color:var(--bs-body-color);margin-right:2px;}
.mg .hit{fill:transparent;}
.mg-key{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;font-size:12px;color:var(--bs-secondary-color);margin:6px 0 0 2px;}
.mg-key i{display:inline-block;vertical-align:middle;width:16px;height:3px;border-radius:2px;margin-right:6px;}
.mg-key i.dash{height:0;border-top:2px dashed;background:none !important;}
.mg-key i.box{width:12px;height:12px;border-radius:3px;}
.mg-note{font-size:13px;color:var(--bs-secondary-color);margin:2px 0 4px;}
.mg-tip{position:absolute;z-index:6;pointer-events:none;min-width:180px;padding:8px 11px;border-radius:9px;font-size:12px;line-height:1.5;
  background:var(--bs-body-color);color:var(--bs-body-bg);box-shadow:0 8px 22px -8px rgba(0,0,0,.5);opacity:0;transition:opacity .1s;white-space:nowrap;}
.mg-tip b{font-size:13px;}
.mg-msg{padding:28px 10px;text-align:center;color:var(--bs-secondary-color);}
.mg-msg button{margin-left:8px;font-family:inherit;border:1px solid var(--bs-border-color);background:transparent;color:var(--bs-body-color);border-radius:7px;padding:3px 10px;cursor:pointer;}
/* compact (the dashboard's expanded Forecast card): one row of controls,
   no key (the tooltip names everything), the chart fills the frame */
[data-compact="1"] .mg-bar{gap:6px 10px;margin:0 0 4px;flex-wrap:nowrap;}
[data-compact="1"] .mg-bar label{font-size:10px;}
[data-compact="1"] .mg-bar select{font-size:11.5px;height:24px;padding:0 24px 0 8px;border-radius:999px;max-width:260px;}
[data-compact="1"] .mg-days{border-radius:999px;}
[data-compact="1"] .mg-days button{font-size:11.5px;padding:2px 10px;}
[data-compact="1"] .mg-info{margin:0 0 0 auto;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;}
[data-compact="1"] .mg-key, [data-compact="1"] .mg-note{display:none;}
@media (max-width:600px){[data-compact="1"] .mg-bar{flex-wrap:wrap;} [data-compact="1"] .mg-info{display:none;}}
`;
  const st = document.createElement('style'); st.id = 'dvmMeteogramCss'; st.textContent = css;
  document.head.appendChild(st);
}

// ===================== Drawing =====================
// One chart. Behind: temperature and wind at altitudes (ground to 6,000 m),
// a cold/warm field with isotherms, the 0 degC line and wind arrows per
// pressure level, with altitude labels inside the left edge. In front: the
// meteogram as it was -- temperature line (left axis), precipitation bars,
// dashed pressure line (right axis) and weather icons along the temperature.
const M = { l: 56, r: 62, t: 22, b: 34 };
const TEMP_COLOR = '#FF3333', PRECIP_COLOR = '#68CFE8';

function timeFmt(tz){
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return t => {
    const o = {}; parts.formatToParts(new Date(t * 1000)).forEach(p => { o[p.type] = p.value; });
    return { hour: +o.hour, minute: o.minute, day: +o.day, month: o.month, weekday: o.weekday,
             dayLabel: `${T(o.weekday)} ${o.day}`, long: `${T(o.weekday)} ${o.day} ${T(o.month)} ${o.hour}:${o.minute}` };
  };
}

// Draw a field (fn(n, z) -> [r,g,b,a]) over hours x altitudes as an image.
function raster(g, d, x, y, box, fn){
  const wpx = Math.max(1, Math.round(box.x1 - box.x0)), hpx = Math.max(1, Math.round(box.y1 - box.y0));
  const cv = document.createElement('canvas'); cv.width = wpx; cv.height = hpx;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(wpx, hpx);
  const t0 = d.time[0];
  for (let px = 0; px < wpx; px++){
    const t = x.invert(box.x0 + px + 0.5);
    const fi = Math.max(0, Math.min(d.time.length - 1, (t - t0) / 3600));
    const n0 = Math.floor(fi), n1 = Math.min(d.time.length - 1, n0 + 1), f = fi - n0;
    for (let py = 0; py < hpx; py++){
      const z = y.invert(box.y0 + py + 0.5);
      const a = fn(n0, z), b = fn(n1, z);
      if (!a && !b) continue;
      const c = !a ? b : !b ? a : a.map((v, k) => v + (b[k] - v) * f);
      const o = (py * wpx + px) * 4;
      img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = c[3];
    }
  }
  ctx.putImageData(img, 0, 0);
  g.append('image').attr('href', cv.toDataURL()).attr('x', box.x0).attr('y', box.y0)
    .attr('width', box.x1 - box.x0).attr('height', box.y1 - box.y0).attr('preserveAspectRatio', 'none');
}

// arrow pointing where the wind blows to (from-direction + 180)
function arrow(g, cx, cy, dirFrom, len, color, width){
  const a = (dirFrom + 180) * Math.PI / 180, dx = Math.sin(a) * len / 2, dy = -Math.cos(a) * len / 2;
  const hx = cx + dx, hy = cy + dy, hl = Math.min(5, len * 0.45), ang = Math.atan2(dy, dx);
  g.append('path').attr('d',
    `M${cx - dx},${cy - dy}L${hx},${hy}M${hx - hl * Math.cos(ang - 0.5)},${hy - hl * Math.sin(ang - 0.5)}L${hx},${hy}L${hx - hl * Math.cos(ang + 0.5)},${hy - hl * Math.sin(ang + 0.5)}`)
    .attr('fill', 'none').attr('stroke', color).attr('stroke-width', width || 1.3).attr('stroke-linecap', 'round').attr('stroke-linejoin', 'round');
}
function rgbArr(s, a){ const c = d3.rgb(s); return [c.r, c.g, c.b, Math.round(a * 255)]; }

const COMPACT = document.documentElement.dataset.compact === '1';
function draw(){
  const el = state.container; if (!el) return;
  const entry = state.cache[state.model || ''];
  if (!el.querySelector('.mg-bar')) buildBar(el);
  syncBar(el);
  const host = el.querySelector('.mg-host');
  if (state.error && !entry){
    host.innerHTML = `<div class="mg-msg">${esc(T('Could not load the forecast:'))} ${esc(state.error)}<button type="button">${esc(T('Retry'))}</button></div>`;
    host.querySelector('button').onclick = () => { state.error = null; load(true); };
    el.querySelector('.mg-info').textContent = '';
    return;
  }
  if (!entry){ host.innerHTML = `<div class="mg-msg">${esc(T('Loading…'))}</div>`; return; }

  const d = prepare(entry.data);
  if (d.time.length < 2){ host.innerHTML = `<div class="mg-msg">${esc(T('No forecast data available'))}</div>`; return; }
  const tf = timeFmt(d.tz);
  d.local = d.time.map(tf);
  el.querySelector('.mg-info').textContent = TF('Open-Meteo · model elevation {elev} · data from {when}', {
    elev: `${grp(cv('alt', d.elevation))} ${U.alt.u()}`, when: tf(entry.fetched / 1000).long });

  host.innerHTML = '<div class="mg-scroll"><div class="mg-body"></div></div><div class="mg-tip"></div>';
  const body = host.querySelector('.mg-body');
  const W = Math.max(860, Math.round(body.clientWidth || el.clientWidth || 1000));
  // compact: as tall as the frame leaves room for (scaled to the width drawn)
  const H = COMPACT ? Math.max(170, Math.min(520, Math.floor((window.innerHeight - body.getBoundingClientRect().top - 6) * W / Math.max(1, body.clientWidth || W)))) : 520;
  const box = { x0: M.l, x1: W - M.r, y0: M.t, y1: H - M.b };
  const x = d3.scaleLinear().domain([d.time[0], d.time[d.time.length - 1]]).range([box.x0, box.x1]);
  const pxPerHour = (box.x1 - box.x0) / (d.time.length - 1);
  const C = {
    accent: cssVar('--bw-accent', '#B45309'), text: cssVar('--bs-body-color', '#1D2C4E'),
    sec: cssVar('--bs-secondary-color', '#5C6672'), card: cssVar('--bs-card-bg', '#fff'), dark: isDark(),
  };
  const halo = C.dark ? 'rgba(10,15,34,0.85)' : 'rgba(255,255,255,0.9)';
  const svg = d3.select(body).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
  const clipId = 'mgClip' + Math.random().toString(36).slice(2, 7);
  svg.append('defs').append('clipPath').attr('id', clipId).append('rect')
    .attr('x', box.x0).attr('y', box.y0).attr('width', box.x1 - box.x0).attr('height', box.y1 - box.y0);
  const bg = svg.append('g'), fg = svg.append('g');

  // ---------- behind: temperature and wind at altitudes ----------
  const yAlt = d3.scaleLinear().domain([d.elevation, ALOFT_TOP_M]).range([box.y1, box.y0]);
  if (d.hasAloft){
    raster(bg, d, x, yAlt, box, (n, z) => {
      const t = atHeight(d, n, z, 't', d.temp[n]);
      return t == null ? null : rgbArr(aloftColor(t), C.dark ? 0.78 : 0.85);
    });
    // isotherms every 2 degC; the grid has one extra cell on every side and
    // the lines are clipped, so the contours' closing edges don't show
    const rows = 80, n = d.time.length, cols = n + 2, R = rows + 2, grid = new Float64Array(R * cols);
    for (let r = 0; r < R; r++){
      const rr = Math.max(0, Math.min(rows - 1, r - 1));
      const z = d.elevation + (ALOFT_TOP_M - d.elevation) * (rr + 0.5) / rows;
      for (let c = 0; c < cols; c++){
        const k = Math.max(0, Math.min(n - 1, c - 1)), t = atHeight(d, k, z, 't', d.temp[k]);
        grid[r * cols + c] = t == null ? NaN : t;
      }
    }
    const proj = d3.geoTransform({ point(gx, gy){
      const tt = d.time[0] + (gx - 1.5) * (d.time[n - 1] - d.time[0]) / (n - 1);
      this.stream.point(x(tt), yAlt(d.elevation + (ALOFT_TOP_M - d.elevation) * (gy - 1) / rows));
    }});
    bg.append('g').attr('clip-path', `url(#${clipId})`).selectAll('path')
      .data(d3.contours().size([cols, R]).thresholds(d3.range(-60, 42, 2))(Array.from(grid)).filter(c => c.value !== 0))
      .join('path').attr('d', d3.geoPath(proj)).attr('fill', 'none')
      .attr('stroke', C.dark ? '#0A0F22' : '#1D2C4E').attr('stroke-opacity', .14).attr('stroke-width', .8);
    // the 0 degC line
    bg.append('path').attr('clip-path', `url(#${clipId})`)
      .attr('d', d3.line().defined(v => v != null).x((v, k) => x(d.time[k])).y(v => yAlt(Math.min(v, ALOFT_TOP_M))).curve(d3.curveMonotoneX)(d.fzl))
      .attr('fill', 'none').attr('stroke', '#2b46b8').attr('stroke-width', 2);
    // a wind arrow per pressure level, every few hours, kept 15 px apart
    const step = Math.max(1, Math.ceil(26 / pxPerHour));
    const wg = bg.append('g').attr('opacity', .6);
    d.time.forEach((t, k) => {
      if (k % step || x(t) < box.x0 + 10 || x(t) > box.x1 - 10) return;
      let lastY = Infinity;
      d.profiles[k].forEach(q => {
        if (q.z > ALOFT_TOP_M || q.ws == null || q.wd == null) return;
        const yy = yAlt(q.z);
        if (lastY - yy < 15) return;
        lastY = yy;
        arrow(wg, x(t), yy, q.wd, 7 + 16 * Math.min(1, Math.sqrt(q.ws / 45)), '#16213f', 1.2);
      });
    });
    // altitude labels just inside the left edge
    const ft = unitSet().alt === 'ft', stepAlt = ft ? 5000 : 1000;
    for (let v = stepAlt; ; v += stepAlt){
      const m = ft ? v / 3.28084 : v;
      if (m > ALOFT_TOP_M) break;
      if (m < d.elevation + 300 || yAlt(m) < box.y0 + 12) continue;
      bg.append('text').attr('x', box.x0 + 4).attr('y', yAlt(m) + 3).attr('class', 'mg-alt')
        .text(`${grp(v)} ${U.alt.u()}`);
    }
  } else {
    bg.append('rect').attr('x', box.x0).attr('y', box.y0).attr('width', box.x1 - box.x0).attr('height', box.y1 - box.y0)
      .attr('fill', C.dark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)');
  }
  bg.append('rect').attr('x', box.x0).attr('y', box.y0).attr('width', box.x1 - box.x0).attr('height', box.y1 - box.y0)
    .attr('fill', 'none').attr('stroke', 'var(--bs-border-color)');

  // ---------- time axis: day lines and labels ----------
  const hours = pxPerHour * 3 >= 30 ? [3, 6, 9, 12, 15, 18, 21] : pxPerHour * 6 >= 34 ? [6, 12, 18] : [12];
  const ax = fg.append('g').attr('class', 'ax');
  d.time.forEach((t, k) => {
    const L = d.local[k];
    if (L.minute !== '00') return;
    if (L.hour === 0){
      bg.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', box.y0).attr('y2', box.y1)
        .attr('stroke', C.text).attr('stroke-opacity', .35);
      ax.append('text').attr('class', 'ax-day').attr('x', x(t)).attr('y', box.y1 + 16).attr('text-anchor', 'middle').text(L.dayLabel);
    } else if (hours.includes(L.hour)){
      ax.append('text').attr('x', x(t)).attr('y', box.y1 + 16).attr('text-anchor', 'middle').text(String(L.hour).padStart(2, '0'));
    }
    ax.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', box.y1).attr('y2', box.y1 + (L.hour % 3 ? 3 : 6))
      .attr('stroke', 'var(--bs-border-color)');
  });

  // ---------- in front: the meteogram ----------
  const tv = d.temp.map(v => cv('temp', v)), pv = d.precip.map(v => cv('rain', v || 0)), prv = d.press.map(v => cv('press', v));
  // temperature: left axis; headroom above for the weather icons
  const tOk = tv.filter(v => v != null), tLo = d3.min(tOk), tHi = d3.max(tOk), tPad = Math.max(1, (tHi - tLo) * 0.1);
  // sk: the vertical spacing scaled to the chart's height (1 at the full 520 px)
  const sk = Math.min(1, H / 520), nT = Math.max(3, Math.round(6 * sk));
  const yTemp = d3.scaleLinear().domain([tLo - tPad, tHi + tPad]).nice(nT).range([box.y1 - 40 * sk, box.y0 + 50 * sk]);
  const yt = fg.append('g').attr('class', 'ax');
  yTemp.ticks(nT).forEach(v => {
    yt.append('text').attr('x', box.x0 - 6).attr('y', yTemp(v) + 3).attr('text-anchor', 'end').attr('fill', TEMP_COLOR).style('fill', TEMP_COLOR).text(`${v}${U.temp.u()}`);
    bg.append('line').attr('x1', box.x0).attr('x2', box.x1).attr('y1', yTemp(v)).attr('y2', yTemp(v))
      .attr('stroke', C.dark ? '#ffffff' : '#1D2C4E').attr('stroke-opacity', .12);
  });
  // precipitation bars from the bottom (scale at least 10 mm / 0.4 in)
  const yPrecip = d3.scaleLinear().domain([0, Math.max(unitSet().rain === 'in' ? 0.4 : 10, d3.max(pv) || 0)]).range([box.y1, box.y0 + 60 * sk]);
  const barW = Math.max(1, pxPerHour * 0.7);
  fg.append('g').selectAll('rect').data(d.time.map((t, k) => k).filter(k => pv[k] > 0)).join('rect')
    .attr('x', k => x(d.time[k]) - barW / 2).attr('width', barW).attr('y', k => yPrecip(pv[k])).attr('height', k => box.y1 - yPrecip(pv[k]))
    .attr('fill', PRECIP_COLOR).attr('opacity', .9).attr('stroke', C.dark ? 'rgba(10,15,34,.5)' : 'rgba(29,44,78,.35)').attr('stroke-width', .5);
  // pressure: dashed, right axis
  const pOk = prv.filter(v => v != null);
  if (pOk.length){
    const span = Math.max(d3.max(pOk) - d3.min(pOk), unitSet().pressure === 'inhg' ? 0.15 : 5);
    const yPress = d3.scaleLinear().domain([d3.min(pOk) - span * 0.25, d3.max(pOk) + span * 0.25]).nice(5).range([box.y1 - 20 * sk, box.y0 + 40 * sk]);
    const pa = fg.append('g').attr('class', 'ax');
    yPress.ticks(Math.max(3, Math.round(5 * sk))).forEach(v => pa.append('text').attr('x', box.x1 + 6).attr('y', yPress(v) + 3)
      .attr('fill', C.accent).style('fill', C.accent).text(d3.format(',')(v)));
    pa.append('text').attr('x', box.x1 + 6).attr('y', box.y0 - 8).attr('fill', C.accent).style('fill', C.accent).text(U.press.u());
    const pline = d3.line().defined(v => v != null).x((v, k) => x(d.time[k])).y(v => yPress(v)).curve(d3.curveMonotoneX)(prv);
    // a solid dark casing under the dashes, so the line holds up on the
    // pale and sand parts of the background as well as the deep blue
    fg.append('path').attr('d', pline).attr('fill', 'none').attr('stroke', C.dark ? '#0A0F22' : '#1D2C4E')
      .attr('stroke-opacity', C.dark ? .75 : .7).attr('stroke-width', 4.5).attr('stroke-linejoin', 'round').attr('stroke-linecap', 'round');
    fg.append('path').attr('d', pline).attr('fill', 'none').attr('stroke', C.accent).attr('stroke-width', 2.4).attr('stroke-dasharray', '6,4');
  }
  // temperature line, with a halo so it reads over the background
  const tline = d3.line().defined(v => v != null).x((v, k) => x(d.time[k])).y(v => yTemp(v))(tv);
  fg.append('path').attr('d', tline).attr('fill', 'none').attr('stroke', halo).attr('stroke-width', 5).attr('stroke-linejoin', 'round');
  fg.append('path').attr('d', tline).attr('fill', 'none').attr('stroke', TEMP_COLOR).attr('stroke-width', 2.2).attr('stroke-linejoin', 'round');
  // weather icons riding above the temperature line
  const iconSz = sk < 0.6 ? 22 : 30, iconStep = Math.max(2, Math.ceil((iconSz + 4) / pxPerHour));
  d.time.forEach((t, k) => {
    if (k % iconStep || tv[k] == null) return;
    const w = WMO[d.code[k]] || WMO[3];
    fg.append('image').attr('href', ICON_PATH + (d.isDay[k] === 0 ? w[1] : w[0]) + '.svg')
      .attr('x', x(t) - iconSz / 2).attr('y', Math.max(2, yTemp(tv[k]) - iconSz * 1.5)).attr('width', iconSz).attr('height', iconSz);
  });

  // ---------- hover ----------
  const cross = fg.append('line').attr('class', 'cross').attr('y1', box.y0).attr('y2', box.y1).style('opacity', 0);
  const tip = host.querySelector('.mg-tip');
  svg.append('rect').attr('class', 'hit').attr('x', box.x0).attr('y', 0).attr('width', box.x1 - box.x0).attr('height', H)
    .on('mousemove', function(e){
      const [mx] = d3.pointer(e, this);
      const k = Math.max(0, Math.min(d.time.length - 1, Math.round((x.invert(mx) - d.time[0]) / 3600)));
      cross.attr('x1', x(d.time[k])).attr('x2', x(d.time[k])).style('opacity', 1);
      tip.innerHTML = tipHTML(d, k);
      tip.style.opacity = 1;
      const hb = host.getBoundingClientRect(), bw = tip.offsetWidth;
      let left = e.clientX - hb.left + 14; if (left + bw > hb.width) left = e.clientX - hb.left - bw - 14;
      tip.style.left = Math.max(0, left) + 'px'; tip.style.top = (e.clientY - hb.top + 12) + 'px';
    })
    .on('mouseleave', () => { cross.style('opacity', 0); tip.style.opacity = 0; });

  // ---------- key ----------
  const key = document.createElement('div'); key.className = 'mg-key';
  const item = (sw, label) => `<span>${sw}${esc(label)}</span>`;
  key.innerHTML = [
    item(`<i style="background:${TEMP_COLOR}"></i>`, T('Temperature')),
    item(`<i class="box" style="background:${PRECIP_COLOR}"></i>`, T('Precipitation')),
    item(`<i style="background:repeating-linear-gradient(90deg,${C.accent} 0 6px,transparent 6px 10px),${C.dark ? '#0A0F22' : '#1D2C4E'};height:5px;width:20px"></i>`, T('Barometer')),
  ].join('');
  body.appendChild(key);
  if (d.hasAloft){
    const k2 = document.createElement('div'); k2.className = 'mg-key';
    k2.innerHTML = `<b class="mg-key-h">${esc(T('Temperature and wind at altitudes'))}:</b>` + [
      item(`<i class="box" style="background:linear-gradient(90deg,${aloftColor(-20)},${aloftColor(0)},${aloftColor(15)})"></i>`, T('temperature (inflection point 0 °C)')),
      item('<i style="background:#2b46b8"></i>', '0 °C'),
      item(`<b style="color:${C.text};margin-right:6px">↗</b>`, T('wind heading and strength')),
    ].join('');
    body.appendChild(k2);
  } else {
    body.insertAdjacentHTML('beforeend', `<div class="mg-note">${esc(T('This model doesn’t give temperatures and winds aloft.'))}</div>`);
  }
}

function tipHTML(d, k){
  const w = WMO[d.code[k]];
  const sp = d.wind[k], gu = d.gust[k];
  const b = sp != null && typeof beaufort === 'function' ? beaufort(sp) : null;
  const rows = [
    `<small>${esc(d.local[k].long)}</small>`,
    w ? `<b>${esc(T(w[2]))}</b>` : '',
    `<span style="color:${TEMP_COLOR}">●</span> ${esc(T('Temperature'))}: <b>${esc(fmtU('temp', d.temp[k]))}</b>`,
    d.precip[k] > 0 ? `<span style="color:${PRECIP_COLOR}">●</span> ${esc(T('Precipitation'))}: <b>${esc(fmtU('rain', d.precip[k]))}</b>` : '',
    d.press[k] != null ? `<span style="color:${cssVar('--bw-accent', '#B45309')}">●</span> ${esc(T('Barometer'))}: <b>${esc(fmtU('press', d.press[k]))}</b>` : '',
    sp != null ? `${esc(T('Wind'))}: <b>${esc(fmtU('wind', sp))}</b>${b ? ` (F${b.force})` : ''}${d.dir[k] != null ? ` ${esc(T('from'))} <b>${esc(T(bearing(d.dir[k])))}</b>` : ''}${gu != null && cv('wind', gu) > cv('wind', sp) ? ` · ${esc(T('gusts'))} <b>${esc(fmt('wind', gu))}</b>` : ''}` : '',
    d.fzl[k] != null ? `0 °C: <b>${grp(cv('alt', d.fzl[k]))} ${esc(U.alt.u())}</b>` : '',
  ];
  return rows.filter(Boolean).join('<br>');
}

// ===================== Controls =====================
function buildBar(el){
  el.innerHTML = `<div class="mg">
    <div class="mg-bar">
      <label class="mg-l-model" for="mgModel"></label><select id="mgModel"></select>
      <label class="mg-l-days"></label><span class="mg-days">${DAY_CHOICES.map(n => `<button type="button" data-days="${n}"></button>`).join('')}</span>
      ${COMPACT ? '<div class="mg-info"></div>' : ''}
    </div>
    ${COMPACT ? '' : '<div class="mg-info"></div>'}
    <div class="mg-host"></div>
  </div>`;
  el.querySelector('#mgModel').addEventListener('change', e => {
    state.model = e.target.value; lsSet(LS_MODEL, state.model); load(false);
  });
  el.querySelectorAll('.mg-days button').forEach(b => b.addEventListener('click', () => {
    state.days = +b.dataset.days; lsSet(LS_DAYS, String(state.days)); draw();
  }));
  return true;
}
function syncBar(el){
  el.querySelector('.mg-l-model').textContent = T('Forecast model');
  el.querySelector('.mg-l-days').textContent = T('Days');
  const sel = el.querySelector('#mgModel');
  const station = (state.meta && state.meta.forecast_model) || '';
  sel.innerHTML = MODELS.map(([id, name]) =>
    `<option value="${id}">${esc(id === '' ? T('Best match (Open-Meteo blends the best models for here)') : name)}${id === station ? ' — ' + esc(T('station default')) : ''}</option>`).join('');
  sel.value = state.model || '';
  el.querySelectorAll('.mg-days button').forEach(b => {
    b.textContent = TF('{n} days', { n: b.dataset.days });
    b.classList.toggle('on', +b.dataset.days === state.days);
  });
}

// ===================== Loading =====================
function load(force){
  const key = state.model || '';
  const entry = state.cache[key];
  if (!force && entry && Date.now() - entry.fetched < REFRESH_MS){ draw(); return; }
  draw();
  if (state.inflight[key]) return;
  state.inflight[key] = fetchForecast(key)
    .then(j => { state.cache[key] = { data: j, fetched: Date.now() }; state.error = null; })
    .catch(e => { console.warn('meteogram: forecast failed —', e.message); state.error = e.message; })
    .then(() => { delete state.inflight[key]; if ((state.model || '') === key) draw(); });
}

let resizeTimer = null, lastW = 0;
function render(container){
  injectStyles();
  if (container && container !== state.container){
    state.container = container;
    new ResizeObserver(() => {
      const w = container.clientWidth;
      if (Math.abs(w - lastW) < 8) return;
      lastW = w; clearTimeout(resizeTimer); resizeTimer = setTimeout(draw, 150);
    }).observe(container);
    new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] });
    window.addEventListener('i18nready', () => draw());
    if (COMPACT){
      let lastH = window.innerHeight;
      window.addEventListener('resize', () => {
        if (Math.abs(window.innerHeight - lastH) < 8) return;
        lastH = window.innerHeight; clearTimeout(resizeTimer); resizeTimer = setTimeout(draw, 150);
      });
    }
    if (!state.timer) state.timer = setInterval(() => load(true), REFRESH_MS);
  }
  loadMeta()
    .then(() => { initChoices(); load(false); })
    .catch(e => {
      injectStyles();
      state.container.innerHTML = `<div class="mg"><div class="mg-msg">${esc(T('Could not load the forecast:'))} ${esc(e.message)}</div></div>`;
    });
}

window.DivumWXMeteogram = { render, redraw: draw, _prepare: prepare };
})();
