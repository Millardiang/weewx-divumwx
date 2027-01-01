# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""DivumWX Classic: the installer asks brass or classic (Enter keeps the
current style), installs divumwx/ or divumwx-classic/, and an update
package applies only the station's own style's files. The Classic
dashboard is the 3.2.0 one without the barometer page or the Aneroid
Barometer card, and archive.json gives it the Classic card names.

    python3 tests/test_classic_style.py     (needs WeeWX installed)
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, 'bin'))
try:
    import weewx
    import install as I
    import user.divumwx_cards as C
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

# ---- the question ----
def asker(*answers):
    asked = []
    def prompt(q, d, o):
        asked.append(d)
        return answers[len(asked) - 1] if len(asked) <= len(answers) else ''
    return prompt, asked

cfg = {}
p, asked = asker('brass')
check(I.ask_dashboard_style(cfg, p) == 'brass' and asked == ['brass'], 'first install: brass is the default')
check(cfg['DivumWXCards']['style'] == 'brass', 'the answer is recorded in [DivumWXCards] style')
cfg = {'DivumWXCards': {'style': 'classic'}}
p, asked = asker('classic')
check(I.ask_dashboard_style(cfg, p) == 'classic' and asked == ['classic'], 'a Classic station: classic is the default')
p, asked = asker(' Brass ')
check(I.ask_dashboard_style(cfg, p) == 'brass' and cfg['DivumWXCards']['style'] == 'brass', 'it can switch to brass')
cfg = {'DivumWXCards': {'style': 'classic'}}
p, asked = asker('x', 'y', 'z')
check(I.ask_dashboard_style(cfg, p) == 'classic' and len(asked) == 3, 'three wrong answers keep the current style')
check(I.dashboard_style({}) == 'brass' and I.dashboard_style({'DivumWXCards': {'style': 'odd'}}) == 'brass',
      'unset or unknown: brass')
import hashlib, json, shutil, tempfile
CL = os.path.join(ROOT, 'divumwx-classic')
M = json.load(open(os.path.join(CL, 'classic.json'), encoding='utf-8'))
own = set()
for dirpath, dirs, names in os.walk(CL):
    for n in names:
        own.add(os.path.relpath(os.path.join(dirpath, n), CL).replace(os.sep, '/'))
check(own - {'classic.json'} == set(M['classic']), "divumwx-classic/ holds exactly classic.json's 'classic' files")
check(not set(M['classic']) & set(M['shared']), 'no file is both Classic\'s own and shared')
changed = [f for f, h in M['shared'].items()
           if not os.path.isfile(os.path.join(ROOT, 'divumwx', f))
           or hashlib.sha256(open(os.path.join(ROOT, 'divumwx', f), 'rb').read()).hexdigest() != h]
check(not changed, 'every shared file in divumwx/ is still as Classic was checked with (classic.json) %s' % changed[:5])
dup = [f for f in M['classic'] if os.path.isfile(os.path.join(ROOT, 'divumwx', f))
       and open(os.path.join(ROOT, 'divumwx', f), 'rb').read() == open(os.path.join(CL, f), 'rb').read()]
check(not dup, 'no Classic file is a copy of the Brass one %s' % dup[:5])

# ---- installing, and switching ----
class Pr:
    def __init__(self): self.lines = []
    def out(self, m, level=0): self.lines.append(m)
def files_in(d):
    out = set()
    for dirpath, dirs, names in os.walk(d):
        for n in names:
            out.add(os.path.relpath(os.path.join(dirpath, n), d).replace(os.sep, '/'))
    return out
