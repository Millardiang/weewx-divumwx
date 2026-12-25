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

## 3.2.0 — 16 December 2026

### Version 3.2.0
- `DIVUMWX_VERSION` is now `3.2.0` (release tag `ver.3.2.0`); the dashboard
  footer, the `divumwf.html` badge, the README title and the install guide
  say 3.2.0, and the guide's download links point at `ver.3.2.0`.
- A minor release: new, backward-compatible features and one fix since
  3.1.0, below: the barometer page, the Aneroid Barometer card, and the
  dashboard's dragged card order, which is now kept.
- **Run the full installer, not only the update package, to see the Aneroid
  Barometer card:** the installer adds it to `enabled_cards` (once, on an
  upgrade), and an update package never changes weewx.conf. Or add
  `cardAneroid` to `enabled_cards` under `[DivumWXCards]` by hand. Nothing
  else needs the installer; there are no new weewx.conf settings.

### Barometer page (new)
- `barometer.html`: a traditional aneroid barometer, drawn with D3 and
  updated live from `loop.json` at the station's loop interval. Brass bezel
  and enamel dial (a dark dial in the dark theme), the dashboard's pressure
  unit on the outer scale and inHg (or hPa, when the outer scale is inHg)
  inside it, the weather words Stormy, Rain, Change, Fair and Very Dry, a
  blued-steel needle (polished nickel on the dark dial, so it shows up
  against it), and red and blue marks for today's high and low. The dial
  is engraved in English, like the instrument, in every language.
- Switches between station pressure, sea level pressure and altimeter
  (buttons, or the values in the panel); the choice is remembered and can
  be linked to with `barometer.html?mode=pressure|barometer|altimeter`. For
  station pressure and altimeter the scale and words move with the
  difference from sea level, so the words still mean what they say.
  Where `loop.json` has no `altimeter`, it is worked out from station
  pressure and the station's elevation with WeeWX's own (aaASOS) formula.
- A brass set hand, kept in the browser. Tap the centre knob (or "Set hand
  to now") to set it to the current reading, or drag it round the dial by
  the hand or the bezel. It is one hand for all three modes, kept as a sea
  level pressure and shown in the other modes with today's difference
  applied, so it stays put when switching. The panel shows the change since
  it was set, or the difference from where it was dragged to.
- Panel: the three pressures, trend, today's high and low (for station
  pressure and altimeter, shown with today's difference from sea level
  applied, marked ≈), the set hand's change and the station's elevation.
- `navbar.html` 1.5.0: a Barometer link after Live Gauges.
- The panel beside the dial (mode buttons and descriptions, readings,
  set hand, note) is translated into all 32 languages: its labels are
  added to every `lang/*.conf`. Right-to-left languages (Arabic, Urdu)
  show their sentences right to left.

