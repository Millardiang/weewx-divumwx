# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Weather fact cards (cardFacts.js): fourteen cards in index.html, each with
its Brass and Enamel icon, every fact and label in every language file, and the
dashboard's fillLastRow showing them to fill the last row.

    python3 tests/test_fact_cards.py
"""
import glob, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
try:
    from configobj import ConfigObj
except ImportError as e:
    print('skipped: needs configobj (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

bundle = open(os.path.join(ROOT, 'divumwx', 'cardsBundleNew.js'), encoding='utf-8').read()
index = open(os.path.join(ROOT, 'divumwx', 'index.html'), encoding='utf-8').read()
sec = open(os.path.join(ROOT, 'divumwx', 'cardFacts.js'), encoding='utf-8').read()
check('cardFacts.js =====' not in bundle, 'the fact cards are in their own file, not the bundle')
check('<script src="cardFacts.js?v=' in index, 'Brass loads cardFacts.js')

themes = re.findall(r"\{ theme: '([^']+)', icon: '([^']+)',(?: draw: '[a-z]+',)? facts: \[\s*'(.*?)',\s*'(.*?)'\] \}", sec, re.S)
check(len(themes) == 14, 'fourteen themes')
mounts = re.findall(r'<div id="factCard(\d+)" class="card card-fact" draggable="false"></div>', index)
check(mounts == [str(i) for i in range(1, 15)], 'fourteen fact card mounts, not draggable')
check('setInterval(fillLastRow, FACT_REDRAW_MS)' in index and 'FACT_REDRAW_MS = 30 * 60 * 1000' in index, 'a new choice every 30 minutes')
check('data-card-id' not in ''.join(re.findall(r'<div id="factCard\d+[^>]*>', index)), 'no data-card-id (not in the card order)')
check('fillLastRow();' in index and 'function fillLastRow()' in index, 'fillLastRow called from the layout')
check(":not(.card-fact)')].filter" in index or ":not(.card-fact)')]\n" in index or ':not(.card-fact)' in index, 'fact cards left out of the counts and dragging')
check("draw: 'snowflake'" in sec and 'function snowflakeSvg()' in sec, 'the Snow card draws its snowflake with D3')
for theme, icon, a, b in themes:
    check(os.path.exists(os.path.join(ROOT, 'divumwx', 'brass', 'still', icon + '.svg')), '%s icon %s' % (theme, icon))

# DivumWX Classic: the same cards, from the same file, with Meteocons icons
classic = open(os.path.join(ROOT, 'divumwx-classic', 'index.html'), encoding='utf-8').read()
m = re.search(r'<script src="cardFacts.js\?v=[^"]+" data-icons="\./([^"]+)"></script>', classic)
check(bool(m), 'Classic loads cardFacts.js with its own icon folder')
check(re.findall(r'<div id="factCard(\d+)" class="card card-fact" draggable="false"></div>', classic) == mounts,
      'Classic: the same fourteen mounts')
check('setInterval(fillLastRow, FACT_REDRAW_MS)' in classic and 'FACT_REDRAW_MS = 30 * 60 * 1000' in classic
      and 'function fillLastRow()' in classic and '  fillLastRow();' in classic, 'Classic: the last row filled, a new choice every 30 minutes')
check(classic.count(':not(.card-fact)') >= 3, 'Classic: fact cards left out of the counts and dragging')
if m:
    for theme, icon, a, b in themes:
        check(os.path.exists(os.path.join(ROOT, 'divumwx-classic', m.group(1), icon + '.svg')), 'Classic %s icon %s' % (theme, icon))

# the facts as the page sees them (\' in the source is an apostrophe)
keys = ['Weather fact', 'Did you know?'] + [t[0] for t in themes] + [f.replace("\\'", "'") for t in themes for f in t[2:]]
for f in sorted(glob.glob(os.path.join(ROOT, 'skins', 'DivumWX', 'lang', '*.conf'))):
    texts = ConfigObj(f, encoding='utf-8')['Texts']
    missing = [k for k in keys if k not in texts]
    check(not missing, '%s: all %d phrases%s' % (os.path.basename(f), len(keys), (' (missing %s)' % missing[:2]) if missing else ''))

print('%d failed' % fails if fails else 'all passed')
sys.exit(1 if fails else 0)
