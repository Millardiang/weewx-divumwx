## 4.1.0 — 1 January 2027

The rest of the Brass and Enamel dashboard: the cards that were still in
the 3.x style are brass instruments now, each the size of the round dials
where it is one (167px across, like the Sun & Moon). Movement is still only
live: flashes, pulses and flowing pipes, all turned off by Reduce Motion.
Classic keeps its own cards. brassInstruments.js 1.5.1, cardsBundleNew.js
2.8.0; one new phrase ("Ideal") in every language file.

- Earth Daylight: the globe, with its day and night and the sun and moon,
  sits in a brass meridian ring and horizon ring on a turned stand, like a
  library globe, seen from a little above.
- Analemma: the figure of eight engraved on an enamel plate in a screwed
  brass frame, with today's place marked by a brass sun.
- Moon Phase: the same detailed moon, in its real phase and tilt, seen
  through the arched window of a clock's moon-phase dial, with its name and
  illumination engraved below.
- Lightning: a range dial that works on distance alone, as these sensors
  report it: 0-40 km (25 mi, 20 NM) with close, near and distant bands, the
  last strike on the needle and in the window, the day's count below, and
  the strikes of the last hour along the scale, older ones fainter (the
  browser remembers the strikes it has seen arrive). A new strike lights
  the face with a soft flash and sends a ring out from the centre.
- Boltek Lightning: a storm compass: the last two hours' strikes plotted by
  bearing and distance on range rings that widen to fit the storm, older
  ones fainter, a steel needle on the last strike's bearing, and the same
  soft flash for a new strike.
- The flash fires at most once a second however fast strikes arrive, and
  lights the dial only, not the card or the page.
- Pollen: three glass specimen vials with brass caps in a brass rack, each
  filled to its pollen's risk in the risk's colour, the plant engraved on
  the glass. The three traced plant drawings are gone (36 KB less).
- Greenhouse Gas: a bank of glass manometer tubes between brass bars, one
  per gas, filled against a red line at half height: the WHO 2021 guideline
  for NO2, SO2, CO and ozone, and a reference level for aerosol optical
  depth (0.5) and ammonia (100 ug/m3).
- Air Quality: a particle dial for PM2.5 (or the first pollutant the station
  has), with the index's bands (DAQI, EAQI or EPA) in their colours under
  the scale and the overall rating engraved on the face. The readings stay
  on the right.
- Vapour Pressure Deficit: a growing-zone dial, 0-2.5 kPa, with low, ideal,
  high and very high as enamel bands and the zone named on the face.
- Evapotranspiration: a Piche evaporimeter seen at eye level: the tube hangs
  from a brass wall bracket with its water resting on the paper disc, and a
  brass pointer reads the last 24 hours' ET off the etched scale (8 mm or
  0.3 in). The current rate moves to the readings on the right.
- Solar Energy: a brass wattmeter for the panels' output, 0 to the array's
  rating, with the battery as a brass-cased accumulator below it filled to
  its charge. The panel picture and its weather icon are gone.
- Solar Energy Flow: brass gauge housings joined by brass pipes, where the
  boxes were: PV into the inverter, the grid above, the battery below, and
  the Essential and Non-Essential circuits on the right. The Non-Essential
  gauge and its pipe appear only when the inverter reports both circuits
  (an EV charger, say); otherwise there is one Total Load gauge. Dashes run
  along each pipe the way the power moves, faster for more power, coloured
  by where it comes from as on the Flow Diagram: PV orange, the grid red,
  the battery green, the inverter blue. An idle gauge dims its lettering.
  (brassInstruments.js 1.5.1, cardsBundleNew.js 2.8.1.)
  An idle gauge stays solid, its figures in the soft ink, and each line of
  lettering is fitted to the gauge's face.
- Soil: the probe in turned brass with copper electrodes, its head a brass
  case with an enamel window whose lamp shows the moisture band's colour,
  and the moisture gauge a glass tube with brass caps.
- Earthquake card: a brass seismometer in place of the pulsing rings:
  magnitude 0-10 on the scale with the card's category colours beneath it,
  rings pulsing out from the centre in the quake's colour (the live part),
  the reading in a window with the category below, and a steel needle that
  swings to each new quake (straight there with Reduce Motion). The figures
  beside it are unchanged.
- The round dials' needles swing to each new reading, with a small
  overshoot, instead of jumping.
- The DivumWX favicon and Apple touch icon, the round emblem of the logo,
  replace the old ones (favicon.ico at 16-64 px, a new favicon.svg for sharp
  tabs, apple-touch-icon.png at 180 px), and the dashboard's pages now link
  them: the main page never did, so browsers showed the web server's own
  icon. Classic uses the same icons, shared with Brass, and its pages link
  them too.