### Aneroid Barometer card (new, beside the Barometer card for now)
- `cardAneroid` (`cardsBundleNew.js` 1.35.0): the barometer page's aneroid
  dial on a card, with **1 2 3** in the title bar for station pressure, sea
  level pressure and altimeter; the title says which is shown and in what
  unit, and the choice is kept in the browser. Beside the dial: the reading,
  today's high and low (≈ for station pressure and altimeter, as on the
  page), the trend, and the brass set hand's change. The set hand is the
  one set on the barometer page. Clicking the card opens the barometer
  chart, as the Barometer card does; minimal mode shows the value.
  The dial is 148px across, leaving room around it, and carries no maker's
  name (the page's dial keeps it).
- The dial is drawn by a new shared file, `aneroidDial.js`, used by the card
  (a compact version, without the text too small to read at card size) and
  by `barometer.html` 1.2.0, which looks and works as before.
- The installer adds the card to `enabled_cards` once on an upgrade (as it
  did for the Windy radar); a new install gets it with the other automatic
  cards. The Barometer card stays until one of the two is chosen.

### Dashboard card order is kept
- The order cards are dragged into is now saved in the browser and put
  back on the next visit (the README has always said so, but the order was
  never saved: it reset at every reload). The clock and the station image
  stay fixed; an open card keeps its place among the closed ones; a card
  added later goes in after the card it follows by default; other open tabs
  of the dashboard follow a change.
- `navbar.html` 1.6.0: "Reset card order", shown on the dashboard while the
  order differs from the default, puts the cards back. Its labels are in
  all 32 `lang/*.conf` files.

## 3.1.0 — 14 December 2026

### Version 3.1.0
- `DIVUMWX_VERSION` is now `3.1.0` (release tag `ver.3.1.0`); the dashboard
  footer, the `divumwf.html` badge, the README title and the install guide
  say 3.1.0, and the guide's download links point at `ver.3.1.0`.
- A minor release: new, backward-compatible features and fixes since 3.0.0,
  below. The one removal, the LibreWXR radar, is undone on every station
  by both the full installer and the update package (its service entry,
  settings and files are removed; the radar card shows Windy), so nothing
  has to be changed by hand.
- **Run the full installer, not only the update package, to use the second
  wind sensor:** the installer asks "Wind sensor: mechanical, piezo, or
  both?" (once, on an upgrade), and an update package never changes
  weewx.conf. Without the answer the dashboard works as before, with one
  pair of wind cards and no sensor names in their titles.
- New, optional weewx.conf settings, all with working defaults:
  `[DivumWXCards] wind_sensor` and `public_hidden_cards`, and
  `[Timelapse] output_width` and `output_crf`.

### The METAR modal is wider and taller (cardsBundleNew.js 1.34.7, cardCurrent 1.2.1, charts.html 1.6.1, modalMetar.html 1.0.3)
- It opens up to 1,400 px wide (was 900) and with no fixed height: the
  page sizes the modal to its contents, up to 92% of the screen. The fixed
  height (600 or 700 px) also capped it, so it never grew to fit. Each
  section's cards stretch across the width.
- Less to scroll: on a 1440 x 900 screen 117 px (was 422); on a 1920 x 1080
  screen none.

### Wind direction arrows point at the wind's bearing (cardWindCompass 1.4.1, cardsBundleNew.js 1.34.6)
- Both arrows on the Direction cards (the current direction and the
  10-minute average, on both pairs of wind cards) now point outwards at the
  compass bearing the wind comes from, as the Live Gauges compass needle
  does. They sat on that bearing but pointed inwards, towards the centre.
- The forecast page's current-wind compass (divumwf.html 1.0.14) had the
  same fault and points outwards at the bearing too. The forecast pages'
  hourly wind badges (divumwf.js, locationforecast.html,
  stationforecast.html) already did.
- The METAR report's compass (modalMetar.html 1.0.3) points outwards at the
  bearing too, and shows WSW between 236 and 259 degrees (it said West).
  The Nearby METAR table's small arrows (nearbymetar.html 1.0.2) point at
  the bearing the wind comes from; they pointed where it blows to.

### "Precipitation" in place of "rain" in titles and labels (cardsBundleNew.js 1.34.5)
- English (en, en_US): card titles, charts, records, On This Day, the
  climate report, gauges, heatmaps and battery labels now say
  precipitation: Tipping Bucket Precipitation, Piezo Precipitation,
  Precipitation Rate, Precipitation Event, Total Precipitation,
  Precipitation & Precipitation Rate, PRECIPITATION (climate report) and so on.
- Unchanged: weather and forecast wording ("Light rain", "Rain showers",
  "Chance of rain", the nowcast, the barometer dial's RAIN), instrument
  names ("rain gauge"), and all field and variable names (rain, rainRate,
  p_rain ...).
- Where "Rain" / "RAIN" is shared with weather wording, measurement uses
  now take the keys `Precipitation` (already in every language file) and a
  new `PRECIPITATION` (in every file; other languages keep their own word).
- New English entries `Rain today` and `Rain per hour` (the gauges).

### The moon as it looks in the sky (cardMoonPhase 1.1.2, moonDisc.js 1.0.1, cardsBundleNew.js 1.34.4)
- Wherever the textured moon is drawn, its unlit part is now the colour of
  the background behind it (it was a translucent dark grey over the
  moon), so only the lit part shows, as in the sky: the Moon phase card,
  the Evapotranspiration card at night, the Celestial modal and the
  astronomy pages (moonDisc.js). Light and dark themes both; recoloured
  when the theme changes.
- moonDisc.js is loaded with a version (`?v=1.0.1`) so browsers fetch the
  new one.

### Timelapse: smaller videos, no stalls, resets after a restart (divumwx.py)
Reported and fixed by Alex (Belgium), with two additions.
- **Smaller frames.** Each frame is scaled to at most `output_width`
  (default 1280; never scaled up; 0 keeps the camera's size) and encoded
  at `output_crf` (default 28) with `-preset veryfast`. Full-size frames
  without a quality limit added 2-3 MB each; day.mp4 reached 1.5 GB.
  libx264 now picks the H.264 level itself: a fixed 3.0 (or 3.1) is too
  low for 1280x960 from a 4:3 camera.
- **Captures no longer stall WeeWX.** The ffmpeg encode and the join of
  the whole video ran in the main loop, taking seconds each interval, so
  MQTT and live data fell minutes behind. They run in a thread of their
  own; a tick while one is still running is skipped.
- **day / week / month / year reset after a restart.** A video left from
  an earlier period is now dated by its last change, so it is archived
  (day) or reset (week, month, year). It used to be taken as the current
  period's and kept growing.
- **Videos made with other settings are set aside.** Frames are joined
  without re-encoding, so a video can't mix frame sizes or encodings. A
  video from before this change, or from a camera of another size, or
  after `output_width` / `output_crf` / `output_fps` change, is kept as
  `<name>-before-<date>.mp4` and a new one started; otherwise the joined
  video would break, and alltime.mp4 never resets. The settings are
  recorded in `<name>.mp4.settings`.

### Live Gauges laid out like the dashboard (gauges.html 1.2.0)
- Gauge cards are now the dashboard's width (315 px, was about 250 px; the
  gauges scale up with them) and 4 px apart (was 16 px), up to 7 a row on a
  wide enough screen, one full-width column on a phone.
- A short last row is centred, and the Year at a Glance panel and the
  footer are as wide as the last row and centred under it, as on the
  dashboard (the calendar scrolls sideways when the panel is narrower).
  The footer is now a box like the dashboard's (it was plain text, so its
  width didn't show).
- Year at a Glance: its title, measure buttons, calendar, legend and
  summary are centred in the panel.
- The menu and title span the same width as the rows of gauges (the page
  was limited to 1,320 px).

### Footer as wide as the last row of cards
- The footer spans the last row of cards, centred under it, at any width:
  the grid's full width when that row is full. With one or two cards in the
  last row it's the compact footer (DivumWX version and visitor line).

### Up to 7 cards a row
- The dashboard grid now takes up to 7 cards a row on a screen wide enough
  for them (6 from about 1,915 px, 7 from about 2,230 px), 5 or fewer on
  narrower ones as before. The
  header and footer follow the grid's width.

### Incomplete rows of cards centred
- A row with fewer cards than the dashboard has columns (usually the last)
  is centred as a group, at any width, with cards hidden, opened or in
  minimal mode. The cards keep their places in the grid and are moved
  across with CSS `translate`, so dragging, opening and the card order are
  unchanged.

### Card pictures (cardsBundleNew.js 1.34.3)
- **Vapour Pressure Deficit (1.3.2):** the veins near the leaf tip are
  shortened to stay inside the leaf; they reached past its edge.
- **Evapotranspiration (1.4.1):** at night the moon is the Moon phase
  card's (the textured moon, shaded for its phase and tilted as seen) in
  place of the Meteocons moon. By day, the sun as before.
- **Moon phase (1.1.1):** its moon disc is shared as
  `window.DivumWXMoon.draw(parent, cx, cy, R, phasex, tiltDeg)`.

### Cards hidden from visitors on a public address
- Browsed from a public address, the dashboard now hides Indoor
  Temperature, Solar Energy, Solar Energy Flow and Windy Radar. On the
  station's own machine or local network (the same test as debug.html:
  localhost, 127.x, 10.x, 172.16-31.x, 192.168.x, 169.254.x, IPv6 local,
  .local/.lan/.home/.internal/.home.arpa names) every enabled card shows.
- `[DivumWXCards] public_hidden_cards` changes the list (card names,
  comma-separated); `public_hidden_cards = none` hides none. Published in
  archive.json as `meta.public_hidden_cards`.
- A browser on a public address shows every card once opted in with
  localStorage `divumwxShowAll` = `1` (as `divumwxDebug` for debug.html).
- Only the page hides them: their figures are still in loop.json and
  archive.json.

### Sensor Batteries: WH52 soil sensors (cardEcowittBatteries 1.3.1, batteries.html 1.2.1, cardsBundleNew.js 1.34.1)
- The gateway reports a WH52 (3-in-1 soil) as a soil channel, `wh51_ch<n>`.
  A channel with an EC reading (`soilEC<n>`) is now shown as WH52 #n,
  "Soil (3-in-1)", on the card and the detail page.
- In `battery_sensors`, `wh51_ch<n>` and `wh52_ch<n>` stand for each other
  (and `wh52` alone for channel 1), so a list written either way finds the
  sensor.
- The installer's detection lists such channels as WH52 #n.

### Sensor Batteries: sensors that send only a voltage (cardEcowittBatteries 1.3.0, batteries.html 1.2.0, cardsBundleNew.js 1.34.0)
- Some sensors come from the gateway with a voltage and no battery level or
  signal: an early WH40 (`wh40_volt` only) and WH51/WH52 soil channels
  (`wh51_ch1_volt` ...). The card and the detail page showed them as
  "No signal". They are now shown with their voltage, the battery filled
  from it (a 1.5 V cell: low below 1.2 V, amber below 1.3 V).
- `WS68` in `battery_sensors` now matches the gateway's fields, which call
  it `wh68` (`wh68_batt`, `wh68_sig`, `wh68_volt`). It was "No signal".
- The installer's sensor detection finds voltage-only WH40, WH51 and WH68
  sensors too, so a re-run offers them.
- The gateway reports a WH52 3-in-1 soil sensor as a WH51 channel
  (`wh51_ch<n>`): list it as `WH51 #<n>` and give it a name; `wh52` has no
  fields of its own.

### Second wind sensor: a second pair of wind cards (cardsBundleNew.js 1.33.0, cardAnemometer 1.5.0, cardWindCompass 1.4.0, charts-d3.html 1.6.0)
- The installer asks, with the rain question: "Wind sensor: mechanical
  (cups and vane), piezo, or both?" (default mechanical). An upgrade is
  asked once. The answer is kept as `[DivumWXCards] wind_sensor` and
  published in archive.json as `meta.wind_sensor`.
- **mechanical** or **piezo**: one sensor, in WeeWX's standard wind fields,
  shown by the Anemometer and Direction cards as before.
- **both**: the piezo sensor stays in the standard fields; the mechanical
  one is the second set, `windSpeed2`, `windGust2`, `windDir2`,
  `windDir10_2` and `daymaxwind2` (weewx-ecowittGateway 2.3.0's
  `field_map_extensions` for a WS68 on a second gateway). Two new cards,
  `cardAnemometer2` and `cardWindCompass2` (mounts `anemometer2Card34` and
  `compass2Card35`), show it, straight after the first pair.
- **Titles say which sensor**: "Anemometer · Piezo", "Direction | Windspeed
  · Mechanical" and so on. With no answer recorded (an install not yet
  re-run), the titles are as before. New phrases `Piezo`, `Mechanical` and
  `Mechanical Wind & Gust`, in every language file.
- Every run of the installer applies `wind_sensor` to `enabled_cards`, so
  changing it in weewx.conf and re-running the installer adds or removes
  the second pair. `DIVUMWX_CARD_TARGET_TOTAL` is now 33.
- **The second sensor's figures:** live readings from loop.json
  (`windSpeed2`, `windGust2`, `windDir2`, `windDir10_2`). DivumWX now
  registers their unit groups, so loop.json converts them like `windSpeed`
  (m/s) whatever unit system the driver sends. Its day's maximum gust and
  speed and its wind run are from DivumWX's extras database: new columns
  `windSpeed2`, `windGust2`, `windDir2` and `windrun2` (its wind run per
  archive interval, worked out as WeeWX does `windrun`), added to an
  existing extras database at start-up. archive.json has them in a new
  `wind2` block; until the database has a figure, the card's maximum gust
  is the gateway's `daymaxwind2`. The card's Beaufort figure is worked out
  from its own speed.
- **Its chart:** charts.json has `windSpeed2Hourly`, `windGust2Hourly`,
  `windSpeed2Max`, `windSpeed2Avg` and `windGust2Max` (only with
  `wind_sensor = both`); the second pair opens and expands into
  `charts-d3.html?type=wind2` ("Mechanical Wind & Gust", with Records).
- The second pair's minimal mode shows the speed sparkline; the direction
  card has no 24-hour scatter for it.
- For the gust maximum to be the interval's highest gust and the direction
  not averaged, weewx.conf needs the `[Accumulator]` entries from the
  second-gateway setup (`windGust2` max, `windDir2` and `windDir10_2` last).