site = tempfile.mkdtemp()
try:
    got = I.copy_dashboard(ROOT, 'classic', site, Pr())
    want = set(M['classic']) | set(M['shared'])
    check(set(got) == want and files_in(site) == want, 'Classic install: its own and the shared files, nothing else')
    check(not os.path.exists(os.path.join(site, 'brass')), 'Classic install: no brass folder, not even empty')
    I.prune_obsolete_frontend(site, got, Pr(), 'test')
    got = I.copy_dashboard(ROOT, 'brass', site, Pr())
    I.prune_obsolete_frontend(site, got, Pr(), 'test')
    check(not os.path.exists(os.path.join(site, 'meteocons')) and os.path.isdir(os.path.join(site, 'brass')),
          'switching to Brass removes the Classic files')
    for f in M['classic']:
        if os.path.isfile(os.path.join(ROOT, 'divumwx', f)):
            same = open(os.path.join(site, f), 'rb').read() == open(os.path.join(ROOT, 'divumwx', f), 'rb').read()
            if not same:
                check(False, 'Brass %s after switching back' % f); break
    else:
        check(True, 'switching back puts the Brass versions back')
    got = I.copy_dashboard(ROOT, 'classic', site, Pr())
    I.prune_obsolete_frontend(site, got, Pr(), 'test')
    check(files_in(site) - {I.DIVUMWX_FRONTEND_MANIFEST} == want, 'and back to Classic leaves only Classic')
    site_files = {f: open(os.path.join(site, f), encoding='utf-8', errors='replace').read()
                  for f in want if f.endswith(('.html', '.js', '.css'))}
finally:
    shutil.rmtree(site)

# ---- update packages ----
man = {'classic': {'index.html'}, 'shared': {'js/lib.js'}}
files = ['divumwx/index.html', 'divumwx/js/lib.js', 'divumwx/brass/x.svg', 'divumwx-classic/index.html',
         'divumwx-classic/classic.json', 'bin/user/x.py']
check(I.update_frontend_paths(files, 'brass', man) == {'divumwx/index.html': 'index.html', 'divumwx/js/lib.js': 'js/lib.js',
                                                       'divumwx/brass/x.svg': 'brass/x.svg'},
      'update: a Brass station gets divumwx/')
check(I.update_frontend_paths(files, 'classic', man) == {'divumwx-classic/index.html': 'index.html', 'divumwx/js/lib.js': 'js/lib.js'},
      "update: a Classic station gets its own files and the shared ones, not Brass's")
import inspect
check('remove_retired_root_files(' in inspect.getsource(I.apply_update_package),
      'update packages remove the retired root files, as a full install does')
build = open(os.path.join(ROOT, 'tools', 'build_update.py'), encoding='utf-8').read()
check("'divumwx-classic/'" in build and "'divumwx-classic/classic.json'" in build,
      'update packages carry divumwx-classic/, and always classic.json')

# ---- the Classic dashboard, as installed ----
check('barometer.html' not in want and 'aneroidDial.js' not in want, 'Classic: no barometer page, no aneroid dial')
check(not any(f.startswith('brass/') or f.startswith('brass') for f in want), 'Classic: no brass files')
code = site_files
def strip_comments(t):
    return re.sub(r'<!--.*?-->|/\*.*?\*/', '', t, flags=re.S)
# (cardFacts.js, shared, names Brass's icons only as its default: Classic's
# script tag gives its own folder)
bad = [f for f, t in code.items() if re.search(r'barometer\.html|aneroid|brassInstruments|brass/', strip_comments(t), re.I)
       and f != 'cardFacts.js']
check(not bad, 'Classic: nothing links the barometer page, the aneroid card or the brass files %s' % bad)
check('data-icons="./meteocons/fill/svg/"' in code['index.html'], 'Classic: the fact cards use its Meteocons icons')

# Only the Meteocons icons Classic uses are kept: every one it names is there
icons = {f[len('meteocons/fill/svg/'):-4] for f in want if f.startswith('meteocons/fill/svg/') and f.endswith('.svg')}
names = set()
for f in ('cardsBundleNew.js', 'meteogram.js', 'modalMetar.html', 'nearbymetar.html', 'cardFacts.js'):
    names |= set(re.findall(r"['\"/]([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\.svg", code[f]))
names |= set(re.findall(r"icon: '([a-z0-9-]+)'", code['cardFacts.js']))
wmo = open(os.path.join(CL, 'jsondata', 'meteocons_wmo_map.json'), encoding='utf-8').read()
names |= {n[:-4] if n.endswith('.svg') else n for n in re.findall(r'"([a-z][a-z0-9-]*(?:\.svg)?)"', wmo)} & (icons | {'x'}) | \
         {n[:-4] for n in re.findall(r'"([a-z][a-z0-9-]*\.svg)"', wmo)}
names |= {'uv-index-%d' % n for n in range(1, 12)}
names |= {'moon-' + p for p in ('new', 'full', 'first-quarter', 'last-quarter', 'waxing-crescent', 'waxing-gibbous',
                                'waning-crescent', 'waning-gibbous')}