- Soil card: the WH52's soil temperature shows with weewx-ecowittGateway, which
  names it soilmTemp<n> (beside soilMoist<n> and soilEC<n>); the card only
  looked for WeeWX's soilTemp<n>, so the temperature was missing. The card
  uses soilmTemp<n> whenever that is the field with a reading
  (cardsBundleNew.js 2.6.1); the extras database keeps soilmTemp1-8 (added at
  WeeWX's next start), converted like any temperature; and the report uses
  soilmTemp<n> for the highs, lows and chart when only it has had readings in
  the last 7 days. A soil_temp_field set in weewx.conf still decides.
- Battery card (cardsBundleNew.js 2.6.0): the battery outlines and positive
  terminals are brass. A low battery still shows its red level and "!", and
  a sensor that has gone quiet its dashed outline.
- The dashboard and the Climate Report show how much data the station holds
  on the title line, after the station's name and flag: "36 Years and 9
  Months of Climate Data", counted in whole months from the first record
  (archive.json's station_since) in the station's time zone, and worded in
  the dashboard's language. Hidden on phones, where there is no room.
  siteHeader.js 1.4.0, header.css (Brass 1.5.0, Classic 1.4.0); six new
  phrases in every language file.

## 4.0.2 — 29 December 2026

- The METAR window follows the dashboard's language: headings, labels, the
  guides, the sky description, compass point and report time (it was English
  only). modalMetar.html Brass 1.3.0, Classic 1.0.4; 44 new phrases in every
  language file.
- Analemma window (modalMeeusLive.html 1.2.1): nothing cut off at the bottom
  any more. The page measured itself once, before its figures and font were
  in, and came out short; it now measures again as its content changes,
  includes long figures in its width, and scrolls if the window is too short.
- The DivumWX logo sits in front of the station name in the header, on every
  page. At one or two cards per row (where the menu button appears) only its
  round emblem shows (new img/divumwxLogoRound.svg). siteHeader.js 1.3.0,
  header.css (Brass 1.4.0, Classic 1.3.0).
- The footer's WeeWX logo is redrawn to the real logo's proportions: a
  smaller "wee" above a taller, much bolder "WX", shown 50% larger (36px high). In Brass and
  Classic.
- The footer logo links to the DivumWX repository on GitHub, in Brass and
  Classic (Classic's index.html 3.2.5).

## 4.0.1 — 28 December 2026 (security updates)

### Climate report: every year in charts
- climate.html 1.2.0: under the Yearly report, one chart of each year's
  high, average and low temperature, from the first year of records to this
  one, in the unit chosen: the same figures as each year's ANNUAL row, with
  the band from low to high shaded and each point tinted on the report's
  temperature scale. A year with less than a full year of data (the first,
  the current one, or one with a gap) has hollow points; the year shown is
  marked, and clicking a year (or Enter on it) opens its report. It scrolls
  sideways on a phone. Classic shares the page.
- climate.html 1.3.0: three more charts of the same kind below it: degree
  days (HDD and CDD), precipitation (each year's total, as bars; a part year
  is pale) and wind (average and maximum), again the figures of each year's
  ANNUAL row, in the units chosen.
- A new phrase for the chart's note, in all 32 languages.
- Fix: a link with ?year= (such as climate.html?year=2025) opened this year
  instead whenever the page's text loaded before its data.

### Header: menu button only on narrow screens
- The header shows its links in full with three or more cards per row; the
  menu button (☰) only appears with one or two cards per row (it used to
  appear with three as well). On every page, in Brass and Classic:
  the dashboard's index.html (Classic's 3.2.4), header.js 1.0.2, siteHeader.js 1.2.2.

### New DivumWX logo
- img/divumwxLogo2.svg is the new DivumWX logo: a brass-bezelled window of
  enamel sky, with the sun rising under the open sky (divum, in Latin), and
  the name in Roman capitals with "Under the open sky" beneath. The footer
  shows it at twice the old size (48px high), in Brass and Classic.

### Security review
- Forecast keys no longer reach the log. When a forecast source failed, the
  error logged quoted the whole address it asked for, key and client secret
  included, and logs are often pasted into forum posts. Keys, tokens and
  passwords in addresses, and each source's own key and secret, are now
  shown as *** (bin/user/divumwx.py).
- The AuroraWatch UK source is fetched over HTTPS (it was plain HTTP).
- The installer no longer marks every web file executable: folders stay
  rwxrwxr-x (775), files are now rw-rw-r-- (664). It also skips links when
  setting permissions: chmod follows a link, so a link placed in the web
  folder could have changed the permissions of any file on the system while
  the installer ran as root.
- divumwx_meteoalarm.py 1.0.2: a warning's web link is made clickable only if
  it is a web (http/https) address.
- Bootstrap's style sheet (5.3.8) now ships with DivumWX as
  css/bootstrap.min.css (the official file, its source-map comment removed),
  and the 18 pages that loaded it from cdnjs use that copy: nothing outside
  the station can change how the pages look, and they no longer depend on
  cdnjs being reachable. Classic shares the file.
- The two web folders that had no "Nothing to see here" page to stop the
  web server listing their files, css/fonts/ and img/festivals/, now have one.
- kiosk.html (Brass 2.0.1, Classic 1.0.2): only the open modal's own page may
  resize the modal, as on the dashboard. barometer.html 1.3.1: ?mode= is
  matched only against the page's own modes.

### Housekeeping: stale cache numbers, logging, deprecated code
- Browsers now fetch the new copy of a changed file after an update. Pages ask
  for DivumWX's scripts and style sheets with a version number (?v=), and
  several asked for old ones: header.css (1.1.0, the file is 1.3.0),
  seasonalBackground.js and siteHeader.js on about 30 pages, so a browser could
  keep showing the old header or background until its cache was cleared.
  stationTime.js, forecast.js and divumwf.js now carry a number too. A new
  test (tests/test_cache_versions.py) fails if a page asks for a number that
  isn't the file's.
- bin/user/divumwx.py: the extras service logged straight to the system log,
  bypassing WeeWX's own log settings; it now logs through WeeWX like
  everything else (as user.divumwx.extras). The fallbacks for WeeWX 3 and 4
  are gone (DivumWX needs 5.2), as is an unused import.
- Removed jsondata/lookupWmoIcons.json: nothing used it (the debug pages only
  listed it). An update removes it from the web folder.
- cardsBundleNew.js (Brass 2.5.2, Classic 1.35.4): String.slice in place of the
  deprecated substr.

## 4.0.0 — 25 December 2026

DivumWX Brass and Enamel: the first 4.x release. It also brings the work
listed under 3.3.0 below, which was never released on its own. Moving from
3.x: see "DivumWX 4: moving from 3.x" in INSTALLATION_GUIDE.md.

### Installer
- An update package now removes DivumWX's old copies of retired root files
  next to weewx.conf (README.txt, license.txt, make_meteoalarm_icons.py), as
  a full install already did.
- The note about removed dashboard files no longer calls them "from an
  earlier release" only: after a change of style they are the other
  style's.

### Heatmaps: a Year list
- heatmaps.js 1.2.0 (heatmaps.html 1.0.3), and Classic's heatmaps.js 1.0.1
  (its heatmaps.html 1.0.3): beside Prev and Next, a list of the years the
  station has data for, newest first. Picking one shows the same month that
  year, or the nearest month with data (never one still to come); the list
  follows Prev and Next across the turn of a year.

### The version names the edition
- The footer reads "DivumWX Brass and Enamel ver 4.0.0" (index.html), or
  "DivumWX Classic ver 4.0.0" on Classic (Classic's index.html 3.2.3). So
  do the debug pages' headings (debug.html 1.0.4, Classic's 1.0.2) and the
  station information page (stationinfo.html 1.0.2), which both dashboards
  share: archive.json gives it the edition in meta.divumwx_style. Classic's
  DivumWF badge gives 4.0.0 (it still said 3.2.0; divumwf.html 1.0.15),
  and tools/check_version.py checks Classic's labels too.

### The barometer shows its works
- barometer.html 1.3.0, aneroidDial.js 1.1.0: a round window in the centre
  of the face shows the movement (the vacuum capsule, its spring, the lever
  to the jewelled arbor, the sector arm, the chain and the hairspring), and
  it moves with the needle: as pressure falls the capsule swells, the arm
  swings down and the hairspring unwinds. DivumWX and ANEROID are engraved
  on the movement's plate. The dial no longer shows the reading in figures:
  the panel beside it does. With Reduce Motion on, the needle and the works
  go straight to each new reading. The Aneroid Barometer card is unchanged.
  index.html, kiosk.html and modalMetar.html load aneroidDial.js as ?v=1.1.0.

### Redundant files removed
- Gone: README.txt (notes for a 3.x update), license.txt (an older copy of
  LICENSE, which stays; README.md now links LICENSE), build_card_bundle.py
  (it joined the separate card files cardsBundleNew.js replaced), the
  copies of three tests in bin/user/ (the ones in tests/ stay; bin/user's
  were never installed or run), and Brass's nearbymetar.html (only the
  expanded Current Conditions card opened it; Classic keeps its own).
  A station's old copies of README.txt and license.txt next to weewx.conf
  are removed on install (DIVUMWX_RETIRED_ROOT_FILES).
- The level-less MeteoAlarm icons, copies of the yellow ones, are gone: a
  warning with no level now shows meteoalarm_<symbol>_2.svg
  (cardsBundleNew.js 2.5.1, and 1.35.3 for Classic). The icon tool no
  longer writes them, or the unused info icons.
- js/d3.v3.min.js and js/iopctrl.js, which only Classic's METAR modal uses,
  are in divumwx-classic/ now, so Brass stations don't get them.
- make_meteoalarm_icons.py and its meteoalarm_icon_sources/ are in tools/:
  as a repo-root file it was copied next to weewx.conf on every install,
  and that copy is removed.

### Unused images removed from divumwx/img
- Neither dashboard uses them, and nothing else refers to them: flood.svg
  (the flood warnings use flood1 to flood4), manifest.json (no page links
  it), purpleair.svg, the empty tipper/ folder, and the five
  meteoalarm_info icons (the MeteoAlarm warnings use a symbol and a level).
  An install removes them from the site.

### DivumWX Classic: fact cards, and only the icons it uses
- Weather fact cards on Classic: as on Brass and Enamel they fill the last
  row of cards, chosen at random and chosen again every 30 minutes, with
  Meteocons icons (index.html 3.2.2). The fact cards are now their own
  file, cardFacts.js 1.3.0, shared by both dashboards: Classic names its
  icon folder in the script tag's data-icons. cardsBundleNew.js 2.5.0
  (Brass) no longer holds them; index.html and kiosk.html load it as
  ?v=2.5.0.
- Classic keeps only the Meteocons icons it uses: 98 of the 238 (the
  current conditions, forecast, METAR, meteogram, UV, moon and fact card
  icons). tests/test_classic_style.py checks every icon Classic names is
  there.

### DivumWX Classic: a choice of dashboard at install
- The installer's first question is the dashboard style: brass (DivumWX
  Brass and Enamel, the default) or classic (the 3.2.0 dashboard). The
  answer is kept in [DivumWXCards] style, and Enter keeps it on the next
  install. Switching removes the other style's files.
