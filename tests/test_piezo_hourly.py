# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""piezo_rain_hourly_json(): charts.json "piezoHourly" from the extras database.
Run: python3 tests/test_piezo_hourly.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'bin'))
from user import divumwx as D


class FakeManager:
    """Records every 5 minutes with a p_yearRain counter (mm, METRICWX)."""
    def __init__(self, recs):
        self.recs = sorted(recs, key=lambda r: r['dateTime'])
    def lastGoodStamp(self):
        return self.recs[-1]['dateTime'] if self.recs else None
    def genBatchRecords(self, start, end):
        for r in self.recs:
            if start < r['dateTime'] <= end:
                yield r


def recs(now, counter):
    """counter(t) -> p_yearRain mm, for 26 h of 5-minute records ending at now."""
    return [{'dateTime': t, 'usUnits': 17, 'interval': 5, 'p_yearRain': counter(t)}
            for t in range(now - 26 * 3600, now + 1, 300)]


now = 1795816800 + 1234                      # not on an hour boundary
shower_start = now - 5 * 3600

# 3 mm/h for two hours, five hours ago
def counter(t):
    base = 400.0
    if t <= shower_start: return base
    return base + min(t - shower_start, 7200) / 3600 * 3.0
out = json.loads(D.piezo_rain_hourly_json(FakeManager(recs(now, counter)), now))
assert len(out) in (24, 25), len(out)
assert all(b - a == 3600000 for (a, _), (b, _) in zip(out, out[1:]))
assert out[0][0] <= (now - 86400) * 1000 < out[0][0] + 3600000
total = sum(v for _, v in out)
assert abs(total - 6.0) < 0.15, total
assert max(v for _, v in out) <= 3.05
print('shower: %d buckets, total %.1f mm, max %.1f mm/h' % (len(out), total, max(v for _, v in out)))

# stale extras data: nothing
assert D.piezo_rain_hourly_json(FakeManager(recs(now - 3 * 3600, counter)), now) == '[]'
# empty database / failing manager: nothing
assert D.piezo_rain_hourly_json(FakeManager([]), now) == '[]'
class Broken:
    def lastGoodStamp(self): raise RuntimeError('no table')
assert D.piezo_rain_hourly_json(Broken(), now) == '[]'
# a one-record glitch (+80 mm) counts nothing
def glitch(t):
    return 400.0 + (80.0 if t == now - 10 * 3600 - (now - 10 * 3600) % 300 else 0.0)
g = json.loads(D.piezo_rain_hourly_json(FakeManager(recs(now, glitch)), now))
assert sum(v for _, v in g) == 0, g
print('stale, empty, broken and glitch cases: ok')