- **Fixed: wind run on both wind cards.** archive.json's `wind_run` is in
  km (the report's METRICWX units), but the cards took it as miles: shown
  unconverted as "mi" with mph or knots, and multiplied by 1.609 as "km"
  otherwise. Now converted from km.
- Not changed: kiosk.html keeps its single wind pair.
- New test `tests/test_wind_sensor.py`.

### Soil card: the sensor numbers appear with more than one sensor (cardsBundleNew.js 1.32.0, cardSoil 1.4.0)
- **The cause:** the card puts a number for each sensor in its title bar,
  but only for the channels in `[DivumWXCards] soil_channels`, which had to
  be added to weewx.conf by hand. Without it the card knew of channel 1
  only, so a station with several WH51/WH52s saw no numbers.
- The installer now asks for the soil sensors' channels (and, with more
  than one, a name for each) when the Soil card is shown and
  `soil_channels` isn't set -- once, on upgrades too. The default is the
  channels reporting in loop.json now. A mistyped answer is asked again.
- The card also numbers any sensor reporting moisture in loop.json
  (`soilMoist<n>`) that `soil_channels` doesn't list, so the numbers appear
  straight away. Such a sensor's highs and lows are from the live readings,
  and the chart has its history once its channel is in `soil_channels`.
  A `soilTemp<n>` on its own (another kind of probe) doesn't count.

### Ecowitt WittCam HP10 as the webcam (divumwx_hp10.py 1.0.0)
- With the webcam card shown, the installer asks once: "Use an Ecowitt
  WittCam HP10 as the webcam?" Yes asks for the camera's local IP address
  (a pasted `http://.../capture` URL is accepted too; a mistyped address is
  asked again), tries the camera there and says whether it answered.
- The HP10 becomes webcam 1: `[DivumWXCards] webcam_image` and
  `[Timelapse] source_image` are set to `img/hp10.jpg`, and the webcam
  questions no longer ask for webcam 1's image path.
- New service `user.divumwx_hp10.HP10Service` (registered by the installer,
  idle unless `[DivumWXHP10] enable = true`) fetches
  `http://<camera-ip>/capture` every 60 seconds in its own thread and saves
  it to `img/hp10.jpg` in the web folder. Visitors' browsers can't reach a
  camera on the station's network; this way the webcam card, its larger
  view and the timelapse show it with no change to the card. Only whole
  JPEGs are saved (via a temporary file), so a failed fetch leaves the last
  picture in place; repeated failures are logged sparingly.
- `[DivumWXHP10]`: `enable`, `host`, `image`, `interval` (minimum 15 s),
  `timeout`, `site_root`. The uninstall helper removes it.
- Test a camera with `python3 bin/user/divumwx_hp10.py --host <ip>`.

### LibreWXR radar removed: the radar card is Windy only (cardsBundleNew.js 1.31.0, cardWindyRadar 3.0.0, radar.html 1.1.0)
- The LibreWXR radar source is gone. The Radar card, its strip on the
  dashboard and the menu's Radar page always show Windy
  (`modalWindyRadar.html`).
- Removed: `bin/user/divumwx_librewxr.py` (`LibreWXRService`),
  `bin/user/divumwx_places.tsv.gz`, `divumwx/modalLibreRadar.html`,
  `divumwx/js/leaflet-1.9.4/`, `divumwx/js/borders.json`,
  `tools/build_borders.py`, `tools/build_places.py`, and the tests
  `test_librewxr.py`, `test_radar_wind.py`, `test_places.py` and
  `test_install_radar.py`.
- The installer no longer asks "Radar card: windy or librewxr?" or for a
  CARTO key. On an upgrade it removes what LibreWXR left: the
  `user.divumwx_librewxr.LibreWXRService` entry in
  `[Engine][[Services]] data_services`, the `[DivumWXRadar]` section,
  `divumwx_librewxr.py` and `divumwx_places.tsv.gz` in `bin/user`, and
  `jsondata/radar.json`, `wind.json` and `places.json`. The old map pages
  and Leaflet are pruned like any other retired frontend file.
- The radar card is hidden in minimal mode again, like the other map
  cards (there is no nowcast to show).
- The LibreWXR-only phrases are removed from every language file.

## 3.0.0 — 6 December 2026

### Version 3.0.0
- The first full DivumWX-3 release. `DIVUMWX_VERSION` is now `3.0.0`
  (release tag `ver.3.0.0`); the dashboard footer, the `divumwf.html`
  badge (1.0.13), the README title and the install guide say 3.0.0, and
  the guide's download links point at `ver.3.0.0`.
- Everything in 3.0.0β below is part of this release.
- Moving from 2.x, or from a 3.0.0β install, needs the full installer
  (not an update package); see the install guide.

### Chart y-axes no longer go below zero (charts-d3.html 1.5.1)
- **The cause:** both chart renderers padded every axis by a tenth of the
  data's range each way, or by 1 when the data was flat. A dry day's
  rain, all zeros, got an axis from -1 to 1; a pollen-free day, a calm
  night's wind or a dark night's solar did the same, and a week, month or
  year view could pad below zero too.
- One `yDomainFor()` now sets the range for the 24-hour and the
  Week/Month/Year views alike. Rain, pollen, air quality, solar, UV,
  distance, lightning counts and any bar chart start at 0. Wind,
  humidity, VPD and greenhouse gases can still zoom in, but never below
  0. Temperature and pressure are padded both ways as before.
- Cloud cover keeps its fixed 0-100 axis, now in the Week/Month/Year
  views as well.

## 3.0.0β — 30 November 2026

### Version 3.0.0β
- Beta of the first DivumWX-3 release. `DIVUMWX_VERSION` is now
  `3.0.0-beta`, which is the release tag (`ver.3.0.0-beta`), what
  `weectl extension list` shows and what update packages are named by.
- Where people read it, a beta is shown with the Greek letter: 3.0.0β.
  New `version_label()` and `DIVUMWX_VERSION_LABEL` in
  `bin/user/divumwx_version.py` give that form (-alpha becomes α, -beta
  becomes β); `archive.json` publishes it as `meta.divumwx_version`, so
  the dashboard footer shows it. The `index.html` footer fallback, the
  `divumwf.html` badge (1.0.11), the README title, the install guide and
  this heading say 3.0.0β; the `index.html` header banner and the
  guide's download links use `3.0.0-beta`. `tools/check_version.py`
  knows both forms.
- Moving from 2.x needs the full installer once (not an update package),
  for the On This Day template in `weewx.conf`; see the install guide.
- Updated 30 November 2026 (still 3.0.0β) with the LibreWXR radar,
  minimal-mode sparklines and installer fixes below.
- Updated 2 December 2026 (still 3.0.0β): the radar's wind, in line with
  the standalone weewx-radar extension (next section).

### Radar wind within Open-Meteo's limits (cardsBundleNew.js 1.30.0, cardWindyRadar 2.8.0, modalLibreRadar.html 1.8.0, divumwx_librewxr.py 1.6.0)
- **The cause:** the map's wind is from Open-Meteo, whose free allowance
  (10000 calls a day, 5000 an hour, 600 a minute) is counted per internet
  address, each point of a multi-point request a call. The card, the strip
  and the larger map each asked for a 9 x 9 grid (81 calls) on every load
  and every pan to a new area. A few dozen loads used up the hour, and an
  evening's use the day. Then the map showed no wind, and the station
  sharing that address was refused too.
- **Wind off by default.** The larger map opens with Wind off. A visitor
  can turn it on, but that is never remembered: the map opens with wind
  off again next time, also when brought back with the Back button.
- **The card and the strip draw no model wind**, so they make no
  Open-Meteo calls and no longer credit it. The station's own wind, the
  arrow at the pin from `loop.json`, still shows.
- **The station fetches the wind, not the browsers.** `divumwx_librewxr.py`
  fetches a 13 x 13 grid over +-900 km round the station once an hour into
  `jsondata/wind.json`: 169 calls, about 4000 a day. The larger map draws
  from that file.
  - New `[DivumWXRadar]` keys, added by the installer: `wind_model` (true),
    `wind_model_every` (3600 s, minimum 900), `wind_model_grid` (13),
    `wind_model_km` (900).
  - `radar.json` carries the last fetch's status (`wind_model`). While it
    is there, browsers never ask Open-Meteo themselves: they would share,
    and use up, the station's allowance.
  - When the wind is missing, the key gives Open-Meteo's own reason, e.g.
    "station: Open-Meteo answered HTTP 429: Daily API request limit
    exceeded…", and the time of the next try. When that try works, an
    open map picks the wind up within a minute.
  - After a refusal the station waits as long as the limit lasts: 3 hours
    for the daily limit, 1 hour for the hourly, otherwise 15 minutes.
  - Without `wind_model` in `radar.json` (an older service, or
    `wind_model = false`), the larger map asks Open-Meteo for its view
    itself, as before. After an HTTP 429 it waits 30 minutes (3 hours for
    the daily limit), remembered across reloads.
- The wind key shows "station —" when `loop.json` has no wind, instead of
  leaving it out.