- The Classic dashboard is 3.2.0's divumwx/ as released, without the
  barometer page (barometer.html), the aneroid dial (aneroidDial.js), the
  Aneroid Barometer card or the Barometer menu link (index.html 3.2.1,
  navbar.html 1.6.1, cardsBundleNew.js 1.35.2). kiosk.html's bundle tag is
  brought up to date.
- No file is kept twice. The new divumwx-classic/ folder holds only
  Classic's own 267 files (the 25 that differ from Brass, and the Meteocons
  icons); divumwx-classic/classic.json lists them and the 429 files Classic
  takes from divumwx/, each with the SHA-256 it had in 3.2.0. Classic takes
  nothing else from divumwx/, so files added to Brass never reach it, and
  tests/test_classic_style.py fails if a Brass change alters a shared file.
- The rest of the release is shared. weewx.conf's card list keeps the
  brass names; with style = classic, divumwx_cards.py publishes the Classic
  ones (classic_card_list): Barometer, Humidity, Solar Radiation, UV Index
  and the anemometer and wind compass pairs, in the brass cards' places.
  The Aneroid Barometer card's place goes to the Barometer card.
- Update packages carry divumwx-classic/ too (tools/build_update.py), and
  apply only the files for the station's own style.
- New test: tests/test_classic_style.py.

