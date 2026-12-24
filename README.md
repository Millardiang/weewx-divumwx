# Welcome to the DivumWX skin for WeeWX Version 4.0.0α
Copyright :copyright: 2026 Ian Millard and Sean Balfour, [GNU GENERAL PUBLIC LICENSE Version 3](LICENSE)
 
# What's new in DivumWX Brass and Enamel (4.0.0)
DivumWX Brass and Enamel is the brand name for the 4.x releases; the repository, extension and file names stay the same.
* **Brass instruments throughout** - the arc gauge cards are gone. Wind Instrument (or Piezo Wind), Aneroid Barometer, Hygrometer, Pyranometer and UV Meter take their place on the dashboard and the kiosk. On an upgrade your cards are swapped for you, in the same places.
* **Clock, thermometers and rain gauges to match** - a regulator clock, an enamel wall thermometer in °C and °F, its indoor twin in a gabled case, the piezo and tipping bucket gauges over glass measures, and the piezo wind sensor, all in brass and copper.
* **Brass and Enamel weather icons** - DivumWX's own icon set, drawn to match the instruments, in place of Meteocons. One file works on the light and dark themes.
* **Movement means live** - icons are animated only where the reading is live (Current Conditions, Evapotranspiration, Solar Energy, Nearby METAR). Forecasts, the meteogram and the fact cards use still ones.
* **Forecast icons from your own site** - the forecast pages no longer fetch icons from an outside server.
* **Classic, if you prefer it** - the installer asks which dashboard you want: Brass and Enamel (the default) or Classic, the DivumWX 3.2.0 look with arc gauges and Meteocons icons. Classic has no Barometer page or Aneroid Barometer card. Run the installer again to switch.

