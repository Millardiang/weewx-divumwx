# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""The Sun & Moon card counts down to the next sunset, sunrise, moonset or
moonrise, also in the evening when almanac.json's next_rising and
next_setting (today's) have all passed. Runs the card's own code in Node;
skipped where Node isn't installed."""
import json, os, re, shutil, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1
s = open(os.path.join(ROOT, 'divumwx', 'cardsBundleNew.js'), encoding='utf-8').read()
card = s[s.index('/* ===== cardSolarDial.js ===== */'):]
card = card[:card.index('/* =====', 10)]
py = open(os.path.join(ROOT, 'bin', 'user', 'divumwx.py'), encoding='utf-8').read()
check("'almanac.sun.risings': sun_risings" in py and "'almanac.sun.settings': sun_settings" in py, 'SkyfieldLoopData lists the sun\'s risings and settings')
if not shutil.which('node'):
    print('(Node not installed: the countdown itself is not checked)')
else:
    i = card.index('  function nextEvent('); j = card.index('  function renderCard(', i)
    js = "function pad2(n){ return n < 10 ? '0' + n : String(n); }\n" + card[i:j] + """
var D = 86400, now = 1798000000 + 18.5 * 3600;            // an evening
var today = { sunRiseTs: now - 10.4 * 3600, sunSetTs: now - 2.6 * 3600, moonRiseTs: now - 5.4 * 3600, moonSetTs: now - 13.3 * 3600 };
var out = {};
out.noLists = nextEvent(today, now);
var lists = Object.assign({}, today, { sunRisings: [now - 10.4 * 3600, now + 13.6 * 3600], sunSettings: [now - 2.6 * 3600, now + 21.4 * 3600],
  moonRisings: [now - 5.4 * 3600, now + 19.1 * 3600], moonSettings: [now - 13.3 * 3600, now + 11.2 * 3600] });
out.lists = nextEvent(lists, now);
out.day = nextEvent(Object.assign({}, lists, { moonSettings: [now - 13.3 * 3600, now + 0.25 * 3600] }), now);
out.count = clockCount(3725.9);
console.log(JSON.stringify(out));"""
    r = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
    check(r['noLists'] is not None and r['noLists'][0] == 'Moonset in', "evening, no lists yet: tomorrow's events from today's a day on; moonset next")
    check(r['lists'][0] == 'Moonset in' and abs(r['lists'][2] - (1798000000 + 18.5 * 3600 + 11.2 * 3600)) < 1, 'evening, with the lists: the next moonset, from the list')
    check(r['day'][0] == 'Moonset in', 'the nearest event wins')
    check(r['count'] == '1:02:05', 'counted as h:mm:ss')
print('\n%s' % ('ALL PASSED' if not fails else '%d FAILED' % fails)); sys.exit(1 if fails else 0)