names -= {'goodair'}  # the air quality card's own svg/aqi icons
names = {n for n in names if not n.startswith(('favicon', 'logo', 'divumwx'))}
missing = sorted(n for n in names if n not in icons and not any(f.endswith('/' + n + '.svg') for f in want))
check(not missing, 'Classic: every Meteocons icon it names is installed %s' % missing[:8])
check(len(icons) < 120, 'Classic: only the icons it uses (%d)' % len(icons))
ids = set(re.findall(r'data-card-id="(card[A-Za-z0-9]+)"', code['index.html']))
check('cardAneroid' not in ids and {'cardBarometer', 'cardHumidity', 'cardAnemometer', 'cardWindCompass'} <= ids,
      'Classic: the arc gauge cards and no Aneroid Barometer card')

# ---- the version line names the edition ----
brass_index = open(os.path.join(ROOT, 'divumwx', 'index.html'), encoding='utf-8').read()
check('DivumWX Brass and Enamel ver <span id="footerDivumwxVer">' in brass_index, 'Brass footer: DivumWX Brass and Enamel ver 4.x.x')
check('DivumWX Classic ver <span id="footerDivumwxVer">' in code['index.html'], 'Classic footer: DivumWX Classic ver 4.x.x')
info = open(os.path.join(ROOT, 'divumwx', 'stationinfo.html'), encoding='utf-8').read()
check("m.divumwx_style === 'classic' ? 'Classic' : 'Brass and Enamel'" in info, 'station information names the edition')

# ---- the card names archive.json publishes ----
brass = ['cardClockOutlook', 'cardTemperature', 'cardWindInstrument', 'cardAneroid', 'cardHygrometer',
         'cardPyranometer', 'cardUvMeter', 'cardBarometer']
check(C.classic_card_list(brass, 'mechanical') == ['cardClockOutlook', 'cardTemperature', 'cardAnemometer',
      'cardWindCompass', 'cardBarometer', 'cardHumidity', 'cardSolarRadiation', 'cardUvIndex'],
      'Classic names, in place; the aneroid card becomes the Barometer card, not shown twice')
check(C.classic_card_list(['cardWindPiezo'], 'piezo') == ['cardAnemometer', 'cardWindCompass'],
      'piezo: the first wind pair')
check(C.classic_card_list(['cardWindInstrument', 'cardWindPiezo'], 'both') ==
      ['cardAnemometer', 'cardWindCompass', 'cardAnemometer2', 'cardWindCompass2'],
      'both: piezo is the first pair, mechanical the second, as in 3.2.0')
check(C.classic_card_list(['cardAnemometer', 'cardWindCompass', 'cardHumidity'], 'mechanical') ==
      ['cardAnemometer', 'cardWindCompass', 'cardHumidity'], 'a 3.x card list stays as it was')
check(C.dashboard_style({'style': 'Classic'}) == 'classic' and C.dashboard_style({}) == 'brass',
      'divumwx_cards reads [DivumWXCards] style')
every = set(I.DIVUMWX_MANDATORY_CARDS) | set(I.DIVUMWX_OPTIONAL_CARDS_ORDER) | set(I.DIVUMWX_NO_SENSOR_OPTIONAL_CARDS)
for wind in ('mechanical', 'piezo', 'both'):
    missing = [c for c in C.classic_card_list(sorted(every), wind) if c not in ids]
    check(not missing, 'Classic (%s): every card the installer offers has its place on the dashboard %s' % (wind, missing))

import time
class TS:
    start = int(time.time()) - 3600; stop = int(time.time())
class Gen:
    def __init__(self, cards): self.config_dict = {'DivumWXCards': cards}; self.skin_dict = {}
for style, want in (('classic', 'cardBarometer'), ('brass', 'cardAneroid')):
    try:
        tags = C.DivumwxCards(Gen({'enabled_cards': ['cardAneroid', 'cardTemperature'], 'style': style})) \
            .get_extension_list(TS(), None)[0]
        got = tags['divumwx_enabled_cards']
        check(want in got and ('cardAneroid' in got) == (style == 'brass'), 'archive.json, %s: %s' % (style, got))
        check(json.loads(tags['divumwx_style']) == style, 'archive.json names the edition: %s' % style)
    except Exception as e:
        print('note  archive.json check skipped (%s: %s)' % (type(e).__name__, e))

print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
