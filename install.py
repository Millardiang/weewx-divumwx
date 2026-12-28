# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""weewx-DivumWX extension installer.

Structured as a real WeeWX ExtensionInstaller (weecfg.extension).
Single, self-contained file -- nothing else to import.
This file's job:
  1. verify WeeWX version and required dependencies before touching
     anything (see check_all_dependencies below),
  2. declare the pieces WeeWX's own installer machinery already handles
     natively (Services lists — see weewx.all_service_groups),
  3. interactively prompt for anything that can't have a sane invented
     default (secrets, region choices, airport/region codes),
  4. call the merge functions below in order, in the additions-file order.
"""

import importlib.util
import os
import re
import shutil

import weewx  # for weewx.__version__
import weecfg
from weecfg.extension import ExtensionInstaller
from weeutil.weeutil import y_or_n


def _load_divumwx_version():
    """
    Reads DIVUMWX_VERSION from bin/user/divumwx_version.py -- the single
    source of truth also used by the runtime and the dashboard. Loaded by
    path because bin/user isn't importable while weectl runs this file.

    Two locations, because weectl loads this file from two places:
      - the unpacked release archive during install:
            <archive>/bin/user/divumwx_version.py
      - its saved copy for `weectl extension list/uninstall`:
            <USER_ROOT>/installer/divumwx/install.py -> <USER_ROOT>/divumwx_version.py
    Must never raise: a failure here makes weectl unable to list or
    uninstall the extension at all.
    """
    here = os.path.dirname(os.path.abspath(__file__))
    for path in (os.path.join(here, 'bin', 'user', 'divumwx_version.py'),
                 os.path.join(here, os.pardir, os.pardir, 'divumwx_version.py')):
        if not os.path.isfile(path):
            continue
        try:
            spec = importlib.util.spec_from_file_location('_divumwx_version', path)
            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)
            return module.DIVUMWX_VERSION
        except Exception:
            continue
    return 'unknown'


DIVUMWX_VERSION = _load_divumwx_version()


# =====================================================================
# Pre-flight checks: WeeWX version + required Python packages.
#
# Run once, at the very top of configure(), before anything is written.
#
# NOTE -- this used to also check for the third-party weewx-skyfield /
# weewx-celestial WeeWX extensions, conditional on whether the person
# opted into the DivumWXSkyfield/DivumWXCelestial report pages. Both the
# check and those two report pages are currently removed from this
# installer -- see check_all_dependencies()'s docstring below for why
# and how to re-enable.
# =====================================================================

MIN_WEEWX_VERSION = (5, 0, 0)

REQUIRED_PYTHON_PACKAGES = ['requests', 'skyfield']


def _version_tuple(version_string):
    """'5.4.0' -> (5, 4, 0). Tolerates non-numeric suffixes (e.g. '5.5.0rc1')."""
    parts = []
    for chunk in version_string.split('.')[:3]:
        digits = ''
        for ch in chunk:
            if ch.isdigit():
                digits += ch
            else:
                break
        parts.append(int(digits) if digits else 0)
    while len(parts) < 3:
        parts.append(0)
    return tuple(parts)


def check_weewx_version(printer, min_version=MIN_WEEWX_VERSION):
    """
    Returns True if the running WeeWX is >= min_version. DivumWX (and the
    astronomy skins it depends on) require WeeWX 5's pip-installed layout
    and StdWXCalculate/StdWXXTypes API -- refuses to configure against
    WeeWX 4.x rather than writing config that fails at report-generation
    time in a way that's much harder to diagnose than a clear refusal now.
    """
    running = _version_tuple(weewx.__version__)
    if running < min_version:
        printer.out(
            f"ERROR: DivumWX requires WeeWX {'.'.join(map(str, min_version))} "
            f"or later. This system is running WeeWX {weewx.__version__}. "
            f"Please upgrade WeeWX before installing DivumWX.", level=1)
        return False
    return True


def _module_available(module_name):
    """
    importlib.util.find_spec raises ModuleNotFoundError (rather than
    returning None) when the PARENT package doesn't exist -- e.g.
    find_spec('user.wxskyfield') raises if 'user' itself isn't a package
    yet, which happens on a bare WeeWX install with no extensions at all.
    Wrapped here so every caller gets a plain True/False either way.
    """
    try:
        return importlib.util.find_spec(module_name) is not None
    except ModuleNotFoundError:
        return False


def check_python_dependencies(packages=REQUIRED_PYTHON_PACKAGES):
    """Returns a list of required Python packages NOT importable on this system."""
    return [pkg for pkg in packages if not _module_available(pkg)]


def check_all_dependencies(printer):
    """
    Runs all pre-flight checks and prints ONE consolidated report covering
    every problem found, rather than failing on the first issue -- so the
    person doesn't have to re-run this repeatedly to discover each missing
    piece one at a time.

    HARD requirements (abort install if missing): WeeWX version, the
    Python packages Requests/Skyfield -- DivumWX's own code imports these
    directly, so their absence is a guaranteed crash with no fallback.
    The Skyfield *Python package* is what DivumWX's own SkyfieldLoopData
    service uses directly for the main dashboard's almanac data (moon
    phase, sun events, etc.) -- still required even with the item below.

    NOTE -- weewx-skyfield / weewx-celestial (third-party WeeWX
    extensions) and the DivumWXSkyfield/DivumWXCelestial report pages
    that depended on them are REMOVED from this installer for now (see
    the DIVUMWX_SKYFIELD_/DIVUMWX_CELESTIAL_* merge functions and
    DivumwxInstaller.__init__'s files= manifest, both below, for the
    full removal). Root cause: SkyfieldLoopData's _find_sky() located
    weewx-skyfield's already-loaded ephemeris by reaching into
    weewx.almanac.almanacs and matching an exact class-module string --
    confirmed, on a real deployment with otherwise-correct config and
    permissions, to silently never match (weewx-skyfield's actual
    internal module layout didn't match the hardcoded string), with the
    only symptom being a DEBUG-level log line invisible at normal
    verbosity and an almanac.json that never got written, no error
    anywhere. Re-enable by restoring the install_astro_reports prompt
    and its three call sites in configure() (git-blame/diff against an
    earlier revision of this file to find them) once SkyfieldLoopData
    loads its own ephemeris directly (see divumwx.py's SkyfieldLoopData)
    rather than depending on weewx-skyfield's internals, at which point
    this hard dependency on weewx-skyfield/weewx-celestial goes away
    entirely regardless.

    Returns True unless a HARD requirement is missing.
    """
    ok = check_weewx_version(printer)

    missing_packages = check_python_dependencies()
    if missing_packages:
        ok = False
        apt_names = ' '.join(f'python3-{pkg}' for pkg in missing_packages)
        printer.out(
            f"ERROR: missing required Python package(s): {', '.join(missing_packages)}.\n"
            f"  WeeWX installed from the Debian package (APT):\n"
            f"      sudo apt install {apt_names}\n"
            f"  WeeWX installed with pip (activate its virtual environment first):\n"
            f"      python3 -m pip install {' '.join(missing_packages)}", level=1)

    return ok


# =====================================================================
# Merge helpers.
# =====================================================================

def as_list(value):
    """
    configobj returns a comma-separated config value as:
      - a plain string, if there's exactly one item
      - a list, if there are 0 or 2+ items (data_services = , -> [])
    Normalize any of these shapes to a list of non-empty, stripped strings.
    """
    if value is None:
        return []
    if isinstance(value, str):
        value = value.strip()
        return [value] if value else []
    # already a list
    return [v.strip() for v in value if v and v.strip()]


DIVUMWX_CALCULATIONS = {
    'vpd': 'software',
    'AirDensity': 'software',
    'ET': 'software',
    'lightning_strike_count': 'prefer_hardware',
    # windrun/beaufort/abs_humidity/GTS/GTSdate/utcoffsetLMT/dayET/ET24/
    # yearGDD/seasonGDD/rain/hail (seen in one sample weewx.conf) are
    # driver-specific settings (GW1000/Ecowitt), not related to DivumWX
    # at all -- deliberately NOT declared here. DivumWX's installer
    # should not enforce or override driver-level calculation choices.
}


def is_fresh_divumwx_install(cfg):
    """
    'Fresh install' = [StdReport][[DivumWXReport]] doesn't exist yet --
    nothing else in this file ever creates that subsection. Kept as the
    single source of truth for fresh-install detection (see configure()
    below); WeeWX's own installer engine merges Services entries BEFORE
    configure() runs on every install, fresh or not, so checking for
    DivumWX's own service entries would always report False and is not
    used here.
    """
    return 'DivumWXReport' not in cfg.get('StdReport', {})


def apply_calculation_merges(cfg, calculations=DIVUMWX_CALCULATIONS, fresh_install=None):
    """
    Mutates cfg['StdWXCalculate']['Calculations'] in place.

    - A key that doesn't exist yet is added outright (no conflict possible).
    - A key that already exists with the SAME value is left alone, reported
      as 'unchanged'.
    - A key that already exists with a DIFFERENT value:
        * fresh_install=True  -> forced to DivumWX's value, reported as 'forced'
        * fresh_install=False -> left as-is, reported as 'conflicts'
      If fresh_install is None, it's auto-detected via is_fresh_divumwx_install(cfg).

    Returns a dict: {'added': {...}, 'unchanged': {...}, 'forced': {...}, 'conflicts': {...}}
    """
    if fresh_install is None:
        fresh_install = is_fresh_divumwx_install(cfg)

    calc = cfg['StdWXCalculate']['Calculations']
    report = {'added': {}, 'unchanged': {}, 'forced': {}, 'conflicts': {}, 'fresh_install': fresh_install}

    for key, wanted in calculations.items():
        if key not in calc:
            calc[key] = wanted
            report['added'][key] = wanted
        elif calc[key] == wanted:
            report['unchanged'][key] = wanted
        elif fresh_install:
            report['forced'][key] = (calc[key], wanted)
            calc[key] = wanted
        else:
            report['conflicts'][key] = (calc[key], wanted)
            # deliberately NOT changed here

    return report


DIVUMWX_STANDALONE_SECTIONS = {
    'AirDensity': {'algorithm': 'simple'},
    'vpd': {'algorithm': 'tetens'},
    'RadiationDays': {'min_sunshine': '120'},
    'Sunduration': {'global_coeff': '1.0', 'B_coeff': '0.06'},
    'LastNonZero': {'algorithm': 'simple'},
}


def _apply_default_only_subsection(parent_section, subsection_name, default_keys):
    """
    Ensure parent_section[subsection_name] exists. For each key in
    default_keys: set it ONLY if missing from the subsection. Existing
    values (however they got there — DivumWX's own prior run, or a
    user hand-edit) are never overwritten.

    Returns a report dict: {'created_subsection': bool, 'defaulted': {...}}
    """
    report = {'created_subsection': False, 'defaulted': {}}

    if subsection_name not in parent_section:
        parent_section[subsection_name] = {}
        report['created_subsection'] = True

    sub = parent_section[subsection_name]
    for key, wanted in default_keys.items():
        if key not in sub:
            sub[key] = wanted
            report['defaulted'][key] = wanted

    return report


def apply_standalone_sections_merge(cfg, sections=DIVUMWX_STANDALONE_SECTIONS):
    """
    Applies the set-once-only policy to each of the standalone top-level
    sections. Returns {section_name: report} for all five.
    """
    return {
        name: _apply_default_only_subsection(cfg, name, keys)
        for name, keys in sections.items()
    }


def _enforce_flat_subsection(section, wanted):
    """
    Sets every key in `wanted` onto `section`, overwriting anything
    different. Returns the list of keys that actually changed. Used for
    structural blocks that must not diverge from the skin's own required
    shape (e.g. DivumWXReport's [[[Defaults]]] blocks below) -- same
    always-enforced policy already used for report Units/Groups.
    """
    changed = []
    for key, wanted_value in wanted.items():
        if section.get(key) != wanted_value:
            section[key] = wanted_value
            changed.append(key)
    return changed


# =====================================================================
# [StdReport][[DivumWXReport]]
# =====================================================================

DIVUMWX_REPORT_UNITS_GROUPS = {
    'group_altitude': 'meter',
    'group_degree_day': 'degree_C_day',
    'group_pressure': 'hPa',
    'group_rain': 'mm',
    'group_rainrate': 'mm_per_hour',
    'group_speed': 'meter_per_second',
    'group_speed2': 'meter_per_second2',
    'group_temperature': 'degree_C',
    # Unit-label overrides -- same [[[[[Groups]]]]] subsection, not a
    # separate block. Quoted because these are literal display strings
    # (e.g. 'in' for inHg), not group-name -> unit-name assignments like
    # the group_* keys above.
    'mbar': '"mbar"',
    'hPa': '"hPa"',
    'inHg': '"in"',
    'kPa': '"kPa"',
    'mmHg': '"mmHg"',
    'mm_per_hour': '"mm"',
    'cm_per_hour': '"cm"',
    'inch_per_hour': '"in"',
    'km_per_hour': '"km/h"',
    'knot': '"kts"',
    'meter_per_second': '"m/s"',
    'mile_per_hour': '"mph"',
}

DIVUMWX_REPORT_LABELS = {
    'day': '" day", " days"',
    'hour': '" hour", " hours"',
    'minute': '" minute", " minutes"',
    'second': '" second", " seconds"',
    'NONE': '""',
}

DIVUMWX_REPORT_GENERIC_LABELS = {
    'txBatteryStatus': 'Transmitter',
    'windBatteryStatus': 'Wind',
    'rainBatteryStatus': 'Rain',
    'outTempBatteryStatus': 'Outside Temperature',
    'inTempBatteryStatus': 'Inside Temperature',
    'consBatteryVoltage': 'Console',
    'heatingVoltage': 'Heating',
    'supplyVoltage': 'Supply',
    'referenceVoltage': 'Reference',
    'rain_today': 'Rain Today',
    'wind': 'Wind',
}

DIVUMWX_REPORT_ORDINATES = ('North, NNE, NE, ENE, East, ESE, SE, SSE, South, '
                             'SSW, SW, WSW, West, WNW, NW, NNW, N/A')

# Must match DIVUMWX_LIVEDATA_UNIT_SYSTEM below -- loop.json and every
# report-generated JSON file (charts.json, archive.json) need to agree on
# one canonical unit system, since the front-end (cardsBundleNew.js etc.)
# does its own display-unit conversion/formatting from a known, fixed
# baseline rather than reading whatever unit system happened to be active
# per station. See apply_divumwx_report_merge()'s docstring for why this
# is enforced unconditionally, and why it's written with an explicit
# in-file weewx.conf comment rather than silently.
DIVUMWX_REPORT_UNIT_SYSTEM = 'METRICWX'

DIVUMWX_REPORT_UNIT_SYSTEM_COMMENT = [
    '',
    '# DO NOT CHANGE THIS VALUE. DivumWX requires unit_system = METRICWX',
    '# here, regardless of this station\'s own configured unit system.',
    '#',
    '# loop.json (via [LiveData], see its own unit_system a little further',
    '# down this file) is hardcoded to METRICWX and always has been. If',
    '# DivumWXReport uses anything else, charts.json and archive.json will',
    '# disagree with loop.json on units for the exact same observations --',
    '# the front-end has no way to reconcile that; it expects one',
    '# consistent baseline throughout and does its own conversion to the',
    '# visitor\'s preferred display units from there.',
    '#',
    '# Concretely: on a station whose own unit_system is US, changing this',
    '# back to US (or removing it) makes every number in charts.json and',
    '# archive.json come through in US units while loop.json stays metric',
    '# -- this is the exact "bizarre things happen" bug reported by a US',
    '# user in beta and fixed by pinning this value.',
    '#',
    '# If DivumWX is ever updated to do its own explicit per-field unit',
    '# conversion in every .tmpl file (rather than relying on one ambient',
    "# report-level baseline), this constraint could be lifted -- but that's",
    '# a substantial rewrite of charts_json.tmpl/archive_json.tmpl, not a',
    '# config change, and hasn\'t happened as of this fix.',
]

DIVUMWX_REPORT_SEARCH_LIST_EXTENSIONS = [
    'user.stats.MyStats', 'user.divumwx.TimeSince', 'user.divumwx_cards.DivumwxCards',
]

# Language codes DivumWX ships a skins/DivumWX/lang/<code>.conf for, in the
# order offered at install time. 'en' is the reference dictionary (see that
# file's own header comment) and is always available even though it's not a
# translation. Adding a new language later means: (1) drop a new
# lang/<code>.conf next to these (en.conf is the template to copy), (2) add
# its files= entry in DivumwxInstaller.__init__ below, (3) add it here.
#
# All 32 below carry the full 740-key [Texts] set from en.conf (every
# card, not just the barometer trend phrases) -- verified via ConfigObj
# parse + Cheetah render before being added here.
DIVUMWX_LANG_CHOICES = {
    'en':    'English',
    'en_US': 'English (US)',
    'ar':    'العربية (Arabic)',
    'bg':    'Български (Bulgarian)',
    'br':    'Brezhoneg (Breton)',
    'ca':    'Català (Catalan)',
    'cn':    '中文 (Chinese, Simplified)',
    'cy':    'Cymraeg (Welsh)',
    'cz':    'Čeština (Czech)',
    'da':    'Dansk (Danish)',
    'de':    'Deutsch (German)',
    'es':    'Español (Spanish)',
    'eu':    'Euskara (Basque)',
    'fr':    'Français (French)',
    'gd':    'Gàidhlig (Scottish Gaelic)',
    'gr':    'Ελληνικά (Greek)',
    'hi':    'हिन्दी (Hindi)',
    'it':    'Italiano (Italian)',
    'ja':    '日本語 (Japanese)',
    'nl':    'Nederlands (Dutch)',
    'no':    'Norsk (Norwegian)',
    'pl':    'Polski (Polish)',
    'pt':    'Português (Portuguese)',
    'sv':    'Svenska (Swedish)',
    'fi':    'Suomi (Finnish)',
    'hu':    'Magyar (Hungarian)',
    'is':    'Íslenska (Icelandic)',
    'ta':    'தமிழ் (Tamil)',
    'th':    'ไทย (Thai)',
    'tr':    'Türkçe (Turkish)',
    'uk':    'Українська (Ukrainian)',
    'ur':    'اردو (Urdu)',
}


def apply_divumwx_report_merge(cfg, html_root, lang=None):
    """
    Mutates cfg['StdReport']['DivumWXReport'] in place, creating it if
    needed.

    IMPORTANT: the real target shape nests Units/Groups THREE levels
    below DivumWXReport, via an intermediate [[[Defaults]]] block --
    [[[Defaults]]][[[[Units]]]][[[[[Groups]]]]] -- not two levels as an
    earlier version of this function assumed. Also now covers
    Labels/Generic/Ordinates (same [[[Defaults]]] block), skin_semantics,
    CheetahGenerator's search_list_extensions and DVMDATA template
    mapping, and Generators.

    skin/enable/HTML_ROOT/skin_semantics: set-once (never overwrite a
    user's deliberate override on reinstall).

    Everything under [[[Defaults]]], plus CheetahGenerator, Generators,
    and unit_system: always enforced -- these are the skin's own required
    wiring, not user-tunable preference (same policy the Units/Groups
    handling already used, and per the skin's own stated reasoning that
    these "must not be changed, to avoid affecting other skins").

    unit_system specifically: WeeWX reports default their unit_system from
    [StdReport]'s top-level setting (which in turn usually follows the
    station's own configured unit system) unless a report overrides it.
    DivumWXReport was never overriding it, so a US-configured station got
    a US-unit-system report -- while [LiveData] (loop.json) has always
    been hardcoded to METRICWX (see DIVUMWX_LIVEDATA_UNIT_SYSTEM below).
    That mismatch is exactly what caused "bizarre things" for US users.
    Enforced unconditionally (not set-once), same as LiveData's, so an
    existing install with a stale/wrong value gets corrected on upgrade
    too, not just on fresh install -- and written with an explicit
    DIVUMWX_REPORT_UNIT_SYSTEM_COMMENT directly above it in weewx.conf
    itself (not just here in the Python source), since this line sits in
    a file people hand-edit and the reasoning needs to be visible right
    where someone would go to change it.
    """
    report = {
        'created_subsection': False,
        'skin_enforced': False,
        'enable_defaulted': False,
        'html_root_set': False,
        'skin_semantics_defaulted': False,
        'unit_system_enforced': False,
        'lang_enforced': False,
        'defaults_enforced': [],
        'cheetah_enforced': [],
        'generators_enforced': False,
    }

    if 'DivumWXReport' not in cfg['StdReport']:
        cfg['StdReport']['DivumWXReport'] = {}
        report['created_subsection'] = True
    dr = cfg['StdReport']['DivumWXReport']

    if dr.get('skin') != 'DivumWX':
        dr['skin'] = 'DivumWX'
        report['skin_enforced'] = True
    if 'enable' not in dr:
        dr['enable'] = 'true'
        report['enable_defaulted'] = True
    if 'HTML_ROOT' not in dr or not dr['HTML_ROOT']:
        dr['HTML_ROOT'] = html_root
        report['html_root_set'] = True
    if 'skin_semantics' not in dr:
        dr['skin_semantics'] = '2'
        report['skin_semantics_defaulted'] = True

    # lang: this is WeeWX's own real [StdReport][[<report>]] lang setting
    # (see https://weewx.com/docs/latest/custom/localization/), not a
    # DivumWX invention -- CheetahGenerator uses it to pick which
    # skins/DivumWX/lang/<code>.conf to merge in as the active [Texts]
    # dictionary for $gettext(...) lookups in the two .tmpl files. Passed
    # in from configure()'s prompt; enforced (not set-once) so re-running
    # the installer is the supported way to change language later, same
    # policy as unit_system just below. A caller that doesn't pass lang at
    # all (e.g. an isolated unit test) leaves whatever's already there
    # untouched rather than forcing a default -- only a real, deliberately
    # chosen code overwrites it.
    if lang is not None and dr.get('lang') != lang:
        dr['lang'] = lang
        report['lang_enforced'] = True

    if dr.get('unit_system') != DIVUMWX_REPORT_UNIT_SYSTEM:
        dr['unit_system'] = DIVUMWX_REPORT_UNIT_SYSTEM
        report['unit_system_enforced'] = True
    # Comment is (re-)applied every run, independent of unit_system_enforced
    # above, so it survives even if some other tool or a manual edit strips
    # comments but leaves the value -- cheap, and there's no reason for it
    # to ever be missing.
    try:
        dr.comments['unit_system'] = list(DIVUMWX_REPORT_UNIT_SYSTEM_COMMENT)
    except AttributeError:
        # cfg isn't a real ConfigObj (e.g. a plain dict in a unit test) --
        # comments aren't representable, harmless to skip.
        pass

    # [[[Defaults]]] -- structural, always enforced
    dr.setdefault('Defaults', {})
    defaults = dr['Defaults']

    defaults.setdefault('Units', {})
    defaults['Units'].setdefault('Groups', {})
    report['defaults_enforced'] += _enforce_flat_subsection(
        defaults['Units']['Groups'], DIVUMWX_REPORT_UNITS_GROUPS)

    defaults.setdefault('Labels', {})
    report['defaults_enforced'] += _enforce_flat_subsection(
        defaults['Labels'], DIVUMWX_REPORT_LABELS)

    defaults.setdefault('Generic', {})
    report['defaults_enforced'] += _enforce_flat_subsection(
        defaults['Generic'], DIVUMWX_REPORT_GENERIC_LABELS)

    defaults.setdefault('Ordinates', {})
    if defaults['Ordinates'].get('directions') != DIVUMWX_REPORT_ORDINATES:
        defaults['Ordinates']['directions'] = DIVUMWX_REPORT_ORDINATES
        report['defaults_enforced'].append('Ordinates.directions')

    # [[[CheetahGenerator]]] -- structural, always enforced.
    #
    # encoding = utf8, NOT WeeWX's own default of html_entities. Every
    # template this report's CheetahGenerator ever runs -- the
    # DVMDATA.WeatherData/AllCharts/Strings stanzas immediately below --
    # produces a JSON file (archive.json, charts.json, strings.json),
    # never an actual HTML page (DivumWX's HTML is entirely static;
    # there is no index.html.tmpl-equivalent under this report the way
    # there is under DivumWXSkyfield/DivumWXCelestial below, where
    # html_entities is correct). html_entities is the right choice for
    # safely embedding text into real HTML markup, but it does that by
    # converting non-ASCII characters into decimal HTML entities (e.g.
    # "\u00f8" -> "&#248;") -- which is exactly wrong for JSON: the
    # entity string lands in the JSON value as literal text, and
    # anything that reads that value with .textContent (which does not
    # decode HTML entities, unlike .innerHTML) displays the literal
    # "&#248;" on screen instead of "\u00f8". This is what caused
    # station names containing e.g. Danish "\u00f8" to render as
    # "S&#248;marken" instead of "S\u00f8marken" -- and, more broadly,
    # put every translated phrase containing a non-ASCII character in
    # strings.json at the same risk, not just station_location.
    dr.setdefault('CheetahGenerator', {})
    cg = dr['CheetahGenerator']
    if cg.get('encoding') != 'utf8':
        cg['encoding'] = 'utf8'
        report['cheetah_enforced'].append('encoding')
    if cg.get('search_list_extensions') != DIVUMWX_REPORT_SEARCH_LIST_EXTENSIONS:
        cg['search_list_extensions'] = list(DIVUMWX_REPORT_SEARCH_LIST_EXTENSIONS)
        report['cheetah_enforced'].append('search_list_extensions')

    cg.setdefault('DVMDATA', {})
    dvmdata = cg['DVMDATA']
    # Same reasoning as the outer encoding above -- DVMDATA is
    # specifically the JSON-only stanza, so this matters even more than
    # the outer setting (which DVMDATA would otherwise inherit anyway,
    # but is set explicitly here too so this stays correct even if a
    # future stanza is added under this same CheetahGenerator that
    # genuinely does need html_entities for real HTML output).
    if dvmdata.get('encoding') != 'utf8':
        dvmdata['encoding'] = 'utf8'
        report['cheetah_enforced'].append('DVMDATA.encoding')
    dvmdata.setdefault('AllCharts', {})
    if dvmdata['AllCharts'].get('template') != 'jsondata/charts.json.tmpl':
        dvmdata['AllCharts']['template'] = 'jsondata/charts.json.tmpl'
        report['cheetah_enforced'].append('DVMDATA.AllCharts.template')
    dvmdata.setdefault('WeatherData', {})
    if dvmdata['WeatherData'].get('template') != 'jsondata/archive.json.tmpl':
        dvmdata['WeatherData']['template'] = 'jsondata/archive.json.tmpl'
        report['cheetah_enforced'].append('DVMDATA.WeatherData.template')
    dvmdata.setdefault('Strings', {})
    if dvmdata['Strings'].get('template') != 'jsondata/strings.json.tmpl':
        dvmdata['Strings']['template'] = 'jsondata/strings.json.tmpl'
        report['cheetah_enforced'].append('DVMDATA.Strings.template')
    # On This Day page (DivumWX-3): jsondata/onthisday.json.
    dvmdata.setdefault('OnThisDay', {})
    if dvmdata['OnThisDay'].get('template') != 'jsondata/onthisday.json.tmpl':
        dvmdata['OnThisDay']['template'] = 'jsondata/onthisday.json.tmpl'
        report['cheetah_enforced'].append('DVMDATA.OnThisDay.template')

    # [[[Generators]]] -- structural, always enforced
    dr.setdefault('Generators', {})
    if dr['Generators'].get('generator_list') != 'weewx.cheetahgenerator.CheetahGenerator':
        dr['Generators']['generator_list'] = 'weewx.cheetahgenerator.CheetahGenerator'
        report['generators_enforced'] = True

    return report


# =====================================================================
# [StdReport][[DivumWXSkyfield]]
# =====================================================================

DIVUMWX_SKYFIELD_DEFAULTS = {
    'lang': 'en',
    'star_mag_limit': '5.0',
    'star_label_mag': '2.5',
    'constellation_lines': 'true',
}

DIVUMWX_SKYFIELD_SEARCH_LIST_EXTENSIONS = ['user.wxskyfield_sky.SkyfieldSky']


# NOT CALLED FROM configure() AT THIS STAGE -- see check_all_dependencies()'s
# docstring near the top of this file. Kept defined, not deleted, so the fixes
# already reviewed here aren't lost when this gets re-enabled.
def apply_divumwx_skyfield_report_merge(cfg, html_root):
    """
    Mutates cfg['StdReport']['DivumWXSkyfield'] in place. html_root here
    is the FULL resolved path (already including the 'skyfield' segment)
    -- this function doesn't append it itself, the caller controls that.

    skin/enable/HTML_ROOT: set-once.
    lang/star_mag_limit/star_label_mag/constellation_lines: treated as
    user-tunable DISPLAY preferences (set only if missing, never
    overwritten) rather than always-enforced structural fields -- unlike
    Units/Groups elsewhere in this file, nothing marks these as "must
    never change" in the source config, so this is a judgment call;
    revisit if that's wrong.
    CheetahGenerator/CopyGenerator/Generators: structural, always enforced.
    """
    report = {
        'created_subsection': False,
        'skin_enforced': False,
        'enable_defaulted': False,
        'html_root_set': False,
        'defaults_set': [],
        'cheetah_enforced': [],
        'copy_enforced': False,
        'generators_enforced': False,
    }

    if 'DivumWXSkyfield' not in cfg['StdReport']:
        cfg['StdReport']['DivumWXSkyfield'] = {}
        report['created_subsection'] = True
    ds = cfg['StdReport']['DivumWXSkyfield']

    if ds.get('skin') != 'DivumWXSkyfield':
        ds['skin'] = 'DivumWXSkyfield'
        report['skin_enforced'] = True
    if 'enable' not in ds:
        ds['enable'] = 'true'
        report['enable_defaulted'] = True
    if 'HTML_ROOT' not in ds or not ds['HTML_ROOT']:
        ds['HTML_ROOT'] = html_root
        report['html_root_set'] = True

    for key, wanted in DIVUMWX_SKYFIELD_DEFAULTS.items():
        if key not in ds:
            ds[key] = wanted
            report['defaults_set'].append(key)

    ds.setdefault('CheetahGenerator', {})
    cg = ds['CheetahGenerator']
    if cg.get('encoding') != 'html_entities':
        cg['encoding'] = 'html_entities'
        report['cheetah_enforced'].append('encoding')
    if cg.get('search_list_extensions') != DIVUMWX_SKYFIELD_SEARCH_LIST_EXTENSIONS:
        cg['search_list_extensions'] = list(DIVUMWX_SKYFIELD_SEARCH_LIST_EXTENSIONS)
        report['cheetah_enforced'].append('search_list_extensions')
    cg.setdefault('ToDate', {})
    cg['ToDate'].setdefault('index', {})
    if cg['ToDate']['index'].get('template') != 'index.html.tmpl':
        cg['ToDate']['index']['template'] = 'index.html.tmpl'
        report['cheetah_enforced'].append('ToDate.index.template')

    ds.setdefault('CopyGenerator', {})
    wanted_copy_once = ['sky.css', 'sky.js', 'astro-nav.js']
    if ds['CopyGenerator'].get('copy_once') != wanted_copy_once:
        ds['CopyGenerator']['copy_once'] = list(wanted_copy_once)
        report['copy_enforced'] = True

    ds.setdefault('Generators', {})
    # Real list, not a comma-joined string -- assigning a plain str with
    # an embedded comma here writes ambiguously to weewx.conf and gets
    # read back as ONE value containing a literal comma (confirmed via a
    # real weewxd run: 'Unable to instantiate generator... not a
    # package', because get_object() received the whole two-generator
    # string as a single dotted import path). A real list serializes as
    # a genuine multi-value config option, same as copy_once just above.
    wanted_generators = ['weewx.cheetahgenerator.CheetahGenerator', 'weewx.reportengine.CopyGenerator']
    if as_list(ds['Generators'].get('generator_list', [])) != wanted_generators:
        ds['Generators']['generator_list'] = list(wanted_generators)
        report['generators_enforced'] = True

    return report


# =====================================================================
# [StdReport][[DivumWXCelestial]]
# =====================================================================

DIVUMWX_CELESTIAL_SEARCH_LIST_EXTENSIONS = ['user.celestial_sky.CelestialSkyPage']

# Template filename for each ToDate sub-report, in the order they appear
# in the reference config. 5 levels of bracket nesting overall --
# [[DivumWXCelestial]] -> [[[CheetahGenerator]]] -> [[[[ToDate]]]] ->
# [[[[[dome_N]]]]] -- the deepest structure anywhere in this file.
DIVUMWX_CELESTIAL_TODATE_TEMPLATES = {
    'index': 'index.html.tmpl',
    'dome': 'dome-svg.txt.tmpl',
    'dome_1': 'dome-svg-1.txt.tmpl',
    'dome_2': 'dome-svg-2.txt.tmpl',
    'dome_3': 'dome-svg-3.txt.tmpl',
    'dome_4': 'dome-svg-4.txt.tmpl',
    'dome_5': 'dome-svg-5.txt.tmpl',
    'dome_6': 'dome-svg-6.txt.tmpl',
    'dome_7': 'dome-svg-7.txt.tmpl',
    'dome_8': 'dome-svg-8.txt.tmpl',
    'dome_9': 'dome-svg-9.txt.tmpl',
    'pass_chart': 'pass-chart.txt.tmpl',
}

DIVUMWX_CELESTIAL_EXTRAS_STATIC = {
    'version': '8.3.4',
    'refresh_rate': '2',
    'expiration_time': '24',
}


# NOT CALLED FROM configure() AT THIS STAGE -- see check_all_dependencies()'s
# docstring near the top of this file. Kept defined, not deleted, so the fixes
# already reviewed here aren't lost when this gets re-enabled.
def apply_divumwx_celestial_report_merge(cfg, html_root, page_update_pwd=None):
    """
    Mutates cfg['StdReport']['DivumWXCelestial'] in place. html_root is
    the full resolved path (already including the 'celestial' segment).

    page_update_pwd: secret, set-once, prompted by the caller -- same
    treatment as OpenWeatherMap's app_id elsewhere in this file. Never
    invented; left unset (flagged needs_prompt) if not supplied and not
    already present. Stored as a PLAIN string -- no wrapping quote
    characters -- see loop_data_file's comment just below for the exact
    same bug this mirrored (and the reason there must be no f-string
    quote-wrapping here either).

    loop_data_file: fixed relative path -- ../jsondata/almanac.json,
    relative to DivumWXCelestial's own HTML_ROOT (one level up = the
    DivumWX root, matching where SkyfieldLoopData actually writes
    almanac.json). Structural, always enforced. NOT the same file as the
    standalone weewx-celestial extension's own loop_data_file
    (../loop-data.txt) -- that extension's own live-data mechanism is
    explicitly out of scope for DivumWX (confirmed: not required by this
    setup).

    IMPORTANT -- this value must be a bare relative path with NO quote
    characters embedded in the Python string. An earlier version of this
    function wrote "'../jsondata/almanac.json'" (double-quoted Python
    string literal whose *contents* were themselves wrapped in single
    quotes) -- those inner single quotes are not string delimiters, they
    are literal characters that end up IN the config value ConfigObj
    writes to weewx.conf, producing the on-disk line
    `loop_data_file = "'../jsondata/almanac.json'"` and pointing
    CheetahGenerator at a path that doesn't exist (confirmed via a real
    weewxd run: FileNotFoundError on archive.json.tmpl's compile step,
    plus a WeeWX server log entry showing dome DVM template.tmpl
    failures). Do not reintroduce nested quoting here.

    copy_once deliberately excludes 'sky.js' -- confirmed via the actual
    skin archive that DivumWXCelestial/ contains no sky.js file at all.
    Listing it in copy_once (as an earlier reference config did) is a
    bug that would either silently no-op or error depending on
    CopyGenerator's handling of a missing source file.
    """
    report = {
        'created_subsection': False,
        'skin_enforced': False,
        'enable_defaulted': False,
        'html_root_set': False,
        'extras_enforced': [],
        'page_update_pwd_set': False,
        'page_update_pwd_needs_prompt': False,
        'cheetah_enforced': [],
        'todate_templates_enforced': [],
        'copy_enforced': False,
        'generators_enforced': False,
    }

    if 'DivumWXCelestial' not in cfg['StdReport']:
        cfg['StdReport']['DivumWXCelestial'] = {}
        report['created_subsection'] = True
    dc = cfg['StdReport']['DivumWXCelestial']

    if dc.get('skin') != 'DivumWXCelestial':
        dc['skin'] = 'DivumWXCelestial'
        report['skin_enforced'] = True
    if 'enable' not in dc:
        dc['enable'] = 'true'
        report['enable_defaulted'] = True
    if 'HTML_ROOT' not in dc or not dc['HTML_ROOT']:
        dc['HTML_ROOT'] = html_root
        report['html_root_set'] = True
    if 'lang' not in dc:
        dc['lang'] = 'en'

    # [[[Extras]]]
    dc.setdefault('Extras', {})
    extras = dc['Extras']
    report['extras_enforced'] += _enforce_flat_subsection(extras, DIVUMWX_CELESTIAL_EXTRAS_STATIC)
    # Bare relative path, no embedded quote characters -- see the
    # IMPORTANT note in this function's docstring above.
    if extras.get('loop_data_file') != '../jsondata/almanac.json':
        extras['loop_data_file'] = '../jsondata/almanac.json'
        report['extras_enforced'].append('loop_data_file')

    if 'page_update_pwd' not in extras or not extras['page_update_pwd']:
        if page_update_pwd:
            # Plain value, no f-string quote-wrapping -- see docstring.
            extras['page_update_pwd'] = page_update_pwd
            report['page_update_pwd_set'] = True
        else:
            report['page_update_pwd_needs_prompt'] = True

    # [[[CheetahGenerator]]]
    dc.setdefault('CheetahGenerator', {})
    cg = dc['CheetahGenerator']
    if cg.get('encoding') != 'html_entities':
        cg['encoding'] = 'html_entities'
        report['cheetah_enforced'].append('encoding')
    if cg.get('search_list_extensions') != DIVUMWX_CELESTIAL_SEARCH_LIST_EXTENSIONS:
        cg['search_list_extensions'] = list(DIVUMWX_CELESTIAL_SEARCH_LIST_EXTENSIONS)
        report['cheetah_enforced'].append('search_list_extensions')

    cg.setdefault('ToDate', {})
    for section_name, template in DIVUMWX_CELESTIAL_TODATE_TEMPLATES.items():
        cg['ToDate'].setdefault(section_name, {})
        if cg['ToDate'][section_name].get('template') != template:
            cg['ToDate'][section_name]['template'] = template
            report['todate_templates_enforced'].append(section_name)

    # [[[CopyGenerator]]]
    dc.setdefault('CopyGenerator', {})
    wanted_copy_once = ['celestial.css', 'astro-nav.js']
    if dc['CopyGenerator'].get('copy_once') != wanted_copy_once:
        dc['CopyGenerator']['copy_once'] = list(wanted_copy_once)
        report['copy_enforced'] = True

    # [[[Generators]]]
    dc.setdefault('Generators', {})
    # Real list, not a comma-joined string -- see identical fix +
    # rationale in apply_divumwx_skyfield_report_merge() just above.
    wanted_generators = ['weewx.cheetahgenerator.CheetahGenerator', 'weewx.reportengine.CopyGenerator']
    if as_list(dc['Generators'].get('generator_list', [])) != wanted_generators:
        dc['Generators']['generator_list'] = list(wanted_generators)
        report['generators_enforced'] = True

    return report


DIVUMWX_LIVE_ASTRO_DIRS = ('skyfield', 'celestial')
DIVUMWX_RETIRED_ASTRO_SKINS = ('DivumWXSkyfield', 'DivumWXCelestial')


def disable_reports_overwriting_astro_pages(cfg, weewx_root, html_root, printer):
    """
    Since 1.7.0 DivumWX ships its own live Skyfield and Celestial pages as
    static files in <html_root>/skyfield/ and <html_root>/celestial/. A
    report that still generates into either directory -- the retired
    DivumWXSkyfield/DivumWXCelestial report pages from earlier releases, or
    the weewx-skyfield/weewx-celestial extensions' own reports pointed at
    the same place -- overwrites the new index.html every report cycle with
    its old page, which then renders unstyled.

    Disables (enable = false) every report that either uses one of the
    retired DivumWX skins or whose HTML_ROOT resolves to one of those two
    directories. Reversible, and nothing else in weewx.conf is touched; a
    weewx-skyfield/weewx-celestial report writing anywhere else keeps
    running. Returns the names disabled.
    """
    std = cfg.get('StdReport', {})
    site_root = std.get('HTML_ROOT', '')
    targets = {os.path.normpath(os.path.join(html_root, d)) for d in DIVUMWX_LIVE_ASTRO_DIRS}
    disabled = []
    for name in list(std.sections) if hasattr(std, 'sections') else []:
        if name == 'Defaults':
            continue
        section = std[name]
        if not hasattr(section, 'get') or str(section.get('enable', 'true')).lower() == 'false':
            continue
        out = section.get('HTML_ROOT', site_root)
        if out and not os.path.isabs(out):
            out = os.path.join(weewx_root, out)
        out = os.path.normpath(out) if out else ''
        if section.get('skin') in DIVUMWX_RETIRED_ASTRO_SKINS or out in targets:
            section['enable'] = 'false'
            disabled.append(name)
            if out in targets:
                why = (f"it writes into {out}, which now holds DivumWX's own live "
                       f"{os.path.basename(out)} page, and would overwrite it every report cycle")
            else:
                why = "that page is retired; DivumWX now ships live Skyfield and Celestial pages"
            printer.out(f"Disabled report [[{name}]] (skin {section.get('skin', '?')}): {why}. "
                        f"Set enable = true there to undo.", level=1)
    return disabled


# NOT CALLED FROM configure() AT THIS STAGE -- see check_all_dependencies()'s
# docstring near the top of this file. Kept defined, not deleted, so the fixes
# already reviewed here aren't lost when this gets re-enabled.
def disable_thirdparty_astronomy_reports(cfg, printer, report_names=('SkyfieldReport', 'CelestialReport')):
    """
    Sets enable = false on the standalone weewx-skyfield/weewx-celestial
    reports -- DivumWX's own DivumWXSkyfield/DivumWXCelestial supersede
    them rather than running both side by side (running both would
    double report-generation work and produce two divergent output
    trees at different HTML_ROOT depths).

    Always enforced, not set-once: if this ran only on first install, a
    later reinstall wouldn't re-disable a report a user had manually
    re-enabled by hand for testing, silently resurrecting the
    duplicate-generation problem. Re-asserting it every run keeps that
    from recurring by surprise.
    """
    changed = []
    for name in report_names:
        section = cfg.get('StdReport', {}).get(name)
        if section is not None and section.get('enable') != 'false':
            section['enable'] = 'false'
            changed.append(name)
    if changed:
        printer.out(f"Disabled third-party report(s) superseded by DivumWX: "
                    f"{', '.join(changed)}", level=1)


# DivumWX's extra fields live in DivumWX's OWN database, never in WeeWX's
# main archive. WeeWX's guidelines: "Extensions should not modify the
# database schemas. If it requires data not found in the default databases,
# an extension should provide its own database and schema."
# (DivumWX 2.0.0 betas/RCs added these columns to weewx.sdb with ALTER
# TABLE; copy_extras_history_from_main() moves that history across.)
DIVUMWX_EXTRAS_BINDING = 'divumwx_extras_binding'
DIVUMWX_EXTRAS_DATABASE = 'divumwx_extras_db'
DIVUMWX_EXTRAS_BINDING_DEFAULTS = {
    'database': DIVUMWX_EXTRAS_DATABASE,
    'table_name': 'archive',
    'manager': 'weewx.manager.DaySummaryManager',
    # The module-level `schema` list in bin/user/divumwx.py -- NOT the
    # DivumwxExtrasService class (that crashes weewxd at startup).
    'schema': 'user.divumwx.schema',
}
DIVUMWX_EXTRAS_DATABASE_DEFAULTS = {
    'database_name': 'divumwx_extras.sdb',
    'database_type': 'SQLite',
}
DIVUMWX_EXTRAS_KEY_COLUMNS = ('dateTime', 'usUnits', 'interval')


def load_extras_schema():
    """DivumWX's extras schema -- the `schema = [(name, type), ...]` list in
    bin/user/divumwx.py -- read from the release being installed. Parsed
    with ast rather than imported: bin/user isn't importable while weectl
    runs this file. Returns a list of (name, type) tuples, or None."""
    import ast
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, 'bin', 'user', 'divumwx.py')
    try:
        tree = ast.parse(open(path, encoding='utf-8').read(), path)
    except Exception:
        return None
    for node in tree.body:
        if (isinstance(node, ast.Assign) and len(node.targets) == 1
                and isinstance(node.targets[0], ast.Name) and node.targets[0].id == 'schema'):
            try:
                value = ast.literal_eval(node.value)
            except Exception:
                return None
            return [(str(c), str(t)) for c, t in value]
    return None


def apply_extras_database_merge(cfg):
    """Add [DataBindings][[divumwx_extras_binding]] and its
    [Databases][[divumwx_extras_db]] if they're missing. Set once: an
    existing binding or database section (e.g. one the station owner set
    up by hand) is left exactly as it is. Returns the sections added."""
    added = []
    bindings = cfg.setdefault('DataBindings', {})
    if DIVUMWX_EXTRAS_BINDING not in bindings:
        bindings[DIVUMWX_EXTRAS_BINDING] = dict(DIVUMWX_EXTRAS_BINDING_DEFAULTS)
        added.append(f'[DataBindings][[{DIVUMWX_EXTRAS_BINDING}]]')
    db_name = bindings[DIVUMWX_EXTRAS_BINDING].get('database', DIVUMWX_EXTRAS_DATABASE)
    databases = cfg.setdefault('Databases', {})
    if db_name not in databases:
        databases[db_name] = dict(DIVUMWX_EXTRAS_DATABASE_DEFAULTS)
        added.append(f'[Databases][[{db_name}]]')
    return added


def extras_database_exists(cfg, binding=DIVUMWX_EXTRAS_BINDING):
    """True if weewx.conf binds DivumWX's extras database and it exists
    (for SQLite, the file is there). Same test as bin/user/divumwx.py."""
    try:
        import weewx.manager
        db_name = cfg['DataBindings'][binding]['database']
        db_dict = weewx.manager.get_database_dict_from_config(cfg, db_name)
    except Exception:
        return False
    if 'sqlite' in str(db_dict.get('driver', '')).lower() or 'SQLITE_ROOT' in db_dict:
        return os.path.isfile(os.path.join(db_dict.get('SQLITE_ROOT', ''), db_dict.get('database_name', '')))
    return True


def _extras_is_main_database(cfg):
    """True if the extras binding resolves to the same database as wx_binding."""
    import weewx.manager
    bindings = cfg.get('DataBindings', {})
    ours = bindings.get(DIVUMWX_EXTRAS_BINDING, {}).get('database')
    theirs = bindings.get('wx_binding', {}).get('database', 'archive_sqlite')
    if ours == theirs:
        return True
    try:
        a = weewx.manager.get_database_dict_from_config(cfg, ours)
        b = weewx.manager.get_database_dict_from_config(cfg, theirs)
    except Exception:
        return False
    return all(a.get(k) == b.get(k) for k in ('database_name', 'SQLITE_ROOT', 'host'))


def open_extras_database(cfg, schema):
    """Open DivumWX's extras database, creating it (with `schema`) if it
    doesn't exist. Returns a weewx.manager.DaySummaryManager."""
    import weewx.manager
    binding = cfg['DataBindings'][DIVUMWX_EXTRAS_BINDING]
    db_dict = weewx.manager.get_database_dict_from_config(cfg, binding['database'])
    return weewx.manager.DaySummaryManager.open_with_create(
        db_dict, table_name=binding.get('table_name', 'archive'), schema=schema)


def ensure_extras_database(cfg, printer):
    """Make sure DivumWX's own extras database is configured and exists,
    with every column in DivumWX's schema. Never touches WeeWX's main
    archive. Returns the schema used (or None if the database couldn't be
    set up -- DivumwxExtrasService then creates it when WeeWX starts)."""
    for section in apply_extras_database_merge(cfg):
        printer.out(f"Added {section} to weewx.conf (DivumWX's own extras database).", level=1)
    if _extras_is_main_database(cfg):
        printer.out(f"WARNING: [DataBindings][[{DIVUMWX_EXTRAS_BINDING}]] points at WeeWX's main "
                    "database. DivumWX never writes there, so its extra fields won't be saved "
                    "until it points at a database of its own (normally divumwx_extras.sdb).", level=1)
        return None
    schema = load_extras_schema()
    if not schema:
        printer.out("WARNING: couldn't read DivumWX's extras schema from bin/user/divumwx.py; "
                    "the extras database will be created when WeeWX next starts.", level=1)
        return None
    existed = extras_database_exists(cfg)
    try:
        dbm = open_extras_database(cfg, schema)
    except Exception as e:
        printer.out(f"WARNING: couldn't open or create DivumWX's extras database ({e}). "
                    "WeeWX will create it when it next starts.", level=1)
        return None
    try:
        if not existed:
            printer.out(f"Created DivumWX's extras database ({dbm.database_name}).", level=1)
        cols = set(dbm.connection.columnsOf(dbm.table_name))
        added, failed = [], []
        for name, col_type in schema:
            if name in cols:
                continue
            try:
                dbm.add_column(name, col_type.split()[0])
                added.append(name)
            except Exception as e:
                failed.append(f"{name} ({e})")
        if added:
            printer.out(f"Added {len(added)} new column(s) to DivumWX's extras database: "
                        f"{', '.join(added)}", level=1)
        if failed:
            printer.out(f"WARNING: {len(failed)} column(s) couldn't be added to DivumWX's extras "
                        f"database: {'; '.join(failed)}. WeeWX tries again when it starts.", level=1)
    finally:
        dbm.close()
    return schema


def copy_extras_history_from_main(cfg, schema, printer, ask):
    """Earlier DivumWX 2.0.0 builds kept the extras as extra columns on the
    main archive (weewx.sdb). Copy that history into DivumWX's own extras
    database: every main-archive record that has any DivumWX field and
    whose time the extras database doesn't cover yet -- no record there
    within half an archive interval (existing extras records are never
    changed, and nothing is slotted in between them). Then rebuild the extras database's daily
    summaries. Read-only on weewx.sdb. `ask(question)` returns True to go
    ahead. Returns the number of records copied (0 if nothing to do or
    declined)."""
    import weewx.manager
    import weewx.units
    import weedb
    if not schema or _extras_is_main_database(cfg):
        return 0
    extra_names = [c for c, _ in schema if c not in DIVUMWX_EXTRAS_KEY_COLUMNS]
    try:
        main = weewx.manager.open_manager_with_config(cfg, 'wx_binding')
    except Exception as e:
        printer.out(f"Couldn't open the main archive to look for older DivumWX data ({e}); "
                    "skipping.", level=2)
        return 0
    try:
        main_cols = set(main.connection.columnsOf(main.table_name))
        cols = [c for c in extra_names if c in main_cols]
        if not cols:
            return 0
        dbm = open_extras_database(cfg, schema)
        try:
            import bisect
            have_sorted = [r[0] for r in dbm.genSql(f"SELECT dateTime FROM {dbm.table_name} ORDER BY dateTime")]

            def covered(ts, interval):
                # An extras record at, or within half an archive interval of,
                # this time: the extras database already covers it (a record
                # in between would double-count sums such as sunshine time).
                half = max(30, int(interval or 5) * 30)
                i = bisect.bisect_left(have_sorted, ts - half + 1)
                return i < len(have_sorted) and have_sorted[i] < ts + half
            any_set = ' OR '.join(f'"{c}" IS NOT NULL' for c in cols)
            sql = (f'SELECT dateTime, usUnits, interval, {", ".join(chr(34) + c + chr(34) for c in cols)} '
                   f'FROM {main.table_name} WHERE {any_set} ORDER BY dateTime')
            todo = sum(1 for r in main.genSql(f'SELECT dateTime, interval FROM {main.table_name} WHERE {any_set}')
                       if not covered(r[0], r[1]))
            if not todo:
                return 0
            if not ask(f"Your main WeeWX database has {todo} record(s) of DivumWX data (from an "
                       f"earlier DivumWX 2.0.0 build) that aren't in DivumWX's own extras "
                       f"database. Copy them across? weewx.sdb is only read, not changed. (y/n) "):
                printer.out("Not copied. You'll be asked again the next time the installer runs.",
                            level=1)
                return 0
            printer.out(f"Copying {todo} record(s) into DivumWX's extras database...", level=1)
            std = dbm.std_unit_system
            copied = 0
            batch = []
            ext_cols = set(dbm.connection.columnsOf(dbm.table_name))
            cols_ok = [c for c in cols if c in ext_cols]

            def flush():
                if not batch:
                    return
                with weedb.Transaction(dbm.connection) as cursor:
                    for rec in batch:
                        keys = [k for k in rec if k in ext_cols]
                        cursor.execute(
                            f'INSERT INTO {dbm.table_name} ({", ".join(chr(34) + k + chr(34) for k in keys)}) '
                            f'VALUES ({", ".join("?" * len(keys))})', [rec[k] for k in keys])
                batch.clear()

            for row in main.genSql(sql):
                if covered(row[0], row[2]):
                    continue
                rec = {'dateTime': row[0], 'usUnits': row[1], 'interval': row[2]}
                rec.update((c, v) for c, v in zip(cols, row[3:]) if c in cols_ok and v is not None)
                if std is None:
                    std = rec['usUnits']        # a new, empty extras database takes the main one's
                elif rec['usUnits'] != std:
                    rec = weewx.units.to_std_system(rec, std)
                batch.append(rec)
                copied += 1
                if len(batch) >= 1000:
                    flush()
            flush()
            # Rebuild the daily summaries over the whole extras database,
            # as `weectl database rebuild-daily --binding=divumwx_extras_binding` does.
            printer.out("Rebuilding the extras database's daily summaries...", level=1)
            dbm.drop_daily()
        finally:
            dbm.close()
        dbm = open_extras_database(cfg, schema)
        try:
            dbm.backfill_day_summary(progress_fn=lambda *a: None)
        finally:
            dbm.close()
        printer.out(f"Copied {copied} record(s) of DivumWX data into its own extras database.",
                    level=1)
        printer.out("DivumWX no longer uses its columns in your main WeeWX database. They can stay "
                    "(they do no harm), or, once you're happy the data is in divumwx_extras.sdb, "
                    "you can remove them -- back up weewx.sdb first, stop WeeWX, then run:\n"
                    f"    weectl database drop-columns {' '.join(cols)} --binding=wx_binding",
                    level=1)
        return copied
    finally:
        main.close()


DIVUMWX_DATAINJECT_SOURCES = {
    'source_airquality': {
        'path_suffix': 'jsondata/airquality.txt',
        'json_path': 'current',
        'mapping': {
            'carbon_monoxide': 'co',
            'nitrogen_dioxide': 'no2',
            'sulphur_dioxide': 'so2',
            'ozone': 'o3',
            'ammonia': 'nh3',
            'aerosol_optical_depth': 'aerosol_optical_depth',
            'dust': 'dust',
            'alder_pollen': 'alder_pollen',
            'birch_pollen': 'birch_pollen',
            'olive_pollen': 'olive_pollen',
            'grass_pollen': 'grass_pollen',
            'mugwort_pollen': 'mugwort_pollen',
            'ragweed_pollen': 'ragweed_pollen',
        },
    },
    'source_forecast': {
        'path_suffix': 'jsondata/forecastcard.txt',
        'json_path': 'current',
        'mapping': {
            'cloud_cover': 'cloudcover',
        },
    },
}


def apply_datainject_merge(cfg, html_root=None, sources=DIVUMWX_DATAINJECT_SOURCES):
    """
    Mutates cfg['DataInjectService'] in place, creating source_airquality
    and source_forecast subsections as needed.
    """
    if 'DataInjectService' not in cfg:
        cfg['DataInjectService'] = {}
    dis = cfg['DataInjectService']

    reports = {}
    for source_name, source_def in sources.items():
        report = {
            'created_subsection': False,
            'path_set': False,
            'path_needs_prompt': False,
            'json_path_enforced': False,
            'mapping_enforced': [],
        }

        if source_name not in dis:
            dis[source_name] = {}
            report['created_subsection'] = True
        src = dis[source_name]

        if 'path' not in src or not src['path']:
            if html_root:
                src['path'] = html_root.rstrip('/') + '/' + source_def['path_suffix']
                report['path_set'] = True
            else:
                report['path_needs_prompt'] = True

        if src.get('json_path') != source_def['json_path']:
            src['json_path'] = source_def['json_path']
            report['json_path_enforced'] = True

        if 'mapping' not in src:
            src['mapping'] = {}
        mapping = src['mapping']
        for key, wanted in source_def['mapping'].items():
            if mapping.get(key) != wanted:
                mapping[key] = wanted
                report['mapping_enforced'].append(key)

        reports[source_name] = report

    return reports


DIVUMWX_LIVEDATA_JSON_FILE_SUFFIX = 'jsondata/loop.json'
DIVUMWX_SKYFIELDLOOPDATA_TARGET_SUFFIX = 'jsondata/almanac.json'
DIVUMWX_LIVEDATA_DEFAULT_UPDATE_INTERVAL = '2'
DIVUMWX_LIVEDATA_UNIT_SYSTEM = 'METRICWX'


def apply_livedata_merge(cfg, html_root=None, update_interval=None):
    """Mutates cfg['LiveData'] in place. Returns a report dict."""
    report = {
        'created_section': False,
        'json_file_set': False,
        'json_file_needs_prompt': False,
        'update_interval_set': False,
        'unit_system_enforced': False,
    }

    if 'LiveData' not in cfg:
        cfg['LiveData'] = {}
        report['created_section'] = True
    ld = cfg['LiveData']

    if 'json_file' not in ld or not ld['json_file']:
        if html_root:
            ld['json_file'] = html_root.rstrip('/') + '/' + DIVUMWX_LIVEDATA_JSON_FILE_SUFFIX
            report['json_file_set'] = True
        else:
            report['json_file_needs_prompt'] = True

    if 'update_interval' not in ld:
        ld['update_interval'] = str(update_interval) if update_interval is not None \
            else DIVUMWX_LIVEDATA_DEFAULT_UPDATE_INTERVAL
        report['update_interval_set'] = True

    if ld.get('unit_system') != DIVUMWX_LIVEDATA_UNIT_SYSTEM:
        ld['unit_system'] = DIVUMWX_LIVEDATA_UNIT_SYSTEM
        report['unit_system_enforced'] = True

    return report


def apply_skyfieldloopdata_merge(cfg, html_root=None):
    """
    Mutates cfg['SkyfieldLoopData'] in place. Returns a report dict.

    SkyfieldLoopData is registered in data_services (runs every loop) but
    divumwx.py's own __init__ falls back to a hardcoded literal --
    '/srv/http/html/divumwx/jsondata/almanac.json', apparently a leftover
    dev-machine path -- if [SkyfieldLoopData] target_path isn't set. No
    merge function wrote that section at all before, so every install
    silently inherited that literal, unrelated to the site's actual
    HTML_ROOT, and crashed with FileNotFoundError the moment the service
    tried to write there. almanac.json lives at the DivumWX root (one
    level above skyfield/ and celestial/), same directory LiveData's own
    json_file uses -- matches the comment already in configure().
    """
    report = {
        'created_section': False,
        'target_path_set': False,
        'target_path_needs_prompt': False,
    }

    if 'SkyfieldLoopData' not in cfg:
        cfg['SkyfieldLoopData'] = {}
        report['created_section'] = True
    sld = cfg['SkyfieldLoopData']

    if 'target_path' not in sld or not sld['target_path']:
        if html_root:
            sld['target_path'] = html_root.rstrip('/') + '/' + DIVUMWX_SKYFIELDLOOPDATA_TARGET_SUFFIX
            report['target_path_set'] = True
        else:
            report['target_path_needs_prompt'] = True

    return report


DIVUMWX_CLOUDCOVERAGEOVERRIDE_JSON_FILE_SUFFIX = 'jsondata/cloud_coverage.json'
DIVUMWX_CLOUDCOVERAGEOVERRIDE_DEFAULT_MAX_AGE = '300'


def apply_cloudcoverageoverride_merge(cfg, html_root=None):
    """
    Mutates cfg['CloudCoverageOverride'] in place. Returns a report dict.

    Same shape and same reasoning as apply_skyfieldloopdata_merge() just
    above: CloudCoverageOverrideService is registered in data_services
    (see DIVUMWX_DATA_SERVICES) and needs an explicit json_file pointing
    at the SEPARATE weewx-Cloud_coverage extension's own
    json_output_path (that extension's own config, not DivumWX's --
    this only reads the file, it doesn't produce it). No hardcoded
    fallback is written into divumwx.py itself for the same reason
    SkyfieldLoopData's target_path has none -- a guessed path being
    silently wrong is worse than a clear one-time setup step. Default
    assumes the two extensions share the same jsondata directory, which
    matches every other DivumWX JSON source (loop.json, archive.json,
    almanac.json, etc.) and is the natural place for a webserver-
    readable file like this to live anyway, given the whole point is
    for it to be readable by the dashboard's own client-side cards too.
    """
    report = {
        'created_section': False,
        'json_file_set': False,
        'json_file_needs_prompt': False,
        'max_age_seconds_set': False,
    }

    if 'CloudCoverageOverride' not in cfg:
        cfg['CloudCoverageOverride'] = {}
        report['created_section'] = True
    cco = cfg['CloudCoverageOverride']

    if 'json_file' not in cco or not cco['json_file']:
        if html_root:
            cco['json_file'] = html_root.rstrip('/') + '/' + DIVUMWX_CLOUDCOVERAGEOVERRIDE_JSON_FILE_SUFFIX
            report['json_file_set'] = True
        else:
            report['json_file_needs_prompt'] = True

    if 'max_age_seconds' not in cco:
        cco['max_age_seconds'] = DIVUMWX_CLOUDCOVERAGEOVERRIDE_DEFAULT_MAX_AGE
        report['max_age_seconds_set'] = True

    return report


# The LibreWXR radar (3.0.0) is removed: the radar card is Windy only.
# What an install of it left behind -- the service registration
# (DIVUMWX_OBSOLETE_SERVICES), the [DivumWXRadar] section, the service's
# files in bin/user and the JSON files it wrote -- is cleaned up here.
# Frontend pages (modalLibreRadar.html, js/leaflet-1.9.4/, js/borders.json)
# go through the manifest like any other retired file.
DIVUMWX_RETIRED_RADAR_SECTION = 'DivumWXRadar'
# bin/user file -> text only DivumWX's copy contains (a station owner's own
# file of the same name is never removed)
DIVUMWX_RETIRED_USER_FILES = {
    'divumwx_librewxr.py': 'LibreWXRService',
    'divumwx_places.tsv.gz': None,     # binary; the name is DivumWX's own
}
DIVUMWX_RETIRED_JSONDATA_FILES = ('radar.json', 'wind.json', 'places.json')


def _divumwx_user_dir(cfg, engine):
    """WeeWX's bin/user folder: the engine's USER_DIR (WeeWX 5), else
    WEEWX_ROOT + USER_ROOT from weewx.conf. None if it can't be found."""
    root_dict = getattr(engine, 'root_dict', None) or {}
    user_dir = root_dict.get('USER_DIR')
    if not user_dir:
        weewx_root = root_dict.get('WEEWX_ROOT') or cfg.get('WEEWX_ROOT')
        if weewx_root:
            user_dir = os.path.join(weewx_root, cfg.get('USER_ROOT', os.path.join('bin', 'user')))
    return user_dir if user_dir and os.path.isdir(user_dir) else None


def remove_librewxr_radar_from_conf(engine):
    """For update packages, which otherwise leave weewx.conf alone: removes
    only the LibreWXR radar (its data_services entry and [DivumWXRadar])
    and its leftover files. Returns True if weewx.conf changed, so WeeWX
    saves it (with a backup)."""
    cfg, printer = engine.config_dict, engine.printer
    service = 'user.divumwx_librewxr.LibreWXRService'
    had_service = service in as_list(
        cfg.get('Engine', {}).get('Services', {}).get('data_services', []))
    remove_obsolete_services(cfg, printer, obsolete={'data_services': [service]})
    had_section = DIVUMWX_RETIRED_RADAR_SECTION in cfg
    try:
        html_root = resolve_divumwx_html_root(cfg, engine.root_dict['WEEWX_ROOT'])
    except Exception:
        html_root = None
    remove_librewxr_radar(cfg, printer, user_dir=_divumwx_user_dir(cfg, engine), html_root=html_root)
    return bool(had_service or had_section)


def remove_librewxr_radar(cfg, printer, user_dir=None, html_root=None):
    """Removes what the LibreWXR radar left: the [DivumWXRadar] section,
    bin/user/divumwx_librewxr.py (and its compiled copy) and
    divumwx_places.tsv.gz, and jsondata/radar.json, wind.json, places.json.
    The service entry itself is removed by remove_obsolete_services().
    Returns the list of things removed."""
    removed = []
    if DIVUMWX_RETIRED_RADAR_SECTION in cfg:
        del cfg[DIVUMWX_RETIRED_RADAR_SECTION]
        removed.append(f"[{DIVUMWX_RETIRED_RADAR_SECTION}]")

    def _remove(path, label):
        try:
            os.remove(path)
            removed.append(label)
        except OSError as e:
            printer.out(f"WARNING: couldn't remove the old LibreWXR file {path}: {e}", level=1)

    if user_dir and os.path.isdir(user_dir):
        for name, marker in DIVUMWX_RETIRED_USER_FILES.items():
            path = os.path.join(user_dir, name)
            if not os.path.isfile(path) or os.path.islink(path):
                continue
            if marker is not None:
                try:
                    with open(path, encoding='utf-8', errors='replace') as fh:
                        if marker not in fh.read():
                            continue
                except OSError:
                    continue
            _remove(path, f"bin/user/{name}")
        cache = os.path.join(user_dir, '__pycache__')
        if os.path.isdir(cache):
            for name in sorted(os.listdir(cache)):
                if name.startswith('divumwx_librewxr.') and name.endswith('.pyc'):
                    _remove(os.path.join(cache, name), f"bin/user/__pycache__/{name}")

    if html_root:
        for name in DIVUMWX_RETIRED_JSONDATA_FILES:
            path = os.path.join(html_root, 'jsondata', name)
            if os.path.isfile(path) and not os.path.islink(path):
                _remove(path, f"jsondata/{name}")

    if removed:
        printer.out("Removed the retired LibreWXR radar (the radar card uses Windy): "
                    + ", ".join(removed), level=1)
    return removed


DIVUMWX_WEATHERAPI_ALERTS_API_TYPE = 'openweather'
DIVUMWX_WEATHERAPI_ALERTS_DEFAULT_POLL_INTERVAL = '1800'
DIVUMWX_WEATHERAPI_ALERTS_PATH_SUFFIX = 'jsondata/openweathermap.txt'


def apply_weatherapi_alerts_merge(cfg, html_root=None, app_id=None, poll_interval=None):
    """Mutates cfg['WeatherAPI']['Alerts'] in place. Returns a report dict.
    OpenWeatherMap alerts stay disabled while MeteoAlarm is the warnings
    source ([DivumWXCards] warnings_source = meteoalarm), so the alert bar
    doesn't show the same warnings twice."""
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if 'Alerts' not in cfg['WeatherAPI']:
        cfg['WeatherAPI']['Alerts'] = {}
        created = True
    else:
        created = False
    alerts = cfg['WeatherAPI']['Alerts']

    report = {
        'created_subsection': created,
        'enabled_enforced': False,
        'enabled_disabled_no_app_id': False,
        'api_type_enforced': False,
        'app_id_set': False,
        'app_id_needs_prompt': False,
        'poll_interval_set': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
    }

    if 'app_id' not in alerts or not alerts['app_id']:
        if app_id:
            alerts['app_id'] = app_id
            report['app_id_set'] = True
        else:
            report['app_id_needs_prompt'] = True

    # Alerts requires OpenWeatherMap credentials to function at all -- if no
    # app_id is (or will be) present, force enabled=False rather than
    # unconditionally forcing True. Without this, an install where the app_id
    # prompt is explicitly left blank (a supported path -- see prompt text)
    # still enabled Alerts, producing continuous HTTP 401s until fixed
    # manually (see beta report, Kjell, Norway).
    have_app_id = bool(alerts.get('app_id'))
    use_meteoalarm = str(cfg.get('DivumWXCards', {}).get('warnings_source', '')).lower() == 'meteoalarm'
    report['disabled_for_meteoalarm'] = False
    if use_meteoalarm:
        if alerts.get('enabled') != 'False':
            alerts['enabled'] = 'False'
        report['disabled_for_meteoalarm'] = True
    elif not have_app_id:
        if alerts.get('enabled') != 'False':
            alerts['enabled'] = 'False'
            report['enabled_disabled_no_app_id'] = True
    elif alerts.get('enabled') != 'True':
        alerts['enabled'] = 'True'
        report['enabled_enforced'] = True
    if alerts.get('api_type') != DIVUMWX_WEATHERAPI_ALERTS_API_TYPE:
        alerts['api_type'] = DIVUMWX_WEATHERAPI_ALERTS_API_TYPE
        report['api_type_enforced'] = True

    if 'poll_interval' not in alerts:
        alerts['poll_interval'] = str(poll_interval) if poll_interval is not None \
            else DIVUMWX_WEATHERAPI_ALERTS_DEFAULT_POLL_INTERVAL
        report['poll_interval_set'] = True

    if 'data_path' not in alerts or not alerts['data_path']:
        if html_root:
            alerts['data_path'] = html_root.rstrip('/') + '/' + DIVUMWX_WEATHERAPI_ALERTS_PATH_SUFFIX
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    return report


def apply_weatherapi_simple_merge(cfg, section_name, api_type, path_suffix, html_root=None):
    """Mutates cfg['WeatherAPI'][section_name] in place for the "simple mandatory" shape."""
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if section_name not in cfg['WeatherAPI']:
        cfg['WeatherAPI'][section_name] = {}
        created = True
    else:
        created = False
    sub = cfg['WeatherAPI'][section_name]

    report = {
        'created_subsection': created,
        'enabled_enforced': False,
        'api_type_enforced': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
    }

    if sub.get('enabled') != 'True':
        sub['enabled'] = 'True'
        report['enabled_enforced'] = True
    if sub.get('api_type') != api_type:
        sub['api_type'] = api_type
        report['api_type_enforced'] = True

    if 'data_path' not in sub or not sub['data_path']:
        if html_root:
            sub['data_path'] = html_root.rstrip('/') + '/' + path_suffix
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    return report


DIVUMWX_WEATHERAPI_SIMPLE_SECTIONS = {
    'Airquality': {'api_type': 'airquality', 'path_suffix': 'jsondata/airquality.txt'},
    'Earthquakes': {'api_type': 'earthquakes', 'path_suffix': 'jsondata/eq.txt'},
    'Ki': {'api_type': 'ki', 'path_suffix': 'jsondata/ki.txt'},
    'K2': {'api_type': 'k2', 'path_suffix': 'jsondata/k2.txt'},
    'Ovation': {'api_type': 'ovation', 'path_suffix': 'jsondata/ovation.txt'},
}


DIVUMWX_WEATHERAPI_FORECAST_API_TYPE = 'openmeteo'
DIVUMWX_WEATHERAPI_FORECAST_PATH_SUFFIX = 'jsondata/forecastcard.txt'

DIVUMWX_OPENMETEO_MODEL_CHOICES = {
    '': 'Best match (default -- Open-Meteo blends the best available models for the location)',
    'ecmwf_ifs025': 'ECMWF IFS (Europe)',
    'gfs_seamless': 'NOAA GFS (USA)',
    'icon_seamless': 'DWD ICON (Germany)',
    'ukmo_seamless': 'UK Met Office',
    'meteofrance_seamless': 'M\u00e9t\u00e9o-France',
    'jma_seamless': 'JMA (Japan)',
    'kma_seamless': 'KMA (South Korea)',
    'gem_seamless': 'GEM (Canada)',
    'bom_access_global': 'BOM ACCESS-G (Australia)',
    'cma_grapes_global': 'CMA GRAPES (China)',
    'knmi_seamless': 'KNMI (Netherlands)',
    'dmi_seamless': 'DMI (Denmark)',
    'metno_seamless': 'MET Norway Nordic Seamless (with ECMWF)',
    'meteoswiss_icon_seamless': 'MeteoSwiss ICON',
}


def apply_weatherapi_forecast_merge(cfg, html_root=None, forecast_model=None):
    """
    Mutates cfg['WeatherAPI']['Forecast'] in place. Returns a report dict.
    Writes the key as 'forecast_model' -- NOT '&models'. An earlier
    reference weewx.conf sample had a stray '&models' key which
    divumwx.py's WeatherAPIPoller does not read; that was a documentation
    error in the sample, not a code path this function ever produced.
    """
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if 'Forecast' not in cfg['WeatherAPI']:
        cfg['WeatherAPI']['Forecast'] = {}
        created = True
    else:
        created = False
    fc = cfg['WeatherAPI']['Forecast']

    report = {
        'created_subsection': created,
        'enabled_enforced': False,
        'api_type_enforced': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
        'forecast_model_set': False,
        'forecast_model_invalid': False,
    }

    if fc.get('enabled') != 'True':
        fc['enabled'] = 'True'
        report['enabled_enforced'] = True
    if fc.get('api_type') != DIVUMWX_WEATHERAPI_FORECAST_API_TYPE:
        fc['api_type'] = DIVUMWX_WEATHERAPI_FORECAST_API_TYPE
        report['api_type_enforced'] = True

    if 'data_path' not in fc or not fc['data_path']:
        if html_root:
            fc['data_path'] = html_root.rstrip('/') + '/' + DIVUMWX_WEATHERAPI_FORECAST_PATH_SUFFIX
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    if 'forecast_model' not in fc:
        if forecast_model in DIVUMWX_OPENMETEO_MODEL_CHOICES:
            fc['forecast_model'] = forecast_model
            report['forecast_model_set'] = True
        elif forecast_model:
            report['forecast_model_invalid'] = True
            fc['forecast_model'] = ''
        else:
            fc['forecast_model'] = ''
            report['forecast_model_set'] = True

    return report


DIVUMWX_WEATHERAPI_METAR_API_TYPE = 'custom'
DIVUMWX_WEATHERAPI_METAR_URL_TEMPLATE = 'https://aviationweather.gov/api/data/metar?ids={icao_code}&format=json'
DIVUMWX_WEATHERAPI_METAR_DEFAULT_POLL_INTERVAL = '300'
DIVUMWX_WEATHERAPI_METAR_PATH_SUFFIX = 'jsondata/me.txt'


def apply_weatherapi_metar_merge(cfg, html_root=None, icao_code=None, poll_interval=None):
    """Mutates cfg['WeatherAPI']['Metar'] in place. Returns a report dict."""
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if 'Metar' not in cfg['WeatherAPI']:
        cfg['WeatherAPI']['Metar'] = {}
        created = True
    else:
        created = False
    metar = cfg['WeatherAPI']['Metar']

    report = {
        'created_subsection': created,
        'enabled_enforced': False,
        'api_type_enforced': False,
        'url_set': False,
        'url_needs_prompt': False,
        'poll_interval_set': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
    }

    if metar.get('enabled') != 'True':
        metar['enabled'] = 'True'
        report['enabled_enforced'] = True
    if metar.get('api_type') != DIVUMWX_WEATHERAPI_METAR_API_TYPE:
        metar['api_type'] = DIVUMWX_WEATHERAPI_METAR_API_TYPE
        report['api_type_enforced'] = True

    if 'url' not in metar or not metar['url']:
        if icao_code:
            metar['url'] = DIVUMWX_WEATHERAPI_METAR_URL_TEMPLATE.format(icao_code=icao_code)
            report['url_set'] = True
        else:
            report['url_needs_prompt'] = True

    if 'poll_interval' not in metar:
        metar['poll_interval'] = str(poll_interval) if poll_interval is not None \
            else DIVUMWX_WEATHERAPI_METAR_DEFAULT_POLL_INTERVAL
        report['poll_interval_set'] = True

    if 'data_path' not in metar or not metar['data_path']:
        if html_root:
            metar['data_path'] = html_root.rstrip('/') + '/' + DIVUMWX_WEATHERAPI_METAR_PATH_SUFFIX
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    return report


DIVUMWX_WEATHERAPI_FLOOD_API_TYPE = 'flood'
DIVUMWX_WEATHERAPI_FLOOD_PATH_SUFFIX = 'jsondata/flood.txt'


def apply_weatherapi_flood_merge(cfg, html_root=None, in_england=None):
    """Mutates cfg['WeatherAPI']['Flood'] in place. Returns a report dict."""
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if 'Flood' not in cfg['WeatherAPI']:
        cfg['WeatherAPI']['Flood'] = {}
        created = True
    else:
        created = False
    flood = cfg['WeatherAPI']['Flood']

    report = {
        'created_subsection': created,
        'api_type_enforced': False,
        'enabled_defaulted': False,
        'enabled_needs_prompt': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
    }

    if flood.get('api_type') != DIVUMWX_WEATHERAPI_FLOOD_API_TYPE:
        flood['api_type'] = DIVUMWX_WEATHERAPI_FLOOD_API_TYPE
        report['api_type_enforced'] = True

    if 'enabled' not in flood:
        if in_england is not None:
            flood['enabled'] = 'True' if in_england else 'False'
            report['enabled_defaulted'] = True
        else:
            report['enabled_needs_prompt'] = True

    if 'data_path' not in flood or not flood['data_path']:
        if html_root:
            flood['data_path'] = html_root.rstrip('/') + '/' + DIVUMWX_WEATHERAPI_FLOOD_PATH_SUFFIX
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    return report


DIVUMWX_WEATHERAPI_AURORAWATCH_API_TYPE = 'aurorawatch'
DIVUMWX_WEATHERAPI_AURORAWATCH_DEFAULT_POLL_INTERVAL = '120'
DIVUMWX_WEATHERAPI_AURORAWATCH_PATH_SUFFIX = 'jsondata/aurora.txt'


def apply_weatherapi_aurorawatch_merge(cfg, html_root=None, in_northern_hemisphere=None, poll_interval=None):
    """Mutates cfg['WeatherAPI']['AuroraWatch'] in place. Returns a report dict."""
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if 'AuroraWatch' not in cfg['WeatherAPI']:
        cfg['WeatherAPI']['AuroraWatch'] = {}
        created = True
    else:
        created = False
    aw = cfg['WeatherAPI']['AuroraWatch']

    report = {
        'created_subsection': created,
        'api_type_enforced': False,
        'enabled_defaulted': False,
        'enabled_needs_prompt': False,
        'poll_interval_set': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
    }

    if aw.get('api_type') != DIVUMWX_WEATHERAPI_AURORAWATCH_API_TYPE:
        aw['api_type'] = DIVUMWX_WEATHERAPI_AURORAWATCH_API_TYPE
        report['api_type_enforced'] = True

    if 'enabled' not in aw:
        if in_northern_hemisphere is not None:
            aw['enabled'] = 'True' if in_northern_hemisphere else 'False'
            report['enabled_defaulted'] = True
        else:
            report['enabled_needs_prompt'] = True

    if 'poll_interval' not in aw:
        aw['poll_interval'] = str(poll_interval) if poll_interval is not None \
            else DIVUMWX_WEATHERAPI_AURORAWATCH_DEFAULT_POLL_INTERVAL
        report['poll_interval_set'] = True

    if 'data_path' not in aw or not aw['data_path']:
        if html_root:
            aw['data_path'] = html_root.rstrip('/') + '/' + DIVUMWX_WEATHERAPI_AURORAWATCH_PATH_SUFFIX
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    return report


DIVUMWX_WEATHERAPI_HEATALERT_API_TYPE = 'heatalert'
DIVUMWX_WEATHERAPI_HEATALERT_PATH_SUFFIX = 'jsondata/heat.txt'
DIVUMWX_WEATHERAPI_COLDALERT_API_TYPE = 'coldalert'
DIVUMWX_WEATHERAPI_COLDALERT_PATH_SUFFIX = 'jsondata/cold.txt'

DIVUMWX_HEALTH_ALERT_LOCATIONS = {
    'E12000001': 'North East',
    'E12000002': 'North West',
    'E12000003': 'Yorkshire and The Humber',
    'E12000004': 'East Midlands',
    'E12000005': 'West Midlands',
    'E12000006': 'East of England',
    'E12000007': 'London',
    'E12000008': 'South East',
    'E12000009': 'South West',
}

# All 9 codes share this identical 8-character prefix and differ only in
# the final digit -- derived from the dict itself (not a second hardcoded
# copy) so the two can't drift apart. Asserted, not assumed: if someone
# ever edits DIVUMWX_HEALTH_ALERT_LOCATIONS to a shape that breaks this
# (a differently-structured code, a inserted/removed entry), this fails
# loudly at import time rather than silently prompting for a digit that
# reconstructs a nonexistent/wrong code.
_health_alert_codes = list(DIVUMWX_HEALTH_ALERT_LOCATIONS.keys())
assert all(len(c) == 9 and c[-1].isdigit() for c in _health_alert_codes), \
    "DIVUMWX_HEALTH_ALERT_LOCATIONS: expected all 9-char codes ending in a single digit"
DIVUMWX_HEALTH_ALERT_LOCATION_PREFIX = _health_alert_codes[0][:-1]
assert all(c[:-1] == DIVUMWX_HEALTH_ALERT_LOCATION_PREFIX for c in _health_alert_codes), \
    "DIVUMWX_HEALTH_ALERT_LOCATIONS: expected all codes to share the same prefix"
assert {c[-1] for c in _health_alert_codes} == set('123456789'), \
    "DIVUMWX_HEALTH_ALERT_LOCATIONS: expected last digits to be exactly 1-9"
del _health_alert_codes


def apply_weatherapi_health_alert_merge(cfg, section_name, api_type, path_suffix,
                                          html_root=None, in_england=None, location_code=None):
    """Generic merge for the England-conditional + location_code shape, used for HeatAlert/ColdAlert."""
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if section_name not in cfg['WeatherAPI']:
        cfg['WeatherAPI'][section_name] = {}
        created = True
    else:
        created = False
    sub = cfg['WeatherAPI'][section_name]

    report = {
        'created_subsection': created,
        'api_type_enforced': False,
        'enabled_defaulted': False,
        'enabled_needs_prompt': False,
        'location_code_set': False,
        'location_code_needs_prompt': False,
        'location_code_invalid': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
    }

    if sub.get('api_type') != api_type:
        sub['api_type'] = api_type
        report['api_type_enforced'] = True

    if 'enabled' not in sub:
        if in_england is not None:
            sub['enabled'] = 'True' if in_england else 'False'
            report['enabled_defaulted'] = True
        else:
            report['enabled_needs_prompt'] = True

    if 'location_code' not in sub or not sub['location_code']:
        if location_code and location_code in DIVUMWX_HEALTH_ALERT_LOCATIONS:
            sub['location_code'] = location_code
            report['location_code_set'] = True
        elif location_code:
            report['location_code_invalid'] = True
            report['location_code_needs_prompt'] = True
        else:
            report['location_code_needs_prompt'] = True

    if 'data_path' not in sub or not sub['data_path']:
        if html_root:
            sub['data_path'] = html_root.rstrip('/') + '/' + path_suffix
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    return report


def apply_weatherapi_heatalert_merge(cfg, html_root=None, in_england=None, location_code=None):
    return apply_weatherapi_health_alert_merge(
        cfg, 'HeatAlert', DIVUMWX_WEATHERAPI_HEATALERT_API_TYPE, DIVUMWX_WEATHERAPI_HEATALERT_PATH_SUFFIX,
        html_root, in_england, location_code)


def apply_weatherapi_coldalert_merge(cfg, html_root=None, in_england=None, location_code=None):
    return apply_weatherapi_health_alert_merge(
        cfg, 'ColdAlert', DIVUMWX_WEATHERAPI_COLDALERT_API_TYPE, DIVUMWX_WEATHERAPI_COLDALERT_PATH_SUFFIX,
        html_root, in_england, location_code)


DIVUMWX_WEATHERAPI_METOFFICERSS_API_TYPE = 'metofficerss'

DIVUMWX_METOFFICE_REGIONS = {
    'os': 'Orkney & Shetland',
    'he': 'Highlands & Eilean Siar',
    'gr': 'Grampian',
    'st': 'Strathclyde',
    'ta': 'Central, Tayside & Fife',
    'dg': 'SW Scotland, Lothian & Borders',
    'ni': 'Northern Ireland',
    'wl': 'Wales',
    'nw': 'North West England',
    'ne': 'North East England',
    'yh': 'Yorkshire & Humber',
    'wm': 'West Midlands',
    'em': 'East Midlands',
    'ee': 'East of England',
    'sw': 'South West England',
    'se': 'London & South East England',
}

DIVUMWX_WEATHERAPI_METOFFICERSS_PATH_SUFFIX = 'jsondata/metofficerss.txt'


# Weather warnings for the alert bar: OpenWeatherMap alerts, or MeteoAlarm
# (www.meteoalarm.org: the national warning services of the EUMETNET
# countries, the UK included; no key needed), via user.divumwx_meteoalarm,
# which is built from weewx-meteoalarm and shares its [Meteoalarm] areas.
# Kept as [DivumWXCards] warnings_source and published in archive.json.
DIVUMWX_WARNINGS_SOURCES = ['meteoalarm', 'openweather']
# Rough box round the MeteoAlarm countries (lon -32..45, lat 27..72): the
# default answer is meteoalarm inside it, openweather elsewhere.
DIVUMWX_METEOALARM_BOX = (-32.0, 27.0, 45.0, 72.0)


def in_meteoalarm_region(cfg):
    try:
        lat = float(cfg['Station']['latitude'])
        lon = float(cfg['Station']['longitude'])
    except (KeyError, TypeError, ValueError):
        return False
    w, s, e, n = DIVUMWX_METEOALARM_BOX
    return w <= lon <= e and s <= lat <= n


def default_warnings_source(cfg):
    current = str(cfg.get('DivumWXCards', {}).get('warnings_source', '')).strip().lower()
    if current in DIVUMWX_WARNINGS_SOURCES:
        return current
    return 'meteoalarm' if in_meteoalarm_region(cfg) else 'openweather'


def load_divumwx_meteoalarm(source_dir=None):
    """Import this package's bin/user/divumwx_meteoalarm.py (for its area-map
    setup), or None if it can't be loaded."""
    import importlib.util
    source_dir = source_dir or os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(source_dir, 'bin', 'user', 'divumwx_meteoalarm.py')
    try:
        spec = importlib.util.spec_from_file_location('divumwx_meteoalarm_setup', path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        return mod
    except Exception:
        return None


def load_divumwx_visitors(source_dir=None):
    """Import this package's bin/user/divumwx_visitors.py (for its API token
    check), or None if it can't be loaded."""
    import importlib.util
    source_dir = source_dir or os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(source_dir, 'bin', 'user', 'divumwx_visitors.py')
    try:
        spec = importlib.util.spec_from_file_location('divumwx_visitors_setup', path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        return mod
    except Exception:
        return None


def configure_visitors(cfg, printer, use_cloudflare, current_token, ask=None, source_dir=None):
    """[DivumWXVisitors] api_token from the installer's questions. The service
    (registered either way) stays idle without a token. A stored token is
    never shown: Enter keeps it. A pasted value is checked with the
    service's own clean_token(), so a 32-character Web Analytics snippet
    token or a Global API Key is caught here, not later in the footer."""
    if ask is None:
        def ask(question):
            return weecfg.prompt_with_options(question, default='')
    section = cfg.setdefault('DivumWXVisitors', {})
    if not use_cloudflare:
        if current_token:
            section['api_token'] = ''
            printer.out("Site visitor report switched off (api_token cleared).", level=1)
        return
    mod = load_divumwx_visitors(source_dir)
    while True:
        if current_token:
            raw = ask("Enter your Cloudflare API token (one is already configured -- "
                      "press Enter to keep it, or paste a new one)")
        else:
            raw = ask("Enter your Cloudflare API token (leave blank to add it later)")
        raw = (raw or '').strip()
        if not raw:
            if not current_token:
                printer.out("No token yet: add api_token under [DivumWXVisitors] in weewx.conf "
                            "and restart WeeWX to start the visitor report.", level=1)
            return
        token, problem = mod.clean_token(raw) if mod else (raw, None)
        if problem:
            printer.out(problem, level=1)
            printer.out("Try again, or press Enter to %s." % ("keep the current token" if current_token
                                                              else "add it later"), level=1)
            continue
        section['api_token'] = token
        return


def meteoalarm_areas_set(cfg):
    ma = cfg.get('Meteoalarm', {})
    poly = ma.get('polygon')
    if isinstance(poly, (list, tuple)):
        poly = ','.join(poly)
    return bool(str(ma.get('emma_ids', '') or '').strip() or str(poly or '').strip())


def configure_meteoalarm_areas(cfg, printer, choose_again, ask=input, source_dir=None):
    """Areas for MeteoAlarm warnings, chosen on weewx-meteoalarm's area map:
    prints the link (the station's position stays in the part after '#') and
    reads the setup code back. Areas already in [Meteoalarm] (from an earlier
    run, or from weewx-meteoalarm) are kept unless choose_again() says yes.
    Returns 'kept', 'set' or 'skipped'."""
    source_dir = source_dir or os.path.dirname(os.path.abspath(__file__))
    ma_mod = load_divumwx_meteoalarm(source_dir)
    if meteoalarm_areas_set(cfg):
        ma = cfg['Meteoalarm']
        printer.out("MeteoAlarm areas already set: %s (warnings from level %s)."
                    % (ma.get('emma_ids') or 'a polygon', ma.get('min_level', 2)), level=1)
        if not choose_again():
            return 'kept'
    if ma_mod is None:
        printer.out("Couldn't load divumwx_meteoalarm.py to choose areas; run "
                    "bin/user/divumwx_meteoalarm.py --setup after installing.", level=1)
        return 'skipped'
    sel = ma_mod.interactive_setup(cfg, None, os.path.join(source_dir, 'skins', 'DivumWX', 'meteoalarm'),
                                   out=lambda m: printer.out(m, level=1), ask=ask)
    if not sel:
        printer.out("No MeteoAlarm areas chosen. Choose them later with "
                    "bin/user/divumwx_meteoalarm.py --setup, then restart WeeWX.", level=1)
        return 'skipped'
    ma_mod.apply_selection(cfg, sel)
    return 'set'


def apply_weatherapi_metofficerss_merge(cfg, html_root=None, in_uk=None, region_code=None):
    """Mutates cfg['WeatherAPI']['MetOfficeRSS'] in place. Returns a report dict."""
    if 'WeatherAPI' not in cfg:
        cfg['WeatherAPI'] = {}
    if 'MetOfficeRSS' not in cfg['WeatherAPI']:
        cfg['WeatherAPI']['MetOfficeRSS'] = {}
        created = True
    else:
        created = False
    mo = cfg['WeatherAPI']['MetOfficeRSS']

    report = {
        'created_subsection': created,
        'api_type_enforced': False,
        'enabled_defaulted': False,
        'enabled_needs_prompt': False,
        'region_code_set': False,
        'region_code_needs_prompt': False,
        'region_code_invalid': False,
        'data_path_set': False,
        'data_path_needs_prompt': False,
    }

    if mo.get('api_type') != DIVUMWX_WEATHERAPI_METOFFICERSS_API_TYPE:
        mo['api_type'] = DIVUMWX_WEATHERAPI_METOFFICERSS_API_TYPE
        report['api_type_enforced'] = True

    if 'enabled' not in mo:
        if in_uk is not None:
            mo['enabled'] = 'True' if in_uk else 'False'
            report['enabled_defaulted'] = True
        else:
            report['enabled_needs_prompt'] = True

    if 'region_code' not in mo or not mo['region_code']:
        if region_code and region_code in DIVUMWX_METOFFICE_REGIONS:
            mo['region_code'] = region_code
            report['region_code_set'] = True
        elif region_code:
            report['region_code_invalid'] = True
            report['region_code_needs_prompt'] = True
        else:
            report['region_code_needs_prompt'] = True

    if 'data_path' not in mo or not mo['data_path']:
        if html_root:
            mo['data_path'] = html_root.rstrip('/') + '/' + DIVUMWX_WEATHERAPI_METOFFICERSS_PATH_SUFFIX
            report['data_path_set'] = True
        else:
            report['data_path_needs_prompt'] = True

    return report


DIVUMWX_MANDATORY_CARDS = [
    'cardClockOutlook', 'cardCurrent', 'cardForecast', 'cardTemperature',
    'cardWindInstrument', 'cardAneroid', 'cardHygrometer',
]

DIVUMWX_NO_SENSOR_OPTIONAL_CARDS = [
    # cardSolarDial is the Sun & Moon card, cardGeocentric the Analemma card
    'cardEarthDaylight', 'cardSolarDial', 'cardGeocentric', 'cardMoonPhase',
    'cardPollen', 'cardGreenhouseGas', 'cardEarthquake', 'cardWindyRadar',
]

# Automatic cards added in a release after an install's card list was first
# written. A fresh install gets them via DIVUMWX_NO_SENSOR_OPTIONAL_CARDS, but
# an upgrade keeps its saved [DivumWXCards] enabled_cards, so
# apply_new_default_cards() adds each of these once and records it in
# [DivumWXCards] default_cards_added. A card someone later removes from
# enabled_cards by hand therefore stays removed on future upgrades.
DIVUMWX_NEW_DEFAULT_CARDS = [
    'cardWindyRadar',   # 2.0.0
]

# 4.0.0, DivumWX Brass and Enamel: the arc gauge cards are gone, and each
# one's place is taken by the brass instrument showing the same readings.
# The wind cards depend on the sensor (see brass_card_list in
# bin/user/divumwx_cards.py, which applies the same swap to the list
# published in archive.json, so a station whose weewx.conf still has the old
# names shows the right cards).
DIVUMWX_BRASS_CARDS = {
    'cardBarometer': 'cardAneroid',
    'cardHumidity': 'cardHygrometer',
    'cardSolarRadiation': 'cardPyranometer',
    'cardUvIndex': 'cardUvMeter',
}
DIVUMWX_ARC_WIND_CARDS = ('cardAnemometer', 'cardWindCompass')     # the first sensor
DIVUMWX_ARC_WIND2_CARDS = ('cardAnemometer2', 'cardWindCompass2')  # the second (wind_sensor = both)


def brass_card_list(cards, wind_choice=None):
    """The card list with each arc gauge card replaced, in its place, by its
    brass instrument. No card appears twice. Keep in step with
    brass_card_list() in bin/user/divumwx_cards.py."""
    first = 'cardWindPiezo' if wind_choice in ('piezo', 'both') else 'cardWindInstrument'
    new = []
    for c in cards:
        if c in DIVUMWX_ARC_WIND_CARDS:
            c = first
        elif c in DIVUMWX_ARC_WIND2_CARDS:
            c = 'cardWindInstrument'
        else:
            c = DIVUMWX_BRASS_CARDS.get(c, c)
        if c not in new:
            new.append(c)
    return new


def apply_brass_cards(cfg):
    """Upgrades to 4.0.0: swap the arc gauge cards in [DivumWXCards]
    enabled_cards for the brass instruments. Safe to call every run.
    Returns True if enabled_cards changed."""
    dc = cfg.get('DivumWXCards')
    if not dc or not dc.get('enabled_cards'):
        return False
    cards = dc['enabled_cards']
    cards = [cards] if isinstance(cards, str) else list(cards)
    new = brass_card_list(cards, str(dc.get('wind_sensor', '') or '').strip().lower())
    if new == cards:
        return False
    dc['enabled_cards'] = new
    return True


DIVUMWX_RAIN_CARD_CHOICES = {
    'tipping': ['cardTippingRain'],
    'piezo': ['cardPiezoRain'],
    'both': ['cardTippingRain', 'cardPiezoRain'],
}

# Wind sensors, stored as [DivumWXCards] wind_sensor and published in
# archive.json (meta.wind_sensor) so the wind cards' titles say which
# sensor each pair shows:
#   mechanical  one sensor, a cup anemometer and vane (e.g. a WS68), in
#               WeeWX's standard fields (windSpeed, windGust, windDir)
#   piezo       one sensor, piezo/ultrasonic (e.g. a WS90), in the
#               standard fields
#   both        the piezo sensor in the standard fields and the mechanical
#               one in the second set (windSpeed2, windGust2, windDir2,
#               windDir10_2, daymaxwind2: the weewx-ecowittGateway
#               field_map_extensions of the second gateway). The Piezo Wind
#               card shows the first, the Wind Instrument card the second.
DIVUMWX_WIND_SENSOR_CHOICES = ('mechanical', 'piezo', 'both')
DIVUMWX_WIND_SENSOR_DEFAULT = 'mechanical'
# The Wind Instrument card (spinning cups, a vane) shows a mechanical sensor
# only: added once for 'mechanical' or 'both', and kept off for 'piezo'. Once added, removing it from
# enabled_cards sticks; it is recorded in default_cards_added.
DIVUMWX_WIND_INSTRUMENT_CARD = 'cardWindInstrument'
# Its counterpart for a piezo sensor (wind blowing through the WS90's gap):
# added once for 'piezo' or 'both', kept off for 'mechanical'.
DIVUMWX_WIND_PIEZO_CARD = 'cardWindPiezo'
DIVUMWX_WIND_SENSOR_QUESTION = ("Wind sensor: mechanical (cups and vane), piezo, or both? "
                                "(both: the piezo sensor in WeeWX's standard wind fields, the "
                                "mechanical one in windSpeed2, windGust2, windDir2 ...)")

DIVUMWX_OPTIONAL_CARDS_ORDER = [
    'cardPyranometer', 'cardUvMeter', 'cardIndoorTemp', 'cardEcowittBatteries', 'cardLightning',
    'cardAirquality', 'cardVapourPressureDeficit', 'cardEvapoTranspiration', 'cardWebcam',
    'cardStationImage', 'cardSolarEnergy', 'cardSolarEnergyFlow', 'cardSoil',
]

# Optional cards added in a release after an install's card list was first
# written. A first install asks about them in the optional-card loop; an
# upgrade asks about each once, through ask_new_optional_cards_once(), and
# records it in [DivumWXCards] optional_cards_asked.
DIVUMWX_NEW_OPTIONAL_CARDS = [
    'cardIndoorTemp',   # 2.3.0
    'cardEcowittBatteries',   # 2.4.0
    'cardSoil',   # 3.0.0
]

# Shown after the card's name in its install question.
DIVUMWX_OPTIONAL_CARD_NOTES = {
    'cardPyranometer': '(solar radiation, needs a solar sensor)',
    'cardUvMeter': '(UV index, needs a UV sensor)',
    'cardIndoorTemp': '(indoor temperature, needs an indoor sensor)',
    'cardSoil': ('(soil moisture, temperature and EC from an Ecowitt WH52; it reads soilMoist1, '
                 'soilTemp1 and soilEC1 -- EC is kept in DivumWX\'s extras database -- '
                 'you\'ll be asked next for your sensors\' channels; with more than one, the card '
                 'shows their channel numbers to switch between them)'),
    'cardEcowittBatteries': '(battery state of your Ecowitt sensors, from weewx-ecowittGateway)',
    'cardSolarEnergy': '(only for SolarAssistant subscribers)',
    'cardSolarEnergyFlow': '(only for SolarAssistant subscribers)',
}

# The SolarAssistant cards read jsondata/solar_data.json, written by a
# SolarAssistant MQTT service (bin/user/solar_assistant_mqtt.py, set up by
# hand). Card questions are only asked on a first install, so an install
# from before these cards were offered is asked about them once, by
# ask_solar_cards_once(); the answer is recorded in
# [DivumWXCards] solar_cards_asked.
DIVUMWX_SOLAR_CARDS = ['cardSolarEnergy', 'cardSolarEnergyFlow']


# The solar array's rated (peak) power in watts, for the solar cards' PV
# efficiency figure (PV power as a % of it). Kept as
# [DivumWXCards] solar_array_watts and published as archive.json
# meta.solar_array_watts. Unset: the cards show the efficiency as a dash.
DIVUMWX_SOLAR_ARRAY_KEY = 'solar_array_watts'
DIVUMWX_SOLAR_ARRAY_QUESTION = ("Rated size of your solar array, in watts (e.g. 4050) or kW "
                                "(e.g. 4.05kW) -- Enter to skip")


def parse_solar_array_watts(value):
    """A rated array size -> whole watts, or None if it isn't one.
    Accepts watts ('4050', '4050W', '4050 Wp') or kilowatts with a unit
    ('4.05kW', '4.05 kWp'). A bare number under 50 is refused rather than
    taken as watts: it's almost certainly kW typed without the unit."""
    import re as _re
    m = _re.fullmatch(r'\s*([0-9]+(?:\.[0-9]+)?)\s*(kwp|kw|wp|w)?\s*', str(value if value is not None else ''), _re.I)
    if not m:
        return None
    n, unit = float(m.group(1)), (m.group(2) or '').lower()
    watts = n * 1000 if unit.startswith('k') else n
    if not unit and n < 50:
        return None
    return int(round(watts)) if 0 < watts < 10000000 else None


def ask_solar_array_once(cfg, prompt, tries=3):
    """Ask for the array size when a solar card is enabled and no valid size
    is saved yet -- on a first install, an upgrade, or after the cards were
    added by hand. `prompt(question)` returns the answer. A blank answer
    skips (asked again next time); an invalid one is asked again, up to
    `tries` times. Returns the watts saved, or None."""
    dc = cfg.get('DivumWXCards')
    if dc is None:
        return None
    cards = dc.get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    if not any(c in cards for c in DIVUMWX_SOLAR_CARDS):
        return None
    if parse_solar_array_watts(dc.get(DIVUMWX_SOLAR_ARRAY_KEY)) is not None:
        return None
    for _ in range(tries):
        answer = (prompt(DIVUMWX_SOLAR_ARRAY_QUESTION) or '').strip()
        if not answer:
            return None
        watts = parse_solar_array_watts(answer)
        if watts is not None:
            dc[DIVUMWX_SOLAR_ARRAY_KEY] = str(watts)
            return watts
    return None


# Cards offered only when the station has what they show. The Ecowitt
# battery card reads the weewx-ecowittGateway driver's (or service's)
# <sensor>_batt fields; both set up an [EcowittGateway] section.
def uses_ecowitt_gateway(cfg):
    return 'EcowittGateway' in (cfg or {})


DIVUMWX_OPTIONAL_CARD_NEEDS = {
    'cardEcowittBatteries': uses_ecowitt_gateway,
}


def optional_card_offered(cfg, card_name):
    """False when an optional card needs something this station hasn't got."""
    need = DIVUMWX_OPTIONAL_CARD_NEEDS.get(card_name)
    return need is None or bool(need(cfg))


# ---- Sensor Batteries card: which Ecowitt sensors to show ------------------
# Like weewx-ecowitt_console_emulator's installer, the sensors are worked out
# from what the station has actually reported, and saved as settings the
# card follows ([DivumWXCards] battery_sensors and [[battery_names]], put in
# archive.json by divumwx_cards.py). A sensor is named by its driver field
# without _batt: wh40, ws90, wh51_ch2, wn31_ch1.
ECOWITT_BATTERY_FIELD = re.compile(r'^(w[hns]\d+p?)(?:_ch(\d+))?_batt$')
ECOWITT_BATTERY_KEY = re.compile(r'^w[hns]\d+p?(?:_ch\d+)?$')
# WH51 soil moisture sensors as WeeWX-style fields (the Ecowitt custom-server
# upload, some drivers): soilMoistBatt<n>s is the battery level (0-5),
# soilMoistBatt<n> its voltage. The level decides; the sensor is wh51_ch<n>.
ECOWITT_SOIL_BATTERY_FIELD = re.compile(r'^soilMoistBatt(\d+)s$')
# The driver's standard WeeWX columns (use_station_columns) -> sensor
ECOWITT_BATTERY_COLUMNS = dict({'inTempBatteryStatus': 'wh25', 'outTempBatteryStatus': 'wh26'},
                               **{'batteryStatus%d' % n: 'wn31_ch%d' % n for n in range(1, 9)})
# Card order: the outdoor array and gauges, indoor, then channels (as cardEcowittBatteries.js)
ECOWITT_BATTERY_ORDER = ['wh69', 'wh65', 'ws90', 'ws85', 'ws80', 'wh68', 'ws68', 'wh40', 'wh57', 'wh26',
                         'wn32p', 'wh25', 'wn32', 'wh45', 'wh41', 'wh43', 'wn31', 'wn34', 'wn35', 'wh51',
                         'wh52', 'wh54', 'wh55']
# Sensors that may send only a voltage (<sensor>_volt, no _batt): an early
# WH40, WH51 soil channels on some gateways. The card reads their level
# from the voltage.
ECOWITT_VOLT_FIELD = re.compile(r'^((wh40|wh51|wh68)(?:_ch\d+)?)_volt$')
ECOWITT_BINARY_BATTERIES = ('wh25', 'wh26', 'wn31', 'wn32', 'wn32p', 'wh65', 'wh69')
ECOWITT_BATTERY_DAYS = 30


def battery_sensor_label(key):
    """'wh51_ch2' -> 'WH51 #2'."""
    m = re.match(r'^(w[hns]\d+p?)(?:_ch(\d+))?$', key)
    return (m.group(1).upper() + (' #' + m.group(2) if m.group(2) else '')) if m else key


def sort_battery_sensors(keys):
    def k(key):
        model, _, ch = key.partition('_ch')
        i = ECOWITT_BATTERY_ORDER.index(model) if model in ECOWITT_BATTERY_ORDER else 99
        return (i, model, int(ch) if ch.isdigit() else 0)
    return sorted(set(keys), key=k)


def _number(v):
    try:
        return None if v is None or v == '' or v == 'None' else float(v)
    except (TypeError, ValueError):
        return None


def batteries_in_loop(loop):
    """Sensors with a battery reading and a signal that isn't 0 in one loop
    document (DivumWX's loop.json or the driver's ecwLoop.json)."""
    found = set()
    for field, value in (loop or {}).items():
        sm = ECOWITT_SOIL_BATTERY_FIELD.match(field)
        if sm:
            v = _number(value)
            sig = _number(loop.get('wh51_ch%s_sig' % sm.group(1)))
            if v is not None and v != 9 and 0 <= v <= 6 and (sig is None or sig > 0):
                found.add('wh51_ch%s' % sm.group(1))
            continue
        m = ECOWITT_BATTERY_FIELD.match(field)
        key = field[:-len('_batt')] if m else ECOWITT_BATTERY_COLUMNS.get(field)
        if not key:
            continue
        base = field[:-len('_batt')] if m else None
        v = _number(value)
        if v is None or v == 9 or not 0 <= v <= 6:
            continue
        if not m:   # a standard column: its signal is signalN or the driver's field
            n = field[len('batteryStatus'):] if field.startswith('batteryStatus') else ''
            sig_fields = ['signal' + n, key + '_sig'] if n else [key + '_sig']
        else:
            sig_fields = [base + '_sig']
        sig = next((_number(loop[f]) for f in sig_fields if f in loop), None)
        if sig is not None and sig <= 0:
            continue
        found.add(key)
    for field, value in (loop or {}).items():
        vm = ECOWITT_VOLT_FIELD.match(field)
        if not vm or vm.group(1) in found or _number(loop.get(vm.group(1) + '_batt')) is not None:
            continue
        v, sig = _number(value), _number(loop.get(vm.group(1) + '_sig'))
        if v is not None and v > 0 and (sig is None or sig > 0):
            found.add(vm.group(1))
    # The gateway reports a WH52 (3-in-1 soil) as a soil channel, wh51_ch<n>;
    # its EC reading (soilEC<n>) tells it from a WH51.
    for key in [k for k in found if k.startswith('wh51_ch')]:
        if _number((loop or {}).get('soilEC' + key[len('wh51_ch'):])) is not None:
            found.discard(key)
            found.add('wh52' + key[len('wh51'):])
    # The gateway names the WS68's fields wh68_*; the sensor is the WS68.
    return {'ws68' + k[len('wh68'):] if k.startswith('wh68') else k for k in found}


def _read_json_file(path):
    import json
    try:
        with open(path, encoding='utf-8') as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return None


def detect_ecowitt_batteries(cfg, days=ECOWITT_BATTERY_DAYS):
    """The Ecowitt sensors with battery readings: heard now (DivumWX's
    loop.json, the driver's ecwLoop.json) or in the last `days` days (the
    station's and the driver's additions databases). Returns (sensors in card
    order, sources read); sensors is None if nothing could be read."""
    found, sources = set(), []
    loop_file = (cfg.get('LiveData') or {}).get('json_file')
    eg = cfg.get('EcowittGateway') or {}
    lj = eg.get('loop_json') or {}
    ecw = None
    if str(lj.get('enable', 'False')).lower() == 'true':
        ecw = os.path.expanduser(str(lj.get('path', 'ecwLoop.json')))
        if not os.path.isabs(ecw):
            ecw = os.path.join(cfg.get('WEEWX_ROOT', ''), cfg.get('StdReport', {}).get('HTML_ROOT', 'public_html'), ecw)
    for label, path in (('loop.json', loop_file), ('ecwLoop.json', ecw)):
        doc = _read_json_file(path) if path else None
        if isinstance(doc, dict) and isinstance(doc.get('observations'), dict):
            doc = doc['observations']          # DivumWX's loop.json keeps its readings here
        if isinstance(doc, dict):
            found |= batteries_in_loop(doc)
            sources.append(label)
    try:
        import time
        import weewx.manager
    except ImportError:
        weewx = None
    else:
        for binding in ('wx_binding', 'ecowitt_binding'):
            if binding not in cfg.get('DataBindings', {}):
                continue
            try:
                mgr = weewx.manager.open_manager_with_config(cfg, binding)
            except Exception:
                continue
            try:
                since = (mgr.lastGoodStamp() or time.time()) - days * 86400
                cols = [c for c in mgr.sqlkeys if ECOWITT_BATTERY_FIELD.match(c) or c in ECOWITT_BATTERY_COLUMNS
                        or ECOWITT_SOIL_BATTERY_FIELD.match(c)]
                for col in cols:
                    sm = ECOWITT_SOIL_BATTERY_FIELD.match(col)
                    key = ('wh51_ch%s' % sm.group(1) if sm else
                           col[:-len('_batt')] if col.endswith('_batt') else ECOWITT_BATTERY_COLUMNS[col])
                    if key in found:
                        continue
                    row = mgr.getSql("SELECT 1 FROM %s WHERE %s IS NOT NULL AND %s <> 9 AND dateTime > ? LIMIT 1"
                                     % (mgr.table_name, col, col), (since,))
                    if row:
                        found.add(key)
                sources.append('%s (last %d days)' % (binding, days))
            except Exception:
                pass
            finally:
                mgr.close()
    if not sources:
        return None, sources
    return sort_battery_sensors(found), sources


def parse_battery_sensors(text):
    """'WH40, wh51 #2, wn31_ch1' -> (['wh40', 'wh51_ch2', 'wn31_ch1'], [not understood])."""
    keys, bad = [], []
    for part in re.split(r'[,\s]+(?![#0-9])', str(text or '').strip()):
        p = part.strip().lower().replace(' ', '')
        if not p:
            continue
        p = re.sub(r'#(\d+)$', r'_ch\1', p)
        (keys if ECOWITT_BATTERY_KEY.match(p) else bad).append(p if ECOWITT_BATTERY_KEY.match(p) else part)
    return sort_battery_sensors(keys), bad


def configure_battery_sensors(cfg, printer, ask, detect=detect_ecowitt_batteries):
    """With the Sensor Batteries card shown: work out which sensors have
    batteries, confirm the list (Enter keeps it) and ask a name for each
    channel sensor. Saves [DivumWXCards] battery_sensors and [[battery_names]].
    `ask(question, default)` returns the answer. Returns the list saved, or
    None if nothing was asked."""
    dc = cfg.get('DivumWXCards')
    cards = (dc or {}).get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    if dc is None or 'cardEcowittBatteries' not in cards:
        return None
    current = dc.get('battery_sensors') or []
    current = [current] if isinstance(current, str) else list(current)
    current = [c for c in current if ECOWITT_BATTERY_KEY.match(str(c))]
    found, sources = detect(cfg)
    if found is None and not current:
        printer.out("Sensor Batteries card: couldn't read loop.json or the database yet, so it will "
                    "show every sensor it hears. Run the installer again once WeeWX has run to "
                    "set the list.", level=1)
        return None
    found = found or []
    new = [k for k in found if k not in current]
    default = sort_battery_sensors(current + new)
    if found:
        printer.out("Sensor batteries found (%s): %s" % (', '.join(sources),
                    ', '.join(battery_sensor_label(k) for k in found)), level=1)
    gone = [k for k in current if k not in found]
    if gone and found:
        printer.out("Not heard in the last %d days (kept; shown as 'No signal' on the card): %s"
                    % (ECOWITT_BATTERY_DAYS, ', '.join(battery_sensor_label(k) for k in gone)), level=1)
    if not default:
        printer.out("Sensor Batteries card: no Ecowitt sensor batteries found yet, so it will show "
                    "every sensor it hears.", level=1)
        return None
    keys = default
    for _ in range(3):
        answer = ask("Sensors on the Sensor Batteries card (Enter keeps this list; or type yours, "
                     "e.g. WH40, WH51 #2)", ', '.join(battery_sensor_label(k) for k in default))
        if not str(answer or '').strip():
            keys = default
            break
        keys, bad = parse_battery_sensors(answer)
        if not bad and keys:
            break
        printer.out("Not understood: %s. Use the codes shown, e.g. WH40, WS90, WH51 #2."
                    % ', '.join(bad or ['(empty list)']), level=1)
    else:
        keys = default
    dc['battery_sensors'] = keys
    names = dc.get('battery_names')
    if not isinstance(names, dict):
        dc['battery_names'] = {}
        names = dc['battery_names']
    for key in keys:
        if '_ch' not in key:
            continue
        cur = str(names.get(key, '') or '')
        ans = ask("Name for %s (Enter keeps%s, 'none' for none)"
                  % (battery_sensor_label(key), ' it' if cur else ' none'), cur)
        ans = str(ans if ans is not None else '').strip()
        if ans.lower() == 'none':
            names.pop(key, None)
        elif ans:
            names[key] = ans[:24]
    for key in list(names):
        if key not in keys:
            del names[key]
    printer.out("Sensor Batteries card: %s." % ', '.join(
        battery_sensor_label(k) + (' (%s)' % names[k] if k in names else '') for k in keys), level=1)
    return keys


def optional_card_question(card_name, running_total=None):
    """The y/n question for an optional card, with its note if it has one."""
    note = DIVUMWX_OPTIONAL_CARD_NOTES.get(card_name)
    q = 'Include %s%s?' % (card_name, ' ' + note if note else '')
    if running_total is not None:
        q += ' (%d/%d so far)' % (running_total, DIVUMWX_CARD_TARGET_TOTAL)
    return q + ' (y/n) '


def ask_new_optional_cards_once(cfg, ask):
    """Upgrades: ask once about each optional card in
    DIVUMWX_NEW_OPTIONAL_CARDS that this install hasn't been asked about.
    `ask(card_name)` returns True for yes. Returns the cards added
    (possibly none), or None if nothing was asked."""
    dc = cfg.get('DivumWXCards')
    if dc is None or not dc.get('enabled_cards'):
        return None
    asked = dc.get('optional_cards_asked') or []
    asked = [asked] if isinstance(asked, str) else list(asked)
    # A card the station can't use isn't asked about, nor marked asked:
    # it's offered once the station has what it needs.
    todo = [c for c in DIVUMWX_NEW_OPTIONAL_CARDS if c not in asked and optional_card_offered(cfg, c)]
    if not todo:
        return None
    cards = dc.get('enabled_cards')
    cards = [cards] if isinstance(cards, str) else list(cards)
    added = []
    for card in todo:
        if card not in cards and ask(card):
            cards.append(card)
            added.append(card)
        asked.append(card)
    dc['enabled_cards'] = cards
    dc['optional_cards_asked'] = asked
    return added


def ask_solar_cards_once(cfg, ask):
    """Upgrades: ask once about the SolarAssistant cards, for an install
    whose card list was written before they were offered. `ask(card_name)`
    returns True for yes. Returns the cards added (possibly none), or None
    if nothing was asked."""
    dc = cfg.get('DivumWXCards')
    if dc is None or not dc.get('enabled_cards') or dc.get('solar_cards_asked'):
        return None
    cards = dc.get('enabled_cards')
    cards = [cards] if isinstance(cards, str) else list(cards)
    added = []
    for card in DIVUMWX_SOLAR_CARDS:
        if card not in cards and ask(card):
            cards.append(card)
            added.append(card)
    dc['enabled_cards'] = cards
    dc['solar_cards_asked'] = 'yes'
    return added

# The lightning slot holds one card, depending on the detector: anyone who
# includes cardLightning is then asked whether it's a Boltek (NexStorm), and
# if so gets cardBoltekLightning in its place. The answer is kept as
# [DivumWXCards] lightning_detector = boltek | other.
DIVUMWX_LIGHTNING_CARDS = {'other': 'cardLightning', 'boltek': 'cardBoltekLightning'}
DIVUMWX_BOLTEK_QUESTION = "Is your lightning detector a Boltek (NexStorm)? (y/n) "

DIVUMWX_CARD_TARGET_TOTAL = 31  # theoretical max (7 mandatory + 8 automatic + 2 rain "both" + 1 more wind "both" + 13 optional) -- every optional card now always gets asked about

DIVUMWX_WEBCAM_DEFAULT_TITLE = 'Webcam'
DIVUMWX_WEBCAM_DEFAULT_IMAGE = 'img/picam.jpg'
DIVUMWX_WEBCAM_DEFAULT_NIGHT_IMAGE = 'img/nighttime.jpg'

# Up to four webcams. Webcam 1 is cardWebcam (its click opens the timelapse,
# which is made from its image); webcams 2-4 are extra cards that open
# modalWebcam.html. They don't count towards DIVUMWX_CARD_TARGET_TOTAL: they
# are asked about after the optional-card loop, once cardWebcam is chosen.
# Settings in [DivumWXCards]: webcam_title / webcam_image / webcam_mode for
# webcam 1 (the keys it always had), webcam2_* .. webcam4_* for the others,
# and webcam_count (also marks that the questions have been answered).
# Each webcam's mode: 'daylight' shows the live image from first light to last
# light (civil twilight) and a night-time image after dark (webcam_night_image / webcamN_night_image,
# img/nighttime.jpg by default; the built-in night page if it can't be loaded);
# '24hr' shows the live image all the time.
DIVUMWX_WEBCAM_MAX = 4
DIVUMWX_WEBCAM_CARDS = ['cardWebcam', 'cardWebcam2', 'cardWebcam3', 'cardWebcam4']
DIVUMWX_WEBCAM_MODES = ['daylight', '24hr']
DIVUMWX_WEBCAM_DEFAULT_MODE = 'daylight'

# Page body background, stored as [DivumWXCards] page_background and published
# in archive.json for seasonalBackground.js. 'seasonal' shows a photo that
# changes with the season at the station (swapped for the southern
# hemisphere); 'solid' keeps the plain theme colour.
DIVUMWX_PAGE_BACKGROUND_CHOICES = {
    'seasonal': 'Seasonal photo (changes with the seasons at your station)',
    'solid': 'Solid colour (plain light/dark theme background)',
}
DIVUMWX_PAGE_BACKGROUND_DEFAULT = 'seasonal'

# Which seasons the seasonal background follows, stored as [DivumWXCards]
# season_type and published in archive.json (meta.season_type). Asked only
# when the page background is 'seasonal'.
DIVUMWX_SEASON_TYPE_CHOICES = {
    'meteorological': 'Meteorological (whole months: Dec-Feb winter, Mar-May spring, Jun-Aug summer, Sep-Nov autumn)',
    'astronomical': 'Astronomical (from the equinoxes and solstices: spring from about 20 March, summer 21 June, autumn 22 September, winter 21 December)',
}
DIVUMWX_SEASON_TYPE_DEFAULT = 'meteorological'

DIVUMWX_STATION_IMAGE_DEFAULT_TITLE = 'Station Image'
DIVUMWX_STATION_IMAGE_DEFAULT_PATH = 'img/stationImage.jpg'


def wind_cards_for(wind_choice):
    """The mandatory cards with the wind cards for the sensor: the Wind
    Instrument (mechanical, or not answered), Piezo Wind (piezo), or both."""
    cards = list(DIVUMWX_MANDATORY_CARDS)
    at = cards.index(DIVUMWX_WIND_INSTRUMENT_CARD)
    if wind_choice == 'piezo':
        cards[at] = DIVUMWX_WIND_PIEZO_CARD
    elif wind_choice == 'both':
        cards.insert(at + 1, DIVUMWX_WIND_PIEZO_CARD)
    return cards


def compute_enabled_cards(rain_choice, optional_selected, wind_choice=None):
    """Pure assembly function -- the "stop at 20" interactive loop lives in install.py."""
    cards = wind_cards_for(wind_choice)
    cards += DIVUMWX_NO_SENSOR_OPTIONAL_CARDS
    cards += DIVUMWX_RAIN_CARD_CHOICES.get(rain_choice, [])
    selected_set = set(optional_selected or [])
    for c in DIVUMWX_OPTIONAL_CARDS_ORDER:
        if c == DIVUMWX_LIGHTNING_CARDS['other'] and DIVUMWX_LIGHTNING_CARDS['boltek'] in selected_set:
            cards.append(DIVUMWX_LIGHTNING_CARDS['boltek'])   # Boltek card in the lightning slot
        elif c in selected_set:
            cards.append(c)
    return cards, len(cards)


def set_lightning_detector(cfg, detector):
    """Put the card for `detector` ('boltek' or 'other') in the lightning
    slot of [DivumWXCards] enabled_cards, in place of the other one, and
    record the answer. Returns True if enabled_cards changed."""
    dc = cfg.setdefault('DivumWXCards', {})
    dc['lightning_detector'] = detector
    cards = dc.get('enabled_cards')
    if not cards:
        return False
    cards = [cards] if isinstance(cards, str) else list(cards)
    want = DIVUMWX_LIGHTNING_CARDS[detector]
    other = [c for c in DIVUMWX_LIGHTNING_CARDS.values() if c != want]
    new = []
    for c in cards:
        c = want if c in other else c
        if c not in new:
            new.append(c)
    dc['enabled_cards'] = new
    return new != cards


def ask_lightning_detector_once(cfg, ask):
    """Upgrades: card questions are only asked on a first install, so an
    install from before the Boltek card existed is asked about its
    detector once -- only if it shows a lightning card and hasn't answered
    before. `ask` returns True for yes. Returns the detector chosen, or None
    if nothing was asked."""
    dc = cfg.get('DivumWXCards', {})
    if dc.get('lightning_detector'):
        return None
    cards = dc.get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    if not any(c in cards for c in DIVUMWX_LIGHTNING_CARDS.values()):
        return None
    detector = 'boltek' if ask() else 'other'
    set_lightning_detector(cfg, detector)
    return detector


def set_wind_sensor(cfg, choice):
    """Record [DivumWXCards] wind_sensor = choice ('mechanical', 'piezo' or
    'both') and make enabled_cards match it: the Wind Instrument card for a
    mechanical sensor, the Piezo Wind card for a piezo one, or both side by
    side. Returns True if enabled_cards changed."""
    if choice not in DIVUMWX_WIND_SENSOR_CHOICES:
        return False
    dc = cfg.setdefault('DivumWXCards', {})
    dc['wind_sensor'] = choice
    cards = dc.get('enabled_cards')
    if not cards:
        return False
    cards = [cards] if isinstance(cards, str) else list(cards)
    before = list(cards)
    cards = brass_card_list(cards, choice)
    # The Wind Instrument (mechanical) and Piezo Wind (piezo) cards: each
    # off without its sensor, and added once with it; removed by hand, it
    # stays removed. A new one takes the place of the one it replaces, else
    # goes after the Temperature card.
    places = [cards.index(c) for c in (DIVUMWX_WIND_INSTRUMENT_CARD, DIVUMWX_WIND_PIEZO_CARD) if c in cards]
    offered = dc.get('default_cards_added', [])
    offered = ([offered] if offered else []) if isinstance(offered, str) else list(offered)
    for card, needs in ((DIVUMWX_WIND_INSTRUMENT_CARD, ('mechanical', 'both')),
                        (DIVUMWX_WIND_PIEZO_CARD, ('piezo', 'both'))):
        if choice not in needs:
            cards = [c for c in cards if c != card]
            if card in offered:
                offered.remove(card)      # back with its sensor, if that changes again
        elif card not in offered:
            if card not in cards:
                if card == DIVUMWX_WIND_PIEZO_CARD and DIVUMWX_WIND_INSTRUMENT_CARD in cards:
                    at = cards.index(DIVUMWX_WIND_INSTRUMENT_CARD) + 1
                elif places:
                    at = min(places[0], len(cards))
                else:
                    at = cards.index('cardTemperature') + 1 if 'cardTemperature' in cards else len(cards)
                cards.insert(at, card)
            offered.append(card)
    if offered:
        dc['default_cards_added'] = offered
    dc['enabled_cards'] = cards
    return cards != before


def ask_wind_sensor_once(cfg, prompt, tries=3):
    """The wind sensor question for an install whose card list was written
    before it was asked (a first install asks it with the rain question).
    `prompt(question, default, options)` returns the answer. Every run, the
    recorded answer is applied to enabled_cards, so changing wind_sensor in
    weewx.conf and re-running the installer swaps the wind
    cards. Returns the answer when it was asked, else None."""
    dc = cfg.get('DivumWXCards')
    if dc is None or not dc.get('enabled_cards'):
        return None
    current = str(dc.get('wind_sensor', '') or '').strip().lower()
    if current in DIVUMWX_WIND_SENSOR_CHOICES:
        set_wind_sensor(cfg, current)
        return None
    choice = None
    for _ in range(tries):
        answer = str(prompt(DIVUMWX_WIND_SENSOR_QUESTION, DIVUMWX_WIND_SENSOR_DEFAULT,
                            list(DIVUMWX_WIND_SENSOR_CHOICES)) or '').strip().lower()
        if answer in DIVUMWX_WIND_SENSOR_CHOICES:
            choice = answer
            break
    set_wind_sensor(cfg, choice or DIVUMWX_WIND_SENSOR_DEFAULT)
    return choice or DIVUMWX_WIND_SENSOR_DEFAULT


def webcam_keys(n):
    """[DivumWXCards] keys (title, image, mode) for webcam n (1-4)."""
    prefix = 'webcam' if n == 1 else 'webcam%d' % n
    return prefix + '_title', prefix + '_image', prefix + '_mode'


def webcam_night_key(n):
    """[DivumWXCards] key for webcam n's night-time image (daylight mode)."""
    return ('webcam' if n == 1 else 'webcam%d' % n) + '_night_image'


def webcam_default_image(n):
    return DIVUMWX_WEBCAM_DEFAULT_IMAGE if n == 1 else 'img/webcam%d.jpg' % n


def apply_webcam_answers(cfg, cams):
    """Record the webcams in [DivumWXCards]. `cams` is a list (1-4 items) of
    dicts with 'title', 'image' and 'mode', webcam 1 first. Puts cardWebcam2..N
    in enabled_cards straight after cardWebcam (removing any beyond N), and
    sets webcam_count. Settings of webcams beyond N are kept, so turning one
    back on later finds them. Returns True if enabled_cards changed."""
    dc = cfg.setdefault('DivumWXCards', {})
    count = max(1, min(DIVUMWX_WEBCAM_MAX, len(cams)))
    for n, cam in enumerate(cams[:count], start=1):
        tk, ik, mk = webcam_keys(n)
        dc[tk] = cam.get('title') or (DIVUMWX_WEBCAM_DEFAULT_TITLE if n == 1 else 'Webcam %d' % n)
        dc[ik] = cam.get('image') or webcam_default_image(n)
        mode = cam.get('mode') if cam.get('mode') in DIVUMWX_WEBCAM_MODES else DIVUMWX_WEBCAM_DEFAULT_MODE
        dc[mk] = mode
        if mode == 'daylight' and cam.get('night_image'):
            dc[webcam_night_key(n)] = cam['night_image']
    dc['webcam_count'] = str(count)
    cards = dc.get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    before = list(cards)
    cards = [c for c in cards if c not in DIVUMWX_WEBCAM_CARDS[1:]]
    if 'cardWebcam' not in cards:
        cards.append('cardWebcam')
    at = cards.index('cardWebcam') + 1
    cards[at:at] = DIVUMWX_WEBCAM_CARDS[1:count]
    dc['enabled_cards'] = cards
    return cards != before


def ask_webcams_once(cfg, prompt, printer=None):
    """Webcam questions, asked when cardWebcam is shown and they haven't been
    answered yet (a first install that chose cardWebcam, or an upgrade from
    before multiple webcams). `prompt(question, default, options)` returns
    the answer (weecfg.prompt_with_options in the installer). The current
    settings are offered as the defaults. Returns the number of webcams, or
    None if nothing was asked."""
    dc = cfg.get('DivumWXCards', {})
    cards = dc.get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    if 'cardWebcam' not in cards or dc.get('webcam_count'):
        return None
    if printer:
        printer.out("Webcams: up to %d webcam cards. Each one can show its live image all "
                    "day and night ('24hr'), or from first light to last light with the night-time "
                    "page after dark ('daylight', as the webcam card always has). Webcam 1's "
                    "card opens the timelapse; the others open a larger live view."
                    % DIVUMWX_WEBCAM_MAX, level=1)
    answer = prompt("How many webcams? (1-%d)" % DIVUMWX_WEBCAM_MAX, '1',
                    [str(i) for i in range(1, DIVUMWX_WEBCAM_MAX + 1)])
    try:
        count = max(1, min(DIVUMWX_WEBCAM_MAX, int(str(answer).strip())))
    except ValueError:
        count = 1
    cams = []
    for n in range(1, count + 1):
        tk, ik, mk = webcam_keys(n)
        label = 'Webcam %d' % n
        title = prompt("%s title/description, shown on its card and modal%s" % (
                           label, " (e.g. 'Looking Towards North West of Steeple Claydon, UK')" if n == 1 else ''),
                       dc.get(tk) or (DIVUMWX_WEBCAM_DEFAULT_TITLE if n == 1 else label), None)
        if n == 1 and hp10_enabled(cfg):
            image = dc.get(ik) or DIVUMWX_HP10_IMAGE      # the HP10's picture
        else:
            image = prompt("%s image path, relative to the DivumWX html root (e.g. '%s')"
                           % (label, webcam_default_image(n)),
                           dc.get(ik) or webcam_default_image(n), None)
        mode = prompt("%s display: '24hr' (live all day and night) or 'daylight' (live from "
                      "first light to last light, night-time image after dark)?" % label,
                      dc.get(mk) if dc.get(mk) in DIVUMWX_WEBCAM_MODES else DIVUMWX_WEBCAM_DEFAULT_MODE,
                      DIVUMWX_WEBCAM_MODES)
        night = None
        if mode == 'daylight':
            night = ask_webcam_night_image(dc, n, prompt)
        cams.append({'title': title, 'image': image, 'mode': mode, 'night_image': night})
    apply_webcam_answers(cfg, cams)
    return count


def ask_webcam_night_image(dc, n, prompt):
    """Ask for daylight webcam n's night-time image path; the current one (or
    img/nighttime.jpg) is the default."""
    label = 'Webcam %d' % n
    answer = prompt("%s night-time image path, shown after dark, relative to the DivumWX html "
                    "root (e.g. '%s')" % (label, DIVUMWX_WEBCAM_DEFAULT_NIGHT_IMAGE),
                    dc.get(webcam_night_key(n)) or DIVUMWX_WEBCAM_DEFAULT_NIGHT_IMAGE, None)
    return str(answer or '').strip() or DIVUMWX_WEBCAM_DEFAULT_NIGHT_IMAGE


def ask_webcam_night_images_once(cfg, prompt):
    """Upgrades: the webcam questions were answered before there was a
    night-time image, so ask it once for each daylight webcam without one.
    `prompt(question, default, options)` as in ask_webcams_once(). Returns
    the webcams asked about."""
    dc = cfg.get('DivumWXCards', {})
    cards = dc.get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    try:
        count = int(dc.get('webcam_count') or 0)
    except ValueError:
        count = 0
    if 'cardWebcam' not in cards or not count:
        return []
    asked = []
    for n in range(1, min(count, DIVUMWX_WEBCAM_MAX) + 1):
        tk, ik, mk = webcam_keys(n)
        mode = dc.get(mk) if dc.get(mk) in DIVUMWX_WEBCAM_MODES else DIVUMWX_WEBCAM_DEFAULT_MODE
        if mode != 'daylight' or dc.get(webcam_night_key(n)):
            continue
        dc[webcam_night_key(n)] = ask_webcam_night_image(dc, n, prompt)
        asked.append(n)
    return asked


# Ecowitt WittCam HP10 (user.divumwx_hp10.HP10Service): the camera's picture
# is at http://<camera-ip>/capture on the station's network, which visitors'
# browsers can't reach, so the service fetches it on the station into
# DIVUMWX_HP10_IMAGE. Chosen, it becomes webcam 1 (cardWebcam) and the
# timelapse's source image. Asked once, when the webcam card is shown;
# [DivumWXHP10] (enable = true or false) records the answer.
DIVUMWX_HP10_SECTION = 'DivumWXHP10'
DIVUMWX_HP10_IMAGE = 'img/hp10.jpg'
DIVUMWX_HP10_INTERVAL = '60'
DIVUMWX_HP10_QUESTION = ("Use an Ecowitt WittCam HP10 as the webcam? The station fetches its picture "
                         "over your local network (y/n) ")
_HP10_HOSTNAME_RE = re.compile(r'^(?=.{1,253}$)[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?'
                               r'(\.[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$')


def normalise_hp10_host(answer):
    """The camera's address as typed -> '192.168.1.50' (or 'name' or
    'host:port'), or None if it isn't an address. Accepts a pasted URL such
    as http://192.168.1.50/capture."""
    import ipaddress
    host = str(answer or '').strip()
    for prefix in ('http://', 'https://'):
        if host.lower().startswith(prefix):
            host = host[len(prefix):]
    host = host.split('/', 1)[0].strip()
    if not host:
        return None
    name, port = host, None
    if host.count(':') == 1:
        name, port = host.split(':')
        if not port.isdigit() or not 0 < int(port) < 65536:
            return None
    try:
        ip = ipaddress.ip_address(name)
        if ip.version != 4 or ip.is_unspecified or ip.is_multicast:
            return None
    except ValueError:
        # Not an IP: a name, but not something that only looks like a
        # mistyped IP (all digits and dots).
        if re.match(r'^[\d.]+$', name) or not _HP10_HOSTNAME_RE.match(name):
            return None
    return name if port is None else '%s:%s' % (name, port)


def test_hp10_camera(host, timeout=10):
    """Asks the camera for a picture now. Returns (True, bytes) or
    (False, reason)."""
    import urllib.request
    url = 'http://%s/capture' % host
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'DivumWX-installer'})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = resp.read()
    except Exception as e:
        return False, str(getattr(e, 'reason', None) or e)
    if not data or data[:2] != b'\xff\xd8':
        return False, 'it answered, but not with a JPEG picture'
    return True, len(data)


def hp10_enabled(cfg):
    hc = cfg.get(DIVUMWX_HP10_SECTION) or {}
    return str(hc.get('enable', '')).strip().lower() in ('1', 'true', 'yes', 'on') \
        and bool(str(hc.get('host', '')).strip())


def apply_hp10(cfg, host, site_root):
    """Turns the HP10 on at `host` and makes it webcam 1 and the timelapse's
    source image. Other [DivumWXHP10] settings already there are kept."""
    hc = cfg.setdefault(DIVUMWX_HP10_SECTION, {})
    hc['enable'] = 'true'
    hc['host'] = host
    hc.setdefault('image', DIVUMWX_HP10_IMAGE)
    hc.setdefault('interval', DIVUMWX_HP10_INTERVAL)
    hc['site_root'] = site_root
    image = hc['image']
    dc = cfg.setdefault('DivumWXCards', {})
    dc['webcam_image'] = image
    if 'Timelapse' in cfg:
        cfg['Timelapse']['source_image'] = image
    return image


def ask_hp10_once(cfg, ask_yes, ask_host, printer, site_root, tester=test_hp10_camera):
    """The HP10 question: once, when the webcam card is shown and it hasn't
    been asked ([DivumWXHP10] not in weewx.conf). ask_yes(question) -> bool;
    ask_host(question) -> str. Returns the camera's address if it's in use,
    else None."""
    dc = cfg.get('DivumWXCards', {})
    cards = dc.get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    if 'cardWebcam' not in cards or DIVUMWX_HP10_SECTION in cfg:
        return None
    if not ask_yes(DIVUMWX_HP10_QUESTION):
        cfg[DIVUMWX_HP10_SECTION] = {'enable': 'false'}
        return None
    host = None
    for _ in range(3):
        answer = ask_host("HP10 local IP address (e.g. 192.168.1.50; blank to skip)")
        if not str(answer or '').strip():
            break
        host = normalise_hp10_host(answer)
        if host:
            break
        printer.out("'%s' isn't an IP address. Type the camera's address on your network, "
                    "as shown in the Ecowitt app or your router." % str(answer).strip(), level=1)
    if not host:
        cfg[DIVUMWX_HP10_SECTION] = {'enable': 'false'}
        printer.out("No HP10 address given: the webcam is left as it is. Set [DivumWXHP10] "
                    "enable = true and host = <camera IP> in weewx.conf to use it later.", level=1)
        return None
    image = apply_hp10(cfg, host, site_root)
    if tester is not None:
        ok, detail = tester(host)
        if ok:
            printer.out("HP10 at %s answered with a picture (%d bytes)." % (host, detail), level=1)
        else:
            printer.out("WARNING: couldn't get a picture from the HP10 at http://%s/capture (%s). "
                        "It's set up anyway: check the camera is on and the address is right "
                        "(fix it in weewx.conf [DivumWXHP10] host)." % (host, detail), level=1)
    printer.out("Webcam 1 is the HP10: WeeWX saves its picture to %s every %s seconds "
                "(also the timelapse's source)." % (image, cfg[DIVUMWX_HP10_SECTION]['interval']), level=1)
    return host


# Soil card: which WH51/WH52 channels to show. With more than one, the card's
# title bar has a number for each to switch between them. Asked once when the
# Soil card is shown and [DivumWXCards] soil_channels (or the older
# soil_channel) isn't set; the answer is recorded there, so it isn't asked
# again. The default is the channels reporting in DivumWX's loop.json.
DIVUMWX_SOIL_MAX_SENSORS = 8


def soil_channels_in_loop(cfg):
    """Channels with a soilMoist<n> value in DivumWX's loop.json, ascending
    ([] when there's no loop.json yet, e.g. a first install)."""
    doc = _read_json_file((cfg.get('LiveData') or {}).get('json_file') or '')
    if isinstance(doc, dict) and isinstance(doc.get('observations'), dict):
        doc = doc['observations']
    found = set()
    for k, v in (doc.items() if isinstance(doc, dict) else []):
        m = re.match(r'^soilMoist(\d{1,2})$', str(k))
        if not m or not 1 <= int(m.group(1)) <= 16:
            continue
        try:
            float(v)
        except (TypeError, ValueError):
            continue
        found.add(int(m.group(1)))
    return sorted(found)


def parse_soil_channels(answer):
    """'1, 2 3' -> [1, 2, 3]; None if any part isn't a channel 1-16.
    Duplicates dropped, at most DIVUMWX_SOIL_MAX_SENSORS kept."""
    out = []
    for part in re.split(r'[,\s]+', str(answer or '').strip()):
        if not part:
            continue
        if not part.isdigit() or not 1 <= int(part) <= 16:
            return None
        if int(part) not in out:
            out.append(int(part))
    return out[:DIVUMWX_SOIL_MAX_SENSORS] or None


def ask_soil_channels_once(cfg, prompt, printer, detected=None):
    """The Soil card's channels and names. prompt(question, default) -> str.
    Returns the channels recorded, or None if not asked."""
    dc = cfg.get('DivumWXCards', {})
    cards = dc.get('enabled_cards') or []
    cards = [cards] if isinstance(cards, str) else list(cards)
    if 'cardSoil' not in cards or dc.get('soil_channels') or dc.get('soil_channel'):
        return None
    if detected is None:
        detected = soil_channels_in_loop(cfg)
    default = ', '.join(str(c) for c in (detected or [1])[:DIVUMWX_SOIL_MAX_SENSORS])
    printer.out("Soil card: your WH51/WH52 soil sensors' channel numbers (as in the Ecowitt app). "
                "With more than one, the card shows the numbers in its title bar to switch "
                "between them%s." % (" (reporting now: %s)" % default if detected else ''), level=1)
    chans = None
    for _ in range(3):
        chans = parse_soil_channels(prompt("Soil sensor channels, e.g. 1 or 1, 2, 3", default))
        if chans:
            break
        printer.out("Give channel numbers from 1 to 16, separated by commas.", level=1)
    chans = chans or [1]
    names = []
    if len(chans) > 1:
        for c in chans:
            names.append(str(prompt("Name for soil sensor %d (e.g. Vegetable bed; blank for "
                                    "'Channel %d')" % (c, c), None) or '').strip().replace(',', ' ')[:32])
    dc['soil_channels'] = [str(c) for c in chans] if len(chans) > 1 else str(chans[0])
    if any(names):
        dc['soil_names'] = [n or 'Channel %d' % c for c, n in zip(chans, names)]
    return chans


# The alert bar's festival greetings ([DivumWXCards] festivals): written,
# with how to change it, into an existing [DivumWXCards] that hasn't got
# it, so it can be switched off in weewx.conf (see ensure_festivals_setting).
DIVUMWX_FESTIVALS_COMMENT = [
    "",
    "# Festival greetings in the alert bar (Christmas, New Year, Easter, Eid,",
    "# Diwali, Hanukkah, Chinese New Year, Thanksgiving and more): on, off, or",
    "# a list of the ones to show, e.g. festivals = christmas, newyear, easter",
    "# Names: newyear, chinesenewyear, holi, easter, orthodoxeaster, passover,",
    "# ramadan, eidalfitr, eidaladha, roshhashanah, diwali, halloween,",
    "# hanukkah, thanksgiving, christmas",
]


def ensure_festivals_setting(cfg):
    """Add festivals = on, with its comment, to [DivumWXCards] when it isn't
    there (an existing setting is left as it is). Safe to call every run.
    Returns True when it was added."""
    dc = cfg.get('DivumWXCards')
    if dc is None or 'festivals' in dc:
        return False
    dc['festivals'] = 'on'
    if hasattr(dc, 'comments'):
        dc.comments['festivals'] = list(DIVUMWX_FESTIVALS_COMMENT)
    return True


def apply_new_default_cards(cfg):
    """Add DIVUMWX_NEW_DEFAULT_CARDS to an existing [DivumWXCards]
    enabled_cards, each at most once per install (tracked in
    default_cards_added). Safe to call every run. Returns the cards added."""
    dc = cfg.get('DivumWXCards')
    if not dc or not dc.get('enabled_cards'):
        return []
    # configobj returns a plain string for a one-item comma list.
    cards = dc['enabled_cards']
    cards = [cards] if isinstance(cards, str) else list(cards)
    offered = dc.get('default_cards_added', [])
    offered = ([offered] if offered else []) if isinstance(offered, str) else list(offered)
    added = []
    for card in DIVUMWX_NEW_DEFAULT_CARDS:
        if card in offered:
            continue
        offered.append(card)
        if card not in cards:
            cards.append(card)
            added.append(card)
    dc['enabled_cards'] = cards
    dc['default_cards_added'] = offered
    return added


def apply_divumwx_cards_merge(cfg, rain_choice=None, optional_selected=None,
                               webcam_title=None, webcam_image=None,
                               station_image_title=None, station_image_path=None,
                               wind_choice=None):
    """Mutates cfg['DivumWXCards'] in place. Set-once."""
    if 'DivumWXCards' not in cfg:
        cfg['DivumWXCards'] = {}
        created = True
    else:
        created = False
    dc = cfg['DivumWXCards']

    report = {
        'created_subsection': created,
        'rain_sensor_set': False,
        'rain_sensor_invalid': False,
        'rain_sensor_needs_prompt': False,
        'enabled_cards_set': False,
        'enabled_cards_needs_prompt': False,
        'card_count': None,
        'invalid_optional_cards': [],
        'webcam_title_set': False,
        'webcam_image_set': False,
        'station_image_title_set': False,
        'station_image_path_set': False,
    }

    if 'rain_sensor' not in dc or not dc['rain_sensor']:
        if rain_choice in DIVUMWX_RAIN_CARD_CHOICES:
            dc['rain_sensor'] = rain_choice
            report['rain_sensor_set'] = True
        elif rain_choice:
            report['rain_sensor_invalid'] = True
            report['rain_sensor_needs_prompt'] = True
        else:
            report['rain_sensor_needs_prompt'] = True

    if wind_choice in DIVUMWX_WIND_SENSOR_CHOICES and not dc.get('wind_sensor'):
        dc['wind_sensor'] = wind_choice

    if 'enabled_cards' not in dc or not dc['enabled_cards']:
        effective_rain_choice = dc.get('rain_sensor')
        if effective_rain_choice:
            optional_selected = [DIVUMWX_BRASS_CARDS.get(c, c) for c in optional_selected or []]
            known = DIVUMWX_OPTIONAL_CARDS_ORDER + [DIVUMWX_LIGHTNING_CARDS['boltek']]
            invalid = [c for c in optional_selected if c not in known]
            valid_selected = [c for c in optional_selected if c in known]
            report['invalid_optional_cards'] = invalid

            cards, count = compute_enabled_cards(effective_rain_choice, valid_selected,
                                                 str(dc.get('wind_sensor', '') or '').strip().lower())
            dc['enabled_cards'] = cards
            report['enabled_cards_set'] = True
            report['card_count'] = count
        else:
            report['enabled_cards_needs_prompt'] = True

    if webcam_title and ('webcam_title' not in dc or not dc['webcam_title']):
        dc['webcam_title'] = webcam_title
        report['webcam_title_set'] = True
    if webcam_image and ('webcam_image' not in dc or not dc['webcam_image']):
        dc['webcam_image'] = webcam_image
        report['webcam_image_set'] = True

    if station_image_title and ('station_image_title' not in dc or not dc['station_image_title']):
        dc['station_image_title'] = station_image_title
        report['station_image_title_set'] = True
    if station_image_path and ('station_image_path' not in dc or not dc['station_image_path']):
        dc['station_image_path'] = station_image_path
        report['station_image_path_set'] = True

    return report


DIVUMWX_TIMELAPSE_DEFAULT_OUTPUT_DIR = 'webcam-timelapse'

# Boltek lightning (user.divumwx_boltek.BoltekLightningService): its own
# SQLite database, set up only on a station that uses a Boltek.
DIVUMWX_BOLTEK_BINDING = 'boltek_binding'
DIVUMWX_BOLTEK_DATABASE = 'boltek_sqlite'
DIVUMWX_BOLTEK_DATABASE_FILE = 'divumwx_boltek.sdb'
DIVUMWX_BOLTEK_BINDING_DEFAULTS = {
    'database': DIVUMWX_BOLTEK_DATABASE,
    'table_name': 'archive',
    'manager': 'weewx.manager.Manager',
    'schema': 'user.divumwx_boltek.schema',
}
DIVUMWX_BOLTEK_DATABASE_DEFAULTS = {
    'database_name': DIVUMWX_BOLTEK_DATABASE_FILE,
    'database_type': 'SQLite',
}


def boltek_in_use(cfg):
    """Whether this station uses a Boltek. The same rule as
    divumwx_boltek.boltek_wanted(), which decides whether the service runs:
    [BoltekLightning] enable when it's set, otherwise the Boltek Lightning
    card in [DivumWXCards] enabled_cards (or, with no card list,
    lightning_detector = boltek)."""
    v = cfg.get('BoltekLightning', {}).get('enable')
    if v is not None and str(v).strip() != '':
        return str(v).strip().lower() in ('true', 'yes', 'on', '1')
    dc = cfg.get('DivumWXCards', {})
    cards = dc.get('enabled_cards')
    if cards:
        cards = [cards] if isinstance(cards, str) else list(cards)
        return DIVUMWX_LIGHTNING_CARDS['boltek'] in [str(c).strip() for c in cards]
    return str(dc.get('lightning_detector', '')).strip().lower() == 'boltek'


def remove_unused_boltek_config(cfg):
    """A station without a Boltek: take out the [DataBindings] and
    [Databases] entries that earlier installers added for it, when they
    are still exactly as added. [BoltekLightning] stays (the service reads
    it only when it runs), so a Boltek added later keeps its settings.
    Returns the names removed."""
    removed = []
    for section, name, defaults in (
            ('DataBindings', DIVUMWX_BOLTEK_BINDING, DIVUMWX_BOLTEK_BINDING_DEFAULTS),
            ('Databases', DIVUMWX_BOLTEK_DATABASE, DIVUMWX_BOLTEK_DATABASE_DEFAULTS)):
        entry = cfg.get(section, {}).get(name)
        if entry is not None and dict(entry) == defaults:
            del cfg[section][name]
            removed.append('[%s] %s' % (section, name))
    return removed


def boltek_database_path(cfg):
    """Where WeeWX would have created divumwx_boltek.sdb."""
    root = cfg.get('DatabaseTypes', {}).get('SQLite', {}).get('SQLITE_ROOT', 'archive')
    if not os.path.isabs(root):
        root = os.path.join(cfg.get('WEEWX_ROOT', ''), root)
    return os.path.join(root, DIVUMWX_BOLTEK_DATABASE_FILE)


def apply_boltek_merge(cfg, site_root=None):
    """
    Mutates cfg in place. Set-once, no prompts. Only for a station that
    uses a Boltek (boltek_in_use()); the caller skips it otherwise.

    BoltekLightningService is always registered (see DIVUMWX_DATA_SERVICES)
    but runs only on such a station, where it needs [BoltekLightning] plus
    its own data binding and database. WeeWX itself creates the database
    file and its table the first time the service opens the binding, so
    nothing else is needed on disk.

    The service reads NSD Bridge's NSDRealtime.json or NexStorm's
    ngxarchive.json (it tells them apart from the contents). New installs
    get source_file = NSDRealtime.json; an existing ngxarchive_file (the
    key's name before Boltek service 1.3.0) is left as it is and still used.

    1.0.0 read NSDRealtime.txt; its realtime_file and distance_unit keys are
    removed when they still have their defaults (they're no longer used).

    site_root follows apply_timelapse_merge(): '' when HTML_ROOT already
    ends in DIVUMWX_ROOT_SUBDIR, so the paths don't double-nest.
    """
    report = {'boltek_section_created': False, 'binding_created': False,
              'database_created': False}

    if 'BoltekLightning' not in cfg:
        cfg['BoltekLightning'] = {}
        report['boltek_section_created'] = True
    bl = cfg['BoltekLightning']
    if 'source_file' not in bl and 'ngxarchive_file' not in bl:
        bl['source_file'] = 'NSDRealtime.json'
    defaults = [
        ('close_distance', '16'),
        ('poll_interval', '10'),
        ('archive_interval', '300'),
        ('stale_after', '600'),
        ('site_root', DIVUMWX_ROOT_SUBDIR if site_root is None else site_root),
        ('json_file', 'jsondata/boltek.json'),
        ('history_file', 'jsondata/boltek_history.json'),
        ('binding', DIVUMWX_BOLTEK_BINDING),
        ('convert', 'true'),
    ]
    for key, old in (('realtime_file', 'NSDRealtime.txt'), ('distance_unit', 'km')):
        if bl.get(key) == old:
            del bl[key]
            report['removed_' + key] = True
    for key, value in defaults:
        if key not in bl:
            bl[key] = value
    src_key = 'source_file' if 'source_file' in bl else 'ngxarchive_file'
    if hasattr(bl, 'comments') and not bl.comments.get(src_key):
        bl.comments[src_key] = [
            "# NSD Bridge's NSDRealtime.json (or NexStorm's ngxarchive.json): a path",
            "# relative to the DivumWX site folder, an absolute path, or a URL such",
            "# as http://nexstorm-pc:8090/data/NSDRealtime.json.",
        ]
        bl.comments['close_distance'] = ["# Strikes this close (km) count as close strikes."]
    if hasattr(bl, 'comments') and not bl.comments.get('convert'):
        bl.comments['convert'] = [
            "# false: boltek.json and boltek_history.json are supplied ready-made, so",
            "# nothing is converted. If they're elsewhere, set direct_json_source and",
            "# direct_history_source (paths or URLs) and they're copied into place.",
        ]

    cfg.setdefault('DataBindings', {})
    if DIVUMWX_BOLTEK_BINDING not in cfg['DataBindings']:
        cfg['DataBindings'][DIVUMWX_BOLTEK_BINDING] = dict(DIVUMWX_BOLTEK_BINDING_DEFAULTS)
        report['binding_created'] = True

    cfg.setdefault('Databases', {})
    if DIVUMWX_BOLTEK_DATABASE not in cfg['Databases']:
        cfg['Databases'][DIVUMWX_BOLTEK_DATABASE] = dict(DIVUMWX_BOLTEK_DATABASE_DEFAULTS)
        report['database_created'] = True

    return report


def apply_timelapse_merge(cfg, site_root=None, source_image=None, output_dir=None,
                           ffmpeg_available=None):
    """
    Mutates cfg['Timelapse'] in place. Set-once.

    TimelapseService is unconditionally registered in DIVUMWX_DATA_SERVICES
    (see DIVUMWX_DATA_SERVICES above), so it always runs -- but without a
    [Timelapse] section it falls back to defaults relative to the global
    StdReport HTML_ROOT rather than DivumWX's own site subdirectory
    (DIVUMWX_ROOT_SUBDIR), and to a hardcoded 'img/picam.jpg' regardless of
    what webcam image path was actually configured. This produced a real
    beta failure (Kjell, Norway): source_image pointed at a file that
    doesn't exist and output_dir hit a PermissionError on first run.

    site_root defaults to DIVUMWX_ROOT_SUBDIR, matching where DivumWX's site
    files (and TimelapseService's divumwx_root join point) normally live --
    but the caller must pass '' explicitly when the site's StdReport
    HTML_ROOT already resolves to a path ending in DIVUMWX_ROOT_SUBDIR (see
    the html_root computation earlier in this file), otherwise
    TimelapseService would join 'divumwx' onto a HTML_ROOT that already ends
    in 'divumwx' at runtime and double-nest the path.
    """
    if 'Timelapse' not in cfg:
        cfg['Timelapse'] = {}
        created = True
    else:
        created = False
    tl = cfg['Timelapse']

    report = {
        'created_subsection': created,
        'site_root_set': False,
        'source_image_set': False,
        'output_dir_set': False,
        'ffmpeg_missing': ffmpeg_available is False,
    }

    if 'site_root' not in tl or not tl['site_root']:
        tl['site_root'] = DIVUMWX_ROOT_SUBDIR if site_root is None else site_root
        report['site_root_set'] = True

    if 'source_image' not in tl or not tl['source_image']:
        tl['source_image'] = source_image or DIVUMWX_WEBCAM_DEFAULT_IMAGE
        report['source_image_set'] = True

    if 'output_dir' not in tl or not tl['output_dir']:
        tl['output_dir'] = output_dir or DIVUMWX_TIMELAPSE_DEFAULT_OUTPUT_DIR
        report['output_dir_set'] = True

    return report


def create_timelapse_output_dir(divumwx_root, output_dir, printer):
    """
    Creates the Timelapse output directory at install time, the same way
    copy_divumwx_frontend() pre-creates the frontend directory -- so
    TimelapseService (which runs as the weewx service user, not necessarily
    whoever ran the installer) finds it already there with usable
    permissions instead of hitting a PermissionError trying to create it
    itself on first NEW_LOOP_PACKET. Mirrors that function's PermissionError
    handling rather than inventing a new pattern.

    divumwx_root must already be the fully-resolved DivumWX site directory
    (site HTML_ROOT + DIVUMWX_ROOT_SUBDIR) -- the same value install.py's
    own `html_root` local variable holds at the call site below, NOT the
    raw global StdReport HTML_ROOT. TimelapseService itself does its own
    separate site_root join against the raw global HTML_ROOT at runtime
    (see divumwx.py); this is install-time only and must land on the same
    final path or the directory gets created in the wrong place.
    """
    full_path = os.path.join(divumwx_root.rstrip('/'), output_dir)
    try:
        os.makedirs(full_path, exist_ok=True)
    except PermissionError as e:
        printer.out(
            f"WARNING: permission denied creating Timelapse output directory "
            f"{full_path} ({e}). TimelapseService will retry creating it "
            f"itself at runtime as the weewx service user, which may also "
            f"fail. Either:\n"
            f"    (a) re-run this install with sudo, or\n"
            f"    (b) fix it by hand first:\n"
            f"        sudo mkdir -p {full_path}\n"
            f"        sudo chown -R <weewx-service-user> {full_path}\n",
            level=1)
        return False
    printer.out(f"Timelapse output directory ready: {full_path}", level=2)
    return True


DIVUMWX_ROOT_SUBDIR = 'divumwx'

# 4.0.0: two dashboards from one release. [DivumWXCards] style says which
# one a station has: 'brass' (DivumWX Brass and Enamel, the default) or
# 'classic' (the 3.2.0 dashboard, from the release's divumwx-classic/
# folder, without the barometer page or the Aneroid Barometer card). Both
# install to the same web root; the frontend manifest makes a switch remove
# the other style's files. The card list in weewx.conf keeps the brass
# names either way: bin/user/divumwx_cards.py publishes the Classic names
# (classic_card_list) when style = classic.
DIVUMWX_CLASSIC_SUBDIR = 'divumwx-classic'
DIVUMWX_STYLES = ('brass', 'classic')
DIVUMWX_STYLE_DEFAULT = 'brass'
DIVUMWX_STYLE_QUESTION = ("Dashboard style: brass (DivumWX Brass and Enamel: brass instruments and "
                          "enamel icons) or classic (the DivumWX 3.2.0 look: arc gauges and "
                          "Meteocons icons)?")


def dashboard_style(cfg):
    """The station's dashboard style from [DivumWXCards] style; the default
    when it isn't set or isn't one of DIVUMWX_STYLES."""
    v = str(cfg.get('DivumWXCards', {}).get('style', '') or '').strip().lower()
    return v if v in DIVUMWX_STYLES else DIVUMWX_STYLE_DEFAULT


def ask_dashboard_style(cfg, prompt, tries=3):
    """Asks which dashboard to install and records it in [DivumWXCards]
    style. The default is the station's current style (Enter keeps it), or
    brass on a first install. `prompt(question, default, options)` returns
    the answer. Returns the style chosen."""
    current = dashboard_style(cfg)
    choice = None
    for _ in range(tries):
        answer = str(prompt(DIVUMWX_STYLE_QUESTION, current, list(DIVUMWX_STYLES)) or '').strip().lower()
        if answer in DIVUMWX_STYLES:
            choice = answer
            break
    cfg.setdefault('DivumWXCards', {})['style'] = choice or current
    return choice or current


# divumwx-classic/ holds only Classic's own files; classic.json lists them
# ('classic') and the files Classic takes from divumwx/ ('shared', each the
# same as in 3.2.0). Nothing else in divumwx/ is part of Classic.
DIVUMWX_CLASSIC_MANIFEST = 'classic.json'


def load_classic_manifest(extension_dir):
    """divumwx-classic/classic.json as {'classic': set, 'shared': set}, or
    None if the release (or update package) doesn't have it."""
    import json
    path = os.path.join(extension_dir, DIVUMWX_CLASSIC_SUBDIR, DIVUMWX_CLASSIC_MANIFEST)
    if not os.path.isfile(path):
        return None
    with open(path, encoding='utf-8') as f:
        m = json.load(f)
    return {'classic': set(m.get('classic', [])), 'shared': set(m.get('shared', {}))}


def copy_dashboard(extension_dir, style, dest_dir, printer):
    """Copies the dashboard for `style` to dest_dir: all of divumwx/ for
    brass; for classic, the shared files from divumwx/ and Classic's own
    from divumwx-classic/. Returns the copied paths (relative to dest_dir),
    None if anything failed, or False if the files aren't there."""
    brass = os.path.join(extension_dir, DIVUMWX_ROOT_SUBDIR)
    if style != 'classic':
        return copy_divumwx_frontend(brass, dest_dir, printer) if os.path.isdir(brass) else False
    manifest = load_classic_manifest(extension_dir)
    if manifest is None or not os.path.isdir(brass):
        return False
    shared = copy_divumwx_frontend(brass, dest_dir, printer, only=manifest['shared'] - manifest['classic'],
                                   report=False)
    own = copy_divumwx_frontend(os.path.join(extension_dir, DIVUMWX_CLASSIC_SUBDIR), dest_dir, printer,
                                only=manifest['classic'], report=False)
    if shared is None or own is None:
        return None
    copied = sorted(set(shared) | set(own))
    printer.out(f"Copied {len(copied)} dashboard files to {dest_dir} (DivumWX Classic)", level=1)
    return copied


def update_frontend_paths(paths, style, manifest=None):
    """{repo path: path in the web root} for an update package's files (or
    removed files) that belong to the station's dashboard style. Brass: the
    divumwx/ files. Classic: the divumwx-classic/ files in classic.json's
    'classic' list, and the divumwx/ files in its 'shared' list."""
    out = {}
    for p in paths:
        if p.startswith(DIVUMWX_ROOT_SUBDIR + '/'):
            rel = p[len(DIVUMWX_ROOT_SUBDIR) + 1:]
            if style != 'classic' or (manifest and rel in manifest['shared'] and rel not in manifest['classic']):
                out[p] = rel
        elif p.startswith(DIVUMWX_CLASSIC_SUBDIR + '/') and style == 'classic':
            rel = p[len(DIVUMWX_CLASSIC_SUBDIR) + 1:]
            if rel != DIVUMWX_CLASSIC_MANIFEST:
                out[p] = rel
    return out

DIVUMWX_FRONTEND_EXCLUDED_FILES = {'bootstrap.min.js'}

# Files sitting directly in the extension's repo root (README.md, LICENSE,
# install.py itself, etc.) that get mirrored alongside weewx.conf -- see
# copy_divumwx_root_files() below. This is an exclusion list, not an
# inclusion list: every *file* directly in the repo root is copied except
# the ones named here, so a new root file added later doesn't need an
# entry here to be picked up. Subdirectories (bin/, divumwx/, skins/,
# .github/) are never candidates in the first place -- the copy loop only
# ever looks at os.path.isfile() entries -- so they don't need listing
# here either.
DIVUMWX_ROOT_DOCS_EXCLUDED_FILES = {
    '.gitignore',
    # Only present in an update package (see "Update packages" below);
    # describes the package, isn't a document for the station owner.
    'divumwx_update.json',
    # Dev-only tooling for maintainers (finding strings to translate) --
    # not something an installed site needs a copy of.
    'extract_strings.py',
}

# Repo-root files earlier DivumWX releases copied next to weewx.conf that are
# no longer shipped there: name -> text that only DivumWX's copy contains, so
# a station owner's own file of the same name is never removed.
DIVUMWX_RETIRED_ROOT_FILES = {
    'merge_helpers.py': '_apply_owned_subsection',
    'extract_strings.py': 'Scans a JS card file for candidate user-facing strings',
    # 4.0.0: gone from the release (README.txt held 3.x update notes;
    # license.txt was a copy of LICENSE, which stays) or moved to tools/
    'README.txt': 'DivumWX 3 - minimal mode update',
    # (DivumWX's copy has always begun with a stray 'l')
    'license.txt': 'l                    GNU GENERAL PUBLIC LICENSE',
    'make_meteoalarm_icons.py': 'meteoalarm_icon_sources',
}


def remove_retired_root_files(dest_dir, printer):
    """Remove repo-root files an earlier release copied into dest_dir (the
    weewx.conf folder) that this release doesn't ship there. Only DivumWX's
    own copies are removed (see DIVUMWX_RETIRED_ROOT_FILES). Returns the
    names removed."""
    removed = []
    for name, marker in DIVUMWX_RETIRED_ROOT_FILES.items():
        path = os.path.join(dest_dir, name)
        if not os.path.isfile(path) or os.path.islink(path):
            continue
        try:
            with open(path, encoding='utf-8', errors='replace') as fh:
                if marker not in fh.read():
                    continue
            os.remove(path)
            removed.append(name)
        except OSError as e:
            printer.out(f"WARNING: couldn't remove the old DivumWX file {path}: {e}", level=1)
    if removed:
        printer.out(f"Removed {len(removed)} file(s) an earlier DivumWX release left next to "
                    f"weewx.conf: {', '.join(removed)}", level=1)
    return removed


def copy_divumwx_frontend(source_dir, dest_dir, printer, only=None, report=True):
    """
    Recursively copies source_dir (the extension's bundled divumwx/
    static frontend) to dest_dir (the resolved HTML_ROOT + 'divumwx').
    Symlinks are skipped, not followed. Copied files get the install time
    (not the release's dates), so WeeWX's FTP upload sends them on.

    A file or folder that can't be written (permissions, a full disk) no
    longer stops the copy: every other file is still copied, and the ones
    that failed are listed at the end with how to fix it -- a copy that
    stopped part-way used to leave new folders missing
    while the pages that need them were already updated.

    only: a set of paths relative to source_dir ('/'-separated) to copy,
    and nothing else -- no folder is made that none of them needs (the
    Classic dashboard takes only its shared files from divumwx/). None
    copies everything. report=False leaves the "Copied" line to the caller.

    Returns the list of copied paths relative to dest_dir ('/'-separated),
    or None if anything failed -- in which case no obsolete-file pruning
    should be attempted.
    """
    copied, failed = [], []
    skipped_symlinks = 0
    wanted_dirs = None
    if only is not None:
        wanted_dirs = {'.'}
        for rel in only:
            parts = rel.split('/')[:-1]
            for n in range(1, len(parts) + 1):
                wanted_dirs.add(os.path.join(*parts[:n]))
    for root, dirs, files in os.walk(source_dir):
        dirs.sort()
        rel_root = os.path.relpath(root, source_dir)
        if wanted_dirs is not None and rel_root not in wanted_dirs:
            dirs[:] = []
            continue
        dest_root = os.path.join(dest_dir, rel_root) if rel_root != '.' else dest_dir
        try:
            os.makedirs(dest_root, exist_ok=True)
        except OSError as e:
            failed.append((rel_root.replace(os.sep, '/') + '/', e))
            dirs[:] = []          # nothing below it can be written either
            continue
        for filename in sorted(files):
            if filename in DIVUMWX_FRONTEND_EXCLUDED_FILES:
                continue
            src_path = os.path.join(root, filename)
            if os.path.islink(src_path):
                skipped_symlinks += 1
                continue
            rel = (filename if rel_root == '.' else os.path.join(rel_root, filename)).replace(os.sep, '/')
            if only is not None and rel not in only:
                continue
            try:
                # copy, not copy2: the files get the install time, so an FTP
                # upload to a separate web host (WeeWX's [[FTP]], which sends
                # only files changed since its last run) picks them up. With
                # copy2 they kept the release's older dates and were skipped.
                shutil.copy(src_path, os.path.join(dest_root, filename))
            except OSError as e:
                failed.append((rel, e))
                continue
            copied.append(rel)

    if report:
        printer.out(f"Copied {len(copied)} dashboard files to {dest_dir}"
                    + (f" ({skipped_symlinks} symlinks skipped)" if skipped_symlinks else ""),
                    level=1)
    if not failed:
        return copied

    printer.out(
        f"WARNING: {len(failed)} dashboard file(s) or folder(s) could NOT be written "
        f"to {dest_dir}, so parts of the dashboard will be missing or out of date:", level=1)
    for rel, e in failed[:15]:
        printer.out(f"    {rel}  ({e.strerror or e})", level=1)
    if len(failed) > 15:
        printer.out(f"    ... and {len(failed) - 15} more", level=1)
    printer.out(
        "Usually these belong to another user (e.g. root from an earlier sudo install). Either:\n"
        f"    (a) re-run this install with sudo, or\n"
        f"    (b) fix it by hand first:\n"
        f"        sudo chown -R $(whoami):$(whoami) {dest_dir}\n"
        "        then re-run weectl extension install.\n"
        "The rest of this install (weewx.conf settings, database "
        "columns, etc.) will continue normally.", level=1)
    return None


# Written into the DivumWX web root on every install: the exact list of
# frontend files that release installed. The next install removes files
# listed there that the new release no longer ships -- and nothing else,
# so user assets (webcam/station images, timelapse output, generated
# jsondata) are never touched.
DIVUMWX_FRONTEND_MANIFEST = '.divumwx-manifest.txt'

# Release-owned frontend files shipped by an earlier release (<= 1.0.0,
# before manifests existed) and no longer shipped. Derived from the git
# history of divumwx/. divumwx/stationImage.jpg is deliberately absent:
# users may have replaced it with their own photo.
DIVUMWX_RETIRED_FRONTEND_FILES = (
    '.DS_Store',
    'CHANGELOG.md',
    'VERSIONING_SCHEME.md',
    # 1.2.0: the old Live and Range gauge pages' scripts (gauges.html now
    # uses csGauges.js; gauges2.html only forwards to it)
    'gaugeDiverging.js',
    'iopctrl.js',
)

# Leftovers with these extensions, found on an upgrade without a
# manifest, are listed for the operator to review (e.g. PHP pages from
# the early betas) but not deleted, since their origin is unknown.
DIVUMWX_FRONTEND_CODE_EXTENSIONS = ('.php', '.html', '.htm', '.js', '.css')


def _read_manifest(dest_dir):
    path = os.path.join(dest_dir, DIVUMWX_FRONTEND_MANIFEST)
    try:
        with open(path, encoding='utf-8') as f:
            return [line.strip() for line in f
                    if line.strip() and not line.startswith('#')]
    except OSError:
        return None


def _safe_rel(rel):
    """Rejects absolute paths and '..' so a tampered manifest can't reach outside dest_dir."""
    norm = os.path.normpath(rel)
    return not (os.path.isabs(norm) or norm == '..' or norm.startswith('..' + os.sep))


def prune_obsolete_frontend(dest_dir, installed, printer, version):
    """
    Removes frontend files an earlier DivumWX release installed that this
    release no longer ships, then writes this release's manifest.

    With a previous manifest: removes exactly (previous - installed).
    Without one (upgrade from <= 1.0.0): removes the known retired files,
    and lists any other leftover code files for manual review.
    Empty directories left behind are removed. Returns the removed list.
    """
    installed_set = set(installed)
    previous = _read_manifest(dest_dir)
    if previous is not None:
        obsolete = sorted(set(previous) - installed_set)
    else:
        obsolete = [p for p in DIVUMWX_RETIRED_FRONTEND_FILES if p not in installed_set]

    removed = []
    for rel in obsolete:
        if not _safe_rel(rel):
            continue
        path = os.path.join(dest_dir, rel)
        if os.path.isfile(path) or os.path.islink(path):
            try:
                os.remove(path)
                removed.append(rel)
            except OSError as e:
                printer.out(f"WARNING: could not remove obsolete file {path}: {e}", level=1)
            parent = os.path.dirname(path)
            while os.path.normpath(parent) != os.path.normpath(dest_dir):
                try:
                    os.rmdir(parent)  # only succeeds if empty
                except OSError:
                    break
                parent = os.path.dirname(parent)

    if removed:
        printer.out(f"Removed {len(removed)} dashboard file(s) this installation no longer "
                    f"uses (from an earlier release, or the other dashboard style): "
                    + ", ".join(removed), level=1)

    if previous is None:
        leftovers = []
        for root, dirs, files in os.walk(dest_dir):
            for name in files:
                rel = os.path.relpath(os.path.join(root, name), dest_dir).replace(os.sep, '/')
                if rel not in installed_set and name.lower().endswith(DIVUMWX_FRONTEND_CODE_EXTENSIONS):
                    leftovers.append(rel)
        if leftovers:
            printer.out(
                f"NOTE: {len(leftovers)} page/script file(s) in {dest_dir} are not part of "
                f"this release and may be left over from an earlier beta. They were NOT "
                f"removed; review them and delete any you don't use:\n    "
                + "\n    ".join(sorted(leftovers)), level=1)

    try:
        with open(os.path.join(dest_dir, DIVUMWX_FRONTEND_MANIFEST), 'w', encoding='utf-8') as f:
            f.write(f"# DivumWX {version} frontend manifest -- written by the installer.\n"
                    "# Files listed here are removed by a later install if that release\n"
                    "# no longer ships them. Do not edit.\n")
            f.write("\n".join(sorted(installed_set)) + "\n")
    except OSError as e:
        printer.out(f"WARNING: could not write {DIVUMWX_FRONTEND_MANIFEST} in {dest_dir}: {e}. "
                    f"Obsolete files may not be cleaned up on the next upgrade.", level=1)
    return removed


# Folders rwxrwxr-x; files rw-rw-r--. Files used to get 775 as well, which
# marked every page, picture and JSON file executable for no reason.
DIVUMWX_FRONTEND_MODE = 0o775
DIVUMWX_FRONTEND_FILE_MODE = 0o664


def set_divumwx_permissions(dest_dir, printer, mode=DIVUMWX_FRONTEND_MODE,
                            file_mode=DIVUMWX_FRONTEND_FILE_MODE):
    """Recursively chmods dest_dir and everything under it: folders to mode,
    files to file_mode."""
    all_ok = True

    def _apply(path, m=mode):
        nonlocal all_ok
        # Never through a link: chmod follows it, and a link placed in the
        # web folder could point at any file on the system while the
        # installer runs as root.
        if os.path.islink(path):
            return
        try:
            os.chmod(path, m)
        except OSError as e:
            printer.out(f"WARNING: could not chmod {path}: {e}", level=1)
            all_ok = False

    _apply(dest_dir)
    for root, dirs, files in os.walk(dest_dir):
        for name in dirs:
            _apply(os.path.join(root, name))
        for name in files:
            _apply(os.path.join(root, name), file_mode)

    if all_ok:
        printer.out(f"Set {oct(mode)} on folders and {oct(file_mode)} on files under {dest_dir}", level=2)
    return all_ok


def copy_divumwx_root_files(extension_dir, dest_dir, printer):
    """
    Copies the extension's own repo-root files (README.md, LICENSE,
    install.py, etc. -- anything directly in extension_dir that isn't a
    subdirectory and isn't in DIVUMWX_ROOT_DOCS_EXCLUDED_FILES) to
    dest_dir. dest_dir is the directory weewx.conf itself lives in --
    see the configure() call site, which derives it from
    engine.config_path rather than WEEWX_ROOT, since the two aren't
    always the same directory.

    Existing files at the destination are overwritten (shutil.copy2,
    same as copy_divumwx_frontend) -- re-running the installer to pick
    up an updated README/CHANGELOG is expected to just work.

    Returns the list of file names copied, so ownership can be set on
    exactly those files and nothing else in dest_dir.
    """
    copied = []
    try:
        for entry in sorted(os.listdir(extension_dir)):
            if entry in DIVUMWX_ROOT_DOCS_EXCLUDED_FILES:
                continue
            src_path = os.path.join(extension_dir, entry)
            if not os.path.isfile(src_path) or os.path.islink(src_path):
                # Skips bin/, divumwx/, skins/, .github/ (directories)
                # and any stray symlink without needing to name them.
                continue
            os.makedirs(dest_dir, exist_ok=True)
            shutil.copy2(src_path, os.path.join(dest_dir, entry))
            copied.append(entry)
    except PermissionError as e:
        printer.out(
            f"WARNING: permission denied writing to {dest_dir} ({e}). The "
            f"extension's root files (readme, changelog, license, etc.) "
            f"were NOT copied this run (only {len(copied)} file(s) got copied "
            "before this happened). Copy them by hand from the extension "
            f"package if needed, or re-run with sudo.", level=1)
        return copied

    printer.out(f"Copied {len(copied)} root file(s) to {dest_dir}", level=2)
    return copied


def set_divumwx_root_files_ownership(dest_dir, config_path, printer, filenames):
    """
    Chowns the files copy_divumwx_root_files() just placed in dest_dir
    (filenames -- ONLY those; dest_dir is WeeWX's own config directory
    and other files in it are not DivumWX's to touch) to match whoever
    already owns weewx.conf (config_path). Falls back to a warning
    rather than aborting if this process isn't permitted to chown.
    """
    try:
        conf_stat = os.stat(config_path)
    except OSError as e:
        printer.out(f"WARNING: could not stat {config_path} to determine "
                    f"ownership ({e}) -- leaving root files' ownership "
                    "as-is.", level=1)
        return False

    uid, gid = conf_stat.st_uid, conf_stat.st_gid
    all_ok = True
    chowned = 0
    for entry in filenames:
        path = os.path.join(dest_dir, entry)
        if not os.path.isfile(path):
            continue
        try:
            os.chown(path, uid, gid)
            chowned += 1
        except OSError as e:
            printer.out(f"WARNING: could not chown {path} to match "
                        f"{config_path}'s owner ({e}). Fix by hand if "
                        "needed, e.g.:\n"
                        f"        sudo chown <username>:<username> {path}",
                        level=1)
            all_ok = False

    if all_ok and chowned:
        printer.out(f"Set ownership of {chowned} root file(s) in {dest_dir} "
                    f"to match {config_path} (uid={uid}, gid={gid})", level=2)
    return all_ok


def resolve_service_owner(cfg, weewx_root, config_path):
    """
    Returns (uid, gid, source_path) for the account the WeeWX service runs
    as, or None if it can't be determined.

    The owner of the SQLite database directory is the most reliable
    signal: weewxd has to write there, whatever the install layout
    (APT: /var/lib/weewx owned by weewx:weewx; pip: ~/weewx-data/archive
    owned by the user). weewx.conf's owner is the fallback.
    """
    candidates = []
    sqlite_root = _cfg_get(cfg, 'DatabaseTypes', 'SQLite', 'SQLITE_ROOT')
    if sqlite_root:
        if not os.path.isabs(sqlite_root):
            sqlite_root = os.path.join(weewx_root, sqlite_root)
        candidates.append(sqlite_root)
    candidates.append(config_path)
    for path in candidates:
        try:
            st = os.stat(path)
        except OSError:
            continue
        return st.st_uid, st.st_gid, path
    return None


def set_divumwx_ownership(dest_dir, owner, printer):
    """
    Recursively chowns dest_dir (the DivumWX web root: frontend, jsondata,
    timelapse output) to the WeeWX service account, so the service can
    write its JSON and timelapse files without a manual chown after
    `sudo weectl extension install`.

    Only acts when running as root: a non-root install (e.g. pip, as the
    same user WeeWX runs as) already created everything under the right
    account and couldn't chown to anyone else anyway.
    """
    if owner is None:
        printer.out(f"WARNING: could not determine the WeeWX service account; "
                    f"ownership of {dest_dir} left unchanged. If WeeWX logs "
                    f"permission errors, run:\n"
                    f"        sudo chown -R <weewx-service-user>: {dest_dir}", level=1)
        return False
    if not hasattr(os, 'geteuid') or os.geteuid() != 0:
        return True
    uid, gid, source = owner
    failures = 0

    def _chown(path):
        nonlocal failures
        try:
            os.lchown(path, uid, gid)
        except OSError:
            failures += 1

    _chown(dest_dir)
    for root, dirs, files in os.walk(dest_dir):
        for name in dirs + files:
            _chown(os.path.join(root, name))

    if failures:
        printer.out(f"WARNING: could not change ownership of {failures} path(s) under "
                    f"{dest_dir}. Fix by hand with:\n"
                    f"        sudo chown -R {uid}:{gid} {dest_dir}", level=1)
        return False
    printer.out(f"Set ownership of {dest_dir} to uid={uid}, gid={gid} "
                f"(matching {source})", level=1)
    return True


# NOT CALLED FROM configure() AT THIS STAGE -- see check_all_dependencies()'s
# docstring near the top of this file. Kept defined, not deleted, so the fixes
# already reviewed here aren't lost when this gets re-enabled.
def remove_astro_report_skins(engine, printer, skin_names=('DivumWXSkyfield', 'DivumWXCelestial')):
    """
    Removes the DivumWXSkyfield/DivumWXCelestial skin directories from
    disk when the person declined the dedicated astronomy report pages.

    WeeWX's own install_from_dir() copies every files= manifest entry --
    including these two skins -- BEFORE configure() is ever called, so
    by the time this runs they're already sitting on disk regardless of
    what the person answered. There's no files= mechanism to make that
    initial copy conditional (see remove_divumwx_services() for the same
    root cause on the [Engine][[Services]] side), so this cleans them
    back up here instead, the same "copy happens either way, configure()
    undoes it if declined" pattern.
    """
    skin_dir = engine.root_dict.get('SKIN_DIR')
    if not skin_dir:
        printer.out("WARNING: could not determine SKIN_DIR -- leaving "
                    f"{'/'.join(skin_names)} skin director{'y' if len(skin_names)==1 else 'ies'} "
                    "in place. Remove manually if not wanted.", level=1)
        return
    for name in skin_names:
        path = os.path.join(skin_dir, name)
        if os.path.isdir(path):
            try:
                shutil.rmtree(path)
                printer.out(f"Removed {path} (astronomy report pages declined)", level=1)
            except OSError as e:
                printer.out(f"WARNING: could not remove {path}: {e}", level=1)


def strip_astro_nav_links(html_root, printer):
    """
    Removes the "Celestial Live" and "Skyfield" links from the deployed
    astronomyNavbar.html -- DivumWXSkyfield/DivumWXCelestial are
    permanently absent at this stage (see check_all_dependencies()'s
    docstring near the top of this file), so without this the navbar
    links to two pages that don't exist on disk, a dead end for anyone
    who clicks them.

    Runs AFTER copy_divumwx_frontend() has already copied astronomyNavbar.html
    to disk (this edits the deployed copy in place, not the source file
    still sitting in the extension's own directory).
    """
    path = os.path.join(html_root, 'astronomyNavbar.html')
    if not os.path.isfile(path):
        return
    try:
        with open(path, 'r', encoding='utf-8') as f:
            content = f.read()
    except OSError as e:
        printer.out(f"WARNING: could not read {path} to strip astronomy links: {e}", level=1)
        return

    # Matches the single-line <a class="site-nav-link" href="...">Label</a>
    # entries astronomyNavbar.html actually uses for these two links --
    # not a generic HTML parse, just these two specific known lines.
    patterns = [
        r'\s*<a class="site-nav-link" href="[^"]*celestial/index\.html">Celestial Live</a>\n?',
        r'\s*<a class="site-nav-link" href="[^"]*skyfield">Skyfield</a>\n?',
    ]
    new_content = content
    removed = 0
    for pattern in patterns:
        new_content, n = re.subn(pattern, '\n', new_content)
        removed += n

    if removed and new_content != content:
        try:
            with open(path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            printer.out(f"Removed {removed} astronomy nav link(s) from {path} "
                        f"(DivumWXSkyfield/DivumWXCelestial not installed at this stage)", level=1)
        except OSError as e:
            printer.out(f"WARNING: could not write {path} to strip astronomy links: {e}", level=1)
    elif removed == 0:
        # The shipped navbar has not contained these links since 1.0.0,
        # so this is the normal case, not a problem worth a WARNING.
        printer.out(f"No Skyfield/Celestial nav links to remove in {path}.", level=2)


# Services this extension used to declare but no longer does. WeeWX's own
# native service-list merge only ever ADDS entries -- it has no concept
# of removal -- so anything dropped here still lingers forever in an
# already-configured weewx.conf unless explicitly stripped out.
DIVUMWX_OBSOLETE_SERVICES = {
    'prep_services': ['user.skyfieldalmanac.SkyfieldService', 'user.skymapalmanac.SkymapService'],
    'data_services': ['user.skyfieldalmanac.LiveService', 'user.moonimage.MoonService',
                      # LibreWXR radar, removed after 3.0.0
                      'user.divumwx_librewxr.LibreWXRService'],
    'report_services': ['user.loopdata.LoopData'],
}


def remove_obsolete_services(cfg, printer, obsolete=DIVUMWX_OBSOLETE_SERVICES):
    """Strips specific, known-obsolete service entries out of [Engine][[Services]]."""
    if 'Engine' not in cfg or 'Services' not in cfg['Engine']:
        return
    services = cfg['Engine']['Services']
    removed_any = []
    for list_key, obsolete_entries in obsolete.items():
        if list_key not in services:
            continue
        current = as_list(services[list_key])
        new_list = [s for s in current if s not in obsolete_entries]
        if new_list != current:
            removed_any.extend(s for s in current if s in obsolete_entries)
            services[list_key] = new_list
    if removed_any:
        printer.out(f"Removed {len(removed_any)} obsolete service(s) from "
                    f"[Engine][[Services]]: {', '.join(removed_any)}", level=1)


def remove_obsolete_weatherapi_sections(cfg, printer, obsolete_sections=('Xweather',)):
    """Deletes specific, no-longer-supported [WeatherAPI][[...]] subsections outright."""
    if 'WeatherAPI' not in cfg:
        return
    removed = []
    for name in obsolete_sections:
        if name in cfg['WeatherAPI']:
            del cfg['WeatherAPI'][name]
            removed.append(name)
    if removed:
        printer.out(f"Removed {len(removed)} obsolete [WeatherAPI] "
                    f"subsection(s): {', '.join(removed)}", level=1)


DIVUMWX_PREP_SERVICES = []
# CloudCoverageOverrideService MUST come before LiveDataService in this
# list -- WeeWX dispatches NEW_LOOP_PACKET to services in data_services
# list order, and LiveDataService reads event.packet to build loop.json.
# If CloudCoverageOverrideService ran after it, loop.json would still
# show the pre-override value even though the eventual archive record
# (built independently, in a later service group) would be correct --
# see that service's own docstring in divumwx.py for the full reasoning.
DIVUMWX_DATA_SERVICES = ['user.divumwx.SkyfieldLoopData', 'user.divumwx.DataInjectService',
                         'user.divumwx.CloudCoverageOverrideService',
                         'user.divumwx.LiveDataService', 'user.divumwx.WeatherAPIService',
                         'user.divumwx.TimelapseService',
                         'user.divumwx_boltek.BoltekLightningService',
                         'user.divumwx_meteoalarm.MeteoalarmService',
                         # Idle until [DivumWXHP10] enable = true (Ecowitt WittCam HP10).
                         'user.divumwx_hp10.HP10Service',
                         # Idle until [DivumWXVisitors] api_token is set.
                         'user.divumwx_visitors.VisitorsService']
DIVUMWX_XTYPE_SERVICES = ['user.divumwx.AirDensityService', 'user.divumwx.vpdService',
                          'user.divumwx.LastNonZeroService']
DIVUMWX_ARCHIVE_SERVICES = ['user.divumwx.SunshineDuration', 'user.divumwx.DivumwxExtrasService']
DIVUMWX_REPORT_SERVICES = []

# Single source of truth for what DivumWX contributes to [Engine][[Services]],
# keyed by the same service_group names weewx.all_service_groups uses. Fed
# both to ExtensionInstaller.__init__ below (so WeeWX's own install_from_dir
# registers them) AND to remove_divumwx_services() (so a failed pre-flight
# check can roll them back out again) -- one list, two consumers, so they
# can't drift apart the way DIVUMWX_SERVICES/the kwargs did before.
DIVUMWX_DECLARED_SERVICES = {
    'prep_services': DIVUMWX_PREP_SERVICES,
    'data_services': DIVUMWX_DATA_SERVICES,
    'xtype_services': DIVUMWX_XTYPE_SERVICES,
    'archive_services': DIVUMWX_ARCHIVE_SERVICES,
    'report_services': DIVUMWX_REPORT_SERVICES,
}


def remove_divumwx_services(cfg, printer):
    """
    Strips DivumWX's own service entries back out of [Engine][[Services]].

    WeeWX's own install_from_dir() adds every service_group declared on
    ExtensionInstaller.__init__ to [Engine][[Services]] BEFORE configure()
    is ever called, and sets save_config=True as soon as it does -- that
    flag is OR'd (not overwritten) with whatever configure() itself
    returns. So if configure() aborts on a failed pre-flight check,
    weewx.conf still gets saved with DivumWX's services registered to
    load on the next weewxd start, even though none of the report
    stanzas/HTML_ROOT/etc. those services depend on were ever written --
    a broken half-installed state. Called on abort, before returning
    False, to undo that registration so an aborted install leaves
    [Engine][[Services]] exactly as it found it.
    """
    if 'Engine' not in cfg or 'Services' not in cfg['Engine']:
        return
    services = cfg['Engine']['Services']
    removed_any = []
    for list_key, declared_entries in DIVUMWX_DECLARED_SERVICES.items():
        if list_key not in services or not declared_entries:
            continue
        current = as_list(services[list_key])
        new_list = [s for s in current if s not in declared_entries]
        if new_list != current:
            removed_any.extend(s for s in current if s in declared_entries)
            services[list_key] = new_list
    if removed_any:
        printer.out(f"Rolled back {len(removed_any)} DivumWX service registration(s) "
                    f"from [Engine][[Services]] after aborted install: "
                    f"{', '.join(removed_any)}", level=1)


def _cfg_get(cfg, *path):
    """cfg['a']['b']['c'] or None if any level is missing. Never creates sections."""
    node = cfg
    for key in path:
        if not hasattr(node, 'get'):
            return None
        node = node.get(key)
        if node is None:
            return None
    return node


def _bool_answer(value):
    """'True'/'False' (as ConfigObj stores them) -> 'y'/'n'; anything else -> None."""
    if value is None:
        return None
    return 'y' if str(value).strip().lower() in ('true', 'yes', '1') else 'n'


_METAR_ICAO_RE = re.compile(r'[?&]ids=([A-Za-z0-9]{3,4})\b')


def read_existing_answers(cfg):
    """
    Reads back, from an existing weewx.conf, the value each interactive
    prompt in configure() would set -- so an upgrade can offer the current
    value as the prompt default (pressing Enter keeps it) instead of a
    generic one. Every value is None when there is nothing on record,
    which configure() treats as "fresh install: use the generic default".

    Region answers (hemisphere/England/UK) were not persisted before
    1.0.1. For those older configs they are derived from the enabled
    flags the answers originally controlled; from 1.0.1 on the answers
    themselves are stored in [DivumWXCards] and take precedence.
    """
    alerts = ('WeatherAPI', 'Alerts')
    metar_url = _cfg_get(cfg, 'WeatherAPI', 'Metar', 'url') or ''
    icao_match = _METAR_ICAO_RE.search(metar_url)

    location_code = _cfg_get(cfg, 'WeatherAPI', 'HeatAlert', 'location_code') \
        or _cfg_get(cfg, 'WeatherAPI', 'ColdAlert', 'location_code') or ''
    location_digit = location_code[-1] if location_code in DIVUMWX_HEALTH_ALERT_LOCATIONS else None

    region_code = _cfg_get(cfg, 'WeatherAPI', 'MetOfficeRSS', 'region_code') or ''

    in_northern = _bool_answer(_cfg_get(cfg, 'DivumWXCards', 'in_northern_hemisphere'))
    if in_northern is None:
        in_northern = _bool_answer(_cfg_get(cfg, 'WeatherAPI', 'AuroraWatch', 'enabled'))

    in_england = _bool_answer(_cfg_get(cfg, 'DivumWXCards', 'in_england'))
    if in_england is None:
        england_flags = [_cfg_get(cfg, 'WeatherAPI', s, 'enabled')
                         for s in ('Flood', 'HeatAlert', 'ColdAlert')]
        if any(f is not None for f in england_flags):
            in_england = 'y' if any(_bool_answer(f) == 'y' for f in england_flags) else 'n'

    page_background = _cfg_get(cfg, 'DivumWXCards', 'page_background')
    if page_background not in DIVUMWX_PAGE_BACKGROUND_CHOICES:
        page_background = None

    season_type = _cfg_get(cfg, 'DivumWXCards', 'season_type')
    if season_type not in DIVUMWX_SEASON_TYPE_CHOICES:
        season_type = None

    aq_fill_online = _bool_answer(_cfg_get(cfg, 'DivumWXCards', 'aq_fill_online'))

    visitors_token = str(_cfg_get(cfg, 'DivumWXVisitors', 'api_token') or '').strip()

    in_uk = _bool_answer(_cfg_get(cfg, 'DivumWXCards', 'in_uk'))
    if in_uk is None:
        in_uk = _bool_answer(_cfg_get(cfg, 'WeatherAPI', 'MetOfficeRSS', 'enabled'))

    return {
        'update_interval': _cfg_get(cfg, 'LiveData', 'update_interval'),
        'app_id': _cfg_get(cfg, *alerts, 'app_id') or None,
        'alerts_poll_interval': _cfg_get(cfg, *alerts, 'poll_interval'),
        'forecast_model': _cfg_get(cfg, 'WeatherAPI', 'Forecast', 'forecast_model'),
        'icao_code': icao_match.group(1).upper() if icao_match else None,
        'metar_poll_interval': _cfg_get(cfg, 'WeatherAPI', 'Metar', 'poll_interval'),
        'in_northern_hemisphere': in_northern,
        'in_england': in_england,
        'in_uk': in_uk,
        'location_digit': location_digit,
        'region_code': region_code if region_code in DIVUMWX_METOFFICE_REGIONS else None,
        'page_background': page_background,
        'season_type': season_type,
        'aq_fill_online': aq_fill_online,
        # Only whether a token is set is offered back as a default; the
        # token itself is never echoed (see configure_visitors()).
        'cf_analytics': 'y' if visitors_token else None,
        'cf_api_token': visitors_token or None,
    }


def apply_changed_answers(cfg, existing, answers, printer):
    """
    The merge functions are deliberately set-once: they never overwrite a
    value already in weewx.conf. That protects hand edits, but it also
    meant a new value typed at an upgrade prompt was silently discarded.
    This runs BEFORE the merges and writes only the answers that differ
    from what is already on record, so a deliberate change is applied and
    everything else is left exactly as it was. Returns the list of
    human-readable changes made.
    """
    changes = []

    def _set(path, value, label, secret=False):
        node = cfg
        for key in path[:-1]:
            node = node.setdefault(key, {})
        if node.get(path[-1]) != value:
            node[path[-1]] = value
            changes.append(f"{label} -> {'(new value)' if secret else value}")

    def _changed(key):
        old, new = existing.get(key), answers.get(key)
        return old is not None and new not in (None, '') and str(new) != str(old)

    if _changed('update_interval'):
        _set(('LiveData', 'update_interval'), str(answers['update_interval']), 'LiveData update_interval')
    if _changed('app_id'):
        _set(('WeatherAPI', 'Alerts', 'app_id'), answers['app_id'], 'OpenWeatherMap app_id', secret=True)
    if _changed('alerts_poll_interval'):
        _set(('WeatherAPI', 'Alerts', 'poll_interval'), str(answers['alerts_poll_interval']),
             'Alerts poll_interval')
    # forecast_model: '' is a real choice (best match), so compare directly.
    if existing.get('forecast_model') is not None and answers.get('forecast_model') is not None \
            and answers['forecast_model'] != existing['forecast_model'] \
            and answers['forecast_model'] in DIVUMWX_OPENMETEO_MODEL_CHOICES:
        _set(('WeatherAPI', 'Forecast', 'forecast_model'), answers['forecast_model'], 'Forecast model')
    if answers.get('icao_code') and answers['icao_code'] != existing.get('icao_code') \
            and _cfg_get(cfg, 'WeatherAPI', 'Metar', 'url'):
        _set(('WeatherAPI', 'Metar', 'url'),
             DIVUMWX_WEATHERAPI_METAR_URL_TEMPLATE.format(icao_code=answers['icao_code']),
             f"METAR airport {answers['icao_code']}; Metar url")
    if _changed('metar_poll_interval'):
        _set(('WeatherAPI', 'Metar', 'poll_interval'), str(answers['metar_poll_interval']),
             'Metar poll_interval')
    if _changed('in_northern_hemisphere'):
        _set(('WeatherAPI', 'AuroraWatch', 'enabled'),
             'True' if answers['in_northern_hemisphere'] == 'y' else 'False', 'AuroraWatch enabled')
    if _changed('in_england'):
        flag = 'True' if answers['in_england'] == 'y' else 'False'
        for section in ('Flood', 'HeatAlert', 'ColdAlert'):
            _set(('WeatherAPI', section, 'enabled'), flag, f'{section} enabled')
    if _changed('in_uk'):
        _set(('WeatherAPI', 'MetOfficeRSS', 'enabled'),
             'True' if answers['in_uk'] == 'y' else 'False', 'MetOfficeRSS enabled')
    if _changed('location_digit'):
        code = DIVUMWX_HEALTH_ALERT_LOCATION_PREFIX + answers['location_digit']
        for section in ('HeatAlert', 'ColdAlert'):
            _set(('WeatherAPI', section, 'location_code'), code, f'{section} location_code')
    if _changed('region_code'):
        _set(('WeatherAPI', 'MetOfficeRSS', 'region_code'), answers['region_code'],
             'MetOfficeRSS region_code')

    for change in changes:
        printer.out(f"Updated: {change}", level=1)
    return changes


# =====================================================================
# Update packages
#
# tools/build_update.py builds a small zip holding only the files that
# changed between two releases, plus this install.py and a
# divumwx_update.json describing the package. Installed with the same
# `weectl extension install <zip>` command as a full release, but this
# file sees the JSON next to itself and switches to update mode:
#
#   - it checks that the installed release is the one the package was
#     built from (or already the target, so re-applying is harmless),
#     BEFORE writing anything;
#   - it copies only the files in the package (bin/user, skins, the
#     divumwx/ frontend, and the repo-root documents), and removes the
#     files the new release deleted;
#   - it asks no questions and leaves weewx.conf's DivumWX settings as
#     they are.
#
# WeeWX copies an installer's `files` list BEFORE calling configure(),
# which would overwrite the installed files before the version check
# could run. So in update mode __init__ hands WeeWX an empty list and
# configure() copies the files itself once the check has passed.
#
# Uninstalling is unaffected: WeeWX keeps a copy of this install.py
# (without the JSON) in its installer directory, and that copy always
# loads in full mode with the complete files list.
# =====================================================================

DIVUMWX_UPDATE_MANIFEST = 'divumwx_update.json'
DIVUMWX_UPDATE_FORMAT = 1


def load_update_manifest(extension_dir):
    """Returns the update package's manifest dict, or None for a full
    release. Raises ValueError if the file is there but unusable -- an
    update package must never fall back to a full, interactive install
    with only a handful of files present."""
    path = os.path.join(extension_dir, DIVUMWX_UPDATE_MANIFEST)
    if not os.path.isfile(path):
        return None
    import json
    with open(path, encoding='utf-8') as f:
        manifest = json.load(f)
    if manifest.get('format') != DIVUMWX_UPDATE_FORMAT:
        raise ValueError(f"{DIVUMWX_UPDATE_MANIFEST}: unsupported format "
                         f"{manifest.get('format')!r} (this installer reads format "
                         f"{DIVUMWX_UPDATE_FORMAT})")
    for key in ('from_version', 'to_version'):
        if not isinstance(manifest.get(key), str) or not manifest[key]:
            raise ValueError(f"{DIVUMWX_UPDATE_MANIFEST}: missing {key}")
    for key in ('files', 'removed'):
        value = manifest.setdefault(key, [])
        if not isinstance(value, list) or not all(isinstance(p, str) and _safe_rel(p) for p in value):
            raise ValueError(f"{DIVUMWX_UPDATE_MANIFEST}: {key} must be a list of relative paths")
    if not _is_genuine_update_package(extension_dir, manifest):
        return None
    return manifest


def _is_genuine_update_package(extension_dir, manifest):
    """True if the folder holds exactly the files the manifest lists.

    A real update package does. A full release (a repo download, a
    release zip) that has picked up a stray divumwx_update.json -- for
    instance because an update package's contents were committed to the
    repo -- holds hundreds of other files. Treating that as an update
    would refuse every station not on the package's from_version, so
    it's installed as the full release it really is."""
    listed = set(manifest['files']) | {DIVUMWX_UPDATE_MANIFEST}
    for dirpath, dirnames, filenames in os.walk(extension_dir):
        dirnames[:] = [d for d in dirnames if d != '__pycache__']
        for name in filenames:
            if name.endswith('.pyc'):
                continue
            rel = os.path.relpath(os.path.join(dirpath, name), extension_dir).replace(os.sep, '/')
            if rel not in listed:
                return False
    return True


def _installer_file_map(file_list, extension_dir=None):
    """Maps each source path in an ExtensionInstaller files list to its
    destination relative to WEEWX_ROOT, the same way WeeWX's own
    ExtensionEngine._gen_file_paths() does. With extension_dir, only
    sources present there are returned (an update package holds just
    the changed ones)."""
    mapping = {}
    for dest_dir, sources in file_list:
        for source in sources:
            if extension_dir is not None and not os.path.isfile(os.path.join(extension_dir, source)):
                continue
            common = os.path.commonpath([dest_dir, source])
            mapping[source] = os.path.normpath(os.path.join(dest_dir, os.path.relpath(source, common)))
    return mapping


def _atomic_copy(src, dest):
    """Copy via a temporary file renamed into place, as WeeWX's own
    installer does, so a running weewxd never sees a half-written file."""
    import tempfile
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(dest), prefix=os.path.basename(dest) + '.tmp')
    os.close(fd)
    try:
        shutil.copy(src, tmp)
        os.replace(tmp, dest)
    except BaseException:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def _read_version_file(path):
    try:
        with open(path, encoding='utf-8') as f:
            match = re.search(r'^DIVUMWX_VERSION\s*=\s*["\']([^"\']+)["\']', f.read(), re.MULTILINE)
        return match.group(1) if match else None
    except OSError:
        return None


def installed_divumwx_version(weewx_root, html_root):
    """The release currently installed, read before an update writes
    anything: bin/user/divumwx_version.py, else the frontend manifest's
    header line. None if DivumWX doesn't look installed."""
    version = _read_version_file(os.path.join(weewx_root, 'bin', 'user', 'divumwx_version.py'))
    if version:
        return version
    try:
        with open(os.path.join(html_root, DIVUMWX_FRONTEND_MANIFEST), encoding='utf-8') as f:
            match = re.match(r'# DivumWX (\S+) frontend manifest', f.readline())
        return match.group(1) if match else None
    except OSError:
        return None


def resolve_divumwx_html_root(cfg, weewx_root):
    """Absolute DivumWX web root: the site's HTML_ROOT + 'divumwx' (or
    HTML_ROOT itself if it already ends in 'divumwx')."""
    site_html_root = cfg['StdReport']['HTML_ROOT']
    if not os.path.isabs(site_html_root):
        site_html_root = os.path.join(weewx_root, site_html_root)
    if os.path.basename(os.path.normpath(site_html_root)) == DIVUMWX_ROOT_SUBDIR:
        return os.path.normpath(site_html_root)
    return os.path.join(site_html_root, DIVUMWX_ROOT_SUBDIR)


def _remove_file_and_empty_parents(path, stop_dir):
    os.remove(path)
    parent = os.path.dirname(path)
    while os.path.normpath(parent) != os.path.normpath(stop_dir):
        try:
            os.rmdir(parent)  # only succeeds if empty
        except OSError:
            break
        parent = os.path.dirname(parent)


def apply_update_package(manifest, extension_dir, update_files, engine):
    """Update mode's whole job (see "Update packages" above). Raises
    weecfg.extension.InstallError, before writing anything, if the
    package doesn't fit the installed release. Returns a summary dict."""
    from weecfg.extension import InstallError
    cfg = engine.config_dict
    printer = engine.printer
    weewx_root = engine.root_dict['WEEWX_ROOT']
    from_version, to_version = manifest['from_version'], manifest['to_version']
    html_root = resolve_divumwx_html_root(cfg, weewx_root)

    printer.out(f"DivumWX update package: {from_version} -> {to_version} "
                f"({len(manifest['files'])} changed, {len(manifest['removed'])} removed file(s)).",
                level=1)

    installed = installed_divumwx_version(weewx_root, html_root)
    if installed is None:
        raise InstallError(
            "DivumWX doesn't appear to be installed here, so there is nothing to update. "
            "Install the full release instead (see INSTALLATION_GUIDE.md).")
    if installed not in (from_version, to_version):
        raise InstallError(
            f"This update package takes DivumWX {from_version} to {to_version}, but "
            f"DivumWX {installed} is installed. Nothing was changed. Apply the update "
            f"package(s) for the releases in between, or install the full {to_version} "
            "release instead.")
    if installed == to_version:
        printer.out(f"DivumWX {to_version} is already installed; re-applying the "
                    "update's files.", level=1)

    if not check_all_dependencies(printer):
        raise InstallError("DivumWX update aborted -- see errors above. Nothing was changed.")

    summary = {'copied': [], 'removed': []}

    # bin/user and skins/, plus anything else the installer's files list
    # carries (divumwx_uninstall_helper.py).
    for source, dest_rel in sorted(update_files.items()):
        _atomic_copy(os.path.join(extension_dir, source), os.path.join(weewx_root, dest_rel))
        summary['copied'].append(dest_rel)

    # The frontend: divumwx/ or, on a Classic station, divumwx-classic/.
    style = dashboard_style(cfg)
    classic = load_classic_manifest(extension_dir) if style == 'classic' else None
    frontend = update_frontend_paths(manifest['files'], style, classic)
    frontend_rel = []
    owner = resolve_service_owner(cfg, weewx_root, engine.config_path)
    for repo_path, rel in sorted(frontend.items()):
        src = os.path.join(extension_dir, repo_path)
        if os.path.basename(rel) in DIVUMWX_FRONTEND_EXCLUDED_FILES or not os.path.isfile(src) \
                or os.path.islink(src):
            continue
        dest = os.path.join(html_root, rel)
        _atomic_copy(src, dest)
        try:
            os.chmod(dest, DIVUMWX_FRONTEND_FILE_MODE)
            if owner is not None and hasattr(os, 'geteuid') and os.geteuid() == 0:
                # The file and any folder it needed, up to the web root.
                path = dest
                while os.path.normpath(path) != os.path.normpath(html_root):
                    os.lchown(path, owner[0], owner[1])
                    path = os.path.dirname(path)
        except OSError as e:
            printer.out(f"WARNING: couldn't set permissions on {dest}: {e}", level=1)
        frontend_rel.append(rel)
        summary['copied'].append(os.path.join(html_root, rel))

    # Files the new release deleted. Only paths DivumWX itself installs:
    # bin/user, skins/ and the frontend.
    removed_frontend = []
    removed_mine = update_frontend_paths(manifest['removed'], style, classic)
    if classic is not None:
        # a Classic file that moved between the two folders stays on the site
        removed_mine = {p: rel for p, rel in removed_mine.items()
                        if rel not in classic['classic'] and rel not in classic['shared']}
    for repo_path in manifest['removed']:
        if repo_path in removed_mine:
            rel = removed_mine[repo_path]
            path, stop = os.path.join(html_root, rel), html_root
            removed_frontend.append(rel)
        elif repo_path.startswith(('bin/user/', 'skins/')):
            path, stop = os.path.join(weewx_root, repo_path), weewx_root
        else:
            continue
        if os.path.isfile(path) or os.path.islink(path):
            try:
                _remove_file_and_empty_parents(path, stop)
                summary['removed'].append(path)
            except OSError as e:
                printer.out(f"WARNING: couldn't remove {path}: {e}", level=1)

    # Keep the frontend manifest in step, so a later full install still
    # prunes correctly. Without an earlier manifest, leave it to the next
    # full install to write one.
    previous = _read_manifest(html_root)
    if previous is not None:
        listed = (set(previous) | set(frontend_rel)) - set(removed_frontend)
        try:
            with open(os.path.join(html_root, DIVUMWX_FRONTEND_MANIFEST), 'w', encoding='utf-8') as f:
                f.write(f"# DivumWX {to_version} frontend manifest -- written by the installer.\n"
                        "# Files listed here are removed by a later install if that release\n"
                        "# no longer ships them. Do not edit.\n")
                f.write("\n".join(sorted(listed)) + "\n")
        except OSError as e:
            printer.out(f"WARNING: could not update {DIVUMWX_FRONTEND_MANIFEST}: {e}", level=1)

    # Changed repo-root documents (README, CHANGELOG, install.py, ...),
    # next to weewx.conf as a full install puts them.
    weewx_conf_dir = os.path.dirname(engine.config_path)
    copied_root = copy_divumwx_root_files(extension_dir, weewx_conf_dir, printer)
    # and, as a full install does, DivumWX's own copies of root files that
    # earlier releases put there and this one no longer ships
    remove_retired_root_files(weewx_conf_dir, printer)
    set_divumwx_root_files_ownership(weewx_conf_dir, engine.config_path, printer, copied_root)

    printer.out(f"Updated {len(summary['copied'])} file(s) and removed "
                f"{len(summary['removed'])}.", level=1)
    for path in summary['copied']:
        printer.out(f"  updated {path}", level=2)
    for path in summary['removed']:
        printer.out(f"  removed {path}", level=2)
    if manifest.get('installer_changed'):
        printer.out(
            "NOTE: this release also changed the installer's own settings logic. "
            "weewx.conf was left as it is; if the release notes mention new "
            "settings, run the full installer for this release as well.", level=1)
    printer.out(f"DivumWX updated to {to_version}. Restart WeeWX to load the "
                "new code.", level=1)
    return summary


def loader():
    return DivumwxInstaller()


class DivumwxInstaller(ExtensionInstaller):

    def __init__(self):
        super(DivumwxInstaller, self).__init__(
            version=DIVUMWX_VERSION,
            name='divumwx',
            description='DivumWX weather dashboard',
            author="",
            author_email="",
            # These are handled natively by WeeWX's own installer engine
            # (weewx.all_service_groups) -- it creates the list if missing
            # and appends with de-duplication, AND it's what weectl
            # extension uninstall reads back to know which entries to
            # remove. This is the single, live source of truth for
            # DivumWX's own service declarations -- there is no separate
            # dict duplicating this elsewhere in the file anymore (an
            # earlier version had one, DIVUMWX_SERVICES, which silently
            # fell out of sync with this list -- that's exactly how
            # SkyfieldLoopData/TimelapseService went missing before).
            #
            # user.wxskyfield.WxSkyfield is deliberately NOT declared
            # here -- it belongs to the separate weewx-skyfield
            # extension's own installer, not DivumWX's. Declaring it here
            # would make DivumWX's uninstall remove an entry it doesn't
            # own.
            #
            # Only groups DivumWX actually populates get passed at all --
            # NOT prep_services/report_services=[] for empty groups.
            # WeeWX's own uninstall_extension() iterates
            # config_dict['Engine']['Services'][service_group] directly,
            # without normalizing through option_as_list() first (unlike
            # its install-side counterpart). A single-entry option like
            # 'prep_services = weewx.engine.StdTimeSynch' is stored by
            # ConfigObj as a bare string, not a list -- and iterating a
            # string in Python walks it character by character. Merely
            # having the key present (even with an empty list value) is
            # enough to trigger that loop and explode the string into
            # one list entry per character. Omitting empty groups here
            # keeps WeeWX's uninstall code from ever touching them.
            **{k: v for k, v in DIVUMWX_DECLARED_SERVICES.items() if v},
            # bin/user and the three skins/ directories -- every entry
            # below was confirmed against the actual extension source
            # tree. de421.bsp, solar.html.tmpl, boltek_strikes.php.tmpl,
            # and water.html.tmpl were removed on purpose (no longer
            # needed / superseded).
            files=[
                ('bin/user', [
                    'bin/user/divumwx.py',
                    'bin/user/divumwx_cards.py',
                    'bin/user/divumwx_boltek.py',
                    'bin/user/divumwx_hp10.py',
                    'bin/user/divumwx_meteoalarm.py',
                    'bin/user/divumwx_visitors.py',
                    'bin/user/divumwx_onthisday.py',
                    'bin/user/divumwx_version.py',
                    'bin/user/stats.py',
                    'bin/user/CustomSimulator.py',
                    # Shipped for SolarAssistant subscribers, not registered:
                    # it needs paho-mqtt and the station's MQTT broker. See
                    # INSTALLATION_GUIDE.md, "Solar energy cards".
                    'bin/user/solar_assistant_mqtt.py',
                    # Source lives at the extension's repo root, not
                    # under bin/user/ -- _gen_file_paths() still resolves
                    # this correctly to bin/user/divumwx_uninstall_helper.py
                    # on disk (verified: os.path.commonpath(['bin/user',
                    # 'divumwx_uninstall_helper.py']) is '', so the
                    # relpath step is a no-op and the plain filename is
                    # appended under dest_dir as-is). Needs to actually be
                    # installed somewhere real -- the closing message in
                    # configure() below tells people to run
                    # 'bin/user/divumwx_uninstall_helper.py' before
                    # uninstalling, and that path didn't exist on disk at
                    # all until this entry was added.
                    'divumwx_uninstall_helper.py',
                ]),
                ('skins/DivumWX', [
                    'skins/DivumWX/jsondata/archive.json.tmpl',
                    'skins/DivumWX/jsondata/charts.json.tmpl',
                    'skins/DivumWX/jsondata/strings.json.tmpl',
                    'skins/DivumWX/jsondata/onthisday.json.tmpl',
                    # en.conf is the reference dictionary (see its own header
                    # comment), not just "the English translation" -- keep it
                    # first. All 25 below carry the full 267-key set (every
                    # card's phrases, not just the original barometer-only
                    # subset fr/de/es/it/no started with) -- verified against
                    # the real Cheetah/ConfigObj engines before being added
                    # here. DIVUMWX_LANG_CHOICES above is the single place a
                    # new one gets added alongside its own lang/<code>.conf
                    # file.
                    'skins/DivumWX/lang/en.conf',
                    'skins/DivumWX/lang/en_US.conf',
                    'skins/DivumWX/lang/ar.conf',
                    'skins/DivumWX/lang/bg.conf',
                    'skins/DivumWX/lang/br.conf',
                    'skins/DivumWX/lang/ca.conf',
                    'skins/DivumWX/lang/cn.conf',
                    'skins/DivumWX/lang/cy.conf',
                    'skins/DivumWX/lang/cz.conf',
                    'skins/DivumWX/lang/da.conf',
                    'skins/DivumWX/lang/de.conf',
                    'skins/DivumWX/lang/es.conf',
                    'skins/DivumWX/lang/eu.conf',
                    'skins/DivumWX/lang/fr.conf',
                    'skins/DivumWX/lang/gd.conf',
                    'skins/DivumWX/lang/gr.conf',
                    'skins/DivumWX/lang/hi.conf',
                    'skins/DivumWX/lang/it.conf',
                    'skins/DivumWX/lang/ja.conf',
                    'skins/DivumWX/lang/nl.conf',
                    'skins/DivumWX/lang/no.conf',
                    'skins/DivumWX/lang/pl.conf',
                    'skins/DivumWX/lang/pt.conf',
                    'skins/DivumWX/lang/sv.conf',
                    'skins/DivumWX/lang/fi.conf',
                    'skins/DivumWX/lang/hu.conf',
                    'skins/DivumWX/lang/is.conf',
                    'skins/DivumWX/lang/ta.conf',
                    'skins/DivumWX/lang/th.conf',
                    'skins/DivumWX/lang/tr.conf',
                    'skins/DivumWX/lang/uk.conf',
                    'skins/DivumWX/lang/ur.conf',
                ]),
                # MeteoAlarm area names, outlines and geocode aliases (from
                # weewx-meteoalarm), used by user.divumwx_meteoalarm to match
                # warnings to the chosen areas. Not part of the web site.
                ('skins/DivumWX/meteoalarm/areas', [
                    'skins/DivumWX/meteoalarm/areas/AT.geojson',
                    'skins/DivumWX/meteoalarm/areas/BA.geojson',
                    'skins/DivumWX/meteoalarm/areas/BE.geojson',
                    'skins/DivumWX/meteoalarm/areas/BG.geojson',
                    'skins/DivumWX/meteoalarm/areas/CY.geojson',
                    'skins/DivumWX/meteoalarm/areas/CZ.geojson',
                    'skins/DivumWX/meteoalarm/areas/DE.geojson',
                    'skins/DivumWX/meteoalarm/areas/DK.geojson',
                    'skins/DivumWX/meteoalarm/areas/EE.geojson',
                    'skins/DivumWX/meteoalarm/areas/EI.geojson',
                    'skins/DivumWX/meteoalarm/areas/ES.geojson',
                    'skins/DivumWX/meteoalarm/areas/FI.geojson',
                    'skins/DivumWX/meteoalarm/areas/FR.geojson',
                    'skins/DivumWX/meteoalarm/areas/GR.geojson',
                    'skins/DivumWX/meteoalarm/areas/HR.geojson',
                    'skins/DivumWX/meteoalarm/areas/HU.geojson',
                    'skins/DivumWX/meteoalarm/areas/IE.geojson',
                    'skins/DivumWX/meteoalarm/areas/IL.geojson',
                    'skins/DivumWX/meteoalarm/areas/IS.geojson',
                    'skins/DivumWX/meteoalarm/areas/IT.geojson',
                    'skins/DivumWX/meteoalarm/areas/LT.geojson',
                    'skins/DivumWX/meteoalarm/areas/LU.geojson',
                    'skins/DivumWX/meteoalarm/areas/LV.geojson',
                    'skins/DivumWX/meteoalarm/areas/MD.geojson',
                    'skins/DivumWX/meteoalarm/areas/ME.geojson',
                    'skins/DivumWX/meteoalarm/areas/MK.geojson',
                    'skins/DivumWX/meteoalarm/areas/MT.geojson',
                    'skins/DivumWX/meteoalarm/areas/NL.geojson',
                    'skins/DivumWX/meteoalarm/areas/NO.geojson',
                    'skins/DivumWX/meteoalarm/areas/PL.geojson',
                    'skins/DivumWX/meteoalarm/areas/PT.geojson',
                    'skins/DivumWX/meteoalarm/areas/RO.geojson',
                    'skins/DivumWX/meteoalarm/areas/RS.geojson',
                    'skins/DivumWX/meteoalarm/areas/SE.geojson',
                    'skins/DivumWX/meteoalarm/areas/SI.geojson',
                    'skins/DivumWX/meteoalarm/areas/SK.geojson',
                    'skins/DivumWX/meteoalarm/areas/SOURCES.txt',
                    'skins/DivumWX/meteoalarm/areas/UK.geojson',
                    'skins/DivumWX/meteoalarm/areas/aliases.json',
                    'skins/DivumWX/meteoalarm/areas/index.json',
                ]),
                # skins/DivumWXSkyfield and skins/DivumWXCelestial are
                # deliberately NOT listed here -- see check_all_dependencies()'s
                # docstring near the top of this file for why. Leaving them out
                # of this manifest means WeeWX's own install_from_dir() never
                # copies them to disk in the first place, so configure() no
                # longer needs remove_astro_report_skins() to clean them back up.
                # strip_astro_nav_links() is still needed, though, and now runs
                # UNCONDITIONALLY in configure() -- see the call site there --
                # because the main divumwx/ frontend (copied by
                # copy_divumwx_frontend(), a completely separate step from this
                # files= manifest) still ships astronomyNavbar.html with links
                # to these two now-permanently-absent pages baked in.
            ],
        )

        # Update package? (see "Update packages" above). WeeWX gets an
        # empty files list; configure() copies the packaged files itself
        # once it has checked the installed version.
        self._extension_dir = os.path.dirname(os.path.abspath(__file__))
        self._update = load_update_manifest(self._extension_dir)
        self._stray_update_manifest = (
            self._update is None
            and os.path.isfile(os.path.join(self._extension_dir, DIVUMWX_UPDATE_MANIFEST)))
        self._update_files = {}
        if self._update is not None:
            self._update_files = _installer_file_map(self['files'], self._extension_dir)
            self['files'] = []

    def configure(self, engine):
        """
        Everything WeeWX's native static-config injection can't express:
        pre-flight checks, conflict-aware merges, region-conditional
        defaults, secrets, and always-enforced structural fields.
        Returns True (config modified), False if pre-flight checks fail.
        """
        if self._update is not None:
            apply_update_package(self._update, self._extension_dir, self._update_files, engine)
            # weewx.conf's DivumWX settings are left as they are -- except the
            # retired LibreWXR radar, whose service module is gone: left in
            # data_services it would stop WeeWX from starting.
            return remove_librewxr_radar_from_conf(engine)

        cfg = engine.config_dict
        printer = engine.printer

        printer.out("Configuring DivumWX...", level=1)
        if self._stray_update_manifest:
            printer.out(f"Note: ignoring {DIVUMWX_UPDATE_MANIFEST} -- this is a full release, "
                        "not an update package, so it installs in full.", level=1)

        # NOTE -- the DivumWXSkyfield/DivumWXCelestial astronomy report
        # pages (and the interactive prompt asking whether to install
        # them) are currently removed from this installer -- see
        # check_all_dependencies()'s docstring above for the root cause
        # and how to re-enable once it's fixed. The skyfield Python
        # PACKAGE is still required (see REQUIRED_PYTHON_PACKAGES) --
        # only the third-party weewx-skyfield/weewx-celestial WeeWX
        # extensions and the two report pages that depended on them are
        # affected.

        if not check_all_dependencies(printer):
            remove_divumwx_services(cfg, printer)
            printer.out("DivumWX installation aborted -- see errors above.", level=1)
            return False

        remove_obsolete_services(cfg, printer)
        remove_obsolete_weatherapi_sections(cfg, printer)

        fresh_install = is_fresh_divumwx_install(cfg)
        printer.out(f"Fresh install: {fresh_install}", level=2)

        # Read back what's already configured BEFORE any merge below writes
        # defaults, so every prompt can offer the current value.
        existing = read_existing_answers(cfg)
        if not fresh_install:
            printer.out("Existing DivumWX configuration found. Values in [brackets] "
                        "are your current settings: press Enter to keep them, or "
                        "type a new value to change them.", level=1)

        # Absolute install root, derived from the site's existing HTML_ROOT
        # + a fixed subdirectory.
        html_root = resolve_divumwx_html_root(cfg, engine.root_dict['WEEWX_ROOT'])
        printer.out(f"DivumWX install root: {html_root}", level=2)

        # Which dashboard: Brass and Enamel (divumwx/) or Classic
        # (divumwx-classic/). Asked every run; Enter keeps the current one.
        style_before = dashboard_style(cfg) if 'style' in cfg.get('DivumWXCards', {}) else None
        style = ask_dashboard_style(
            cfg, lambda q, d, o: weecfg.prompt_with_options(q, default=d, options=o))
        printer.out("Dashboard style: %s ([DivumWXCards] style)." % (
            'DivumWX Brass and Enamel' if style == 'brass' else 'DivumWX Classic'), level=1)
        if style_before is not None and style != style_before:
            printer.out("The dashboard changes style: the old style's files are removed. "
                        "Reload the dashboard in your browser (Ctrl+F5, or Cmd+Shift+R on a Mac) "
                        "so it doesn't keep showing cached files.", level=1)

        # Copy the static frontend (divumwx/, or for Classic its shared
        # files and divumwx-classic/).
        extension_dir = os.path.dirname(os.path.abspath(__file__))
        divumwx_source = os.path.join(extension_dir, DIVUMWX_ROOT_SUBDIR)
        installed_frontend = copy_dashboard(extension_dir, style, html_root, printer)
        if installed_frontend is not False:
            if installed_frontend is not None:
                prune_obsolete_frontend(html_root, installed_frontend, printer, DIVUMWX_VERSION)
            set_divumwx_permissions(html_root, printer)
            # Removes the retired report pages' old "Celestial Live" /
            # "Skyfield" navbar links if an earlier install left them. The
            # 1.7.0 navbar's own links to the live pages use different markup
            # and are not matched.
            strip_astro_nav_links(html_root, printer)
        else:
            printer.out(f"WARNING: {divumwx_source} not found, skipping frontend copy "
                        f"(expected if testing configure() logic in isolation).", level=1)

        # 1.7.0: the live Skyfield/Celestial pages are static files; stop any
        # report that would regenerate over them.
        disable_reports_overwriting_astro_pages(cfg, engine.root_dict['WEEWX_ROOT'], html_root, printer)

        # Copy the extension's own repo-root files (README.md, LICENSE,
        # install.py, etc.) alongside weewx.conf itself -- not WEEWX_ROOT,
        # which can differ from weewx.conf's own directory, and not the
        # invoking user's home folder, which may not be who WeeWX actually
        # runs as (e.g. installed via sudo, or run as a dedicated service
        # account). engine.config_path is the one thing that's always
        # exactly right here: WeeWX resolved it to find weewx.conf itself.
        weewx_conf_dir = os.path.dirname(engine.config_path)
        copied_root_files = copy_divumwx_root_files(extension_dir, weewx_conf_dir, printer)
        remove_retired_root_files(weewx_conf_dir, printer)
        set_divumwx_root_files_ownership(weewx_conf_dir, engine.config_path, printer, copied_root_files)

        # --- In additions-file order ---

        printer.out("Available languages:", level=1)
        for code, label in DIVUMWX_LANG_CHOICES.items():
            printer.out(f"  {code}: {label}", level=1)
        # Default to whatever's already configured (re-running the installer
        # without changing anything should be a no-op here), or 'en' on a
        # genuinely fresh install. prompt_with_options enforces the answer
        # is one of the known codes, so a typo can't silently set an
        # unsupported lang value with no matching lang/<code>.conf on disk.
        existing_lang = cfg.get('StdReport', {}).get('DivumWXReport', {}).get('lang', 'en')
        if existing_lang not in DIVUMWX_LANG_CHOICES:
            existing_lang = 'en'
        lang = weecfg.prompt_with_options(
            "Language for the DivumWX report (translates the barometer "
            "trend text in archive.json; see readme for what this does "
            "and doesn't cover)",
            default=existing_lang, options=list(DIVUMWX_LANG_CHOICES.keys()))

        report_merge_result = apply_divumwx_report_merge(cfg, html_root=html_root, lang=lang)
        if report_merge_result['unit_system_enforced']:
            printer.out(
                "DivumWXReport unit_system set to METRICWX (required -- "
                "loop.json and the report's own generated JSON files must "
                "agree on one unit system; the front-end handles display "
                "conversion from there). See the comment above this "
                "setting in weewx.conf before changing it.", level=2)
        if report_merge_result['lang_enforced']:
            printer.out(f"DivumWXReport lang set to '{lang}'.", level=2)

        apply_calculation_merges(cfg, fresh_install=fresh_install)

        # DivumWX's own extras database (never extra columns in weewx.sdb),
        # plus any history an earlier 2.0.0 build kept in weewx.sdb.
        extras_schema = ensure_extras_database(cfg, printer)
        try:
            copy_extras_history_from_main(cfg, extras_schema, printer,
                                          lambda q: y_or_n(q) == 'y')
        except Exception as e:
            printer.out(f"WARNING: couldn't copy DivumWX's older data from the main archive "
                        f"into its extras database ({e}). Nothing in weewx.sdb was changed. "
                        "Stop WeeWX and run the installer again to retry.", level=1)

        apply_standalone_sections_merge(cfg)

        apply_datainject_merge(cfg, html_root=html_root)

        update_interval = weecfg.prompt_with_limits(
            "LiveData update interval, in seconds",
            default=existing['update_interval'] or DIVUMWX_LIVEDATA_DEFAULT_UPDATE_INTERVAL,
            low_limit=1, high_limit=3600)
        apply_livedata_merge(cfg, html_root=html_root, update_interval=update_interval)

        apply_skyfieldloopdata_merge(cfg, html_root=html_root)

        apply_cloudcoverageoverride_merge(cfg, html_root=html_root)

        # --- Radar card: Windy only; clear out the retired LibreWXR radar ---
        remove_librewxr_radar(cfg, printer, user_dir=_divumwx_user_dir(cfg, engine), html_root=html_root)

        # --- Weather warnings: MeteoAlarm or OpenWeatherMap ---
        printer.out("Weather warnings for the alert bar: 'meteoalarm' is MeteoAlarm "
                    "(www.meteoalarm.org), the official warnings of the European national "
                    "weather services, the UK included, with no key needed; 'openweather' is "
                    "OpenWeatherMap's alerts, which need an OpenWeatherMap app_id.", level=1)
        warnings_source = weecfg.prompt_with_options(
            "Weather warnings source: meteoalarm or openweather?",
            default=default_warnings_source(cfg), options=DIVUMWX_WARNINGS_SOURCES)
        cfg.setdefault('DivumWXCards', {})['warnings_source'] = warnings_source
        if warnings_source == 'meteoalarm':
            configure_meteoalarm_areas(
                cfg, printer,
                lambda: y_or_n("Choose your MeteoAlarm areas again on the map? (y/n) ", default='n') == 'y')

        # --- [WeatherAPI] ---

        if warnings_source == 'meteoalarm':
            # OpenWeatherMap's app_id is only used for alerts: not needed.
            app_id = None
            alerts_poll_interval = existing['alerts_poll_interval'] or DIVUMWX_WEATHERAPI_ALERTS_DEFAULT_POLL_INTERVAL
        elif existing['app_id']:
            # Never echo the stored key back as a [default].
            app_id = weecfg.prompt_with_options(
                "OpenWeatherMap app_id (an app_id is already configured -- "
                "press Enter to keep it, or paste a new one)", default='')
        else:
            app_id = weecfg.prompt_with_options(
                "OpenWeatherMap app_id (for weather alerts, leave blank to configure later)", default='')
        if warnings_source != 'meteoalarm':
            alerts_poll_interval = weecfg.prompt_with_limits(
                "Alerts poll interval, in seconds",
                default=existing['alerts_poll_interval'] or DIVUMWX_WEATHERAPI_ALERTS_DEFAULT_POLL_INTERVAL,
                low_limit=60, high_limit=86400)
        alerts_report = apply_weatherapi_alerts_merge(
            cfg, html_root=html_root, app_id=app_id, poll_interval=alerts_poll_interval)
        if alerts_report['disabled_for_meteoalarm']:
            printer.out("OpenWeatherMap alerts are off while MeteoAlarm provides the warnings.", level=2)
        elif alerts_report.get('enabled_disabled_no_app_id'):
            printer.out(
                "No OpenWeatherMap app_id given -- Alerts left disabled "
                "(enabled = False) to avoid unauthenticated polling. Add an "
                "app_id and set enabled = True under [WeatherAPI][[Alerts]] "
                "in weewx.conf later to turn it on.", level=1)

        model_options = list(DIVUMWX_OPENMETEO_MODEL_CHOICES.keys())
        printer.out("Open-Meteo forecast models (see https://open-meteo.com/en/docs "
                    "for the full current list):", level=1)
        for code, label in DIVUMWX_OPENMETEO_MODEL_CHOICES.items():
            printer.out(f"  {code if code else '(blank)'}: {label}", level=1)
        forecast_model = weecfg.prompt_with_options(
            "Open-Meteo forecast model, leave blank for best match",
            default=existing['forecast_model'] if existing['forecast_model'] in model_options else '',
            options=model_options)
        apply_weatherapi_forecast_merge(cfg, html_root=html_root, forecast_model=forecast_model)

        for section_name, spec in DIVUMWX_WEATHERAPI_SIMPLE_SECTIONS.items():
            apply_weatherapi_simple_merge(
                cfg, section_name, spec['api_type'], spec['path_suffix'], html_root=html_root)

        icao_code = weecfg.prompt_with_options(
            "ICAO airport code for local METAR conditions (e.g. EGTK), leave blank to configure later",
            default=existing['icao_code'] or '').upper()
        metar_poll_interval = weecfg.prompt_with_limits(
            "Metar poll interval, in seconds",
            default=existing['metar_poll_interval'] or DIVUMWX_WEATHERAPI_METAR_DEFAULT_POLL_INTERVAL,
            low_limit=60, high_limit=86400)
        apply_weatherapi_metar_merge(
            cfg, html_root=html_root, icao_code=icao_code, poll_interval=metar_poll_interval)

        def _yn(question, key):
            current = existing[key]
            suffix = f" [{current}] " if current else " "
            return y_or_n(f"{question} (y/n){suffix}", default=current) == 'y'

        in_northern_hemisphere = _yn("Are you in the Northern Hemisphere?", 'in_northern_hemisphere')
        in_england = _yn("Are you in England?", 'in_england')
        in_uk = in_england or _yn("Are you in the United Kingdom (but not England)?", 'in_uk')

        # Persisted unconditionally, every run -- NOT inside the
        # "if 'enabled_cards' not in ..." gate a few lines below that
        # apply_divumwx_cards_merge() lives behind, since in_uk is asked
        # fresh on every single install/reconfigure run (not gated behind
        # a "have we asked before" check the way card selection is), and
        # would otherwise never get persisted at all for an existing
        # install re-running this script. Previously in_uk only existed
        # transiently in this function, used solely to gate individual
        # [WeatherAPI][[...]] sub-services' own enabled flags (flood,
        # heat/cold alert, MetOfficeRSS) -- nothing kept the actual
        # answer anywhere a template could read it back. See
        # cardsBundleNew.js's alertBar.js: it needs to know whether a
        # station is actually in the UK to decide whether to show its
        # UK-specific alert card (Met Office link, UKHSA health alerts,
        # UK flood data, AuroraWatch) at all -- a lat/lon bounding-box
        # guess is a reasonable fallback, but this explicit answer is
        # more accurate and should be preferred when available.
        cfg.setdefault('DivumWXCards', {})
        cfg['DivumWXCards']['in_uk'] = 'True' if in_uk else 'False'
        # Persisted from 1.0.1 so the next upgrade can offer them as the
        # prompt defaults directly (see read_existing_answers()).
        cfg['DivumWXCards']['in_england'] = 'True' if in_england else 'False'
        cfg['DivumWXCards']['in_northern_hemisphere'] = 'True' if in_northern_hemisphere else 'False'

        # Page background: asked every run and written every run (like the
        # region answers above), so an upgrade can switch it. Enter keeps
        # the current choice, or 'seasonal' on a fresh install.
        printer.out("Page background options:", level=1)
        for code, label in DIVUMWX_PAGE_BACKGROUND_CHOICES.items():
            printer.out(f"  {code}: {label}", level=1)
        page_background = weecfg.prompt_with_options(
            "Page background",
            default=existing['page_background'] or DIVUMWX_PAGE_BACKGROUND_DEFAULT,
            options=list(DIVUMWX_PAGE_BACKGROUND_CHOICES.keys()))
        cfg['DivumWXCards']['page_background'] = page_background

        # Seasons for the seasonal background: asked only with a seasonal
        # background; Enter keeps the current answer, 'meteorological' on a
        # fresh install. With a solid background any earlier answer is kept.
        season_type = existing['season_type'] or DIVUMWX_SEASON_TYPE_DEFAULT
        if page_background == 'seasonal':
            printer.out("Seasons for the background photo:", level=1)
            for code, label in DIVUMWX_SEASON_TYPE_CHOICES.items():
                printer.out(f"  {code}: {label}", level=1)
            printer.out("  (swapped for the southern hemisphere)", level=1)
            season_type = weecfg.prompt_with_options(
                "Seasons",
                default=season_type,
                options=list(DIVUMWX_SEASON_TYPE_CHOICES.keys()))
        cfg['DivumWXCards']['season_type'] = season_type

        # Air Quality card: a particle sensor that reports only some of
        # PM2.5/PM10 can have the others filled in from Open-Meteo (which
        # has no PM1.0/PM4.0). Asked every run like the background; Enter
        # keeps the current answer, 'n' on a fresh install.
        printer.out("Air Quality card: if your particle sensor doesn't report PM2.5 or PM10,", level=1)
        printer.out("the missing one can be taken from Open-Meteo for your location.", level=1)
        aq_fill_online = weecfg.prompt_with_options(
            "Fill missing PM2.5/PM10 from Open-Meteo? (y/n)",
            default=existing['aq_fill_online'] or 'n',
            options=['y', 'n'])
        cfg['DivumWXCards']['aq_fill_online'] = 'True' if aq_fill_online == 'y' else 'False'

        # Site visitors: Cloudflare Web Analytics. Asked every run like the
        # questions above; Enter keeps the current answer ('y' when a token
        # is already set), 'n' on a fresh install.
        printer.out("Site visitors: the footer can show visits to your site from Cloudflare Web", level=1)
        printer.out("Analytics (free, and it works behind a Cloudflare Tunnel). It needs an API", level=1)
        printer.out("token with Account > Account Analytics > Read (My Profile > API Tokens).", level=1)
        cf_analytics = weecfg.prompt_with_options(
            "Do you use Cloudflare Web Analytics? (y/n)",
            default=existing['cf_analytics'] or 'n',
            options=['y', 'n'])
        configure_visitors(cfg, printer, cf_analytics == 'y', existing['cf_api_token'])

        apply_weatherapi_flood_merge(cfg, html_root=html_root, in_england=in_england)

        apply_weatherapi_aurorawatch_merge(
            cfg, html_root=html_root, in_northern_hemisphere=in_northern_hemisphere)

        location_code = None
        if in_england:
            printer.out("UK Health Security Agency regions:", level=1)
            for code, label in DIVUMWX_HEALTH_ALERT_LOCATIONS.items():
                printer.out(f"  {code}: {label}", level=1)
            # All 9 codes share the same 'E1200000' prefix and differ only
            # in the final digit -- only ask for that digit rather than
            # making the person type/paste the full 9-character code.
            location_digit = weecfg.prompt_with_options(
                "UK Health Security Agency location code -- last digit only "
                "(1-9), leave blank to configure later",
                default=existing['location_digit'] or '',
                options=[str(n) for n in range(1, 10)] + [''])
            if location_digit:
                location_code = DIVUMWX_HEALTH_ALERT_LOCATION_PREFIX + location_digit
        apply_weatherapi_heatalert_merge(
            cfg, html_root=html_root, in_england=in_england, location_code=location_code)
        apply_weatherapi_coldalert_merge(
            cfg, html_root=html_root, in_england=in_england, location_code=location_code)

        region_code = None
        if in_uk:
            region_options = list(DIVUMWX_METOFFICE_REGIONS.keys())
            printer.out("Met Office regions:", level=1)
            for code, label in DIVUMWX_METOFFICE_REGIONS.items():
                printer.out(f"  {code}: {label}", level=1)
            region_code = weecfg.prompt_with_options(
                "Met Office region code", default=existing['region_code'] or '',
                options=region_options + [''])
        apply_weatherapi_metofficerss_merge(cfg, html_root=html_root, in_uk=in_uk, region_code=region_code)

        # Upgrade runs: apply any answer that differs from what was already
        # configured (the merges above only ever fill in missing values).
        apply_changed_answers(cfg, existing, {
            'update_interval': update_interval,
            'app_id': app_id,
            'alerts_poll_interval': alerts_poll_interval,
            'forecast_model': forecast_model,
            'icao_code': icao_code,
            'metar_poll_interval': metar_poll_interval,
            'in_northern_hemisphere': 'y' if in_northern_hemisphere else 'n',
            'in_england': 'y' if in_england else 'n',
            'in_uk': 'y' if in_uk else 'n',
            'location_digit': location_code[-1] if location_code else None,
            'region_code': region_code,
        }, printer)

        # --- [DivumWXCards] ---
        if 'enabled_cards' not in cfg.get('DivumWXCards', {}):
            printer.out(f"{len(DIVUMWX_MANDATORY_CARDS)} mandatory cards will always be included: "
                        + ", ".join(DIVUMWX_MANDATORY_CARDS), level=1)
            printer.out(f"{len(DIVUMWX_NO_SENSOR_OPTIONAL_CARDS)} more cards don't need any hardware sensor and are "
                        "included automatically: "
                        + ", ".join(DIVUMWX_NO_SENSOR_OPTIONAL_CARDS), level=1)

            rain_choice = weecfg.prompt_with_options(
                "Rain sensor: tipping bucket, piezo, or both?",
                default='tipping', options=['tipping', 'piezo', 'both'])
            wind_choice = weecfg.prompt_with_options(
                DIVUMWX_WIND_SENSOR_QUESTION,
                default=DIVUMWX_WIND_SENSOR_DEFAULT, options=list(DIVUMWX_WIND_SENSOR_CHOICES))

            optional_selected = []
            lightning_detector = None
            _, mandatory_and_rain_count = compute_enabled_cards(rain_choice, [], wind_choice)
            running_total = mandatory_and_rain_count
            # Told up front, not discovered mid-loop: the mandatory + automatic
            # + rain cards already claim most of the DIVUMWX_CARD_TARGET_TOTAL
            # budget, so there are usually FEWER optional slots available than
            # there are optional cards to ask about (8 possible cards, but
            # e.g. only 4 slots left with a single rain sensor chosen). Cards
            # later in DIVUMWX_OPTIONAL_CARDS_ORDER (VPD, ET, webcam, station
            # image) are the ones actually at risk of never being asked about
            # at all -- not declined, just never reached. Printed before the
            # loop starts so a "yes" run of answers doesn't silently eat every
            # remaining slot before getting to a card the person actually
            # wanted; this message plus the "Reached N cards" one below used
            # to be the ONLY signal this could happen, and both were easy to
            # miss (the fixed order penalizes the same handful of cards on
            # every default-order install; the "Reached" message used to be
            # level=2, invisible at default installer verbosity).
            available_optional_slots = max(0, DIVUMWX_CARD_TARGET_TOTAL - mandatory_and_rain_count)
            printer.out(
                f"{mandatory_and_rain_count} cards are already committed (mandatory + "
                f"automatic + rain and wind sensors), leaving {available_optional_slots} of "
                f"{DIVUMWX_CARD_TARGET_TOTAL} slot(s) for the {len(DIVUMWX_OPTIONAL_CARDS_ORDER)} "
                f"optional cards below, asked in this order: "
                + ", ".join(DIVUMWX_OPTIONAL_CARDS_ORDER)
                + ". Saying yes to the earlier ones may mean later ones in this "
                "list are never asked about -- answer no to any you don't need "
                "to leave room for the ones you do.", level=1)
            for card_name in DIVUMWX_OPTIONAL_CARDS_ORDER:
                if running_total >= DIVUMWX_CARD_TARGET_TOTAL:
                    printer.out(f"Reached {DIVUMWX_CARD_TARGET_TOTAL} cards, stopping -- "
                                f"the remaining optional card(s) were never asked about "
                                f"(not declined): "
                                + ", ".join(DIVUMWX_OPTIONAL_CARDS_ORDER[DIVUMWX_OPTIONAL_CARDS_ORDER.index(card_name):]),
                                level=1)
                    break
                if not optional_card_offered(cfg, card_name):
                    continue
                include = y_or_n(optional_card_question(card_name, running_total)) == 'y'
                if include and card_name == DIVUMWX_LIGHTNING_CARDS['other']:
                    # One lightning slot: a Boltek gets its own card instead.
                    lightning_detector = 'boltek' if y_or_n(DIVUMWX_BOLTEK_QUESTION) == 'y' else 'other'
                    card_name = DIVUMWX_LIGHTNING_CARDS[lightning_detector]
                if include:
                    optional_selected.append(card_name)
                    running_total += 1

            # Webcam questions (how many, and each one's title, image and
            # display) are asked by ask_webcams_once() below, which also
            # covers upgrades.

            station_image_title = None
            station_image_path = None
            if 'cardStationImage' in optional_selected:
                station_image_title = weecfg.prompt_with_options(
                    "Station image title/description (used as the image's alt text)",
                    default=DIVUMWX_STATION_IMAGE_DEFAULT_TITLE)
                station_image_path = weecfg.prompt_with_options(
                    "Station image path, relative to the DivumWX html root "
                    "(e.g. 'img/stationImage.jpg')",
                    default=DIVUMWX_STATION_IMAGE_DEFAULT_PATH)

            apply_divumwx_cards_merge(
                cfg, rain_choice=rain_choice, optional_selected=optional_selected,
                station_image_title=station_image_title, station_image_path=station_image_path,
                wind_choice=wind_choice)
            if lightning_detector:
                cfg['DivumWXCards']['lightning_detector'] = lightning_detector
            # The SolarAssistant cards were asked about in the loop above,
            # and so were the newer optional cards.
            cfg['DivumWXCards']['solar_cards_asked'] = 'yes'
            cfg['DivumWXCards']['optional_cards_asked'] = list(DIVUMWX_NEW_OPTIONAL_CARDS)

        # Every run, outside the gate above: on an upgrade, turn on any
        # automatic card added since this install's card list was written
        # (once only; see DIVUMWX_NEW_DEFAULT_CARDS). On a fresh install it
        # only records that the new cards were already included.
        if apply_brass_cards(cfg) and dashboard_style(cfg) == 'brass':
            printer.out("DivumWX Brass and Enamel: the arc gauge cards in [DivumWXCards] enabled_cards are "
                        "now the brass instruments (Wind Instrument or Piezo Wind, Aneroid Barometer, "
                        "Hygrometer, Pyranometer, UV Meter).", level=1)
        for card in apply_new_default_cards(cfg):
            printer.out(f"Added the new default card {card} to [DivumWXCards] enabled_cards.", level=1)
        if ensure_festivals_setting(cfg):
            printer.out("Festival greetings in the alert bar: on ([DivumWXCards] festivals; "
                        "set it to off to turn them off).", level=1)

        # Wind sensor(s): asked once on an upgrade from before the question
        # (a first install answered it above); every run, the answer decides
        # which wind cards are shown.
        wind_choice_asked = ask_wind_sensor_once(
            cfg, lambda q, d, o: weecfg.prompt_with_options(q, default=d, options=o))
        wind_sensor = cfg.get('DivumWXCards', {}).get('wind_sensor')
        if wind_choice_asked or (wind_sensor == 'both' and 'enabled_cards' in cfg.get('DivumWXCards', {})):
            printer.out("Wind sensor: %s ([DivumWXCards] wind_sensor)%s." % (
                wind_sensor, '; the piezo sensor in the standard wind fields, the mechanical one in '
                'windSpeed2, windGust2, windDir2 and windDir10_2 (card %s)' % DIVUMWX_WIND_INSTRUMENT_CARD
                if wind_sensor == 'both' else ''), level=1)

        # Upgrades from before the Boltek card: ask about the detector once
        # (only when a lightning card is shown) and swap cards if it's a Boltek.
        detector = ask_lightning_detector_once(
            cfg, lambda: y_or_n(DIVUMWX_BOLTEK_QUESTION) == 'y')
        # Upgrades from before a newer optional card was offered: ask once.
        for card in ask_new_optional_cards_once(cfg, lambda c: y_or_n(optional_card_question(c)) == 'y') or []:
            printer.out(f"Added {card} to [DivumWXCards] enabled_cards.", level=1)
        # Upgrades from before the SolarAssistant cards were offered: ask once.
        solar_added = ask_solar_cards_once(cfg, lambda c: y_or_n(optional_card_question(c)) == 'y')
        if solar_added:
            printer.out("Added %s. They read jsondata/solar_data.json: set the SolarAssistant "
                        "MQTT service's json_output_path to that file." % ', '.join(solar_added), level=1)
        # Any solar card shown and no array size saved yet: ask for it.
        solar_watts = ask_solar_array_once(cfg, lambda q: weecfg.prompt_with_options(q))
        if solar_watts:
            printer.out("Solar array: %d W ([DivumWXCards] %s)." % (solar_watts, DIVUMWX_SOLAR_ARRAY_KEY), level=1)
        # Soil card shown and its channels not set yet: ask once.
        soil = ask_soil_channels_once(
            cfg, lambda q, d: weecfg.prompt_with_options(q, default=d), printer)
        if soil:
            printer.out("Soil sensors: channel%s %s ([DivumWXCards] soil_channels)."
                        % ('s' if len(soil) > 1 else '', ', '.join(str(c) for c in soil)), level=1)
        # Ecowitt WittCam HP10: asked once when the webcam card is shown.
        # Before the webcam questions: with it, webcam 1 is the HP10.
        ask_hp10_once(
            cfg, lambda q: y_or_n(q) == 'y',
            lambda q: weecfg.prompt_with_options(q),
            printer,
            '' if os.path.basename(os.path.normpath(cfg['StdReport']['HTML_ROOT'])) == DIVUMWX_ROOT_SUBDIR
            else DIVUMWX_ROOT_SUBDIR)
        # Webcams (1-4, each 24hr or daylight): a first install that chose
        # cardWebcam, or an upgrade from before multiple webcams, once.
        # Before [Timelapse] below, which takes webcam 1's image.
        webcam_count = ask_webcams_once(
            cfg, lambda q, d, o: weecfg.prompt_with_options(q, default=d, options=o), printer)
        if webcam_count:
            printer.out("Webcams: %d (cards %s)." % (webcam_count, ', '.join(DIVUMWX_WEBCAM_CARDS[:webcam_count])),
                        level=1)
        else:
            # Upgrades: daylight webcams set up before the night-time image.
            for n in ask_webcam_night_images_once(
                    cfg, lambda q, d, o: weecfg.prompt_with_options(q, default=d, options=o)):
                printer.out("Webcam %d night-time image: %s ([DivumWXCards] %s)."
                            % (n, cfg['DivumWXCards'][webcam_night_key(n)], webcam_night_key(n)), level=1)
        # Sensor Batteries card: the sensors in use, every run (sensors come
        # and go), with names for the channel sensors.
        configure_battery_sensors(
            cfg, printer, lambda q, d: weecfg.prompt_with_options(q, default=d))
        if detector == 'boltek':
            printer.out("Using the Boltek Lightning card (cardBoltekLightning) in place of "
                        "cardLightning. Point [BoltekLightning] source_file at NSD Bridge's "
                        "NSDRealtime.json (a path or a URL) if it isn't in the DivumWX web folder.", level=1)

        # --- [Timelapse] ---
        # Deliberately OUTSIDE the "if 'enabled_cards' not in ..." gate above:
        # TimelapseService is always registered (see DIVUMWX_DATA_SERVICES)
        # regardless of card selection, so it can be running unconfigured on
        # an existing beta install that already went through card selection
        # in an earlier version of this installer, before this section
        # existed -- an upgrade run needs to fill this in too, not just
        # fresh installs. apply_timelapse_merge() is itself set-once (checks
        # 'not in tl' per key), so this is safe to call every run. Reuses
        # whatever webcam_image is already on record in [DivumWXCards]
        # (freshly set above, or from a prior run) rather than asking again.
        ffmpeg_available = shutil.which('ffmpeg') is not None
        if not ffmpeg_available:
            printer.out(
                "WARNING: 'ffmpeg' not found on PATH. TimelapseService "
                "will start but timelapse capture will stay disabled until "
                "ffmpeg is installed (e.g. sudo apt install ffmpeg) and "
                "weewx is restarted.", level=1)
        timelapse_site_root = '' if os.path.basename(os.path.normpath(cfg['StdReport']['HTML_ROOT'])) \
            == DIVUMWX_ROOT_SUBDIR else DIVUMWX_ROOT_SUBDIR
        existing_webcam_image = cfg.get('DivumWXCards', {}).get('webcam_image')
        apply_timelapse_merge(
            cfg, site_root=timelapse_site_root, source_image=existing_webcam_image,
            ffmpeg_available=ffmpeg_available)
        create_timelapse_output_dir(
            html_root, cfg['Timelapse']['output_dir'], printer)

        # --- [BoltekLightning] + its database: only with a Boltek, every run ---
        if boltek_in_use(cfg):
            boltek_report = apply_boltek_merge(cfg, site_root=timelapse_site_root)
            if boltek_report['database_created']:
                printer.out(f"Boltek lightning database {DIVUMWX_BOLTEK_DATABASE_FILE} "
                            f"will be created when WeeWX next starts.", level=2)
        else:
            removed = remove_unused_boltek_config(cfg)
            if removed:
                printer.out("No Boltek on this station: removed %s from weewx.conf."
                            % ' and '.join(removed), level=1)
            sdb = boltek_database_path(cfg)
            if os.path.exists(sdb):
                printer.out(f"No Boltek on this station, so {sdb} isn't used. "
                            f"It can be deleted.", level=1)

        # Last filesystem step, so it covers everything created above
        # (frontend, jsondata, timelapse output). Without this a
        # `sudo weectl extension install` left the web root owned by root
        # and the service hit permission errors until chowned by hand.
        if os.path.isdir(html_root):
            set_divumwx_ownership(
                html_root,
                resolve_service_owner(cfg, engine.root_dict['WEEWX_ROOT'], engine.config_path),
                printer)

        printer.out("DivumWX configuration complete.", level=1)
        printer.out(
            "NOTE: 'weectl extension uninstall divumwx' will remove the files "
            "and service entries declared above, but will NOT remove the "
            f"copied frontend at {html_root}, will NOT revert the weewx.conf "
            "sections this installer wrote (WeatherAPI, DataInjectService, "
            "LiveData, DivumWXCards, the DivumWXReport/DivumWXSkyfield/"
            "DivumWXCelestial report stanzas, etc.), will NOT re-enable "
            "SkyfieldReport/CelestialReport, and cannot drop the archive "
            "table columns it added. Run bin/user/divumwx_uninstall_helper.py "
            "BEFORE uninstalling if you want those cleaned up.", level=1)

        return True