### DivumWX Brass and Enamel
- The 4.x releases are branded DivumWX Brass and Enamel (page title and
  footer). The repository, the extension and the file names stay the same.
  `DIVUMWX_VERSION` is `4.0.0`, shown as 4.0.0. Includes everything
  listed for 3.3.0 below.

### Breaking: the arc gauge cards are removed (cardsBundleNew.js 2.0.0)
- `cardAnemometer`, `cardWindCompass`, `cardAnemometer2`,
  `cardWindCompass2`, `cardBarometer`, `cardHumidity`,
  `cardSolarRadiation` and `cardUvIndex` are gone, from `index.html` 4.0.0
  and `kiosk.html` 2.0.0 too. In their place: `cardWindInstrument`
  (mechanical sensor) or `cardWindPiezo` (piezo), `cardAneroid`,
  `cardHygrometer`, `cardPyranometer` and `cardUvMeter`.
- Upgrades: the installer swaps the cards in `[DivumWXCards]
  enabled_cards` in their places (`apply_brass_cards`). A list that still
  has the old names, as after an update package, is published in
  `archive.json` with the same swap (`brass_card_list` in
  `divumwx_cards.py`), so the right cards show either way.
- A first install has 7 mandatory cards, the wind card following the wind
  sensor question, and asks about `cardPyranometer` and `cardUvMeter`.
- The charts, heatmaps, records and live gauges pages choose what to show
  from the new cards.

### Clock, temperature, rain and piezo wind in brass (brassInstruments.js 1.0.0)
- `cardClockOutlook` 2.0.0: a regulator clock with its seconds on a dial of
  their own. The date, digital time and uptimes stay below it.
- `cardTemperature` 2.0.0: a wall thermometer with an enamel plate in both
  deg C and deg F, the chosen unit on the left, and the day's high and low
  marked in red and blue as on the dials.
- `cardIndoorTemp` 2.0.0: the same thermometer in a gabled case.
- `cardPiezoRain` 2.0.0: the sensor in turned brass over a glass measure.
- `cardTippingRain` 2.0.0: a copper funnel and a tipping bucket over the
  same measure. The bucket fills and tips with the rain rate, as before.
- `cardWindPiezo` 2.0.0: the sensor in turned brass, with an arrow at the
  wind's bearing beside the direction.
- Drops, bucket and wind move only for live rain and wind.
- The drawings are in `divumwx/brassInstruments.js`, loaded after
  `aneroidDial.js`, whose colours they use.
- `cardRainfall`, used only by the kiosk, is removed: the kiosk shows
  `cardTippingRain`.

