# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""The installer finds Ecowitt sensor batteries for the Sensor Batteries card,
including WH51s sent as soilMoistBatt<n>s / soilMoistBatt<n>.

Needs WeeWX (install.py imports weecfg):  python3 tests/test_install_batteries.py
"""
import json, os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
try:
    import install as I
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

# A user's loop.json: two WH51s as WeeWX-style fields
loop = {"soilMoist1": 34, "soilMoist2": 39, "soilMoistBatt1": 1.7, "soilMoistBatt1s": 5,
        "soilMoistBatt2": 1.7, "soilMoistBatt2s": 5, "soilad1": 200, "soilad2": 214}
check(I.batteries_in_loop(loop) == {'wh51_ch1', 'wh51_ch2'}, 'soilMoistBatt1s/2s found as wh51_ch1, wh51_ch2')
check(I.batteries_in_loop({'soilMoistBatt3s': 9}) == set(), 'level 9 (no reading): not in use')
check(I.batteries_in_loop({'wh68_batt': 1.5, 'wh68_sig': 4}) == {'ws68'}, 'the gateway\'s wh68 fields are the WS68')
check(I.batteries_in_loop({'wh68_volt': 1.5, 'wh68_sig': 4}) == {'ws68'}, 'a voltage-only WS68 is the WS68')
check(I.batteries_in_loop({'soilMoistBatt3s': 4, 'wh51_ch3_sig': 0}) == set(), 'signal 0: not in use')
check(I.batteries_in_loop({'soilMoistBatt3': 1.6}) == set(), 'voltage alone is not taken as a level')
check(I.batteries_in_loop({'wh51_ch2_batt': 4, 'wh51_ch2_sig': 4, 'soilMoistBatt2s': 5}) == {'wh51_ch2'},
      "the driver's own field and the soil field give the one sensor")
check(I.battery_sensor_label('wh51_ch2') == 'WH51 #2', 'labelled WH51 #2')

# Read from DivumWX's loop.json, as the installer does
d = tempfile.mkdtemp()
path = os.path.join(d, 'loop.json')
json.dump({'observations': loop}, open(path, 'w'))
found, sources = I.detect_ecowitt_batteries({'LiveData': {'json_file': path}})
check(found == ['wh51_ch1', 'wh51_ch2'] and 'loop.json' in sources, 'detected from loop.json: %s' % found)

print('\n%d failure(s)' % fails); sys.exit(1 if fails else 0)