- `python3 bin/user/divumwx_librewxr.py --lat .. --lon .. --wind` tests the
  fetch on the station, printing Open-Meteo's answer or its reason.
- Fixed: Open-Meteo's errors were reported as "LibreWXR answered HTTP ...".
- Fixed: CARTO's label tiles were fetched for a moment before
  `places.json` arrived (larger map and card).
- New `tests/test_radar_wind.py`.
- `index.html` loads `cardsBundleNew.js?v=1.30.0`.

### Radar from LibreWXR (cardsBundleNew.js 1.29.0, cardWindyRadar 2.7.0)
- The radar card can use LibreWXR
  (https://github.com/JoshuaKimsey/LibreWXR, by Joshua Kimsey,
  AGPL-3.0-or-later; public server api.librewxr.net, CC BY 4.0) instead of
  Windy: radar from national weather services, a 60-minute nowcast,
  satellite, wind and warnings. Only LibreWXR's API is called; no LibreWXR
  code is included. Without a fresh `radar.json` the card is the Windy
  card as before; with one, Windy isn't loaded at all.
- The installer asks "Radar card: windy or librewxr?" (Enter keeps the
  current choice; windy on a fresh install) and, for LibreWXR, an optional
  CARTO basemaps key (a stored key is never shown; Enter keeps it). It
  warns when Pillow is missing and sets `[DivumWXRadar] enable`.
  New `tests/test_install_radar.py`.
- New `bin/user/divumwx_librewxr.py` 1.5.0 (`LibreWXRService`, registered
  by the installer): on its own thread it reads LibreWXR's radar and
  nowcast at the station (colour scheme 0: dBZ = (red & 127) - 32, the top
  bit marking snow; rain rate by Marshall-Palmer, Z = 200 R^1.6) and writes
  `jsondata/radar.json`: rain or snow now, minutes to rain or to dry, the
  peak, the nearest rain, and the map settings. Each new frame is read
  once; the last good reading is kept for 30 minutes if LibreWXR can't be
  reached. Needs Pillow. New `tests/test_librewxr.py`.
