# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Sunshine duration: the sun's position and the sunshine threshold.

Needs WeeWX (divumwx.py imports it):  python3 tests/test_sunshine.py
"""
import os, sys
from math import sin, cos, pi
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bin'))
try:
    import weewx  # noqa: F401
    from user import divumwx as D
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

# Sun heights from a full ephemeris (PyEphem, no refraction).
REFERENCE = [
    ('London', 51.5, -0.12, 1782043200, 61.933),     # 2026-06-21 12:00:00 UTC
    ('London', 51.5, -0.12, 1797845415, 8.307),      # 2026-12-21 09:30:15 UTC
    ('Sydney', -33.87, 151.21, 1796168700, 61.187),  # 2026-12-01 23:45:00 UTC
    ('Tromso', 69.65, 18.96, 1774001410, 19.926),    # 2026-03-20 10:10:10 UTC
    ('Denver', 39.74, -104.99, 1790175900, 24.712),  # 2026-09-23 15:05:00 UTC
    ('Quito', -0.18, -78.47, 1795627200, 68.817),    # 2026-11-25 17:20:00 UTC
]
for name, lat, lon, ts, want in REFERENCE:
    got = D.sun_height_deg(ts, lat, lon)
    check(abs(got - want) < 0.02, '%s: sun height %.3f, ephemeris %.3f' % (name, got, want))

class Engine(object):
    def bind(self, *a): pass

def service(lat, lon, extra=None):
    conf = {'Station': {'latitude': str(lat), 'longitude': str(lon)}}
    conf.update(extra or {})
    return D.SunshineDuration(Engine(), conf)

# Olivieri's threshold, worked out by hand for one moment.
s = service(51.5, -0.12)
ts = 1782043200
h = D.sun_height_deg(ts, 51.5, -0.12)
want = (0.73 + 0.06 * cos(pi / 180 * 360 * 172 / 365)) * 1080 * sin(pi / 180 * h) ** 1.25
check(abs(s.sunshineThreshold(ts) - want) < 1e-9, "threshold is Olivieri's formula (%.1f W/m2)" % want)
check(s.sunshineThreshold(1797800000) == 0, 'no threshold (no sunshine) at night')
check(s.sunshineThreshold(1797845415) > 0, 'threshold with the sun 8 degrees up')

s2 = service(51.5, -0.12, {'SunshineDuration': {'coefficient': '0.80'}})
check(s2.sunshineThreshold(ts) > s.sunshineThreshold(ts), '[SunshineDuration] coefficient raises the threshold')

# The real __init__ reads the station position once.
real = service(-33.87, 151.21)
check((real.latitude, real.longitude, real.coefficient) == (-33.87, 151.21, 0.73),
      'service reads latitude, longitude and the default coefficient')
bad = service(0, 0, {'SunshineDuration': {'coefficient': 'oops'}})
check(bad.coefficient == 0.73, 'a bad coefficient falls back to 0.73')

print('\n%d failure(s)' % fails); sys.exit(1 if fails else 0)
