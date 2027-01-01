<img width="725" height="200" alt="divumwxLogo2" src="https://github.com/user-attachments/assets/fa15080e-df4d-4666-a72d-5737383c1fb6" />

# Welcome to the DivumWX skin for WeeWX Version 4.1.0
Copyright :copyright: 2026 Ian Millard and Sean Balfour, [GNU GENERAL PUBLIC LICENSE Version 3](LICENSE)
 
# What's new in 4.1.0
The rest of the dashboard in Brass and Enamel: Earth Daylight as a library globe, the Analemma on an engraved plate, the Moon through a clock's moon-phase window, a lightning range dial and a Boltek storm compass (each with a soft flash for a new strike), pollen vials, a greenhouse-gas manometer bank, particle and VPD dials, a Piche evaporimeter, a solar wattmeter, brass pipework for the power flow, a brass soil probe and an Earthquake seismometer. Also the soil temperature from weewx-ecowittGateway, brass batteries, and the years of climate data on the title line. See the [CHANGELOG](CHANGELOG.md).

# What's new in 4.0.2
The METAR window now follows the dashboard's language, the Analemma window no longer cuts off its bottom lines, the DivumWX logo sits in front of the station name (just its round emblem on narrow screens), the footer logo links to GitHub, and the WeeWX logo in the footer is redrawn to the real logo's proportions. See the [CHANGELOG](CHANGELOG.md).

# What's new in 4.0.1
Security updates: forecast keys are kept out of the log, the installer no longer marks web files executable or follows links when setting permissions, and the pages no longer load Bootstrap from an outside site. Also every year of the Climate Report in charts, and the menu button only on one and two column screens. See the [CHANGELOG](CHANGELOG.md).

# What's new in DivumWX Brass and Enamel (4.0.0)
DivumWX Brass and Enamel is the brand name for the 4.x releases; the repository, extension and file names stay the same.
* **Brass instruments throughout** - the arc gauge cards are gone. Wind Instrument (or Piezo Wind), Aneroid Barometer, Hygrometer, Pyranometer and UV Meter take their place on the dashboard and the kiosk. On an upgrade your cards are swapped for you, in the same places.
* **Clock, thermometers and rain gauges to match** - a regulator clock, an enamel wall thermometer in °C and °F, its indoor twin in a gabled case, the piezo and tipping bucket gauges over glass measures, and the piezo wind sensor, all in brass and copper.
* **Brass and Enamel weather icons** - DivumWX's own icon set, drawn to match the instruments, in place of Meteocons. One file works on the light and dark themes.
* **Movement means live** - icons are animated only where the reading is live (Current Conditions, Evapotranspiration, Solar Energy, Nearby METAR). Forecasts, the meteogram and the fact cards use still ones.
* **Forecast icons from your own site** - the forecast pages no longer fetch icons from an outside server.
* **Classic, if you prefer it** - the installer asks which dashboard you want: Brass and Enamel (the default) or Classic, the DivumWX 3.2.0 look with arc gauges and Meteocons icons. Classic has no Barometer page or Aneroid Barometer card. Run the installer again to switch.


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

<img width="1455" height="915" alt="Screenshot 2026-12-25 at 07 14 06" src="https://github.com/user-attachments/assets/88b8d2fc-5fef-4e29-b9bc-c9cbb97047a3" />
<img width="1451" height="913" alt="Screenshot 2026-12-25 at 07 18 47" src="https://github.com/user-attachments/assets/32a39578-ddfd-4cfc-bea8-d4a09c77cdc8" />

# DivumWF - Forecasts and Current Conditions Anywhere

<img width="245" height="639" alt="Screenshot 2026-09-14 at 10 01 46" src="https://github.com/user-attachments/assets/c2d73daf-f8b5-4bd3-995e-80fd1cb14117" />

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
* Bootstrap (MIT licence) for the page styles, shipped as divumwx/css/bootstrap.min.css.
* Meteocons for the weather icons used on the Classic version of this skin.
* Brian Underdown for the original design concept of Weather34 from which weewx-Weather34 and weewx-DivumWX have evolved. None of the original Weather34 code remains however.