- `[DivumWXRadar]` settings: `enable`, `server` (the public server or your
  own LibreWXR), `poll_interval` (300 s), `rain_dbz` (15), `colour_scheme`
  (LibreWXR's 0-14, 2 Universal Blue), `carto_key`, `map_brightness` (1),
  `timeout`, `site_root`, `json_file`. Written by a full install, keeping
  any value already set; update packages leave `weewx.conf` alone.
- The map looks like Windy's, in both themes: a grey ground with CARTO's
  dark map over it (with `carto_key`: CARTO's raster tiles need a key
  since 25 September 2026), else OpenStreetMap greyed and inverted; white
  coastlines and country borders from Natural Earth (new
  `divumwx/js/borders.json`, 1:10m, public domain, built by new
  `tools/build_borders.py`); place names in Arial (below).
- Place names in the page's own font (Arial, not bold) instead of CARTO's
  blurry label images: the service writes `jsondata/places.json` once a
  day, the towns within 700 km of the station (all within 150 km, 5000+
  people to 350 km, 15000+ beyond), from new
  `bin/user/divumwx_places.tsv.gz` (GeoNames, CC BY 4.0, places of 2000+
  people; built by new `tools/build_places.py`). Larger towns are named
  from further out, about as densely as Windy, and a name that would crowd
  a larger one is left out. Without the file, CARTO's labels as before.
  New `tests/test_places.py`.
- Wind from Open-Meteo (open-meteo.com, CC BY 4.0; LibreWXR has no wind):
  10 m wind on a grid over the view, shown as Windy shows it -- a wash of
  Windy's speed colours under the radar, with white streaks moving with
  the wind, under the borders and names. On by default on the card, the
  strip and the larger map; animated only while shown.
- The station's own wind: an arrow through the pin in Windy's colours,
  with speed and gust in the visitor's units.
- The card: the radar and nowcast play once, with the map only (no
  timeline or credits line; the credits are in the card's hover tip).
  The strip adds the timeline and the credits; a click on it opens the
  larger map.
- New `divumwx/modalLibreRadar.html` 1.7.0, the larger map: layers Radar,
  Satellite, Wind, Motion, Storm cells, Lightning, Warnings and Coverage;
  LibreWXR's 15 colour schemes; a Map brightness slider; a timeline over
  the last two hours and the nowcast. Each layer has its own colours and a
  key with the values written on it (rain rate in mm/h or in/h; wind in
  the visitor's units, with the model's wind at the station beside the
  station's own). The Colours menu and Map slider are remembered in the
  visitor's browser, and the card follows them.
- New radar arrives by itself: the card, the larger map and the Radar
  page check LibreWXR's frame list every 2 minutes while they can be
  seen, at once when `radar.json` (read every minute) reports a newer
  frame, and when the page comes back into view; the larger map also
  refreshes its warnings and follows a new CARTO key or map brightness in
  `radar.json`.
- New Radar page in the menu (`divumwx/radar.html` 1.0.0, `navbar.html`
  1.4.0, after Forecasts): the larger map filling the page under the menu
  (`modalLibreRadar.html?page=1`), or the Windy map when LibreWXR isn't in
  use (the card's rule: `radar.json` with a frame under 45 minutes old).
  The menu's theme and units reach the map.
- Satellite (NOAA GMGSI via LibreWXR, about 5 km here) is fetched at the
  data's own resolution and enlarged smoothly, so clouds are soft rather
  than blocky.
- Warnings are coloured by their own level (yellow, amber or orange, red,
  or MeteoAlarm's awareness level), else by CAP severity as MeteoAlarm
  maps it (Moderate yellow, Severe orange, Extreme red); a warning at the
  station is shown in a box on the map.
- Minimal mode: the radar card shows the rain at the station (minutes to
  rain or to dry, the last and next hour as bars, the nearest rain) and
  stays shown, with its strip (`index.html`: `mm-radar-ready`).
- If the map library is missing from the site (`js/leaflet-1.9.4/` not
  copied), the card and the larger map say "Radar unavailable
  (js/leaflet-1.9.4/leaflet.js)" instead of staying blank.
- Translations: the radar card's and the larger map's words (layers,
  keys, timeline, warnings, status) in all 32 language files; the larger
  map loads `cardI18n.js` and follows the dashboard's language. Credits
  stay in English.
- Map library: Leaflet 1.9.4 (BSD-2), `divumwx/js/leaflet-1.9.4/`.

### Installer: the dashboard copy
- The copy of the dashboard files no longer stops at the first file or
  folder it can't write (which could leave new folders such as
  `js/leaflet-1.9.4/` missing while the pages that need them were
  updated): it copies everything else, then lists what failed, with the
  fix. It always says how many files it copied and where.
- Copied files get the install time instead of the release's dates, so
  WeeWX's FTP upload to a separate web host sends them (it sends only
  files changed since its last run).
- New `tests/test_install_frontend.py`.

### Minimal mode sparklines (minimalHero 1.5.0)
- A 24-hour sparkline under the range bar on the minimal cards, coloured
  like the bar: temperature, indoor temperature, anemometer (wind speed of
  every record; the bar is now today's wind speed range), wind direction
  (a scatter of every record's direction coloured by speed), barometer,
  rain (hourly bars; piezo rain from the extras database), solar, UV,
  humidity, lightning, greenhouse gases, VPD, evapotranspiration.
  `charts.json` is read only while minimal mode is on.
- `minimalHero.js`: spark kinds line / bars / scatter, `bar2` (a second
  range line), label and divider options; the hero figure is 40px (was
  54px), wrapped words 30px, units 14px.
- `divumwx.py`: `charts.json` gains `piezoHourly` (piezo rain per hour from
  the extras database) and `windDirScatter` / `windSpeedScatter` (every
  archive record); `almanac.json` gains `almanac.moon.risings` /
  `almanac.moon.settings` (yesterday to tomorrow).
- Solar Dial: a moon line under the sun's (rise to set while up, set to
  rise while down).
- New `tests/test_piezo_hourly.py`, `tests/test_wind_scatter.py`.

### Cloud history: saved, and drawn as a sky section
- DivumWX's extras database (`divumwx_extras.sdb`) now saves the cloud base
  and visibility beside cloud cover, every archive interval: `cloudbase`
  (above sea level; WeeWX's own value when the record has one, otherwise
  WeeWX's formula from outTemp and outHumidity) and `visibility` (from the
  nearest airport's METAR, `[WeatherAPI][[Metar]]`, while the report is
  under 2 hours old). Both columns are added to an existing extras
  database when WeeWX starts; history builds up from then on.
- `charts.json` gains cloud series from that database: the last 24 hours
  every 15 minutes, the last 7 days hourly, and every day.
- The Cloud & Visibility chart (`charts-d3.html` 1.5.0) is a sky section:
  time across, height up, cloud drawn at the cloud base as a soft mass,
  darker and deeper the more overcast, with the cloud base line; below it
  a strip of visibility in its categories. Every timeframe (24 hours,
  week, month, year, past years) and the visitor's units (m or ft; km,
  miles or NM). Its records show real visibility.
- Fixed: the chart and its records plotted lightning distance
  (`lightDist`) as "visibility".
- New `tests/test_cloud_history.py` (needs WeeWX).

### VPD and evapotranspiration card pictures
- The Vapour Pressure Deficit card's picture is a leaf giving off water
  vapour, drawn in D3: more and longer vapour trails as the air dries, and
  the leaf yellows above 1.2 kPa (`cardVapourPressureDeficit.js` 1.2.0).
  It replaces the 316 KB traced tree, so `cardsBundleNew.js` (1.15.3) is
  about 30% smaller (1,031 KB to 718 KB; 199 KB to 154 KB compressed).
- The Evapotranspiration card's picture is sun, plant and soil, with water
  rising from the soil and the leaves; more streams, and longer, the more
  ET in the last 24 hours (`cardEvapoTranspiration.js` 1.2.0). The value
  under it is still the current ET.
- The Evapotranspiration card's sun is the Meteocons sun, and between
  sunset and sunrise the Meteocons moon in its current phase (from
  almanac.json's sun altitude and moon phase; with no almanac, loop.json's
  isDay and a plain moon) (`cardEvapoTranspiration.js` 1.3.0,
  `cardsBundleNew.js` 1.15.4).

### WH51 batteries on the Sensor Batteries card
- WH51 soil moisture sensors that arrive as `soilMoistBatt<n>s` (battery
  level 0-5) and `soilMoistBatt<n>` (volts), as from the Ecowitt
  custom-server upload, now appear on the Sensor Batteries card and its
  expanded page (`cardEcowittBatteries.js` 1.2.0, `batteries.html` 1.1.0)
  as WH51 #n, showing the level and the voltage. Before, only the gateway
  driver's own names (`wh51_ch<n>_batt`) were recognised.
- The installer's sensor detection finds them too, in loop.json and in
  the database, so they go into `[DivumWXCards] battery_sensors`.
- A station that sends only the voltage isn't shown: Ecowitt gives no
  low-battery voltage for the WH51 to judge it by.
- New `tests/test_install_batteries.py` (needs WeeWX).

### Sunshine duration: accurate sun position
- `SunshineDuration` (in `divumwx.py`) works out the sun's height from
  the station's latitude and longitude with NOAA's solar position
  algorithm, within about 0.015° of a full ephemeris. The old formula was
  out by up to 0.66°: it put the winter sun too low and the summer sun too
  high, so the sunshine threshold was up to 12% wrong when the sun is low
  (too much sunshine counted in winter, too little in summer). It also
  dropped the seconds from the time, and ran `asin()` on a declination
  that was already an angle.
- The sunshine rule is unchanged: Olivieri's threshold, no sunshine with
  the sun 3° or less above the horizon. Its K coefficient (0.73) can now
  be set as `[SunshineDuration] coefficient` in `weewx.conf`, to tune it
  to a site against a sunshine recorder; most stations leave it out.
- The station position is read once at start-up instead of on every
  LOOP packet, and the deprecated `datetime.utcfromtimestamp()` is gone.
- New `tests/test_sunshine.py` (needs WeeWX).

### Boltek lightning only with a Boltek
- Saying no to "Is your lightning detector a Boltek?" (or not choosing a
  lightning card) no longer sets up Boltek lightning. Before, the
  installer always added `[BoltekLightning]`, the `boltek_binding` data
  binding and the `boltek_sqlite` database, and the service created
  `divumwx_boltek.sdb` and saved a row of empty readings every 5 minutes.
- `divumwx_boltek.py` 1.4.0: the service runs only when the dashboard
  shows the Boltek Lightning card (`[DivumWXCards] enabled_cards`), or
  with `[BoltekLightning] enable = true`; `enable = false` turns it off.
  Otherwise it logs that it isn't used, opens no database and writes no
  `boltek.json`. It saves no rows until it has read the detector's file,
  so a missing file leaves a gap instead of empty rows.
- On a station without a Boltek, the installer removes the
  `boltek_binding` and `boltek_sqlite` entries an earlier install added
  (only when unchanged), keeps `[BoltekLightning]` for later, and says
  where `divumwx_boltek.sdb` is if it exists, so it can be deleted.
- New `tests/test_install_boltek.py` (needs WeeWX) and more checks in
  `tests/test_boltek.py`.

### DivumWX-3
- The 3.x releases are branded DivumWX-3. The repository, the extension
  name (`divumwx`) and all file names stay the same.

### Expanding cards (experiment: Temperature card)
- On the dashboard (`index.html`), clicking the Temperature card no longer
  opens the modal. It expands into a full-width row of the grid as a
  single card: the Temperature card on the left at 1.5 times its size
  (scaled as a whole, so it keeps its proportions; `--card-expand-scale`
  in `index.html`), its chart on the right, one title bar right across
  (the card's title and live dot, then "Temperature Chart & Records" and
  a ×), one background and one outline, with no line between them. The
  cards after it close up the gap it leaves in its row.
- The chart side is the charts page in a new compact mode
  (`charts-d3.html?type=temperature&embed=1&compact=1`): the chart and its
  period buttons (smaller, so they are not clipped at the top) plus a
  Records button -- no notes or footer -- sized to fill the row's height,
  on the card's background in both themes.
- Records shows the 24hr, Week, Month, Year and All-time highs, lows and
  averages in the same space as the chart; any period button or the year
  list goes back to the chart.
- An expanded card stays expanded until it is closed, also after the page
  is refreshed (the open cards are kept in the browser's local storage,
  `divumwxExpandedCards`). Any number of cards can be expanded at once,
  and cards can still be dragged while rows are open.
- Clicking the card again or its × puts it back where it was, at its
  normal size; Escape closes the most recently expanded one. On phones
  the chart opens under the card at the card's normal size.
- The 24hr chart now angles its time labels when they would run into each
  other (narrow screens), as the other periods already did.
- Only the Temperature card does this for now (its link has
  `data-open="expand"` and `data-expand-url`); every other card, and the
  Temperature card on pages other than `index.html`, still opens the
  modal with the full charts page.
- Changed: `divumwx/index.html` (styles and code for expanding cards),
  `divumwx/cardsBundleNew.js` 1.5.0 (`cardTemperature.js` 1.3.0: the two
  link attributes), `divumwx/charts-d3.html` 1.2.0 (`compact=1`, Records view, angled 24hr
  labels, meteogram.js cache-buster `?v=1.1.0`).

### New: debug.html, the administrator's variable inspector
- `divumwx/debug.html` lists every value DivumWX reads, from every file in
  jsondata/ (with status, size, age and missing values), plus the map
  files, this browser's DivumWX settings and the page's environment. Filter
  by name or value (or `/regex/`), "Missing only", live loop.json, and
  "Download bundle" for a bug report. `debug.html?q=outTemp` and
  `?missing=1` open with that filter.
- Not linked from any page and marked noindex. It shows only on the machine
  itself or the local network; elsewhere it says "Nothing to see here"
  unless the browser has opted in with
  `localStorage.setItem('divumwxDebug', '1')` in the console.
- Follows the dashboard's theme (Dark when none is chosen), and lists the
  3.0.0 settings: expanded cards, soil sensor, forecast view and celestial
  sections. debug.html 1.0.1.

### Expanded Solar Power Flow card: no second flow diagram
- The Solar Power Flow card is itself the flow diagram, so expanded it now
  opens straight on the Solar chart, with the period buttons and Records,
  and no Flow Diagram button. The modal (on other pages) and the Solar
  Energy card keep the diagram. New charts-d3.html option `flow=0`
  (charts-d3.html 1.4.2, cardSolarEnergyFlow.js 1.1.1, cardsBundleNew.js
  1.15.1).

### Dark by default; one moon in the expanded Moon card; cyan rain charts
- Dark is now the default theme: a visitor who hasn't chosen one (in the
  menu's theme button) gets Dark rather than Auto, on the dashboard and on
  every page and modal. A choice already made is kept.
- The Moon card, expanded, no longer shows a second moon: the expanded
  section's Current Phase panel is left out when it is opened from the Moon
  card (it stays when the section is reached from the Solar Dial card, and
  in the full modal). modalCelestial.html 1.2.0.
- Tipping and Piezo Rain charts are drawn in cyan, not gold: the rain
  columns and totals in cyan, the hourly rate line in a paler cyan (a deeper
  one in Light). charts-d3.html 1.4.1.

### Windy strip opens the larger map; Soil card switches between sensors
- A second click on the Windy strip opens the larger, live Windy map in the
  modal (with its Radar / Satellite / Rain & thunder / Wind / Temperature
  buttons). The strip itself is now look-only, and its pin stays put; the
  strip's x, Escape or "Collapse all" put the card back in the grid.
  cardWindyRadar.js 1.2.0.
- The Soil card takes any number of WH52s (up to 8). Set
  `[DivumWXCards] soil_channels = 1, 2` (and, if you like,
  `soil_names = Vegetable bed, Lawn`) in weewx.conf; with more than one,
  their channel numbers sit in the card's title bar -- click one to show that
  sensor. The choice is remembered in the browser, the title shows the
  sensor's name (or its channel), and an expanded Soil card's chart and
  Records follow the sensor chosen. `soil_channel = n` still works for one.
  Until any sensor reports, each shows its own sample data; after that a
  sensor with nothing to show says No Data.
- archive.json: `meta.soil` is now `{"sensors": [...]}` and `soil` is keyed
  by channel; charts.json names the soil series `<name>_ch<channel>`, and
  charts-d3.html (1.4.0) reads the one asked for with `?ch=N`.
- cardSoil.js 1.2.0, cardsBundleNew.js 1.15.0; new string "Channel" in all
  32 languages.

### Windy card stretches into a strip
- Clicking the Windy Radar card on the dashboard no longer opens the modal:
  the card itself stretches right across the grid into a strip, at the
  expanded rows' height (300 px on phones), under one title bar with a
  close button. In the strip the map is live -- it can be dragged, zoomed
  and played again with Windy's own controls. The radar plays through once,
  as on the card, then stops on a still map; the amber pin marks the
  station for a few seconds and then fades, as the map may be moved. The map is reloaded at the strip's size (and when the strip
  is resized), so Windy centres it on the station.
- The strip behaves like the other expanded cards: it stays open after a
  refresh until it is closed (its x, Escape or Collapse all), and sits with
  them at the top of the grid. Closing it gives the card back, look-only,
  in its place. Other pages still open the Windy modal.
- `index.html`: a card link with `data-expand-mode="strip"` is stretched
  into the row itself rather than shown beside a page, and is told so by a
  `divumwx:cardexpand` event.
- Changed: `divumwx/cardsBundleNew.js` 1.14.1 (`cardWindyRadar.js` 1.1.1),
  `divumwx/index.html`.

### New card: Soil (Ecowitt WH52)
- A new optional card for the Ecowitt WH52 3-in-1 soil sensor: soil
  moisture, soil temperature and electrical conductivity (EC).
  - Left: a cross-section of soil with the sensor in it. The soil is drawn
    darker the wetter it is, with water drops to match; the moisture is
    shown large and on a gauge, with a general guide (Very dry under 15%,
    Dry, Moist from 30%, Wet from 60%, Saturated from 80%), and the soil
    temperature at the probe's tip.
  - Right: moisture with its guide, today's highest and lowest moisture,
    soil temperature and today's highs and lows, EC (uS/cm) and today's
    highs and lows. The title takes the spot's name when one is set.
  - It expands like the other cards into a soil chart (new chart type
    `charts-d3.html?type=soil`: daily wettest and driest, and over 24 hours
    the moisture with the soil temperature) with Records (wettest, driest,
    warmest, coldest). On other pages the chart opens in the modal.
- Which fields it reads: by default `soilMoist1`, `soilTemp1` and
  `soilEC1`. In weewx.conf `[DivumWXCards]`:
  `soil_channel = 2` uses `soilMoist2` / `soilTemp2` / `soilEC2`;
  `soil_moisture_field`, `soil_temp_field` and `soil_ec_field` name the
  fields outright when the driver's field map uses others; `soil_name`
  names the spot ("Vegetable bed"). Published as archive.json
  `meta.soil`, with today's figures in a new `soil` section; charts.json
  gains `soilMoistMax`, `soilMoistMin`, `soilMoistHourly`, `soilTempMax`,
  `soilTempMin`, `soilTempHourly`, `soilECMax` and `soilECHourly`. A field
  that is not in its database is simply left empty.
- Where the figures are kept: WeeWX's main archive is never changed. The
  columns it lacks go in DivumWX's extras database (`divumwx_extras.sdb`,
  `user.divumwx.schema`): `soilEC1`-`soilEC8` (EC, uS/cm, new unit group
  `group_conductivity`), and `soilMoist5`-`soilMoist8` and
  `soilTemp5`-`soilTemp8` for channels 5 to 8. The extras service adds them
  to an existing extras database when WeeWX starts, and saves them from
  the loop packets from then on. The card reads each field from the
  database that has it: these from the extras database, `soilMoist1`-`4`
  and `soilTemp1`-`4` (and any other named field) from the main archive.
- The installer offers it with the other optional cards (and once on an
  upgrade); the Sensor Batteries card and page know the WH52.
- Sample data: until there are any soil figures at all (no WH52 yet, or
  its fields not found), the card shows sample figures, titled
  "Soil · Sample data" with an amber status dot, the moisture changing
  through the day so the drawing can be seen at different moistures; its
  chart and Records likewise use two years of sample figures, marked
  "Sample data". Real figures replace them as soon as there are any.
- New: `cardSoil.js` 1.0.0 in `divumwx/cardsBundleNew.js` 1.13.0. Changed:
  `divumwx/index.html` (the card, `soilCard33`), `divumwx/charts-d3.html`,
  `divumwx/heatmaps.js`, `divumwx/records.html`, `divumwx/batteries.html`,
  `bin/user/divumwx.py` (the extras schema), `bin/user/divumwx_cards.py`,
  `install.py`,
  `skins/DivumWX/jsondata/archive.json.tmpl` and `charts.json.tmpl`, and
  all 32 `lang/*.conf` files (13 new strings).

### Indoor Temperature card: room for three figures
- The thermometer's scale now starts a little below the top of the tube,
  so its top label stays clear of the roof, also with three figures (°F in
  a hot summer).
- The scale's labels are whole numbers (they could show 36.0, 38.0, ...),
  and the reading in the bulb drops its decimal from 100 up, so it fits.
- Changed: `divumwx/cardsBundleNew.js` 1.12.1 (`cardIndoorTemp.js` 1.2.1),
  `divumwx/index.html`.

### Lightning card laid out as the Boltek card
- The expanded Lightning card now has the Boltek card's layout: Chart,
  Records and Live Network along the top, with the period buttons (24hr,
  Week, Month, Year, past years) under Chart only. Live Network is the live
  strike map that was the Live Map button.
- Changed: `divumwx/charts-d3.html`, and all 32 `lang/*.conf` files
  (Chart, Live Network).

### "Collapse all" in the menu
- While any card is expanded, the dashboard's menu has a "Collapse all"
  item (after Kiosk, and in the narrow-screen menu) that closes every
  expanded card at once and scrolls back to the top. It is hidden when no
  card is expanded, and on every other page.
- Changed: `divumwx/navbar.html` 1.2.0, `divumwx/header.css` 1.1.0,
  `divumwx/index.html`, and all 32 `lang/*.conf` files (2 new strings).

### Expanded cards together at the top of the grid
- Expanded cards now always come first in the grid, one after another in
  the order they were opened, with all the closed cards after them, so
  there is never a closed card between two expanded ones. A closed card
  goes back to its own place among the closed cards (a hidden slot keeps
  it). The order survives a page refresh.
- Dragging a closed card can no longer drop it among the expanded rows.
- The charts and forecast pages follow the dashboard's light or dark theme
  when shown in its modal or an expanded row (they could differ when no
  theme had been chosen yet), and set their colour scheme themselves.
- Changed: `divumwx/index.html`, `divumwx/charts-d3.html`,
  `divumwx/stationforecast.html`.

### Boltek Lightning card expands
- The Boltek Lightning card now expands too (it still opened the modal):
  `modalBoltekLightning.html?compact=1`, one view at a time with Strike Map,
  Chart, Records and Live Network buttons, each filling the row; the map's
  range buttons and Replay, and the chart's period buttons, sit above it.
  The live readings strip and notes are left out (the card shows them).
  The view chosen is remembered, as in the modal (`boltekModalView`).
- The live strike map's buttons are smaller in an expanded row
  (`js/lightningLive.js` 1.0.6).
- Changed: `divumwx/cardsBundleNew.js` 1.12.0 (`cardBoltekLightning.js`
  1.2.0), `divumwx/index.html`, `divumwx/modalBoltekLightning.html` 1.4.0,
  `divumwx/js/lightningLive.js` 1.0.6, `divumwx/charts-d3.html` (its
  reference).

### Twelve more cards expand
- Chart cards, each with its chart, period buttons and Records: Pollen,
  Greenhouse Gas, Air Quality, and Lightning, which also has a Live Map
  button (the live strike map, fitted to the row; the view chosen is
  remembered as in the modal).
- Vapour Pressure Deficit and Evapotranspiration now have charts of their
  own (they opened the general Records page): new chart types
  `charts-d3.html?type=vpd` (daily high, low and average, hourly VPD, in
  kPa) and `?type=et` (daily and hourly totals), with Records. Their modals
  are unchanged.
  - `charts.json`: the VPD series are now in kPa to 2 places
    (`.kPa.round(2)`); they were in the report's pressure unit rounded to
    whole numbers (so hPa, or inHg on US stations), which also put wrong
    figures on the Records page, where they are labelled kPa. New
    `etDay` and `etHour` series (daily and hourly ET totals).
- Earth Daylight: the world daylight map at the row's height, with its
  controls and readings beside it (`modalDaylightMap.html?compact=1`).
- Current Moonphase and Solar Dial: the celestial page one section at a
  time, with The Moon / Geomagnetic Activity & Aurora / Meteor Showers
  buttons (`modalCelestial.html?compact=1&section=...`); the Moon card
  opens on the Moon, the Solar Dial on Geomagnetic Activity & Aurora, and
  each remembers its last section. The guide and credit cards are left out.
- Geocentric: the Meeus page with Chart (the Sun and Moon tracks) and
  Calculations (the figures) buttons, each scaled to fit
  (`modalMeeusLive.html?compact=1`).
- Earthquakes: the map at the row's height with the recent earthquakes
  beside it, scrolling (`modalEarthquakeMap.html?compact=1`).
- Batteries: the card can now be clicked. It opens a new page,
  `batteries.html`, with a tile per Ecowitt sensor: its battery drawn to
  its level (and voltage where reported), state, signal strength and name,
  low ones outlined in red, and a count of sensors, low ones and any not
  heard. On other pages it opens in the modal.
- Pages shown in an expanded row now set a colour scheme that matches the
  dashboard's theme (otherwise the browser draws an opaque backdrop
  behind them in dark mode).
