# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""wind_scatter_json(): charts.json "windDirScatter" / "windSpeedScatter".
Run: python3 tests/test_wind_scatter.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'bin'))
import weewx
from user import divumwx as D


class FakeManager:
    def __init__(self, recs): self.recs = recs
    def genBatchRecords(self, start, end):
        for r in self.recs:
            if start < r['dateTime'] <= end:
                yield r


now = 1795816800 + 1234
def rec(t, d, sp, units=weewx.METRICWX):
    return {'dateTime': t, 'usUnits': units, 'windDir': d, 'windSpeed': sp}

# 5-minute records over 25 h, around north: each record's own direction, not averaged
recs = [rec(t, 350 if (t // 300) % 2 else 10, 4.0) for t in range(now - 90000, now + 1, 300)]
dirs = json.loads(D.wind_scatter_json(FakeManager(recs), now, 'dir'))
speeds = json.loads(D.wind_scatter_json(FakeManager(recs), now, 'speed'))
assert len(dirs) == len(speeds) == 288, (len(dirs), len(speeds))
assert {d for _, d in dirs} == {350, 10}
assert dirs[0][0] > (now - 86400) * 1000 and dirs[-1][0] <= now * 1000
assert all(s == 4.0 for _, s in speeds)
assert [t for t, _ in dirs] == [t for t, _ in speeds]
print('per record: %d points, dirs %s, speed 4.0 m/s' % (len(dirs), sorted({d for _, d in dirs})))

# US units: 10 mph -> 4.5 m/s; calm records have a speed but no direction; 359.6 -> 0
D._wind_scatter_cache.clear()
recs = [rec(t, None if i % 4 == 0 else 359.6, 10.0, weewx.US) for i, t in enumerate(range(now - 3600, now + 1, 300))]
recs.append(rec(now - 7200, None, None, weewx.US))          # no speed: left out
recs.sort(key=lambda r: r['dateTime'])
sp = json.loads(D.wind_scatter_json(FakeManager(recs), now, 'speed'))
di = json.loads(D.wind_scatter_json(FakeManager(recs), now, 'dir'))
calm = sum(1 for r in recs if r['windDir'] is None and r['windSpeed'] is not None)
assert all(abs(s - 4.5) < 0.05 for _, s in sp), sp
assert {d for _, d in di} == {0}, di
assert calm == 4 and len(sp) == 13 and len(di) == 9, (len(sp), len(di), calm)
print('US units, calm and 360 -> 0: ok')

# a failing manager: "[]"
class Broken:
    def genBatchRecords(self, a, b): raise RuntimeError('no db')
D._wind_scatter_cache.clear()
assert D.wind_scatter_json(Broken(), now, 'dir') == '[]'
print('broken: ok')
