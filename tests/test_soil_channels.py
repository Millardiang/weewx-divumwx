# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Soil card channels: the installer asks for them once (offering the channels
in loop.json), and what it records gives archive.json one sensor per channel,
so the card shows a number for each in its title bar.

    python3 tests/test_soil_channels.py     (needs WeeWX installed)
"""
import os, sys, json, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'bin'))
try:
    import install as I
    from user.divumwx_cards import DivumwxCards
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

class Printer:
    def __init__(self): self.lines = []
    def out(self, m, level=0): self.lines.append(m)

def run(cfg, answers, detected=None):
    asked = []
    it = iter(answers)
    def prompt(q, d):
        asked.append((q, d))
        a = next(it, None)
        return d if a is None else a
    pr = Printer()
    r = I.ask_soil_channels_once(cfg, prompt, pr, detected=detected)
    return r, asked, pr

P = I.parse_soil_channels
check(P('1') == [1] and P('1, 2, 3') == [1, 2, 3] and P('2 4') == [2, 4] and P('3,3,1') == [3, 1],
      'channels parsed: commas or spaces, duplicates dropped')
check(P('') is None and P('0') is None and P('17') is None and P('1, x') is None, 'bad answers rejected')
check(P(', '.join(str(i) for i in range(1, 12))) == list(range(1, 9)), 'at most 8 sensors')

# loop.json: the channels reporting moisture
tmp = tempfile.mkdtemp()
loop = os.path.join(tmp, 'loop.json')
json.dump({'observations': {'soilMoist1': 40, 'soilMoist3': '22.0', 'soilMoist2': None,
                            'soilTemp4': 8.1, 'soilMoistX': 1, 'outTemp': 5}}, open(loop, 'w'))
check(I.soil_channels_in_loop({'LiveData': {'json_file': loop}}) == [1, 3],
      'loop.json: moisture channels with values only (not soilTemp-only, not empty)')
check(I.soil_channels_in_loop({}) == [] and I.soil_channels_in_loop({'LiveData': {'json_file': '/nope'}}) == [],
      'no loop.json yet: none')

def cfg_with(cards=('cardSoil',), **dc):
    d = {'enabled_cards': list(cards)}; d.update(dc)
    return {'DivumWXCards': d, 'LiveData': {'json_file': loop}}

c = cfg_with(cards=('cardBarometer',))
check(run(c, [])[0] is None and 'soil_channels' not in c['DivumWXCards'], 'no Soil card: not asked')
c = cfg_with(soil_channels='1, 2')
check(run(c, [])[0] is None, 'already set: not asked')
c = cfg_with(soil_channel='2')
check(run(c, [])[0] is None, 'older soil_channel set: not asked')

# Upgrade: defaults to what loop.json reports
c = cfg_with()
r, asked, pr = run(c, [None, 'Veg bed', ''])
check(asked[0][1] == '1, 3' and any('reporting now: 1, 3' in l for l in pr.lines),
      "default is loop.json's channels, and it says so")
check(r == [1, 3] and c['DivumWXCards']['soil_channels'] == ['1', '3']
      and c['DivumWXCards']['soil_names'] == ['Veg bed', 'Channel 3'], 'channels and names recorded')
check(run(c, [])[0] is None, 'asked only once')

# First install: no loop.json -> default 1, one sensor, no names asked
c = cfg_with(); c['LiveData'] = {}
r, asked, _ = run(c, [None])
check(r == [1] and asked[0][1] == '1' and len(asked) == 1 and c['DivumWXCards']['soil_channels'] == '1'
      and 'soil_names' not in c['DivumWXCards'], 'first install: channel 1, no names asked')

# A mistyped answer is asked again
c = cfg_with()
r, asked, pr = run(c, ['1,, 99', '2, 5', '', ''])
check(r == [2, 5] and len([a for a in asked if a[0].startswith('Soil sensor channels')]) == 2
      and 'soil_names' not in c['DivumWXCards'], 'bad answer asked again; blank names left out')

# What archive.json gets from the recorded answer
c = cfg_with(); run(c, ['1, 2, 3', 'Veg bed', 'Lawn', 'Greenhouse'])
sensors = DivumwxCards._soil_settings(c['DivumWXCards'])
check([s['channel'] for s in sensors] == [1, 2, 3]
      and [s['moisture'] for s in sensors] == ['soilMoist1', 'soilMoist2', 'soilMoist3']
      and [s['name'] for s in sensors] == ['Veg bed', 'Lawn', 'Greenhouse'],
      'archive.json lists all three sensors with their names -> three numbers on the card')

# The card's fallback: a sensor in loop.json but not in soil_channels
js = open(os.path.join(HERE, '..', 'divumwx', 'cardsBundleNew.js'), encoding='utf-8').read()
check('function liveSensors(list, loop)' in js and 'readSensors(lastArch, lastLoop)' in js
      and '/^soilMoist(\\d{1,2})$/' in js, 'card also numbers sensors found in loop.json')

shutil.rmtree(tmp)
print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