- New: `divumwx/batteries.html` 1.0.0. Changed:
  `divumwx/cardsBundleNew.js` 1.11.0 (the twelve cards, minor version
  bumps), `divumwx/index.html`, `divumwx/charts-d3.html` (vpd and et types,
  Live Map button), `divumwx/js/lightningLive.js` 1.0.5,
  `divumwx/modalDaylightMap.html` 2.1.0, `divumwx/modalCelestial.html`
  1.1.0, `divumwx/modalMeeusLive.html` 1.1.0,
  `divumwx/modalEarthquakeMap.html` 1.2.0,
  `skins/DivumWX/jsondata/charts.json.tmpl`, and all 32 `lang/*.conf`
  files (5 new strings).

### Solar Radiation, Solar Energy, Solar Power Flow, UV Index and Humidity cards expand
- Solar Radiation and UV Index expand with the Solar & UV chart, its
  period buttons and Records.
- Solar Energy and Solar Power Flow expand with the power flow diagram,
  fitted to the row: a Flow Diagram button leads the period buttons, which
  (and Records) switch to the Solar & UV chart. The view last chosen is
  remembered, as in the modal (`solarModalView`).
- Humidity expands with a new humidity chart (`charts-d3.html?type=humidity`):
  daily highest and lowest humidity, and over 24 hours the humidity with
  the dew point on the right axis; Records give the highest and lowest
  humidity and the highest dew point. Its modal (temperature and humidity)
  is unchanged.
