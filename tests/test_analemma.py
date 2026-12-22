# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""The Analemma card's sun: noon heights, east and west, and its readouts.
Runs the card's own code in Node; skipped where Node isn't installed."""
import json, os, re, shutil, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1
s = open(os.path.join(ROOT, 'divumwx', 'cardsBundleNew.js'), encoding='utf-8').read()
card = re.split(r'/\* ===== \S+ ===== \*/', s)[[m.group(1) for m in re.finditer(r'/\* ===== (\S+) ===== \*/', s)].index('cardGeocentric.js') + 1]
check("DivumWXI18N.applyLabel(titleLabel, 'Analemma')" in card, 'the card is titled Analemma')
check('computeSkyPath' not in card, 'the sky-path chart is gone')
if not shutil.which('node'):
    print('(Node not installed: the sun itself is not checked)')
else:
    body = card[card.index('  function jc('):card.index('  // ---- the card ----')]
    js = 'var DAY = 864e5; function rad(x){ return x * Math.PI / 180; } function deg(x){ return x * 180 / Math.PI; }\n' + body + """
var out = {}, L = 51.5, LON = -0.12;
function at(m, d){ return seen(Date.UTC(2026, m, d, 12), L, LON); }
out.june = at(5, 21).alt; out.dec = at(11, 21).alt; out.feb = at(1, 11).x; out.nov = at(10, 3).x;
out.south = seen(Date.UTC(2026, 5, 21, 12), -33.9, 151.2).alt;
out.dayJ = dayLength(Date.UTC(2026, 5, 21, 12), L); out.dayD = dayLength(Date.UTC(2026, 11, 21, 12), L);
out.polar = dayLength(Date.UTC(2026, 11, 21, 12), 78);
out.eotNov = equationOfTime(jc(Date.UTC(2026, 10, 3, 12)));
console.log(JSON.stringify(out));"""
    r = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
    check(abs(r['june'] - 62) < 0.6 and abs(r['dec'] - 15) < 0.6, 'London at 12:00 UTC: 62 degrees up at midsummer, 15 at midwinter')
    check(r['feb'] < -2 and r['nov'] > 2, 'February to the east of the meridian, November to the west')
    check(r['south'] < 0, 'Sydney at 12:00 UTC (night there): below the horizon')
    check(abs(r['dayJ'] - 16.6) < 0.2 and abs(r['dayD'] - 7.8) < 0.2, 'day length in London: about 16h 38m and 7h 50m')
    check(r['polar'] == 0, 'Svalbard in December: no day')
    check(abs(r['eotNov'] - 16.4) < 0.3, 'the sun 16 minutes fast in early November')
print('\n%s' % ('ALL PASSED' if not fails else '%d FAILED' % fails)); sys.exit(1 if fails else 0)
