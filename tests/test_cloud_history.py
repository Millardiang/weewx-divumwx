# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Cloud history: METAR visibility and cloud base saved with each archive record.

Needs WeeWX (divumwx.py imports it):  python3 tests/test_cloud_history.py
"""
import json, os, sys, tempfile, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bin'))
try:
    import weewx
    import weewx.units
    from user import divumwx as D
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

V = D.metar_visibility_km
check(V({'visib': '10+'}) == 16.09, 'US "10+" (10 miles or more) = 16.09 km')
check(V({'visib': '6+'}) == 10.0, 'ICAO 9999 ("6+") = 10 km')
check(V({'visib': '1/2'}) == 0.8 and V({'visib': '1 1/2'}) == 2.41 and V({'visib': 0.25}) == 0.4, 'fractions and numbers')
check(V({'visib': '3SM'}) == 4.83, '"3SM"')
check(V({}) is None and V({'visib': ''}) is None and V({'visib': 'M'}) is None, 'missing or unreadable: none')

check('cloudbase' in D.AUTO_ADD_COLS and 'visibility' in D.AUTO_ADD_COLS, 'cloudbase and visibility added to existing extras databases')
check(weewx.units.obs_group_dict.get('visibility') == 'group_distance', 'visibility is a distance (miles or km)')

# the service's helpers, without an engine
S = D.DivumwxExtrasService
svc = S.__new__(S)
svc.altitude_vt = weewx.units.ValueTuple(120, 'meter', 'group_altitude')
svc.metar_stale_logged = False
cb = svc._cloudbase({'usUnits': weewx.METRIC, 'outTemp': 10.0, 'outHumidity': 80.0})
check(cb is not None and 505 < cb < 535, 'cloud base, metric: %.0f m (3.3 C spread x about 125 m, above 120 m)' % cb)
cbu = svc._cloudbase({'usUnits': weewx.US, 'outTemp': 50.0, 'outHumidity': 80.0})
check(cbu is not None and abs(cbu * 0.3048 - cb) < 15, 'the same in US units: %.0f ft' % cbu)
check(svc._cloudbase({'usUnits': weewx.METRIC, 'outTemp': None, 'outHumidity': 80}) is None, 'no temperature: none')

d = tempfile.mkdtemp(); f = os.path.join(d, 'me.txt'); now = int(time.time())
json.dump([{'icaoId': 'EGTK', 'obsTime': now - 600, 'visib': '1/2'}], open(f, 'w'))
svc.metar_file = f
check(svc._visibility({'dateTime': now, 'usUnits': weewx.METRIC}) == 0.8, 'fresh METAR, metric: 0.8 km')
check(svc._visibility({'dateTime': now, 'usUnits': weewx.US}) == 0.5, 'fresh METAR, US: 0.5 mi')
check(svc._visibility({'dateTime': now + 3 * 3600, 'usUnits': weewx.METRIC}) is None, 'METAR over 2 hours old: not saved')
svc.metar_file = None
check(svc._visibility({'dateTime': now, 'usUnits': weewx.METRIC}) is None, 'no METAR set up: none')

conf = {'WeatherAPI': {'Metar': {'api_type': 'custom', 'url': 'https://aviationweather.gov/api/data/metar?ids=EGTK&format=json',
                                 'data_path': '/var/www/html/divumwx/jsondata/me.txt'}}}
import configobj
check(S._metar_file(configobj.ConfigObj(conf)) == '/var/www/html/divumwx/jsondata/me.txt', "finds the installer's METAR file")
conf['WeatherAPI']['Metar']['enabled'] = 'False'
check(S._metar_file(configobj.ConfigObj(conf)) is None, 'METAR turned off: none')

print('\n%d failure(s)' % fails); sys.exit(1 if fails else 0)
