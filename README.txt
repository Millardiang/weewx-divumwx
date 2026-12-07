DivumWX 3 - minimal mode update (cardsBundleNew.js 1.22.3)
=============================================================

Built from the newest cardsBundleNew.js in the repo, so it also carries
cardSoil.js 1.3.0 (WH51 support).

Files and where they go
-----------------------
  divumwx/cardsBundleNew.js           -> HTML_ROOT/divumwx/
  divumwx/index.html                  -> HTML_ROOT/divumwx/   (bundle ?v=1.22.3)
  bin/user/divumwx.py                 -> WeeWX's bin/user/
  skins/DivumWX/jsondata/charts.json.tmpl -> WeeWX's skins/DivumWX/jsondata/
  skins/DivumWX/lang/en.conf          -> WeeWX's skins/DivumWX/lang/

Then restart WeeWX.


1. Sparklines on minimal cards (minimalHero 1.5.0)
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


2. Solar Dial moon line (cardSolarDial 1.2.0)
---------------------------------------------
A second line under the sun's: moonrise to moonset while the moon is up
(moonlight colour), moonset to moonrise while it's down (grey). divumwx.py
writes every moonrise/moonset from yesterday to tomorrow to almanac.json.


3. Hero text 40px
-----------------
The big figure on minimal cards starts at 40px (was 54px), wrapped words at
30px, units 14px; long values still shrink to fit.

