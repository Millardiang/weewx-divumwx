"""divumwx_librewxr: radar.json from LibreWXR frames, against a fake server.
Run: python3 tests/test_librewxr.py"""
import io, json, os, sys, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'bin'))
from PIL import Image
from user import divumwx_librewxr as R

LAT, LON = 51.94, -0.987
T0 = 1795972200                      # newest radar frame
STEP = 600


def png(station_dbz=None, snow=False, echo_at=None):
    """A scheme-0 image: station_dbz at the centre; echo_at = (dx, dy, dbz) px from centre."""
    im = Image.new('RGBA', (256, 256), (0, 0, 0, 0))
    def put(x, y, dbz, s):
        v = (dbz + 32) | (128 if s else 0)
        im.putpixel((x, y), (v, v, v, 255))
    if station_dbz is not None:
        put(128, 128, station_dbz, snow)
    if echo_at:
        put(128 + echo_at[0], 128 + echo_at[1], echo_at[2], False)
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()


class Fake:
    """past: [dbz per frame, oldest first]; nowcast likewise."""
    def __init__(self, past, nowcast, snow=False, echo_at=None):
        self.past, self.nowcast, self.snow, self.echo_at = past, nowcast, snow, echo_at
        self.calls = []
        self.down = False
    def __call__(self, url, timeout):
        self.calls.append(url)
        if self.down:
            raise urllib.error.URLError('connection refused')
        if url.endswith('weather-maps.json'):
            n = len(self.past)
            return json.dumps({'host': 'https://tiles.example', 'radar': {
                'past': [{'time': T0 - (n - 1 - i) * STEP, 'path': '/v2/radar/p%d' % i} for i in range(n)],
                'nowcast': [{'time': T0 + (i + 1) * STEP, 'path': '/v2/radar/n%d' % i} for i in range(len(self.nowcast))],
            }}).encode()
        assert '/256/7/51.9400/-0.9870/0/0_1.png' in url, url
        kind, i = url.split('/v2/radar/')[1][0], int(url.split('/v2/radar/')[1][1:].split('/')[0])
        if kind == 'p':
            return png(self.past[i], self.snow, self.echo_at if i == len(self.past) - 1 else None)
        return png(self.nowcast[i], self.snow)


# 1. dry now, a shower arrives in 30 min, peaks at +40, gone by +60
f = Fake(past=[None] * 7, nowcast=[None, 10, 18, 25, 19, 12], echo_at=(-60, 45, 22))
r = R.Radar('https://api.example/', LAT, LON, fetcher=f)
d = r.update(now=T0 + 60)
assert d['error'] is None and not d['raining']
assert d['start'] == {'time': T0 + 3 * STEP, 'snow': False}, d['start']
assert d['peak']['time'] == T0 + 4 * STEP and d['peak']['dbz'] == 25
assert d['peak']['rate'] == 1.3, d['peak']
assert d['end'] is None
assert [x['kind'] for x in d['frames']] == ['past'] * 7 + ['nowcast'] * 6
n = d['nearest']
kpp = R.km_per_px(LAT)
assert n['dir'] == 'SW' and abs(n['km'] - kpp * (60 ** 2 + 45 ** 2) ** .5) < 0.2 and n['dbz'] == 22, n
print('shower ahead: starts +30, peak %.1f mm/h at +40, nearest %s km %s' % (d['peak']['rate'], n['km'], n['dir']))
assert len(f.calls) == 1 + 7 + 6

# 2. nothing new: frame list only, no images
f.calls.clear()
assert r.update(now=T0 + 200) is d and len(f.calls) == 1
print('no new frame: 1 request, no images')

# 3. a new frame: only the new past frame and the nowcast are read again
f.past = f.past[1:] + [12]
f.nowcast = f.nowcast[1:] + [None]
def shifted(url, timeout, _f=f):
    if url.endswith('weather-maps.json'):
        m = json.loads(_f(url, timeout));
        for x in m['radar']['past'] + m['radar']['nowcast']:
            x['time'] += STEP
        return json.dumps(m).encode()
    return _f(url, timeout)
r.fetch = shifted
f.calls.clear()
d2 = r.update(now=T0 + STEP + 60)
images = [u for u in f.calls if u.endswith('.png')]
assert len(images) == 1 + 6, images            # newest past + nowcast; six past frames from memory
print('new frame: %d images read (not 13)' % len(images))

# 4. raining now, stops after 20 min
f = Fake(past=[None, None, None, 16, 20, 24, 22], nowcast=[18, 9, None, None, None, None])
d = R.Radar('https://api.example', LAT, LON, fetcher=f).update(now=T0)
assert d['raining'] and d['start'] is None and d['end'] == {'time': T0 + 2 * STEP}, d
assert d['peak']['time'] == T0 and d['peak']['dbz'] == 22
print('raining: ends +20 min')

# 5. snow
f = Fake(past=[None] * 7, nowcast=[None, 20, 20, None, None, None], snow=True)
d = R.Radar('https://api.example', LAT, LON, fetcher=f).update(now=T0)
assert d['start'] == {'time': T0 + 2 * STEP, 'snow': True} and d['peak']['snow']
print('snow: flagged')

# 6. drizzle below the threshold doesn't count
f = Fake(past=[None] * 7, nowcast=[8, 12, 14, 10, None, None])
d = R.Radar('https://api.example', LAT, LON, fetcher=f, rain_dbz=15).update(now=T0)
assert d['start'] is None and d['peak'] is None and not d['raining']
print('drizzle under 15 dBZ: dry')