- Changed: `divumwx/cardsBundleNew.js` 1.10.0 (`cardSolarRadiation.js`,
  `cardUvIndex.js`, `cardHumidity.js` 1.2.0, `cardSolarEnergy.js` 1.1.0,
  `cardSolarEnergyFlow.js` 1.1.0), `divumwx/index.html`,
  `divumwx/charts-d3.html` (compact flow view, humidity type), and all 32
  `lang/*.conf` files (1 new string).

### Anemometer, Direction, Barometer, Piezo Rain and Tipping Rain cards expand
- These five cards now expand on the dashboard like the Temperature card,
  each with its chart, the period buttons and a Records button:
  Anemometer (wind and gust), Barometer, Tipping Rain (rain and rain rate)
  and Piezo Rain. On other pages they still open the modal.
- Direction | Windspeed expands into the wind rose instead (titled Wind
  Rose): the wind speed and wind gust roses side by side at the row's
  height, each with its speed bands beside it, and the highest speed, gust
  and prevailing direction for the day, week, month, year and all time.
  Week, Month and Year choose the roses' period. Its modal is unchanged.
- The Piezo Rain card's charts now show the piezo gauge: a new chart type
  `charts-d3.html?type=piezo` from the `prain`, `prainHourly` and
  `prainRateHourly` series, with its own Records. Where charts.json has no
  piezo figures it shows the main gauge's rain, as the card does (right on
  a piezo-only station). Before, it always showed the tipping gauge.
- Changed: `divumwx/cardsBundleNew.js` 1.9.0 (`cardAnemometer.js`,
  `cardWindCompass.js`, `cardBarometer.js`, `cardPiezoRain.js`,
  `cardTippingRain.js` 1.2.0), `divumwx/index.html` (an expanded row can
  have its own title: `data-expand-title-key`), `divumwx/charts-d3.html`
  (piezo type, compact wind rose).

### Forecast and Indoor Temperature cards expand; battery card last
- The Forecast card now expands into a full-width row
  (`stationforecast.html?embed=1&compact=1`) with three buttons:
  - Daily: the seven day cards, each with its icon, conditions, high and
    low, chance of rain and strongest wind. Clicking a day opens its hours.
  - Hourly: the chosen day's hours (weather and temperature track, rain,
    gust badges), with a list to pick the day.
  - Meteogram: the meteogram, with its forecast model and 3 / 5 / 7 day
    choices on one line, fitted to the row's height (its key is left out;
    the tooltip names everything).
  The view last chosen is remembered (`divumwxForecastView`). On other
  pages the card still opens the full forecast page in the modal.
- The Indoor Temperature card can now be clicked. On the dashboard it
  expands like the Temperature card, with an indoor temperature and
  humidity chart (24hr, Week, Month, Year, past years) and a Records
  button; on other pages the same chart opens in the modal. New chart type
  `charts-d3.html?type=indoor`, from new `charts.json` series `inTempMax`,
  `inTempMin`, `inTempAvg`, `inTempHourly` and `inHumidHourly` (empty when
  the station has no indoor sensor).
- The Ecowitt battery card is now the last card on the dashboard.
- The meteogram scales its spacing to the height it is given (unchanged
  at full size), and an expanded card's page no longer resizes the
  dashboard's modal.
- Changed: `divumwx/cardsBundleNew.js` 1.8.0 (`cardForecast.js` 1.1.0,
  `cardIndoorTemp.js` 1.2.0), `divumwx/index.html`,
  `divumwx/stationforecast.html` 1.2.0, `divumwx/meteogram.js` 1.2.0,
  `divumwx/charts-d3.html` 1.3.0, `skins/DivumWX/jsondata/charts.json.tmpl`,
  and all 32 `lang/*.conf` files (3 new strings).

### Nearby METAR (Current Conditions card)
- The Current Conditions card now expands into a full-width row
  (`nearbymetar.html?embed=1&compact=1`) instead of opening the Nearby
  METAR modal. On pages other than `index.html` it still opens
  `modalMetar.html` in the modal, unchanged.
- Three panels:
  - Airport: ICAO code with its flight category (VFR, MVFR, IFR, LIFR in
    the usual colours), name, distance and direction from the station, an
    icon and description of the weather (present weather first, then
    cloud cover; day or night icon by the sun there), and the report time
    with its age (shown in a warm colour once it is over two hours old).
  - Airport beside your station: temperature, dew point, humidity, wind
    (with an arrow and compass point, or Variable / Calm), gust and
    pressure, with the station's difference from the airport (warmer,
    windier, higher in a warm colour, lower in a cool one).
  - Cloud layers: a small D3 chart of each reported layer at its base,
    as wide as the sky it covers (FEW, SCT, BKN, OVC), in feet for ICAO
    and US units and metres otherwise; the visibility; and the raw METAR.
- All values follow the dashboard's unit choice, and the page refreshes
  every minute. The station's figures come from `jsondata/archive.json`,
  converted from its own units; the airport's from `jsondata/me.txt`.
- New: `divumwx/nearbymetar.html` 1.0.0. Changed: `divumwx/cardsBundleNew.js`
  1.7.0 (`cardCurrent.js` 1.2.0), `divumwx/index.html`, and all 32
  `lang/*.conf` files (new strings; existing translations are reused
  where they already existed).

### Site Information (Clock & Outlook card)
- The Clock & Outlook card now expands, like the Temperature card, into a
  full-width row with the station's site information
  (`stationinfo.html?embed=1&compact=1`) instead of opening the Climate
  Summary in a modal. On pages other than `index.html` it opens the same
  page in the modal. The Climate Summary itself is unchanged.