### Sun & Moon (was Solar Dial), METAR pop-up and Live Gauges in brass (brassInstruments.js 1.1.0)
- `cardSolarDial` 2.1.0: the card's title is now Sun & Moon, and its
  dial is brass and enamel: 24 hours with noon at the top, the sky's day,
  twilight and night round it, the sun and the moon each on a pointer to
  the hour, and the time to sunset (or sunrise) at the centre. Both are
  always to be seen, even when both are down. (An arched design, tried
  first, showed nothing then.) The readouts beside it are unchanged. The
  card's id is unchanged, so saved card lists still work.
  New phrases "Sunset in" and "Sunrise in"; languages without them yet
  keep "Sun Set" and "Sun Rise".
- `modalMetar.html` 1.2.0: a brass thermometer, hygrometer, wind dial and
  compass, with the dew point as text. A calm or variable wind shows no
  needle. The wind scale's range steps up in a gale.
- `csGauges.js` 1.1.0, `csGauges.css` 1.1.0: every Live Gauge has a brass
  case, an enamel face (cream, or dark blue on the dark theme) and a
  blued-steel or silver needle, in place of chrome and carbon fibre.
- `constellations.html` 1.1.1, `astronomy.html` 1.2.1: the zodiac symbols
  are in the accent colour, not coloured emoji.
- `modalEarthquakeMap.html` 1.2.1: no request for a missing style sheet.

### Webcams live from first light to last light
- A `daylight` webcam shows its live image from first light to last light
  (civil twilight, the times on the Sun & Moon card) instead of sunrise to
  sunset: `cardWebcam.js` 1.3.0 and `modalWebcam.html` 1.2.0. `24hr`
  webcams are unchanged, and no setting needs changing.
- The timelapse records over the same hours. The year and all-time videos,
  with one frame a day, keep to sunrise to sunset so it is never a dark one.

### WS68, not WH68
- The Ecowitt Batteries card, the batteries page and the installer's
  battery question show the WS68 as the WS68. The gateway names its fields
  `wh68_*`, which were shown as "WH68", a sensor that doesn't exist.
  `wh68` in `battery_sensors` or `battery_names` still works.