# 7. server down: last good reading for 30 min, then an empty document with the error
f = Fake(past=[None] * 7, nowcast=[None, 20, None, None, None, None])
r = R.Radar('https://api.example', LAT, LON, fetcher=f)
good = r.update(now=T0)
f.down = True
d = r.update(now=T0 + 600)
assert d['error'] == 'connection refused' and d['start'] == good['start']
d = r.update(now=T0 + 2000)
assert d['error'] == 'connection refused' and d['frames'] == [] and d['start'] is None
print('server down: keeps the last reading for 30 min, then reports the error')

# 8. the rate formula
assert abs(R.rain_rate(22) - 0.86) < 0.01 and abs(R.rain_rate(44) - 20.5) < 0.3
print('Marshall-Palmer: 22 dBZ %.2f mm/h, 44 dBZ %.1f mm/h' % (R.rain_rate(22), R.rain_rate(44)))

# 9. write_json is atomic and readable
import tempfile
p = os.path.join(tempfile.mkdtemp(), 'jsondata', 'radar.json')
R.write_json(p, good)
assert json.load(open(p))['start'] == good['start'] and oct(os.stat(p).st_mode & 0o777) == '0o644'
print('write_json: ok')

# 10. the service as WeeWX starts it: config read, thread writes radar.json; disabled = no thread
import types, time as _t
root = tempfile.mkdtemp()
cfg = {'WEEWX_ROOT': root, 'StdReport': {'HTML_ROOT': 'public_html'},
       'DivumWXRadar': {'enable': 'true', 'server': 'https://api.example', 'poll_interval': '5', 'rain_dbz': '18'}}
eng = types.SimpleNamespace(stn_info=types.SimpleNamespace(latitude_f=LAT, longitude_f=LON), bind=lambda *a: None)
R.fetch_orig = R.fetch
svc_fake = Fake(past=[None] * 7, nowcast=[None, 20, None, None, None, None])
orig_init = R.Radar.__init__
def init(self, *a, **k):
    k['fetcher'] = svc_fake; orig_init(self, *a, **k)
R.Radar.__init__ = init
s = R.LibreWXRService(eng, cfg)
out = os.path.join(root, 'public_html', 'divumwx', 'jsondata', 'radar.json')
for _ in range(50):
    if os.path.exists(out): break
    _t.sleep(0.1)
s.shutDown()
doc = json.load(open(out))
assert s.poll_interval == 120 and s.radar.rain_dbz == 18 and doc['start']['time'] == T0 + 2 * STEP, (s.poll_interval, doc)
off = R.LibreWXRService(eng, {'DivumWXRadar': {}})
assert not off.enabled and not hasattr(off, '_thread')
R.Radar.__init__ = orig_init
print('service: writes %s (poll floor 120 s); off by default' % os.path.relpath(out, root))

# 11. colour scheme passes through to radar.json
f = Fake(past=[None] * 7, nowcast=[None] * 6)
assert R.Radar('https://api.example', LAT, LON, fetcher=f, colour_scheme=6).update(now=T0)['colour_scheme'] == 6
print('colour_scheme: passed to radar.json')

# 12. CARTO key passes through to radar.json (empty by default)
f = Fake(past=[None] * 7, nowcast=[None] * 6)
assert R.Radar('https://api.example', LAT, LON, fetcher=f).update(now=T0)['carto_key'] == ''
f = Fake(past=[None] * 7, nowcast=[None] * 6)
assert R.Radar('https://api.example', LAT, LON, fetcher=f, carto_key='abc123').update(now=T0)['carto_key'] == 'abc123'
print('carto_key: passed to radar.json')

# 13. map options pass through to radar.json
f = Fake(past=[None] * 7, nowcast=[None] * 6)
d = R.Radar('https://api.example', LAT, LON, fetcher=f, map_opts={'map_brightness': 1.0}).update(now=T0)
assert d['map_brightness'] == 1.0
print('map options: passed to radar.json')

# 14. switched off: radar.json marked off at start-up (only if one exists),
#     and the path follows the installer (HTML_ROOT already ending in divumwx)
import tempfile, shutil as _sh
from types import SimpleNamespace
tmp = tempfile.mkdtemp()
cfg = {'WEEWX_ROOT': tmp, 'StdReport': {'HTML_ROOT': 'public_html'}, 'DivumWXRadar': {'enable': 'false'}}
assert R.radar_json_path(cfg) == os.path.join(tmp, 'public_html', 'divumwx', 'jsondata', 'radar.json')
assert R.radar_json_path(dict(cfg, StdReport={'HTML_ROOT': '/var/www/html/divumwx'})) == '/var/www/html/divumwx/jsondata/radar.json'
rj = R.radar_json_path(cfg); os.makedirs(os.path.dirname(rj))
engine = SimpleNamespace(stn_info=SimpleNamespace(latitude_f=LAT, longitude_f=LON), bind=lambda *a, **k: None)
R.LibreWXRService(engine, cfg)
assert not os.path.exists(rj), 'nothing written when there was no radar.json'
R.write_json(rj, {'frames': [{'time': 1}], 'frame_time': 1})
R.LibreWXRService(engine, cfg)
d = json.load(open(rj))
assert d['frames'] == [] and d['enabled'] is False and d['frame_time'] is None
_sh.rmtree(tmp)
print('switched off: radar.json marked off; path as the installer')