# What's new in DivumWX-3 (3.0.0)
DivumWX-3 is the brand name for the 3.x releases; the repository, extension and file names stay the same.
* **Meteogram rebuilt** - the meteogram (temperature, precipitation, pressure and weather icons) drawn over the temperature and wind at altitudes, from the ground to 6,000 m. Pick the forecast model (it opens on your station's own) and 3, 5 or 7 days; hover for each hour's figures.
* **Seasons for the seasonal background** - the installer now asks whether the background photo follows meteorological seasons (whole months, as before) or astronomical seasons (from the equinoxes and solstices).
* **On This Day page** - today's date and the current month in every year of your station's records: the warmest, coldest, wettest and windiest years, the highest and lowest temperature and pressure with the date and time they were set, and the warmest and coldest single days of the month. Today's and this month's figures sit alongside, ranked against every year, with a "provisional record" badge when one is on course to be beaten. Charts show each year's temperature range (coloured by its mean) and rainfall. A date picker shows any day in your station's history the same way, with "Record" badges for the years that hold them; links to a date (`onthisday.html?date=2017-11-22`) can be shared. In the menu between Records and Astronomy. Needs the full installer once (it adds the page's data file to `weewx.conf`).
* **Sparklines on the minimal cards** - a 24-hour trend line under each minimal card's range bar (hourly bars for rain, a scatter for wind direction), and a moon line on the Solar Dial.
* **Second wind sensor** - the installer asks whether the station's wind sensor is mechanical (cups and vane), piezo, or both. The wind cards' titles say which sensor they show (Anemometer · Piezo, Anemometer · Mechanical). With both, the piezo sensor keeps WeeWX's standard wind fields and the mechanical one (for example an Ecowitt WS68 on a second gateway, mapped by weewx-ecowittGateway to `windSpeed2`, `windGust2`, `windDir2`, `windDir10_2` and `daymaxwind2`) gets a second Anemometer and Direction card pair, with its own chart. Asked once on an upgrade (full installer); change it later with `[DivumWXCards] wind_sensor` and a re-run of the installer.
* **Installer** - if some dashboard files can't be written (for example, ones owned by root from an earlier `sudo` install), it copies all the rest and lists the ones that failed. Files it copies get the install time, so a WeeWX FTP upload to a separate web host sends them.

# What's new in 2.4.0
* **Site visitors** - visits today and this month in the footer, with a full report (pages, countries, referrers, browsers, devices) from Cloudflare Web Analytics; works behind Cloudflare Tunnel.
* **Sensor batteries card** - for Ecowitt gateway users (weewx-ecowittGateway, as driver or service): a battery for each sensor in use, filled to its level, with readings and voltages alongside and low batteries listed first.
* **Combine a particle sensor with Open-Meteo** - if your particle sensor reports only PM2.5 (or only PM10), the Air Quality card can take the missing one from Open-Meteo for your location, marked "Source: PM10.0 · Open-Meteo". Optional: answer yes at install, or set `[DivumWXCards] aq_fill_online = True`. Open-Meteo has no PM1.0 or PM4.0, so those still need a sensor that reports them.

# What's new in 2.3.0
* **Piezo Rain card shows the piezo gauge** - with both gauges, the Piezo Rain card now reads the piezo gauge's own totals (p_dayRain, p_yearRain, ...) instead of repeating the tipping bucket's figures.
* **Rain event: one rule for every gauge** - an event starts once 0.4 mm (0.02 in) of rain has fallen and ends after 24 hours without rain, for every make of tipping-bucket gauge and for piezo sensors.
* **Indoor Temperature card** - a thermometer inside a house outline, styled like the outdoor one, with today's max/min, trend, indoor humidity, feels like, dew point and the outside temperature alongside. Offered by the installer (asked once on an upgrade); stations without an indoor sensor show "No Data".
* **Air quality index for your country** - the Air Quality card uses the UK's DAQI in the UK, the European Air Quality Index in the countries Meteoalarm covers, and the US EPA AQI everywhere else, chosen from the station's country. `[DivumWXCards] aq_scheme` can pick one outright.
* **Air quality without a sensor** - stations with no particle sensor now see PM2.5 and PM10 for their location from Open-Meteo on the Air Quality card, marked "Source: Open-Meteo". No setup needed: DivumWX already fetches it. A particle sensor's own readings always take priority.
* **Works without internet access** - the Live Gauges, Heatmaps and Charts pages and three pop-ups loaded their charting library from an outside site and failed without it; they now use DivumWX's own copy.
* **Far fewer requests** - the dashboard now shares one copy of loop.json, archive.json and almanac.json between all its cards instead of each card downloading them itself: 93% fewer requests per visitor, and a half-uploaded file no longer blanks the cards.
* **Seasonal background on every page** - it only appeared on the kiosk page; every page now shows the season's photo (seasons swapped for the southern hemisphere), unless the installer's page background was set to solid.
* **No more occasional "JSON decode error" for airquality.txt** - feed files (air quality, warnings, forecasts, solar data) are now replaced in one step, so nothing ever reads a half-written file, and a bad response no longer overwrites the last good data.
* **Long translations no longer hide values** - in German on desktop, the Solar Dial's sunrise, sunset and moon times were invisible behind wrapped labels. Labels on every card now stay on one line, shrinking a little or ending in "…" if a translation is long.
* **Fewer 404s in the browser console** - the dashboard only requests optional files (warnings feeds, cloud cover, solar data) that the station actually has.
* **Lightning card keeps updating** - on stations whose lightning sensor sends nothing between strikes, the card dropped to zeros after each quiet interval and only showed real figures after a strike. It now shows Today, Year, All-time and the last strike all the time, and "Last Hour" is the last 60 minutes rather than the previous clock hour.

# What's new in 2.2.1
* **Rain Event fits the rain cards again** - on the Tipping Rain, Piezo Rain and Rainfall cards the event now shows on one line ("2.20 mm from 13:02"), so the bottom of the column is no longer cut off.

# What's new in 2.2.0
* **Bulgarian and Scottish Gaelic** - two new languages, offered at install and in the site's language selector.
* **Update packages** - each release now has a small `divumwx-update-<old>-to-<new>.zip` with just the changed files. Install it with `weectl extension install`: no questions, and `weewx.conf` is left as it is.

# What's new in 2.1.3
* **Equal Earth maps in the Earth Daylight card's colours** - the Equal Earth page, World Daylight, Earthquakes, Boltek and live lightning maps all share the card's blue ocean, green land and night shading, lit from the Sun, in light and dark mode.
* **Clearer range rings and labels** - on the Boltek and live lightning maps.
* **Met Office link on UK warnings only** - warnings for stations outside the UK no longer link to the Met Office.

# What's new in 2.1.2
* **Webcam titles** - each webcam card shows the title you gave it, and an optional `webcamN_description` appears when you hover over the card.
* **Lightning Last Detected** - shows the time of the last strike on Ecowitt stations, not the current time.
* **Air Quality chart** - draws on stations whose sensor has no PM1.0.

# What's new in 2.1.1
* **Right country flag in Denmark, Norway, Sweden, the Netherlands, Luxembourg and Monaco** - these stations could show the German, Belgian or French flag after the site title.

# What's new in 2.1.0
* **Boltek via NSD Bridge** - the Boltek service reads NSD Bridge's `NSDRealtime.json` (NSD Bridge replaces NSBackend/NSList on the NexStorm PC), from a file or straight from NSD Bridge over HTTP. In-cloud strikes are now counted alongside cloud-to-ground, and the strike map shows every strike from the last two hours. NexStorm's `ngxarchive.json` still works.
* **Ready-made Boltek files** - `[BoltekLightning] convert = false` uses `boltek.json` and `boltek_history.json` exactly as supplied, with no conversion or database, and can copy them into place from a path or URL.

# What's new in 2.0.4
* **MeteoAlarm** - UK warnings issued for a whole region (the Met Office's way) now reach the alert bar for the counties inside it, and the warning icons are black symbols in a triangle of the warning's colour.
* **Solar Power Flow** - the kiosk and the charts modal show today's and the all-time peak solar efficiency.
* **Country flag** - the station's country flag after the site title, from its time zone or `[DivumWXCards] country_code`.
* **Fixes** - the Nearby METAR popup shows its weather icon again, and the AuroraWatch UK and UKHSA health alerts only show for stations in the UK.

# What's new in 2.0.3
* **Lightning and air quality fixes** - the Lightning card works on stations that count strikes without recording a distance, and the Air Quality card reads Ecowitt PM2.5 sensors (`pm25_1`). The installation guide shows how to map other drivers' field names.

# What's new in 2.0.2
* **Only the cards you chose** - fixes every card showing, including ones turned down at install, on stations without cloud cover or a solar sensor.

# What's new in 2.0.1
* **Solar Power Flow kiosk page** (SolarAssistant subscribers) - `solarFlowKiosk.html` shows the flow diagram full screen for a wall tablet, with today's and all-time usage, generation, import, export and peak usage. The charts modal shows the same, and the diagram has a lighter design with new icons.
* **Boltek** - every stroke of a flash is now counted, and the card's Today matches NexStorm's own day total.

# What's new in 2.0.0
* **MeteoAlarm weather warnings for Europe** - the official warnings of the European national weather services (the EUMETNET countries, the UK included) in the dashboard's alert bar, with no API key needed. Choose your warning areas on the [weewx-meteoalarm](https://github.com/Millardiang/weewx-meteoalarm) area map during installation; warnings are shown in the dashboard's language where the national service publishes it. OpenWeatherMap alerts remain available as the alternative.
* **Boltek lightning detectors** - a Boltek Lightning card fed by NexStorm's native ngxarchive.json, with its own strike database, and a modal with a **live strike map** (Equal Earth, centred on your station): strikes coloured by age, and each new strike flashes and sends a tracer streaking to the station. Charts and records for 24 hours to all time on a second tab.
* **Windy Radar card** - live precipitation radar centred on your station, with a full-size modal.
* **Up to four webcams** - each card can show its live image around the clock, or from first light to last light with a night-time page after dark. Webcam 1 opens the timelapse; the others open a larger live view.
* **Earthquake map in the Equal Earth projection** - the last 24 hours of USGS earthquakes replayed on a map matching DivumWX's Equal Earth map, with live day and night shading.
* **Colour-coded climate reports** - every temperature in the monthly and yearly climate summaries is tinted on the same scale as the forecast pages, with a colour key in your chosen units.
* **Live lightning map** - strikes from the [Blitzortung.org](https://www.blitzortung.org) community network as they happen, on an Equal Earth map centred on your station: each strike flashes with lines to the detectors that located it, and close strikes send a tracer to the station. Opens from the Lightning card's chart page, and as a "Live Network" tab on the Boltek modal; no API key needed.
* **Solar Energy and Solar Energy Flow cards** (only for [SolarAssistant](https://solar-assistant.io) subscribers) - PV output, battery, grid and house load, with PV efficiency worked out from your array's rated size.
* **Distances in your units** - lightning and earthquake distances follow the dashboard's unit setting (km, miles or nautical miles); the UK setting now shows miles.
* **Your station's name in the browser tab** - taken from `location` in weewx.conf.
* **DivumWX keeps its data in its own database** - DivumWX's extra fields are stored in `divumwx_extras.sdb` and WeeWX's own database is left exactly as WeeWX made it, as WeeWX's guidelines ask. Upgrading from a 2.0.0 test build, the installer offers to copy that data across.
* The installer asks about each of these; on an upgrade your current settings are offered as the defaults. See [CHANGELOG.md](CHANGELOG.md) for the details.

# Installation
* See [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md) for installing, upgrading and uninstalling (pip and Debian package installs), and for setting up Boltek detectors, MeteoAlarm warnings and webcams.

# Features
* Compatible with WeeWX version 5.5.0 onwards and Python version 3.13.5 onwards. (Not tested with earlier versions).
* Tested with Pip and Deb installs.
* Fully prompted install process allowing user custom settings.
* Live gauges in the CarbonSteel Series style, with 24-hour sparklines and a year-at-a-glance calendar
* Live (realtime) loop json data.
* Live (realtime) almanac json data from Skyfield.
* Astronomy section including Sean Balfour's visualisations, and an Equal Earth map that wraps onto a rotating globe, with live day and night, twilight bands, the Sun and Moon with their ground tracks and the station marked.
* Live Celestial and Skyfield pages drawn with D3: a live sky dome, the Geocentric dial, satellite passes (ISS, Tiangong, Terra and NOAA-21 by default) and comets, rise and set ribbons, the Sun's path, the solar year, the equation of time, the analemma, the lunar month, an orrery and an almanac table — all computed on the station by Skyfield, with no weewx-skyfield, weewx-celestial or weewx-loopdata needed.
* Direct data injection of external weather data into WeeWX database (a kind of souped-up weewx-FilePile).
* Unlike previous beta versions PHP code has been removed. HTML/JS Libraries/CSS only.
* Ability to reorder dashboard cards locally in browser by drag and drop.
* Switch between seven unit groups in real time (UK, US, Metric, Canadian, Scandinavian, ICAO, Beaufort).
* 24/7 Station forecast.
* 24/7 Alternative Locations forecasts.
* Animated graphics.
* Charts, heatmaps, gauges, card images all rendered using D3.
* On This Day: today's date and this month compared across every year of the station's records, with provisional records as they happen (DivumWX-3).
* weewx.conf configurable weather APIs.
* Weather warnings from MeteoAlarm (Europe) or OpenWeatherMap, plus UK heat and cold health alerts, flood alerts, Met Office warnings and aurora alerts.
* Lightning: a standard lightning card, or a Boltek (NexStorm) card with its own database, a live strike map and chart and records, plus a live map of the Blitzortung.org network.
* Solar Energy and Solar Energy Flow cards for SolarAssistant subscribers.
* DivumWX's extra data kept in its own database (divumwx_extras.sdb); WeeWX's own database is never changed.
* Precipitation radar from Windy, and a live Equal Earth earthquake map.
* Monthly and yearly climate reports with colour-coded temperatures.
* Toggle between themes - Auto (day and night - default), Light or Dark. The dark and light themes are inspired by John Kline's styling of his Celestial Live and Skyfield extensions.
* Up to four webcam cards, each live 24 hours or from first light to last light, with built-in support for the Ecowitt WittCam HP10.
* Automatic timelapse video generation from webcam images.
* Kiosk mode, 3 x 3 grid for displaying on tablet sized screens.
* Instant language selection for homepage dashboard from drop down menu
* Introducing DivumWF Forecast - install on your mobile phone desktop as a take-anywhere forecasting app.
* Rain event: -

        Definition (the same for every make of rain gauge and piezo sensor)
        Start: an event starts once a wet spell has brought 0.4 mm of rain (0.02 in on stations showing rain in inches). Its total and start time are counted from the spell's first rain.
        Continuation: it keeps accumulating for as long as rain keeps falling, including through dry gaps shorter than 24 hours.
        End: the event ends when there has been a 24-hour period without rain; the value then resets to zero.
        A spell that brings less than 0.4 mm (0.02 in) before a 24-hour dry period is not an event.

        Sensor types
        When tipping rain only selected at install, rain values used
        When piezo rain only selected at install, rain values used
        When both tipping and piezo selected on install, the Piezo Rain card uses the piezo gauge's own readings (p_dayRain, p_yearRain, ... from Ecowitt drivers, kept in DivumWX's database; or WeeWX's hail column), and shows no figures rather than the tipping bucket's if there are none

        Rain Event field only appears in either of the rain cards when value is not null and >0

# Languages supported
* Arabic
* Basque
* Breton
* Bulgarian
* Catalan
* Chinese (Simplified)
* Czech
* Danish
* Dutch
* English
* English (US)
* Finnish
* French
* German
* Greek
* Hindi
* Hungarian
* Icelandic
* Italian
* Japanese
* Norwegian
* Polish
* Portuguese
* Scottish Gaelic
* Spanish
* Swedish
* Tamil
* Thai
* Turkish
* Ukrainian
* Urdu
* Welsh

# Repository
* https://github.com/Millardiang/weewx-divumwx

# Live Website
* https://steepleclaydonweather.uk

# Screenshot

<img width="1462" height="1047" alt="Screenshot 2026-08-28 at 23 25 27" src="https://github.com/user-attachments/assets/4d917240-2b00-4e0e-9fad-8a7008f80d39" />

# DivumWF - Forecasts and Current Conditions Anywhere

<img width="590" height="1278" alt="Screenshot 2026-09-14 at 10 01 46" src="https://github.com/user-attachments/assets/c2d73daf-f8b5-4bd3-995e-80fd1cb14117" />

* Save ..../divumwf.html to your mobile phone desktop as an app.

# Credits
* Tom Keffer, Matthew Wall and colleagues for their unstinting development, support and maintenance of WeeWX.
* Sean Balfour, a long time collaborator who created by far the greater majority of the images/visualisations and those cards and modals used in the Classic option of the skin all rendered using D3.
* The late David Marshall, my very first collaborator, for his ingenious method of estimating cloud cover by counting pixels on radar images.
* Mike Isaac for providing test server resources and being brave enough to test early developments.
* John A Kline for his superb weewx-celestial and weewx-skyfield extensions on which the Celestial and Skyfield page designs are based.
* Vince Skahan constantly giving me food for thought.
* Early adopters, in particular Kjell, Gert, Jon, Gary, Alex and many others for helping me squash some bugs, helpful suggestions and excellent feedback.
* Open-Meteo for weather forecasts, pollen data and greenhouse gas data.
* OpenWeather for global weather alerts.
* MeteoAlarm and EUMETNET, and the national weather services that contribute to them, for European weather warnings. The MeteoAlarm integration is built from weewx-meteoalarm, which was inspired by Ken True's get-meteoalarm-warning-inc.php (saratoga-weather.org) and adapted with permission from Wim van der Kuil's wrnWarningEU-CAP.php (pwsdashboard.com).
* Windy for the precipitation radar.
* USGS for the earthquake feed.
* Boltek and Astrogenic (NexStorm) for lightning detection data.
* Blitzortung.org and its volunteer station operators for the live lightning network data.
* SolarAssistant for the solar, battery and grid data behind the solar energy cards.
* Natural Earth and world-atlas (Mike Bostock) for the country outlines used by the maps, and Natural Earth for the radar maps' coastlines and borders.
* Aviation Weather for METAR data.
* UK MetOffice for UK weather alerts and warnings.
* UK Health Security Agency for heat and cold weather alerts.
* UK Environmental Agency for flood alerts and warnings.
* D3.js for data visualisations.
* Meteocons for the weather icons used on the Classic version of this skin.
* Brian Underdown for the original design concept of Weather34 from which weewx-Weather34 and weewx-DivumWX have evolved. None of the original Weather34 code remains however.