### The Analemma card (was Geocentric)
- `cardGeocentric` 2.0.0: the sky-path chart is gone. The left of the
  card is the Skyfield page's analemma, drawn the same way from the same
  data (`sky.json`): the sun's bearing and altitude at local standard noon,
  week by week, with today's sun marked, on the theme's own colours. Until
  `sky.json` is written the card works the points out itself. The right
  shows the sun's passage: solar noon,
  noon altitude (and the year's range), declination and its trend, the
  equation of time, day length and its change since yesterday, solar
  longitude, and the next equinox or solstice. The card's id is unchanged,
  so saved card lists still work; it still opens the Live Meeus page.

### Every language up to date
- All 32 language files have every phrase: the Sun & Moon and Analemma
  cards' new ones, "Rain today", "Rain per hour" and "found in the live
  data" (missing from every language), and the Solar Energy Flow labels
  (PV Solar, Essential, From Grid and the rest), which only Bulgarian had
  translated. `tests/test_languages.py` checks that none is missing.

### The weather icons page shows names only
- brassIcons.html 1.1.0: each icon now shows just its name and file name.
  The descriptions of each drawing, the "same drawing as" notes, the
  forecast conditions and the group notes are gone, so the page no longer
  reads jsondata/wmo_icon_map.json.

### Copyright and licence notices
- Every DivumWX code file now says "Copyright (C) 2026 Ian Millard" and
  "GPLv3: see the LICENSE file": 51 that had no notice (the installer, the
  bin/user modules without one, the tests, the tools, the
  JSON templates, astro-nav.js and the "nothing to see here" pages).
  Left without one: other people's libraries (js/d3.v3.min.js,
  js/iopctrl.js, no longer used, and the
  WeeWX stand-ins in tests/stubs), the MeteoAlarm .geojson area files
  (data, which can't hold a comment) and the empty index.html files that
  stop folder listings.

### The weather icons page
- `brassIcons.html` 1.0.0: every Brass and Enamel icon (108), animated, in
  ten groups (sky, rain, snow, thunder, fog, severe weather, moon phases,
  wind, UV, instruments), each with its name, what it shows and, for the
  weather icons, the forecast conditions it stands for (from
  `wmo_icon_map.json`); icons that are the same drawing under more than
  one name say so. A switch shows the still versions. The dashboard
  footer's "Brass and Enamel Weather Icons" links to it, and so does
  Icons in the menu (`navbar.html` 1.8.0, after Astronomy). The menu item
  and the page title are in every language; the descriptions are in
  English.

### A click opens the modal again
- The cards no longer expand into a full-width row of the dashboard
  (DivumWX-3): a click on any card opens its modal, as before. The Windy
  card no longer stretches into a strip, and the menu's "Collapse all" is
  gone. The list of expanded cards kept in the browser is cleared.
  `index.html`, `navbar.html` 1.7.0, `header.css` 1.3.0, `cardsBundleNew.js`
  2.4.0 (every card's `data-open="expand"` and `data-expand-*` removed;
  `cardWindyRadar.js` 3.1.0), `debug.html` 1.0.3. The charts pages'
  `compact=1` mode, made for the expanded rows, is left in place.

### Sun & Moon: a countdown to the next event
- The centre of the Sun & Moon dial counts down, second by second (h:mm:ss),
  to whichever comes next of sunset, sunrise, moonset and moonrise, and
  moves on to the following one as each passes (`cardSolarDial.js` 2.2.0).
  New phrases "Moonset in" and "Moonrise in", in every language.
- A wider centre on the dial (`brassInstruments.js` 1.3.2), with the sun and
  moon riding a little further out to clear it. The words are fitted to it
  by their measured width; a long label goes onto two lines.
- SkyfieldLoopData 0.4.1 writes `almanac.sun.risings` and
  `almanac.sun.settings` (yesterday to tomorrow), as it does for the moon:
  `next_rising` and `next_setting` are today's, so by the evening they have
  all passed. Until WeeWX is restarted with it, the card takes tomorrow's
  sun times as today's a day on.

### Round instruments all one size
- The Wind, Barometer (aneroid), Pyranometer, UV Meter and Hygrometer dials
  are 167px across, as the Sun & Moon dial (were 148px).

### A sweep seconds hand on the clock
- `brassInstruments.js` 1.2.0: the Station Time card's clock has a long red
  sweep seconds hand on the main face, moving smoothly, in place of the
  small seconds dial at six o'clock, which was hard to read; the 6 is back
  on the face. Where the browser is asked for less motion it ticks once a
  second instead.

### Tidied
- The old copies of `index.html` and `divumwf.html` in the top folder are
  deleted. The site's own are in `divumwx/`.

### Brass and Enamel weather icons, in place of Meteocons
- 108 icons in `divumwx/brass/`, each in `live/` (animated) and `still/`
  (the same picture, not moving), drawn by `tools/build_brass_icons.py`.
- The rule: animated icons only where the reading is live (Current
  Conditions, Evapotranspiration, Solar Energy, Solar Power Flow, Nearby
  METAR); still ones in the Forecast card, the forecast pages, the
  meteogram and the weather fact cards. `tests/test_brass_icons.py`
  checks it, and that every icon a page can ask for exists.
- Live icons stand still for a visitor whose device asks for reduced motion.
- No contrast filters or shadows on the icons: one file reads on both themes.
- The forecast pages and `divumwf.html` took their icons from
  cdn.meteocons.com; they now come from the site itself.
- `jsondata/meteocons_wmo_map.json` is now `jsondata/wmo_icon_map.json`.
- Fixed: the meteogram asked for an icon that didn't exist for a
  thunderstorm with heavy hail (code 99).

## 3.3.0 — not released on its own: part of 4.0.0

### Weather fact cards: every row of cards complete
- `cardFacts.js` 1.2.0 (`cardsBundleNew.js` 1.42.0): seven more cards,
  fourteen in all (`#factCard8` to `#factCard14`): Fog, Hail, Frost,
  Hurricanes, Tornadoes, Pressure and Temperature, two facts each, 17 more
  phrases in all 32 language files. The random choice of cards is drawn
  again every 30 minutes (`index.html` fillLastRow, `FACT_REDRAW_MS`);
  between times the same cards stay. `index.html` loads
  `cardsBundleNew.js?v=1.42.0`.
- `cardFacts.js` 1.0.1 (`cardsBundleNew.js` 1.40.2): seven weather fact
  cards (`#factCard1` to `#factCard7` in `index.html`): Lightning, Rain,
  Snow, Wind, Clouds, Sunshine and Rainbows, each with its Meteocons icon
  and two facts that take turns day by day.
- They aren't cards to choose or arrange. The dashboard's new
  `fillLastRow()` (run with the grid's layout, on every change of width,
  cards shown or hidden, a card opened or closed, minimal mode) shows as
  many as the last row of cards is short of, none when it is already full
  or on a phone (one card a row), chosen at random on each page load
  (the same ones stay while the page is open). So every row is complete whatever the screen width. They come after
  every other card, can't be dragged, aren't kept in the saved card order,
  and have no charts.
- Longer translations get smaller type (down to 8.5px) until the fact fits.
- The Snow card's snowflake is drawn with D3 (`cardFacts.js` 1.1.0,
  `cardsBundleNew.js` 1.41.1) in place of the Meteocons icon: a stellar
  dendrite crystal, six tapered arms with side branches, twigs and plates
  at the tips around a ridged hexagonal centre, in an ice gradient with a
  blue edge for the light and dark themes. It is still, with no movement
  (`cardFacts.js` 1.1.1). `index.html` loads `cardsBundleNew.js?v=1.41.1`.
- 19 new phrases in all 32 language files; `tests/test_fact_cards.py`.

