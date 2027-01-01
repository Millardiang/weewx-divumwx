# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""DivumWX Brass and Enamel icons, and the rule for them: animated icons only
where the reading is live, still ones everywhere else.

    python3 tests/test_brass_icons.py
"""
import json, os, re, sys, xml.dom.minidom
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
WEB = os.path.join(ROOT, 'divumwx')
fails = 0
def check(c, m):
    global fails
    if not c: print('FAIL  ' + m); fails += 1
def read(*p): return open(os.path.join(WEB, *p), encoding='utf-8').read()

live = {f[:-4] for f in os.listdir(os.path.join(WEB, 'brass', 'live')) if f.endswith('.svg')}
still = {f[:-4] for f in os.listdir(os.path.join(WEB, 'brass', 'still')) if f.endswith('.svg')}
check(live == still and len(live) > 100, 'every icon both live and still')
for n in sorted(still):
    s, l = read('brass', 'still', n + '.svg'), read('brass', 'live', n + '.svg')
    xml.dom.minidom.parseString(s); xml.dom.minidom.parseString(l)
    check(not re.search(r'animat|keyframes|<style|<set|class=|<script', s), 'still/%s doesn\'t move' % n)
    check('prefers-reduced-motion' in l, 'live/%s stands still for reduced motion' % n)

# The rule, page by page. A new page or card using the icons must be added here.
STILL_ONLY = ['stationforecast.html', 'locationforecast.html', 'divumwf.js', 'divumwf.html', 'meteogram.js', 'charts-d3.html',
              'cardFacts.js']
LIVE_ONLY = ['modalMetar.html']
CARDS_STILL = {'cardForecast.js'}
CARDS_LIVE = {'cardCurrent.js'}     # 4.1.0: ET and the solar cards are drawn instruments now
for f in os.listdir(WEB):
    if not f.endswith(('.html', '.js')): continue
    s = read(f)
    check(not re.search('meteocon', s, re.I), f + ': no Meteocons')
    # the icons page shows every icon, animated and still: the rule is for where readings are shown
    if f in ('cardsBundleNew.js', 'brassIcons.html'): continue
    if 'brass/live/' in s: check(f in LIVE_ONLY, f + ' uses animated icons: live readings only')
    if 'brass/still/' in s: check(f in STILL_ONLY, f + ' uses still icons')
parts = re.split(r'/\* ===== (\S+) ===== \*/', read('cardsBundleNew.js'))
for name, code in zip(parts[1::2], parts[2::2]):
    check(('brass/live/' in code) == (name in CARDS_LIVE), name + ': animated icons on live cards only')
    check(('brass/still/' in code) == (name in CARDS_STILL), name + ': still icons on the forecast card only (and cardFacts.js)')

# The drawn instruments are loaded, in order, wherever the cards are
bundle = read('cardsBundleNew.js')
kinds = set(re.findall(r'DivumWXBrass\.(\w+)\(', bundle))
check(kinds == {'clock', 'thermometer', 'piezoRain', 'tippingRain', 'piezoWind', 'solarDial', 'seismometer',
                'dial', 'moonDial', 'rangeDial', 'stormCompass', 'vials', 'manometer', 'piche', 'wattmeter', 'flowPanel',
                'partsFor', 'armillary', 'plate'}, 'the cards use every brass instrument')
lib = read('brassInstruments.js')
exported = set(re.findall(r'(\w+): \1\b', lib[lib.index('window.DivumWXBrass = {'):]))
check(kinds | {'compass'} == exported, 'every instrument the cards use is exported, and none other but the METAR compass (%s)' % sorted(exported ^ (kinds | {'compass'})))
page = read('brassIcons.html')
listed = set(re.findall(r"'([a-z0-9-]+)'", page[page.index('var ICONS = ['):page.index('];', page.index('var ICONS = ['))]))
on_disk = {f[:-4] for f in os.listdir(os.path.join(ROOT, 'divumwx', 'brass', 'live')) if f.endswith('.svg')}
check(listed == on_disk, 'brassIcons.html lists every live icon (missing %s, extra %s)' % (sorted(on_disk - listed), sorted(listed - on_disk)))
check('href="brassIcons.html"' in read('index.html'), "the dashboard footer links to the icons page")
metar = read('modalMetar.html')
check(set(re.findall(r'\bB\.(\w+)\(', metar)) == {'thermometer', 'dial', 'compass'}, 'the METAR pop-up is drawn in brass')
check(0 < metar.find('aneroidDial.js') < metar.find("loadScript('brassInstruments.js"), 'modalMetar.html: aneroidDial, then brassInstruments')
check(not re.search('carbon-weave|blackmetal|ss-chrome', read('csGauges.js') + read('csGauges.css')), 'the live gauges are in brass')
for f in ('index.html', 'kiosk.html'):
    order = [read(f).find('<script src="' + n) for n in ('js/d3.', 'aneroidDial.js', 'brassInstruments.js', 'cardsBundleNew.js')]
    check(-1 not in order and order == sorted(order), f + ': d3, aneroidDial, brassInstruments, then the cards')
    ids = re.findall(r'<div id="([^"]+)" data-card-id', read(f))
    check(all("'%s'" % i in bundle for i in ids), f + ': every card mounted has its code')

# Every icon a page can ask for exists
wmo = json.loads(read('jsondata', 'wmo_icon_map.json'))['mapping']
asked = {v[k] for v in wmo.values() for k in ('day', 'night')}
asked |= set(re.findall(r"'([a-z-]+)', *'[a-z-]+', *'[^']+'\]", read('meteogram.js').split('const WMO')[1].split('};')[0]))
asked |= set(re.findall(r"\['([a-z-]+)',", read('meteogram.js').split('const WMO')[1].split('};')[0]))
for f in ('stationforecast.html', 'locationforecast.html', 'divumwf.js'):
    asked |= set(re.findall(r":'([a-z-]+)'", read(f).split('const ICON_MAP')[1].split('};')[0]))
asked |= {i for m in re.findall(r"\['([a-z-]+)\.svg', *'([a-z-]+)\.svg'", read('modalMetar.html')) for i in m}
asked |= {i for code in parts[2::2] for i in re.findall(r"'(?:brass/live/)?([a-z][a-z-]+)\.svg'", code)}
asked |= set(re.findall(r"miniIcon\('([a-z-]+)'\)", read('cardsBundleNew.js')))
asked |= {'wind-beaufort-%d' % n for n in range(13)} | {'not-available'}
asked |= {'moon-' + p for p in ('new', 'full', 'first-quarter', 'last-quarter', 'waxing-crescent', 'waxing-gibbous', 'waning-crescent', 'waning-gibbous')}
check(len(asked) > 70, 'found the icon names (%d)' % len(asked))
for n in sorted(asked): check(n in live, 'icon %s exists' % n)

print('%d icons, %d asked for; %s' % (len(live), len(asked), '%d FAILED' % fails if fails else 'all passed'))
sys.exit(1 if fails else 0)
