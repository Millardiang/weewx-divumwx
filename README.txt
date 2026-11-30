DivumWX 3 - radar and minimal mode update (cardsBundleNew.js 1.22.3)
=====================================================================

Built from the newest cardsBundleNew.js in the repo, so it also carries
cardSoil.js 1.3.0 (WH51 support).

Files and where they go
-----------------------
  divumwx/cardsBundleNew.js           -> HTML_ROOT/divumwx/
  divumwx/index.html                  -> HTML_ROOT/divumwx/   (bundle ?v=1.22.3;
                                         radar card kept in minimal mode when
                                         it has LibreWXR data)
  divumwx/js/leaflet-1.9.4/           -> HTML_ROOT/divumwx/js/  (NEW: the map
                                         library, Leaflet, BSD-2 licence)
  bin/user/divumwx.py                 -> WeeWX's bin/user/
  bin/user/divumwx_librewxr.py        -> WeeWX's bin/user/    (NEW)
  skins/DivumWX/jsondata/charts.json.tmpl -> WeeWX's skins/DivumWX/jsondata/
  skins/DivumWX/lang/en.conf          -> WeeWX's skins/DivumWX/lang/

Then restart WeeWX.


1. LibreWXR radar (new, off until you turn it on)
--------------------------------------------------
With it on, the radar card uses LibreWXR instead of Windy:
  - normal mode: LibreWXR's radar centred on the station, on a base map
    (see "Base map" below) that follows the dark/light theme; the last hour and the 60-minute
    nowcast play through once, then it rests on the latest radar; a
    timeline along the bottom; credits on the map.
  - click the card: the strip across the dashboard, where the map is live:
    drag, zoom, play, click a step of the timeline.
  - minimal mode: the rain at the station: minutes until rain or snow (or
    until it's dry), the last and next hour as bars, the nearest rain, the
    rain rate now.
With it off, or if radar.json goes stale (LibreWXR unreachable for 45 min),
the card is the Windy card exactly as before.

LibreWXR (https://github.com/JoshuaKimsey/LibreWXR) is a radar tile server by
Joshua Kimsey, AGPL-3.0-or-later. DivumWX only calls its API: the public
server api.librewxr.net (CC BY 4.0) or your own. The map credits LibreWXR,
OpenStreetMap contributors (and CARTO when used); minimal mode shows
"Radar: LibreWXR".

Base map: with no key set, the map uses OpenStreetMap's standard map,
darkened in the dark theme - it works straight away. For CARTO's own dark
and light maps, get a free key at https://carto.com/basemaps/apikey (CARTO
has required one since 25 September 2026; without it their tiles read "API
KEY REQUIRED") and set carto_key below. The key appears in the map's tile
addresses, so visitors' browsers can see it, as CARTO intends.
Set only the key itself (carto_key = abc...), not a URL: the same key works
for CARTO's raster tiles the map uses. If you restrict the key to your
site in the CARTO dashboard, list every host visitors use - hosts match
exactly, and *.example.com does not cover example.com itself.

To turn it on, in weewx.conf:

  a) add the service to [Engine] [[Services]] data_services, after the
     other user.divumwx services:
         user.divumwx_librewxr.LibreWXRService

  b) add this section:
         [DivumWXRadar]
             enable = true
             server = https://api.librewxr.net   # or your own LibreWXR
             poll_interval = 300                 # s between checks; frames every 10 min
             rain_dbz = 15                       # 15 dBZ ~ 0.3 mm/h counts as rain
             colour_scheme = 2                   # map colours, LibreWXR 0-14 (2 Universal Blue)
             carto_key =                         # optional CARTO basemaps key; empty = OpenStreetMap

  c) restart WeeWX. jsondata/radar.json appears within a minute or so.

(A fresh install with the repo's install.py does (a) and writes (b) with
enable = false.)

What it does: every poll_interval seconds it reads LibreWXR's frame list;
when there is a new radar frame (every 10 min) it reads one small image per
frame centred on the station: the newest radar frame and the nowcast (about
7 images; older radar frames are remembered). Needs Pillow, which WeeWX
already uses. If LibreWXR can't be reached, the last reading stays for 30
minutes, then the card goes back to hiding in minimal mode.

The map is read by each visitor's browser straight from LibreWXR (frame list
and radar tiles) and CARTO (base map). If your site ever enforces its
Content-Security-Policy (today it is Report-Only), allow:
    connect-src  https://api.librewxr.net   (or your own server)
    img-src      https://api.librewxr.net https://tile.openstreetmap.org
                 (and https://*.basemaps.cartocdn.com with a CARTO key)

Test it by hand without WeeWX:
    python3 bin/user/divumwx_librewxr.py --lat 51.94 --lon -0.987

Rain rate is estimated from radar reflectivity (Marshall-Palmer); snow
rates are a rough liquid equivalent.


2. Sparklines on minimal cards (minimalHero 1.5.0)
--------------------------------------------------
A 24-hour sparkline under the range bar, coloured like the bar.
  cardTemperature 1.4.0            outTempHourly          line
  cardIndoorTemp 1.3.0             inTempHourly           line
  cardAnemometer 1.4.0             windSpeedScatter       line: wind speed of every
                                                          record; bar = today's
                                                          wind speed range
  cardWindCompass 1.3.2            windDirScatter         scatter of every record's
                                                          direction, dots coloured
                                                          by wind speed
  cardBarometer 1.3.0              baromAvgHourly         line
  cardRainfall 1.2.0 / cardTippingRain 1.3.0   rainHourly    hourly bars
  cardPiezoRain 1.3.1              piezoHourly (extras),  hourly bars
                                   else prainHourly / rainHourly
  cardSolarRadiation 1.3.0         solarRadiationHourly   line
  cardUvIndex 1.3.0                uvHourly               line
  cardHumidity 1.3.0               outHumidHourly         line
  cardLightning 1.2.0              lightCountHourly       bars
  cardGreenhouseGas 1.3.0          <worst gas>Hourly      line
  cardVapourPressureDeficit 1.3.0  vpdHourly              line
  cardEvapoTranspiration 1.4.0     evtHourly              bars

charts.json is read only while minimal mode is on (at most every 5 min).
divumwx.py adds "piezoHourly" (from the extras database) and
"windDirScatter" / "windSpeedScatter" (every archive record) to charts.json.


3. Solar Dial moon line (cardSolarDial 1.2.0)
---------------------------------------------
A second line under the sun's: moonrise to moonset while the moon is up
(moonlight colour), moonset to moonrise while it's down (grey). divumwx.py
writes every moonrise/moonset from yesterday to tomorrow to almanac.json.


4. Hero text 40px
-----------------
The big figure on minimal cards starts at 40px (was 54px), wrapped words at
30px, units 14px; long values still shrink to fit.


Not translated yet: the new radar phrases are in en.conf only; other
languages show them in English until translated.