### Festival greetings in the alert bar
- `alertBar.js` 1.2.0 (`cardsBundleNew.js` 1.39.0): on the days of the
  year's festivals the alert bar shows a greeting in the festival's own
  colours, with its own icon (`divumwx/img/festivals/`), after any weather
  warnings:
  - New Year's Eve and New Year's Day (navy and gold, fireworks)
  - Chinese New Year, the eve and three days, with the year's animal (red
    and gold, lantern)
  - Holi, the day before to the day after (a band of Holi colours)
  - Easter Sunday and Monday (pale yellow and lilac, decorated egg), and
    Orthodox Easter in the years it falls on another day (red egg)
  - Passover, the eve and eight days (wine and gold, cup)
  - the first three days of Ramadan (night blue and gold, lantern)
  - Eid al-Fitr, three days, and Eid al-Adha, four days (green and gold,
    crescent and star)
  - Rosh Hashanah, the eve and two days (honey, apple)
  - Diwali, its five days (purple and marigold, diya)
  - Halloween (black and orange, pumpkin)
  - Hanukkah, the eve and eight days (blue and silver, menorah)
  - Thanksgiving (russet and gold, turkey): the fourth Thursday in
    November, or the second Monday in October for a station in Canada
    (archive.json `meta.country_code`)
  - Christmas, 1 December to Twelfth Night, 5 January, with Christmas
    Eve on the 24th (red and white, tree)
- Dates are the station's own (its time zone). Islamic dates follow the
  Umm al-Qura calendar and Hebrew dates the Hebrew calendar, both from the
  browser; local Islamic dates can be a day later, which the days shown
  cover. Chinese New Year (to 2040), Diwali (to 2038) and Holi (to 2036)
  come from tables.
- Greetings have no close button: each shows for all its days.
- `[DivumWXCards] festivals` switches them on and off: `on` (or not set)
  shows every one, `off` shows none, or a list shows only those, e.g.
  `festivals = christmas, newyear, easter, diwali, eidalfitr`. The names:
  newyear, chinesenewyear, holi, easter, orthodoxeaster, passover,
  ramadan, eidalfitr, eidaladha, roshhashanah, diwali, halloween,
  hanukkah, thanksgiving, christmas. Published as archive.json `meta.festivals`
  (`divumwx_cards.py`, `archive.json.tmpl`).
- The installer writes `festivals = on`, with a comment on how to turn
  it off or choose festivals, into `[DivumWXCards]` when it isn't there
  (`ensure_festivals_setting`, every run; an existing setting is kept).
  `tests/test_festivals.py` checks the setting, the names and the icons.
- `?festival=YYYY-MM-DD` in the dashboard's address shows that date's
  greetings, to see how they look.
- 39 new phrases in all 32 language files; Arabic and Urdu greetings read
  right to left.

### Wind Instrument card: cups seen from above
- `cardWindInstrument.js` 1.0.3 (`cardsBundleNew.js` 1.39.1): each cup is
  drawn as it looks from directly above, a half disc with a straight lip
  (its open mouth seen edge on), rather than a round cup. As on a real
  anemometer the rounded back leads the anticlockwise turn and the open
  mouth trails, the wind pushing into it. `index.html` loads
  `cardsBundleNew.js?v=1.39.1`.

### Aneroid Barometer card: reading window
- `aneroidDial.js` 1.0.3: the card's compact dial shows the current reading
  in a window below the centre, as on the Hygrometer, Pyranometer and UV
  Meter cards. It follows the 1 2 3 pressure shown and the dashboard's
  pressure unit. `index.html` and `barometer.html` load
  `aneroidDial.js?v=1.0.3`. The full-size dial on the Barometer page is
  unchanged.

