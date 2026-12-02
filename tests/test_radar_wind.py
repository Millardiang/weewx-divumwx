"""divumwx_librewxr: the larger map's wind, fetched by the station (wind.json),
Open-Meteo's refusals reported with its own reason, and the waits after them.
    python3 tests/test_radar_wind.py"""
import io, json, os, sys, tempfile, time, types, urllib.error
from urllib.parse import urlparse, parse_qs
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'bin'))
from user import divumwx_librewxr as R

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

LAT, LON = 51.94, -0.987
asked = []
def om(url, timeout):
    asked.append(url)
    q = parse_qs(urlparse(url).query)
    return json.dumps([{'current': {'time': '2026-12-02T10:00', 'wind_speed_10m': 10.0, 'wind_direction_10m': 270}}
                       for _ in q['latitude'][0].split(',')]).encode()
def refused(url, timeout):
    raise urllib.error.HTTPError(url, 429, 'Too Many Requests', {}, io.BytesIO(
        b'{"error":true,"reason":"Daily API request limit exceeded. Please try again tomorrow."}'))

# ---- the grid: one request, 13 x 13 points round the station
wd = R.wind_document(LAT, LON, fetcher=om, now=1000)
n = len(asked[0].split('latitude=')[1].split('&')[0].split(','))
check(len(asked) == 1 and n == 169 and 'wind_speed_unit=ms' in asked[0] and wd['n'] == 13 and len(wd['uv']) == 169,
      'wind.json: one request, 13 x 13 = 169 points')
check(wd['uv'][0][0] == 10.0 and abs(wd['uv'][0][1]) < 1e-9, 'a west wind (from 270) blows east: u = +10, v = 0')
check(wd['S'] < LAT - 8 and wd['N'] > LAT + 8 and wd['model_time'] == '2026-12-02T10:00', 'the grid reaches ~900 km each way')
try:
    R.wind_document(LAT, LON, fetcher=lambda u, t: b'[]'); bad = False
except ValueError:
    bad = True
check(bad, 'a short answer is an error, not a wrong grid')

# ---- refusals: Open-Meteo's own reason; waits as long as the limit lasts
try:
    R.wind_document(LAT, LON, fetcher=refused); why = ''
except Exception as e:
    why = R.describe_error(e, 'Open-Meteo')
check(why == 'Open-Meteo answered HTTP 429: Daily API request limit exceeded. Please try again tomorrow.', 'the refusal and its reason')
check(R.retry_after(why) == 3 * 3600 and R.retry_after('Open-Meteo answered HTTP 429: Hourly API request limit exceeded') == 3600
      and R.retry_after('timed out') == R.WIND_MODEL_RETRY_S, 'daily limit: 3 h; hourly: 1 h; else 15 min')
check(R.describe_error(urllib.error.HTTPError('u', 503, 'x', {}, io.BytesIO(b''))) == 'LibreWXR answered HTTP 503',
      "LibreWXR's own errors still say LibreWXR")

# ---- the service: wind.json at start, its status in radar.json
class Fake:
    def __call__(self, url, timeout):
        if 'open-meteo' in url:
            return om(url, timeout)
        if url.endswith('weather-maps.json'):
            return json.dumps({'radar': {'past': [{'time': 1000, 'path': '/p'}], 'nowcast': []}}).encode()
        from PIL import Image
        b = io.BytesIO(); Image.new('RGBA', (256, 256)).save(b, 'PNG'); return b.getvalue()
orig_init, orig_wd = R.Radar.__init__, R.wind_document
def init(self, *a, **k):
    k['fetcher'] = Fake(); orig_init(self, *a, **k)
R.Radar.__init__ = init
R.wind_document = lambda *a, **k: orig_wd(*a, **dict(k, fetcher=om))
root = tempfile.mkdtemp()
eng = types.SimpleNamespace(stn_info=types.SimpleNamespace(latitude_f=LAT, longitude_f=LON), bind=lambda *a: None)
cfg = {'WEEWX_ROOT': root, 'StdReport': {'HTML_ROOT': 'public_html'}, 'DivumWXRadar': {'enable': 'true', 'poll_interval': '120'}}
s = R.LibreWXRService(eng, cfg)
jd = os.path.join(root, 'public_html', 'divumwx', 'jsondata')
for _ in range(80):
    if os.path.exists(os.path.join(jd, 'radar.json')): break
    time.sleep(0.1)
s.shutDown()
check(json.load(open(os.path.join(jd, 'wind.json')))['n'] == 13 and s.wind_next > time.time() + 3000,
      'wind.json written beside radar.json at start; the next fetch in an hour')
check(json.load(open(os.path.join(jd, 'radar.json'))).get('wind_model', {}).get('ok') is True,
      'radar.json tells the browsers the station fetches the wind')
R.wind_document = lambda *a, **k: orig_wd(*a, **dict(k, fetcher=refused))
s.wind_next = 0; s._model_wind()
check(s.wind_status['ok'] is False and 'Daily API request limit' in s.wind_status['error'] and s.wind_next > time.time() + 3 * 3600 - 60,
      'a refused fetch: status with the reason, the next try in 3 h')
asked.clear()
cfg2 = {'WEEWX_ROOT': tempfile.mkdtemp(), 'StdReport': {'HTML_ROOT': 'public_html'},
        'DivumWXRadar': {'enable': 'true', 'wind_model': 'false'}}
s2 = R.LibreWXRService(eng, cfg2); time.sleep(1.5); s2.shutDown()
check(not s2.wind_model and not asked, 'wind_model = false: no Open-Meteo fetch')
R.Radar.__init__, R.wind_document = orig_init, orig_wd

print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