- The row shows a globe turned to the station (drag to turn it,
  double-click to put the station back in front) with today's night side
  shaded and updated every minute, and three panels:
  - Location: place, latitude and longitude (degrees, minutes and seconds
    and decimal), elevation in metres and feet, time zone and its UTC
    offset, and the Maidenhead grid locator.
  - Station: hardware, recording since, record length, how often the live
    data updates, the forecast model, station uptime (ticking) and the
    station's website when `station_url` is set.
  - Software: DivumWX, WeeWX, Python, operating system, server uptime
    (ticking) and the dashboard's language.
- Everything comes from `jsondata/archive.json` (from weewx.conf); the
  globe uses the bundled `jsondata/countries-110m.json`. It follows the
  dashboard's light or dark theme.
- The clock stays a fixed card (not draggable) after it has been expanded
  and closed. Expanding cards now say "Click to expand …" / "Click to
  close …" in their hover tip.
- New: `divumwx/stationinfo.html` 1.0.0. Changed: `divumwx/cardsBundleNew.js`
  1.6.0 (`cardClockOutlook.js` 1.1.0), `divumwx/index.html`, and all 32
  `lang/*.conf` files (19 new strings).

### Seasonal background: meteorological or astronomical seasons
- When the page background is seasonal, the installer now asks
  "Seasons": **meteorological** (whole months, Dec-Feb winter and so on;
  the default, as before) or **astronomical** (spring from the March
  equinox, summer from the June solstice, autumn from the September
  equinox, winter from the December solstice). Stored as `[DivumWXCards]
  season_type`; on an upgrade Enter keeps the current answer, and with a
  solid background it isn't asked.
- `seasonalBackground.js` 1.1.0 works out the moment of each equinox and
  solstice for the year (Meeus, *Astronomical Algorithms* ch. 27, within
  a minute of the published times) and changes the photo then. Seasons
  are still swapped for the southern hemisphere.
- `archive.json` publishes the answer as `meta.season_type`
  (`bin/user/divumwx_cards.py`, `archive.json.tmpl`). Because it's read
  at each report run, `season_type` can be set in `weewx.conf` by hand
  too, and works with an update package.
- Changed: `divumwx/seasonalBackground.js` 1.1.0, `install.py`,
  `bin/user/divumwx_cards.py`, `skins/DivumWX/jsondata/archive.json.tmpl`,
  `INSTALLATION_GUIDE.md` (new section "Seasonal background:
  meteorological or astronomical seasons").

### Meteogram (rebuilt)
- The meteogram (Charts → Meteogram, and on the Station Forecast page) is
  one D3 chart: the meteogram as before -- the temperature line (left
  axis), precipitation bars, the dashed pressure line on a dark casing so
  it stands out on the pale parts of the background (right axis) and the
  weather icons riding above the temperature -- drawn over the
  **temperature and wind at altitudes**, from the ground to 6,000 m:
  - a cold/warm field with its inflection point at 0 °C, isotherms every
    2 °C and the 0 °C line;
  - an arrow per pressure level showing the wind's heading and strength;
  - altitude labels just inside the left edge (ft under ICAO units).
  The old wind barbs under the chart are gone; the hover tooltip still
  gives the wind at 10 m (speed, Beaufort force, direction, gusts), with
  the weather, temperature, precipitation, pressure and the 0 °C level.
- A **forecast model** picker (the Open-Meteo models the installer
  offers) that opens on the station's own model, marked "station
  default", and **3 / 5 / 7 days** buttons. A visitor's choices are
  remembered. The line under them gives the model's ground elevation and
  when the data was fetched.
- The 0 °C level is the model's own where it gives one (the Met Office
  gives it only from its 2 km UK model, for 2 days); after that it is
  worked out from the temperature profile, so the line is continuous. A
  model without pressure-level data shows the meteogram alone, with a
  note.
- Follows the unit selector, the theme and the language selector; the new
  phrases are translated in all 32 language files. On phones the chart
  scrolls sideways.
- The data comes straight from Open-Meteo in the visitor's browser (11
  pressure levels from 1000 to 400 hPa), as the location forecasts
  already do, fetched once per model and refreshed every 30 minutes.
  `jsondata/forecastcard.txt` is still used by the forecast cards.
- New: `divumwx/meteogram.js` 1.1.0 (D3, bundled `js/d3.7.9.0.min.js`).
- Changed: `divumwx/charts-d3.html` 1.1.0 (meteogram tab uses
  `meteogram.js`; the old meteogram code is removed),
  `divumwx/stationforecast.html` 1.1.0 (title "Meteogram"; the frame
  takes the meteogram's full height), `bin/user/divumwx_cards.py` and
  `skins/DivumWX/jsondata/archive.json.tmpl` (`meta.forecast_model`: the
  station's Open-Meteo model, so the meteogram can open on it).

### On This Day page (new)
- New page `onthisday.html`, linked from the menu between Records and
  Astronomy. Two cards: today's date (e.g. "21 November: extremes") and the
  current month ("November: extremes"), each covering every year since the
  station's first record.
  - **Today's date:** warmest and coldest (by daily mean), highest and
    lowest temperature and pressure with the time they were set, wettest,
    windiest (mean wind, with that day's max gust) and strongest gust.
  - **This month:** warmest and coldest month (mean), highest and lowest
    temperature and pressure with date and time, warmest and coldest single
    day, wettest and driest month, and strongest gust.
  - Today's and this month's figures beside each record, with their rank
    among all years ("#3 of 22", shown when in the top half), or a
    "Provisional record" badge and a highlighted row when they beat it.
    "Driest" is never flagged for a month in progress.
  - The average for the date and for the month over the past years.
  - Charts: each year's temperature range coloured by its mean, in the
    same bands as the dashboard's temperature cards
    (`_calculate_temperature_color` in `bin/user/divumwx.py`: purple to
    -10 °C, blue to 0, teal to 5, green to 10, orange to 20, then reds),
    with the mean marked and a key of the bands in the unit shown; each
    year's rainfall with the average dashed; the current year is outlined
    in the accent colour. Hover for the figures; on phones the charts
    scroll and open on the current year. Drawn with DivumWX's bundled D3
    (`js/d3.7.9.0.min.js`), as the site's other charts.
  - Monthly mean-temperature and rainfall records only count months with
    at least 90% of their days recorded, so a station's first partial
    month doesn't take a record.
  - Follows the unit selector (all seven unit sets), the theme (light,
    dark, auto) and the language selector; every phrase is translated in
    all 32 language files. Refreshes every 5 minutes.
- **Any date:** a date picker at the top right (with previous/next-day
  buttons and Today) shows any day from the station's first record to
  today. The Menu link still opens on today. A picked date compares that
  year with every other year: the Record column includes it, and it gets a
  "Record" badge (or "Joint record" for a tie) when it holds one; today's
  figures keep the "Provisional record" badge. The date is kept in the
  address (`onthisday.html?date=2017-11-22`), so it can be bookmarked or
  shared, and Back and Forward step through the dates looked at.
- New data file `jsondata/onthisday.json` (about 13 KB for 22 years), made
  by the new template `skins/DivumWX/jsondata/onthisday.json.tmpl` through
  a new `$divumwx_onthisday` tag. The figures come from WeeWX's daily
  summaries (one small query per observation per year; under half a second
  for 22 years), in °C, hPa, mm and m/s whatever the database's unit
  system. Times are kept, so records say when they were set. The tag only
  runs for this template.
- For the date picker, the same run keeps one file per calendar month,
  `jsondata/onthisday/01.json` .. `12.json`: every day of that month and the
  month as a whole, in every year (about 170 KB for a month over 22 years,
  around 30 KB gzipped). The page only fetches the month it needs. The
  current month's file is rewritten on every run; the others about once a
  day, so the extra work is one pass over the daily summaries a day.
- `install.py` adds the template to `weewx.conf` as
  `[[[[DVMDATA]]]] [[[[[OnThisDay]]]]]`. An update package can't change
  `weewx.conf`, so the first move to 3.x needs the full installer (or the
  two lines in `INSTALLATION_GUIDE.md`, "DivumWX-3: the On This Day page
  needs one full install").
- New: `divumwx/onthisday.html` 1.0.0, `bin/user/divumwx_onthisday.py`,
  `skins/DivumWX/jsondata/onthisday.json.tmpl`.
- Changed: `divumwx/navbar.html` 1.1.0 (menu link),
  `bin/user/divumwx_cards.py` (`$divumwx_onthisday`), `install.py`
  (template stanza, files list), all `skins/DivumWX/lang/*.conf` (42
  phrases each for On This Day), `README.md`, `INSTALLATION_GUIDE.md`.
