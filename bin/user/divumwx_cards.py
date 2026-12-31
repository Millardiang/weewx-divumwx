# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Search list extension exposing [DivumWXCards] to Cheetah templates.

Kept as its own small module rather than added to the large divumwx.py,
so this one change is easy to review in isolation.

To use: add 'user.divumwx_cards.DivumwxCards' to skin.conf's
search_list_extensions (see skins/DivumWX/skin.conf's [CheetahGenerator]
section, alongside user.stats.MyStats etc).

Provides three tags:

    $divumwx_enabled_cards  — a pre-formatted JSON array STRING (not a
                               Python list) of enabled card names, e.g.
                               '["cardClockOutlook", "cardCurrent", ...]'
                               Pre-formatted so it can be embedded directly
                               into archive.json.tmpl's raw JSON output
                               without any extra quoting:

                                 "enabled_cards": $divumwx_enabled_cards,

                               If [DivumWXCards] enabled_cards isn't set
                               yet (install.py hasn't run, or its card
                               prompts were skipped), returns an empty
                               JSON array '[]' rather than failing the
                               whole template render.

    $divumwx_webcam_title,
    $divumwx_webcam_image  — same pre-formatted-JSON-literal pattern as
                               above: each is either a properly quoted/
                               escaped JSON string (via json.dumps, not
                               hand-rolled escaping) or the bare JSON
                               literal null if [DivumWXCards]
                               webcam_title/webcam_image is unset or
                               empty. Embed directly, no extra quoting:

                                 "webcam_title": $divumwx_webcam_title,
                                 "webcam_image": $divumwx_webcam_image

                               These replace an earlier archive.json.tmpl
                               attempt to read the same config keys via a
                               bare $config['DivumWXCards']['webcam_title']
                               template lookup -- $config was never
                               actually registered in this skin's search
                               list (nothing here or elsewhere exposed a
                               raw config dict to templates), so that
                               lookup silently threw on every single
                               render and fell into its own #except null
                               fallback, regardless of what was actually
                               configured. Confirmed via a real
                               archive.json capture: webcam_title/image
                               both null despite both being set correctly
                               in weewx.conf.

    $divumwx_webcams         — JSON array of the (up to four) webcams, one
                               object each: {"n", "card", "title",
                               "image", "mode", "night_image"}, in order (webcam 1 =
                               cardWebcam from webcam_title/webcam_image/
                               webcam_mode; 2-4 = cardWebcam2..4 from
                               webcam2_* .. webcam4_*). Only webcams with
                               an image set are listed. mode is 'daylight'
                               (live from first light to last light,
                               night-time page after dark; the default) or '24hr'.

                                 "webcams": $divumwx_webcams,

    $divumwx_station_image_title,
    $divumwx_station_image_path  — same pre-formatted-JSON-literal pattern
                               as webcam_title/webcam_image above, reading
                               [DivumWXCards] station_image_title/
                               station_image_path. Embed directly:

                                 "station_image_title": $divumwx_station_image_title,
                                 "station_image_path": $divumwx_station_image_path

                               cardStationImage.js previously had no
                               config-driven path at all -- it hardcoded
                               'img/stationImage.jpg' as sample data (see
                               that file's own top-of-block comment). This
                               is the config-side half of wiring it up for
                               real, matching how cardWebcam.js already
                               works; the frontend fetch is the other
                               half (see cardStationImage.js).

    $divumwx_battery_sensors — [DivumWXCards] battery_sensors, the Sensor
                               Batteries card's Ecowitt sensors (wh40,
                               wh51_ch2 ...), as a JSON list, or null to
                               show every sensor heard. Set by install.py.

    $divumwx_battery_names   — [DivumWXCards] [[battery_names]] as a JSON
                               object, {"wh51_ch2": "Greenhouse"}.

    $divumwx_loop_interval   — [LiveData] update_interval in seconds (an
                               int, 2 when unset): how often loop.json is
                               written; the dashboard's live cards refresh
                               as often (sharedData.js).

    $divumwx_country_code    — the station's country as two lower-case
                               letters (e.g. "gb"), for the flag after the
                               site title: [DivumWXCards] country_code if
                               set ('none' hides the flag), else the time
                               zone's country from the system's zone.tab.
                               JSON null when unknown.

    $divumwx_aq_scheme       — the Air Quality card's index: "daqi" (UK),
                               "eaqi" (Meteoalarm countries) or "epa"
                               (elsewhere); [DivumWXCards] aq_scheme
                               overrides. See aq_scheme().

    $divumwx_aq_fill_online  — [DivumWXCards] aq_fill_online: true fills a
                               particle sensor's missing PM2.5/PM10 from
                               Open-Meteo on the Air Quality card.

    $divumwx_in_uk           — the installer's own "are you in the UK?"
                               answer ([DivumWXCards] in_uk, set by
                               install.py's in_england/in_uk prompts),
                               exposed as the bare JSON literal true,
                               false, or null (not a string) -- null when
                               the install predates this field or the
                               value is otherwise unset/blank. Embed
                               directly:

                                 "in_uk": $divumwx_in_uk

                               Consumed by alertBar.js to decide whether
                               to show its UK-specific alert card (Met
                               Office link on OpenWeatherMap alerts, UKHSA
                               health alerts, UK flood data, AuroraWatch)
                               -- this explicit answer is preferred over
                               alertBar.js's own lat/lon bounding-box
                               guess when present, since it's what the
                               person who set up the station actually
                               said rather than an approximation from
                               station coordinates.

    $divumwx_lang             — the report's active WeeWX `lang` setting
                               ([StdReport][[DivumWXReport]] lang, set by
                               install.py's language prompt -- see
                               DIVUMWX_LANG_CHOICES there), as a plain JSON
                               string, e.g. "fr". Defaults to "en" if the
                               setting is missing entirely (an install that
                               predates this field). This is the SAME value
                               CheetahGenerator itself already used to pick
                               skins/DivumWX/lang/<code>.conf for this
                               template render's own $gettext(...) lookups
                               (see archive.json.tmpl's "barom".trend_desc)
                               -- exposing it here just lets the front-end
                               read back which language that was, without
                               it needing to independently know or guess.
                               Embed directly:

                                 "lang": $divumwx_lang

    $divumwx_strings_payload  — the entire jsondata/strings.json content,
                               pre-formatted as one JSON object string:
                               '{"_default": "da", "da": {...}, "fr": {...},
                               ...}'. "_default" is this report's own
                               configured lang (same value as $divumwx_lang
                               above); every other top-level key is a
                               language code mapped to that language's full
                               [Texts] dictionary, read directly from
                               skins/DivumWX/lang/*.conf via configobj --
                               NOT via $gettext(), which only ever resolves
                               against this one report's single configured
                               lang, so it can't be asked for a different
                               language mid-render. This is what makes
                               DivumWX's client-side language switcher
                               possible: cardI18n.js can switch which
                               language's dictionary it reads from
                               instantly in the browser, the same way its
                               existing unit-system dropdown switches units,
                               with no server round trip, since every
                               language's text already arrived in this one
                               payload. Built entirely here (not spread
                               across Cheetah template logic) so the whole
                               structure is assembled with plain Python
                               json.dumps -- reliable escaping, no risk of
                               the kind of Cheetah-side JSON-construction
                               bugs documented elsewhere in this codebase's
                               history. Embed directly (already valid JSON):

                                 $divumwx_strings_payload
"""
import glob
import json
import logging
import os.path
import re
import time

import configobj

from weeutil.weeutil import to_bool
from weewx.cheetahgenerator import SearchList

log = logging.getLogger(__name__)

try:
    from user.divumwx_version import DIVUMWX_VERSION
except ImportError:  # divumwx_version.py missing (partial manual install)
    DIVUMWX_VERSION = None
try:
    # the version as shown to people (3.0.0-beta -> 3.0.0β)
    from user.divumwx_version import DIVUMWX_VERSION_LABEL
except ImportError:  # an older divumwx_version.py without the label
    DIVUMWX_VERSION_LABEL = DIVUMWX_VERSION


# ---------------------------------------------------------------------------
# The station's country, for the flag after the site title.
ZONEINFO = '/usr/share/zoneinfo'


def _zone_name(value):
    """'Europe/Copenhagen' from a TZ value or a path such as
    '/usr/share/zoneinfo/Europe/Copenhagen' or '../usr/share/zoneinfo/...';
    None if it isn't one."""
    value = (value or '').strip().lstrip(':')
    if 'zoneinfo/' in value:
        value = value.split('zoneinfo/')[-1]
    if not value or value.startswith('/') or ' ' in value:
        return None
    return value


def system_timezone(environ=None, etc='/etc'):
    """The system time zone name, as the user set it. Published as
    archive.json's "timezone" and used for the flag's country.

    Tried in order: the TZ environment variable; /etc/timezone (Debian,
    Raspberry Pi OS); the zone /etc/localtime points to, following ONE link
    only. Not os.path.realpath(): since tzdata 2022b several zones are
    aliases of others (Europe/Copenhagen, Oslo, Stockholm -> Berlin;
    Amsterdam, Luxembourg -> Brussels; Monaco -> Paris ...), and where
    tzdata installs those as symlinks, following the whole chain turned a
    Danish station into a German one."""
    environ = os.environ if environ is None else environ
    name = _zone_name(environ.get('TZ'))
    if name:
        return name
    try:
        with open(os.path.join(etc, 'timezone')) as fh:
            name = _zone_name(fh.read())
        if name:
            return name
    except OSError:
        pass
    localtime = os.path.join(etc, 'localtime')
    try:
        name = _zone_name(os.readlink(localtime))
        if name:
            return name
    except OSError:
        pass
    try:   # last resort (e.g. a link to a link that isn't under zoneinfo)
        name = _zone_name(os.path.realpath(localtime))
        if name:
            return name
    except OSError:
        pass
    return 'UTC'


def timezone_country(tz_name, zoneinfo=ZONEINFO):
    """ISO 3166 country code (lower case) of an IANA time zone, from the
    system's zone.tab, or None (UTC, Etc/..., or not found). Old names such
    as 'GB' or 'US/Eastern' are followed to the zone they link to."""
    if not tz_name:
        return None
    zones = {}
    for tab in ('zone.tab', 'zone1970.tab'):   # zone1970.tab lists several codes: keep the first
        try:
            with open(os.path.join(zoneinfo, tab), encoding='utf-8') as fh:
                for line in fh:
                    if line.startswith('#') or not line.strip():
                        continue
                    parts = line.split('\t')
                    if len(parts) >= 3:
                        zones.setdefault(parts[2].strip(), parts[0].split(',')[0].strip().lower())
        except OSError:
            continue
    if tz_name in zones:
        return zones[tz_name]
    links = {}
    try:
        with open(os.path.join(zoneinfo, 'tzdata.zi'), encoding='utf-8') as fh:
            for line in fh:
                if line.startswith('L '):
                    _l, target, alias = line.split()[:3]
                    links[alias] = target
    except OSError:
        pass
    seen = set()
    while tz_name in links and tz_name not in seen:
        seen.add(tz_name)
        tz_name = links[tz_name]
        if tz_name in zones:
            return zones[tz_name]
    try:   # a zone file that is a symlink to another
        real = os.path.relpath(os.path.realpath(os.path.join(zoneinfo, tz_name)), zoneinfo)
        return zones.get(real)
    except (OSError, ValueError):
        return None


def station_country(cards_section):
    """[DivumWXCards] country_code if set ('none' hides the flag), else the
    time zone's country. Two lower-case letters, or None."""
    raw = str(cards_section.get('country_code', '') or '').strip().lower()
    if raw in ('none', 'off', 'no', 'false'):
        return None
    if raw:
        return raw if (len(raw) == 2 and raw.isalpha()) else None
    return timezone_country(system_timezone())


# ---------------------------------------------------------------------------
# Which air-quality index the Air Quality card uses.
# Countries Meteoalarm covers (ISO codes; the same list as FEEDS in
# user.divumwx_meteoalarm, which uses "UK" for gb and "EI" as a second code
# for Ireland). The UK has its own index, so it isn't counted here.
EAQI_COUNTRIES = frozenset((
    'at', 'ba', 'be', 'bg', 'ch', 'cy', 'cz', 'de', 'dk', 'ee', 'es', 'fi',
    'fr', 'gr', 'hr', 'hu', 'ie', 'il', 'is', 'it', 'lt', 'lu', 'lv', 'md',
    'me', 'mk', 'mt', 'nl', 'no', 'pl', 'pt', 'ro', 'rs', 'se', 'si', 'sk',
))
DAQI_COUNTRIES = frozenset(('gb', 'gg', 'je', 'im'))
AQ_SCHEMES = ('daqi', 'eaqi', 'epa')
# Rough box around the Meteoalarm countries (lon/lat), as in install.py, for
# when the country can't be told.
METEOALARM_BOX = (-32.0, 27.0, 45.0, 72.0)


def aq_scheme(cards_section, latitude=None, longitude=None, in_uk=None):
    """'daqi' (UK), 'eaqi' (Meteoalarm countries) or 'epa' (everywhere else).

    [DivumWXCards] aq_scheme picks one outright; unset or 'auto' goes by the
    station's country ([DivumWXCards] country_code, else the time zone's --
    'none', which only hides the flag, still counts the time zone). With no
    country: the installer's in_uk answer, then the station's position."""
    raw = str(cards_section.get('aq_scheme', '') or '').strip().lower()
    if raw in AQ_SCHEMES:
        return raw
    country = str(cards_section.get('country_code', '') or '').strip().lower()
    if not (len(country) == 2 and country.isalpha()):
        country = timezone_country(system_timezone())
    if country:
        if country in DAQI_COUNTRIES:
            return 'daqi'
        return 'eaqi' if country in EAQI_COUNTRIES else 'epa'
    if in_uk:
        return 'daqi'
    try:
        lat, lon = float(latitude), float(longitude)
    except (TypeError, ValueError):
        return 'epa'
    west, south, east, north = METEOALARM_BOX
    return 'eaqi' if (west <= lon <= east and south <= lat <= north) else 'epa'


# 4.0.0, DivumWX Brass and Enamel: the arc gauge cards are gone. A card list
# in weewx.conf from before then (an update package leaves weewx.conf alone)
# is published with each one replaced, in its place, by the brass instrument
# showing the same readings. Keep in step with brass_card_list() in
# install.py, which makes the same change to weewx.conf itself.
BRASS_CARDS = {
    'cardBarometer': 'cardAneroid',
    'cardHumidity': 'cardHygrometer',
    'cardSolarRadiation': 'cardPyranometer',
    'cardUvIndex': 'cardUvMeter',
}


def brass_card_list(cards, wind_sensor=None):
    first = 'cardWindPiezo' if wind_sensor in ('piezo', 'both') else 'cardWindInstrument'
    new = []
    for c in cards:
        if c in ('cardAnemometer', 'cardWindCompass'):
            c = first
        elif c in ('cardAnemometer2', 'cardWindCompass2'):
            c = 'cardWindInstrument'
        else:
            c = BRASS_CARDS.get(c, c)
        if c not in new:
            new.append(c)
    return new


# DivumWX Classic ([DivumWXCards] style = classic): the 3.2.0 dashboard,
# with its arc gauge cards. The card list in weewx.conf keeps the brass
# names; it is published with each brass instrument replaced, in its place,
# by the Classic card(s) showing the same readings. Classic has no Aneroid
# Barometer card: its place goes to the Barometer card. install.py asks
# for the style and installs the matching dashboard.
CLASSIC_CARDS = {v: k for k, v in BRASS_CARDS.items()}
DIVUMWX_STYLES = ('brass', 'classic')
DIVUMWX_STYLE_DEFAULT = 'brass'


def dashboard_style(cards_section):
    """[DivumWXCards] style: 'brass' (the default) or 'classic'."""
    v = str(cards_section.get('style', '') or '').strip().lower()
    return v if v in DIVUMWX_STYLES else DIVUMWX_STYLE_DEFAULT


def classic_card_list(cards, wind_sensor=None):
    """The card list for the Classic dashboard. With wind_sensor = both the
    Piezo Wind card becomes the first wind pair and the Wind Instrument card
    the second (cardAnemometer2, cardWindCompass2), as in 3.2.0."""
    new = []
    for c in brass_card_list(cards, wind_sensor):
        if c == 'cardWindPiezo' or (c == 'cardWindInstrument' and wind_sensor != 'both'):
            out = ['cardAnemometer', 'cardWindCompass']
        elif c == 'cardWindInstrument':
            out = ['cardAnemometer2', 'cardWindCompass2']
        else:
            out = [CLASSIC_CARDS.get(c, c)]
        for o in out:
            if o not in new:
                new.append(o)
    # the second wind pair straight after the first, as 3.2.0 placed it
    pair2 = [c for c in ('cardAnemometer2', 'cardWindCompass2') if c in new]
    if pair2 and 'cardWindCompass' in new:
        new = [c for c in new if c not in pair2]
        at = new.index('cardWindCompass') + 1
        new[at:at] = pair2
    return new


class DivumwxCards(SearchList):

    def __init__(self, generator):
        SearchList.__init__(self, generator)

    @staticmethod
    def _soil_temp_field(sensor, configured, db_lookup, extras_binding):
        """The temperature field for one Soil card sensor. A soil_temp_field
        set in weewx.conf is used as it is; otherwise soilTemp<n>, WeeWX's own
        name, unless only soilmTemp<n> (weewx-ecowittGateway's name for the
        WH52's temperature, kept in the extras database) has had a reading in
        the last 7 days."""
        field = sensor['temp']
        alt = 'soilmTemp%d' % sensor['channel']
        if configured or field != 'soilTemp%d' % sensor['channel']:
            return field

        def has_data(name, binding):
            try:
                mgr = db_lookup(binding)
                if name not in mgr.sqlkeys:
                    return False
                row = mgr.getSql('SELECT 1 FROM %s WHERE dateTime > ? AND %s IS NOT NULL LIMIT 1'
                                 % (mgr.table_name, name), (int(time.time()) - 7 * 86400,))
                return row is not None
            except Exception:
                return False
        if not has_data(field, DivumwxCards._soil_binding(field, extras_binding)) and \
                has_data(alt, DivumwxCards._soil_binding(alt, extras_binding)):
            return alt
        return field

    @staticmethod
    def _soil_binding(field, extras_binding):
        """The database a Soil card field is kept in: DivumWX's extras database
        for the columns its schema has (soilEC1-8, soilMoist5-8, soilTemp5-8),
        else WeeWX's main archive (soilMoist1-4, soilTemp1-4 ...)."""
        try:
            from user.divumwx import SCHEMA_COLS
            return extras_binding if field in SCHEMA_COLS else 'wx_binding'
        except Exception:
            return 'wx_binding'

    PUBLIC_HIDDEN_DEFAULT = ['cardIndoorTemp', 'cardSolarEnergy', 'cardSolarEnergyFlow', 'cardWindyRadar']

    # The festival greetings the alert bar knows (alertBar.js FESTIVALS).
    FESTIVALS = ('newyear', 'chinesenewyear', 'holi', 'easter', 'orthodoxeaster', 'passover',
                 'ramadan', 'eidalfitr', 'eidaladha', 'roshhashanah', 'diwali', 'halloween',
                 'hanukkah', 'thanksgiving', 'christmas')

    @classmethod
    def _festivals(cls, cards_section):
        """[DivumWXCards] festivals -> the festival greetings for the alert
        bar: 'all' (not set, the default, or on/all/true/yes), [] for
        off/none/false/no or an empty value,
        or a list of the
        names in FESTIVALS (festivals = christmas, newyear, diwali)."""
        v = cards_section.get('festivals', 'all')
        items = [v] if isinstance(v, str) else list(v or [])
        items = [part.strip().lower().replace('-', '').replace('_', '').replace(' ', '')
                 for item in items for part in str(item).split(',')]
        items = [i for i in items if i]
        if set(items) & {'all', 'on', 'true', 'yes', 'enabled'}:
            return 'all'
        if not items or set(items) & {'none', 'off', 'false', 'no', 'disabled'}:
            return []
        return [i for i in items if i in cls.FESTIVALS]

    @classmethod
    def _public_hidden_cards(cls, cards_section):
        """[DivumWXCards] public_hidden_cards -> a list of card names. Not
        set: the default (indoor temperature, solar energy, the power flow
        and the Windy map); 'none' or an empty value: none."""
        if 'public_hidden_cards' not in cards_section:
            return list(cls.PUBLIC_HIDDEN_DEFAULT)
        v = cards_section.get('public_hidden_cards')
        items = [v] if isinstance(v, str) else list(v or [])
        items = [part.strip() for item in items for part in str(item).split(',')]
        return [i for i in items if re.match(r'^card[A-Za-z0-9]+$', i)]

    @staticmethod
    def _wind_sensor(cards_section):
        """[DivumWXCards] wind_sensor -> 'mechanical', 'piezo', 'both' or None."""
        v = str(cards_section.get('wind_sensor', '') or '').strip().lower()
        return v if v in ('mechanical', 'piezo', 'both') else None

    @staticmethod
    def _soil_settings(cards_section):
        """[DivumWXCards] soil_* -> the Soil card's sensors, one per channel:
        [{'channel', 'moisture', 'temp', 'ec', 'name'}, ...] (up to 8).

        soil_channels = 1, 2, 3   the WH52s (or WH51s) to show; the card gets
                                  a number for each to switch between them.
                                  (soil_channel = n, for one, still works.)
        soil_names = Vegetable bed, Lawn, Greenhouse   their names, in order
                                  (soil_name, for one).
        soil_moisture_field / soil_temp_field / soil_ec_field: the fields,
                                  when the driver's field map doesn't use
                                  soilMoist<n> / soilTemp<n> / soilEC<n>:
                                  with {n} for the channel ("soilmoist{n}"),
                                  or a plain name for the first sensor only.
        """
        def as_list(v):
            if v is None:
                return []
            if isinstance(v, (list, tuple)):
                return [str(x).strip() for x in v if str(x).strip()]
            return [x.strip() for x in str(v).split(',') if x.strip()]

        chans = []
        for c in as_list(cards_section.get('soil_channels')) or as_list(cards_section.get('soil_channel')) or ['1']:
            try:
                n = int(c)
            except (TypeError, ValueError):
                continue
            if 1 <= n <= 16 and n not in chans:
                chans.append(n)
        chans = (chans or [1])[:8]
        names = as_list(cards_section.get('soil_names')) or as_list(cards_section.get('soil_name'))

        def field(key, default, n, first):
            v = str(cards_section.get(key, '') or '').strip()
            if '{n}' in v:
                v = v.replace('{n}', str(n))
            elif not first:
                v = ''
            return v if re.match(r'^[A-Za-z_][A-Za-z0-9_]*$', v) else default
        out = []
        for i, n in enumerate(chans):
            out.append({
                'channel': n,
                'moisture': field('soil_moisture_field', 'soilMoist%d' % n, n, i == 0),
                'temp': field('soil_temp_field', 'soilTemp%d' % n, n, i == 0),
                'ec': field('soil_ec_field', 'soilEC%d' % n, n, i == 0),
                'name': (names[i][:32] if i < len(names) else None) or None,
            })
        return out

    def get_extension_list(self, timespan, db_lookup):
        cards_section = self.generator.config_dict.get('DivumWXCards', {})
        enabled_cards = cards_section.get('enabled_cards', [])
        # configobj returns a plain string (not a list) for a single-item
        # comma-list, same quirk we handled in merge_helpers.as_list() —
        # normalize here too, so a station with exactly one enabled card
        # doesn't break the JSON output.
        if isinstance(enabled_cards, str):
            enabled_cards = [enabled_cards] if enabled_cards else []
        if dashboard_style(cards_section) == 'classic':
            enabled_cards = classic_card_list(enabled_cards, self._wind_sensor(cards_section))
        else:
            enabled_cards = brass_card_list(enabled_cards, self._wind_sensor(cards_section))

        # json.dumps handles quoting/escaping properly (control characters,
        # unicode, embedded quotes) -- safer than the hand-rolled
        # str().replace('\\', ...).replace('"', ...) escaping the earlier
        # archive.json.tmpl attempt used for these same two values.
        # ConfigObj returns '' (not missing) for a key present but left
        # blank in weewx.conf, so `or None` treats blank the same as
        # unset -- both become JSON null, not an empty-string title/image.
        webcam_title = cards_section.get('webcam_title', '') or None
        webcam_image = cards_section.get('webcam_image', '') or None
        webcams = []
        for n in range(1, 5):
            prefix = 'webcam' if n == 1 else 'webcam%d' % n
            image = cards_section.get(prefix + '_image', '') or None
            if not image:
                continue
            mode = str(cards_section.get(prefix + '_mode', '') or '').strip().lower()
            webcams.append({
                'n': n,
                'card': 'cardWebcam' if n == 1 else 'cardWebcam%d' % n,
                'title': cards_section.get(prefix + '_title', '') or None,
                # Optional webcamN_description: a short write-up shown
                # when hovering over the card.
                'description': cards_section.get(prefix + '_description', '') or None,
                'image': image,
                'mode': mode if mode in ('daylight', '24hr') else 'daylight',
                # Shown after dark in daylight mode (the card falls back to
                # img/nightTime.svg if it can't load it).
                'night_image': cards_section.get(prefix + '_night_image', '') or None,
            })
        station_image_title = cards_section.get('station_image_title', '') or None
        station_image_path = cards_section.get('station_image_path', '') or None

        # in_uk: the installer's own "are you in the UK?" answer
        # (install.py, [DivumWXCards] in_uk), NOT re-derived here. Left
        # as JSON null (rather than defaulting to false) when unset --
        # e.g. an existing install that hasn't been re-run since this
        # field was added -- so the front-end can tell "explicitly
        # answered no" apart from "we don't actually know" and fall back
        # to its own lat/lon-based guess only in the latter case.
        # ConfigObj stores this as the string 'True'/'False' (matching
        # every other installer-collected yes/no answer in this codebase,
        # e.g. [WeatherAPI][[Alerts]] enabled), so it needs to go through
        # to_bool() rather than a raw string comparison -- to_bool()
        # accepts 'true'/'yes'/'1' etc. too, same as the rest of WeeWX.
        in_uk_raw = cards_section.get('in_uk', None)
        in_uk = to_bool(in_uk_raw) if in_uk_raw not in (None, '') else None

        # country_code: the station's country for the flag after the site
        # title -- [DivumWXCards] country_code, else from the time zone.
        country_code = station_country(cards_section)

        # battery_sensors / battery_names: the Sensor Batteries card's
        # sensors (wh40, wh51_ch2 ...) and their names, set by the installer
        # from what the station reports. Unset: the card shows every sensor
        # it hears.
        bs = cards_section.get('battery_sensors')
        bs = [bs] if isinstance(bs, str) else list(bs or [])
        bs = [str(k).strip().lower() for k in bs if re.match(r'^w[hns]\d+p?(?:_ch\d+)?$', str(k).strip().lower())]
        battery_sensors = bs or None
        bn = cards_section.get('battery_names')
        battery_names = {str(k).lower(): str(v)[:24] for k, v in (bn.items() if isinstance(bn, dict) else [])
                         if str(v).strip() and (battery_sensors is None or str(k).lower() in battery_sensors)}

        # soil: the Soil card's WH52s (moisture, temperature, EC) -- which
        # channels, their names and the WeeWX fields that carry them (see
        # _soil_settings).
        soil = self._soil_settings(cards_section)

        # loop_interval: how often LiveDataService writes loop.json
        # ([LiveData] update_interval, 2 s by default, as in divumwx.py), so
        # the dashboard's live cards can refresh as often (sharedData.js).
        try:
            loop_interval = max(1, int(float(self.generator.config_dict.get('LiveData', {}).get('update_interval', 2))))
        except (TypeError, ValueError):
            loop_interval = 2
        stn_info = getattr(self.generator, 'stn_info', None)
        try:
            aq_fill_online = to_bool(cards_section.get('aq_fill_online', False))
        except ValueError:
            aq_fill_online = False
        air_quality_scheme = aq_scheme(cards_section,
                                       getattr(stn_info, 'latitude_f', None),
                                       getattr(stn_info, 'longitude_f', None),
                                       in_uk)

        # page_background: the installer's "seasonal or solid" answer
        # ([DivumWXCards] page_background). Anything unset or unrecognised
        # is published as 'seasonal', the installer's default, so
        # seasonalBackground.js always gets a known value.
        # warnings_source: where the alert bar's weather warnings come from
        # ([DivumWXCards] warnings_source, set by the installer):
        # 'openweather' (OpenWeatherMap alerts, Met Office RSS fallback; the
        # default) or 'meteoalarm' (user.divumwx_meteoalarm).
        warnings_source = str(cards_section.get('warnings_source', '') or '').strip().lower()
        if warnings_source not in ('openweather', 'meteoalarm'):
            warnings_source = 'openweather'
        # Which data binding DivumWX's extra fields are read from: its own
        # extras database when the station has one (see
        # user.divumwx.extras_database_exists, the same test the
        # DivumwxExtrasService uses to decide where to save them), else the
        # main archive. Used by charts.json.tmpl / archive.json.tmpl as
        # $divumwx_extras_binding.
        try:
            from user.divumwx import extras_database_exists, EXTRAS_BINDING
            extras_binding = EXTRAS_BINDING if extras_database_exists(self.generator.config_dict) else 'wx_binding'
        except Exception:
            extras_binding = 'wx_binding'
        # each Soil card sensor's temperature under the name that has the
        # readings (soilTemp<n>, or the WH52's soilmTemp<n>), unless
        # soil_temp_field says
        configured_temp = bool(str(cards_section.get('soil_temp_field', '') or '').strip())
        for s in soil:
            s['temp'] = self._soil_temp_field(s, configured_temp, db_lookup, extras_binding)
        page_background = str(cards_section.get('page_background', '') or '').strip().lower()
        if page_background not in ('seasonal', 'solid'):
            page_background = 'seasonal'
        # season_type: the installer's "Seasons" answer ([DivumWXCards]
        # season_type), which seasons the seasonal background follows:
        # 'meteorological' (whole months; the default) or 'astronomical'
        # (equinoxes and solstices).
        season_type = str(cards_section.get('season_type', '') or '').strip().lower()
        if season_type not in ('meteorological', 'astronomical'):
            season_type = 'meteorological'
        # solar_array_watts: the solar array's rated size in watts, from the
        # installer ([DivumWXCards] solar_array_watts), for the solar cards'
        # PV efficiency. Published as null when unset or not a positive number.
        try:
            solar_array_watts = float(str(cards_section.get('solar_array_watts', '') or '').strip().rstrip('Ww'))
            solar_array_watts = int(round(solar_array_watts)) if solar_array_watts > 0 else None
        except ValueError:
            solar_array_watts = None

        # Read from [StdReport][[DivumWXReport]], not [DivumWXCards] -- this
        # is WeeWX's own real report-level lang setting (the same one
        # CheetahGenerator itself consulted to select this render's
        # lang/<code>.conf), not a DivumWX-specific config key. Defaults to
        # 'en' rather than None/null so front-end code can always treat this
        # as a real language code without a separate null check.
        divumwx_report = self.generator.config_dict.get('StdReport', {}).get('DivumWXReport', {})
        lang = divumwx_report.get('lang', 'en') or 'en'

        strings_payload = self._read_all_lang_strings()
        strings_payload['_default'] = lang

        search_list_extension = {
            # $divumwx_last(seconds[, data_binding=...]): the last `seconds`
            # before the report time, counted in real seconds -- use in
            # place of $span(time_delta=...)/$span(hour_delta=...).
            # WeeWX's $span works the start out as a local clock time, which
            # on the night the clocks go back can fall in the repeated hour
            # and come out an hour late, after the report time ("start time
            # is greater than stop time"), failing the whole template.
            'divumwx_last': self._last_span(timespan, db_lookup),
            'divumwx_enabled_cards': json.dumps(list(enabled_cards)),
            'divumwx_webcam_title': json.dumps(webcam_title),
            'divumwx_webcam_image': json.dumps(webcam_image),
            'divumwx_webcams': json.dumps(webcams),
            'divumwx_station_image_title': json.dumps(station_image_title),
            'divumwx_station_image_path': json.dumps(station_image_path),
            'divumwx_in_uk': json.dumps(in_uk),
            # "tipping", "piezo" or "both" ([DivumWXCards] rain_sensor), so
            # the Piezo Rain card knows not to show the tipping bucket's
            # figures as its own when there are two gauges.
            'divumwx_rain_sensor': json.dumps(str(cards_section.get('rain_sensor', '') or '').strip().lower() or None),
            # "mechanical", "piezo" or "both" ([DivumWXCards] wind_sensor,
            # null when not answered yet), so the wind cards' titles say
            # which sensor each pair shows: with "both" the first pair is the
            # piezo sensor and the second (cardWindInstrument)
            # the mechanical one.
            'divumwx_wind_sensor': json.dumps(self._wind_sensor(cards_section)),
            # A plain bool for templates: the second wind sensor's series
            # in charts.json only with wind_sensor = both.
            'divumwx_has_wind2': self._wind_sensor(cards_section) == 'both',
            # Cards hidden from visitors on a public address (index.html
            # shows them on the station's own network): [DivumWXCards]
            # public_hidden_cards, a list of card names, or none.
            'divumwx_public_hidden_cards': json.dumps(
                classic_card_list(self._public_hidden_cards(cards_section), self._wind_sensor(cards_section))
                if dashboard_style(cards_section) == 'classic' else self._public_hidden_cards(cards_section)),
            'divumwx_country_code': json.dumps(country_code),
            'divumwx_loop_interval': loop_interval,
            'divumwx_battery_sensors': json.dumps(battery_sensors),
            'divumwx_soil': json.dumps({'sensors': soil}, ensure_ascii=False),
            # the Soil card's sensors, each field with the database it is
            # kept in, for archive.json and charts.json
            'divumwx_soil_sensors': [dict(s, moisture_binding=self._soil_binding(s['moisture'], extras_binding),
                                          temp_binding=self._soil_binding(s['temp'], extras_binding),
                                          ec_binding=self._soil_binding(s['ec'], extras_binding)) for s in soil],
            'divumwx_battery_names': json.dumps(battery_names, ensure_ascii=False),
            # The station's time zone name for archive.json meta.timezone.
            'divumwx_timezone': json.dumps(system_timezone()),
            'divumwx_page_background': json.dumps(page_background),
            'divumwx_season_type': json.dumps(season_type),
            'divumwx_solar_array_watts': json.dumps(solar_array_watts),
            # A plain string (not JSON): a data binding name for template tags.
            'divumwx_extras_binding': extras_binding,
            'divumwx_warnings_source': json.dumps(warnings_source),
            # The alert bar's festival greetings ([DivumWXCards] festivals):
            # "all" (the default), [] for none, or a list of names.
            'divumwx_festivals': json.dumps(self._festivals(cards_section)),
            # Air Quality card index: "daqi", "eaqi" or "epa" (aq_scheme()).
            'divumwx_aq_scheme': json.dumps(air_quality_scheme),
            # [DivumWXCards] aq_fill_online = true: a particle sensor's
            # missing PM2.5/PM10 are filled from Open-Meteo (default off).
            'divumwx_aq_fill_online': json.dumps(aq_fill_online),
            'divumwx_lang': json.dumps(lang),
            'divumwx_strings_payload': json.dumps(strings_payload),
            # Release version for the dashboard footer (archive.json meta).
            # shown in the dashboard footer, so the display form (3.0.0β)
            'divumwx_version': json.dumps(DIVUMWX_VERSION_LABEL),
            # the edition, for pages both dashboards share (stationinfo.html)
            'divumwx_style': json.dumps(dashboard_style(cards_section)),
            'divumwx_available_files': json.dumps(self._available_files()),
            # $divumwx_forecast_model: the Open-Meteo model this station's
            # forecast is pinned to ([WeatherAPI] [[Forecast]]
            # forecast_model; '' = Open-Meteo's best match), as a JSON
            # string. The meteogram (meteogram.js) opens on it.
            'divumwx_forecast_model': json.dumps(self._forecast_model()),
            # $divumwx_onthisday: the On This Day page's figures as a JSON
            # string (user.divumwx_onthisday). A callable, so the database
            # is only queried by the template that uses it
            # (jsondata/onthisday.json.tmpl), not by every template.
            'divumwx_onthisday': self._onthisday(timespan, db_lookup),
        }
        return [search_list_extension]

    # Optional files in jsondata/ that only exist when their feature is
    # switched on or a separate extension writes them. archive.json's
    # meta.available_files says which of these are there, so the browser
    # skips the rest instead of requesting them every 30 seconds for a 404.
    OPTIONAL_JSONDATA_FILES = (
        'cold.txt',              # [WeatherAPI][[ColdAlert]] (England)
        'heat.txt',              # [WeatherAPI][[HeatAlert]] (England)
        'flood.txt',             # [WeatherAPI][[Flood]] (England)
        'openweathermap.txt',    # [WeatherAPI] OpenWeather alerts
        'meteoalarm.json',       # user.divumwx_meteoalarm
        'metofficerss.txt',      # Met Office RSS warnings
        'aurora.txt',            # AuroraWatch UK
        'cloud_coverage.json',   # the separate weewx-Cloud_coverage extension
        'solar_data.json',       # SolarAssistant (solar cards)
        'airquality.txt',        # Open-Meteo air quality
    )

    def _available_files(self):
        """Which OPTIONAL_JSONDATA_FILES exist in this report's jsondata
        directory right now. Checked on every report run, so a feature
        switched on later is picked up at the next archive interval."""
        skin_dict = getattr(self.generator, 'skin_dict', {})
        weewx_root = self.generator.config_dict.get('WEEWX_ROOT', '')
        html_root = skin_dict.get('HTML_ROOT', '')
        jsondata = os.path.join(weewx_root, html_root, 'jsondata')
        return [name for name in self.OPTIONAL_JSONDATA_FILES
                if os.path.isfile(os.path.join(jsondata, name))]

    def _forecast_model(self):
        try:
            fc = self.generator.config_dict.get('WeatherAPI', {}).get('Forecast', {})
            if fc.get('api_type', 'openmeteo') != 'openmeteo':
                return ''
            return str(fc.get('forecast_model', '') or '').strip()
        except Exception:
            return ''

    def _onthisday(self, timespan, db_lookup):
        def divumwx_onthisday():
            from user.divumwx_onthisday import build_json
            # The month files behind the page's date picker go in
            # <HTML_ROOT>/jsondata/onthisday/, next to onthisday.json.
            skin_dict = getattr(self.generator, 'skin_dict', {})
            out_dir = os.path.join(self.generator.config_dict.get('WEEWX_ROOT', ''),
                                   skin_dict.get('HTML_ROOT', ''), 'jsondata', 'onthisday')
            return build_json(db_lookup(), timespan.stop, out_dir)
        return divumwx_onthisday

    def _last_span(self, timespan, db_lookup):
        from weewx.tags import TimespanBinder
        from weeutil.weeutil import TimeSpan
        gen = self.generator
        stop = timespan.stop

        def divumwx_last(seconds, data_binding=None):
            # Same as WeeWX's $span (context 'day', the report's formatter,
            # converter and skin options), but start = stop - seconds.
            return TimespanBinder(TimeSpan(stop - int(seconds), stop), db_lookup,
                                  data_binding=data_binding, context='day',
                                  formatter=gen.formatter, converter=gen.converter,
                                  skin_dict=gen.skin_dict)
        return divumwx_last

    def _read_all_lang_strings(self):
        """Read every skins/DivumWX/lang/*.conf file's [Texts] section
        directly via configobj, keyed by language code (the filename minus
        '.conf'). This deliberately does NOT go through WeeWX's own
        $gettext()/Gettext search-list class -- that mechanism only ever
        has access to the ONE lang file matching this report's own
        configured `lang` setting (it's loaded as part of building
        self.generator.skin_dict, before any template ever runs), so there
        is no way to ask it for a *different* language's text mid-render.
        Reading the files ourselves, with the same configobj library WeeWX
        itself uses internally, is the only way to get every language's
        text into one JSON payload for the client-side switcher.

        The skin's own directory is derived from skin_dict, the same
        SKIN_ROOT/skin fields weewx.cheetahgenerator.SkinInfo exposes as
        $SKIN_ROOT/$skin -- not hardcoded, so this keeps working regardless
        of install layout (pip vs setup.py, a relocated WEEWX_ROOT, etc).
        """
        skin_dict = getattr(self.generator, 'skin_dict', {})
        weewx_root = self.generator.config_dict.get('WEEWX_ROOT', '')
        skin_root = skin_dict.get('SKIN_ROOT', 'skins')
        skin_name = skin_dict.get('skin', 'DivumWX')
        lang_dir = os.path.join(weewx_root, skin_root, skin_name, 'lang')

        result = {}
        for path in sorted(glob.glob(os.path.join(lang_dir, '*.conf'))):
            code = os.path.splitext(os.path.basename(path))[0]
            try:
                conf = configobj.ConfigObj(path, encoding='utf-8')
                texts = conf.get('Texts', {})
                # configobj can hand back nested Section objects for [Texts]
                # sub-blocks (pgettext-style contexts) as well as plain
                # string values -- only the plain [Texts] key = "value"
                # entries are relevant to $gettext()/DivumWXI18N.t(), so
                # skip anything that isn't a plain string rather than
                # letting json.dumps choke on a non-serializable Section.
                result[code] = {
                    k: v for k, v in texts.items() if isinstance(v, str)
                }
            except Exception as e:
                # One malformed .conf file must not take down
                # archive.json/charts.json generation too -- they share
                # this same search list extension instance.
                log.warning("divumwx_cards: skipping unreadable lang file %s: %s", path, e)
                continue
        return result