### Pyranometer and UV Meter cards (new, beside the Solar Radiation and UV Index cards)
- `cardPyranometer` and `cardUvMeter` (`cardSunDials.js`, `cardsBundleNew.js`
  1.38.0): the Solar Radiation and UV Index cards as instrument dials, in
  the style of the Aneroid Barometer and Hygrometer (brass bezel, enamel
  face, a blued-steel needle that swings to each reading), engraved in
  English. Each has its card's colour bands under the scale, today's
  highest reading as a mark on the rim, and the reading in a window on the
  dial; beside it, its card's six figures.
  - Pyranometer: 0 to 1400 W/m², numbered every 200.
  - UV Meter: UV index 0 to 12, numbered every 1, with the risk levels
    engraved over their bands (LOW, MODERATE, HIGH, VERY HIGH, EXTREME, at
    the UV Index card's 3, 6, 8 and 10).
- Clicking opens the Solar & UV charts; minimal mode shows the reading.
- `install.py`: each dial follows its card (`DIVUMWX_COMPANION_CARDS`). It
  is added once, just after its card, when that card is on, on a new
  install or an upgrade, or on a later run once the card is turned on;
  removed by hand, it stays removed.
- `lang/*.conf`: "Pyranometer" and "UV Meter" in all 32.

### Hygrometer card (new, beside the Humidity card for now)
- `cardHygrometer` (`cardsBundleNew.js` 1.38.0): the humidity as a
  traditional dial hygrometer, in the style of the Aneroid Barometer card
  (brass bezel, enamel face, blued-steel needle that swings to each new
  reading), engraved in English like the barometer: 0 to 100 % in steps of
  1, numbered every 10, the zones **DRY**, **COMFORTABLE** and **HUMID**
  (the Humidity card's 30 % and 70 %) over a red, green and blue band,
  today's high and low marks, and the reading in a window on the dial.
- Beside it, the Humidity card's figures and the **wet bulb** temperature
  (loop.json's `wetbulbTemp`, in °C or °F): Wet Bulb, Max and Min with
  their times, Zone, Vapour P D, Evapo T and Trend. Clicking opens the
  Humidity card's charts; minimal mode shows the humidity and wet bulb.
- `lang/*.conf`: "Wet Bulb" and "Hygrometer" in all 32.
- The installer adds the card to `enabled_cards` once on an upgrade, as it
  did the Aneroid Barometer; a new install gets it with the automatic cards.

### Wind Instrument card (new, for a mechanical wind sensor)
- `cardWindInstrument` (`cardsBundleNew.js` 1.37.0): the Anemometer and Wind
  Compass in one card, in the style of the Aneroid Barometer card. A
  brass-bezelled compass dial with N (in red), E, S and W, a degree scale
  numbered every 30° and a faint compass rose; in its centre, a bird's-eye
  view of a **weather vane** that swings to the wind's bearing on a damped
  spring (it overshoots and settles, and wanders a little in gusts) and a
  **three-cup anemometer** that turns with the wind speed: about one turn a
  second at 5 m/s, at most four, easing between readings, flickering
  between the mean and the gust, and stopping in a calm. Nothing moves when
  the device asks for reduced motion, and the animation pauses while the
  card is off screen or the tab is hidden.
- For a **mechanical** wind sensor only, since spinning cups mean nothing for
  a piezo one: with `wind_sensor = both` it shows the mechanical sensor (the
  second set of wind fields), with `mechanical` the standard ones, and with
  `piezo` it is not added and stays hidden.
- Beside the dial: speed, gust, direction (compass point and degrees),
  Beaufort force and name, today's highest gust with its time, and today's
  wind run (miles with mph or knots, otherwise km). Clicking
  opens the same charts as the mechanical sensor's Wind Compass card;
  minimal mode shows the speed.
- `aneroidDial.js` 1.0.2 shares its colours (the card's dial matches the
  barometer's in light and dark). `lang/*.conf`: "Direction" in all 32.
- The installer adds the card to `enabled_cards` once, after the wind compass
  cards, when `wind_sensor` is `mechanical` or `both` (from the wind sensor
  answer, on a new install or an upgrade); removed by hand, it stays
  removed. With `piezo` it takes the card out.


### Piezo Wind card (new, for a piezo wind sensor)
- `cardWindPiezo` (`cardsBundleNew.js` 1.37.0): the Wind Instrument's
  counterpart for a piezo (ultrasonic) sensor such as the WS90. The Piezo
  Precipitation card's drawing of the sensor, without its gauge cylinder and
  scale and drawn larger to fill the picture, with the **wind's direction**
  (compass point and degrees) on its head where the rain total was. **Wind
  blows through the gap** between the head and the body, behind the spacer
  posts: streaks ending in a curl, as the Meteocons wind icon draws them
  (curling up and down in turn), whose speed, length and curls follow the wind speed (with a
  flicker between the mean and the gust), fewer as it drops, none in a
  calm. Still for reduced motion; paused off screen.
- For a **piezo** sensor only: shown for `wind_sensor` `piezo` or `both`
  (WeeWX's standard wind fields), hidden for `mechanical`. Beside the
  drawing, as on the Wind Instrument: speed, gust, direction, Beaufort force,
  today's highest gust and wind run; clicking opens the Wind Compass card's charts.
- The installer adds it once, after the wind compass cards (after the Wind
  Instrument with `both`), for `piezo` or `both`, and takes it out for
  `mechanical`; removed by hand, it stays removed.
### Forecast card: one day at a time, with a summary
- `cardForecast.js` 2.0.0 (`cardsBundleNew.js` 1.36.0). **1 2 3** in the
  title bar choose Today, Tomorrow and the day after (by name); the title
  says which day is shown, and the choice is kept in the browser.
- The standard 60:40 layout. The picture on the left: the day's weather
  icon and condition, high and low, then precipitation with its chance,
  wind direction and speed **with the gust**, the **Beaufort force** (icon,
  number and name, from the day's strongest mean wind), the day's **pressure range**
  (lowest to highest), and the UV index.
- A **summary of the day** on the right, written from the hourly forecast:
  the conditions (one line for the day, or morning, afternoon and
  evening), the temperatures and how they compare with the day before,
  how much precipitation and when, the wind on the Beaufort scale with its
  direction and gusts, whether the pressure is rising, falling or steady,
  and fog, frost or strong sun when they are likely. It is translated into
  all 32 languages (`lang/*.conf`), in the dashboard's units.
- Fixed: the card's chance of precipitation always showed 0% and its UV 0,
  because it read hourly fields the station does not fetch. The chance now
  comes from the daily forecast, and the UV from the daily `uv_index_max`,
  which `divumwx.py` 3.2.7 now asks Open-Meteo for (restart WeeWX; until
  the next forecast download the UV row is left out).
- Clicking the card still opens the 7-day forecast and meteogram.
