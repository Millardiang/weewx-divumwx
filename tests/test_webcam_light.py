# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""A daylight webcam is live, and the timelapse records, from first light to
last light: the sun less than 6 degrees below the horizon."""
import ast, json, os, re, sys, tempfile, time
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1
def read(*p): return open(os.path.join(ROOT, *p), encoding='utf-8').read()

# The timelapse's own methods, without starting WeeWX
src = read('bin', 'user', 'divumwx.py')
cls = next(n for n in ast.parse(src).body if isinstance(n, ast.ClassDef) and n.name == 'TimelapseService')
wanted = {'_capture_due', '_sun_altitude', '_is_daytime'}
code = 'class T:\n' + '\n'.join(ast.get_source_segment(src, n, padded=True) for n in cls.body
                                if isinstance(n, ast.FunctionDef) and n.name in wanted)
captured = []
class FakeShutil:
    @staticmethod
    def copy2(a, b): open(b, 'w').close()
env = {'os': os, 'json': json, 'time': time, 'shutil': FakeShutil, 'logerr': print}
for name in ('_FIRST_LIGHT_ALT', '_ALMANAC_MAX_AGE'):
    env[name] = float(re.search(r'^%s = (-?[\d.]+)' % name, src, re.M).group(1))
exec(code, env)

def due(alt=None, is_day=None, age=0, night=False, text=None):
    """The videos that would get a frame."""
    d = tempfile.mkdtemp(); t = env['T']()
    open(d + '/pic.jpg', 'w').close()
    t.source_image, t.loop_json, t.output_dir, t.capture_at_night = d + '/pic.jpg', d + '/loop.json', d, night
    if is_day is not None: json.dump({'observations': {'isDay': is_day}}, open(d + '/loop.json', 'w'))
    if alt is not None: json.dump({'generated': (time.time() - age) * 1000, 'almanac.sun.alt': alt}, open(d + '/almanac.json', 'w'))
    if text is not None: open(d + '/almanac.json', 'w').write(text)
    t.buckets = [{'name': n, 'interval': i, 'last_capture': 0.0} for n, i in
                 (('day', 60), ('week', 900), ('month', 7200), ('year', 86400), ('alltime', 86400))]
    got = []
    t._encode_settings = lambda f: None
    t._capture_for_bucket = lambda b, *a, **k: got.append(b['name'])
    t._capture_due(time.time())
    return got
ALL = ['day', 'week', 'month', 'year', 'alltime']; OFTEN = ALL[:3]
check(due(30, 1) == ALL, 'by day: every video')
check(due(-5.9, 0) == OFTEN, 'between sunset and last light: the day, week and month videos')
check(due(-6.1, 0) == [], 'after last light: none')
check(due(-6.1, 0, night=True) == ALL, 'capture_at_night: every video')
check(due(-5, 0, age=3600) == [], 'an almanac an hour old is not trusted: isDay says night')
check(due(-40, 1, age=3600) == ALL, 'an almanac an hour old is not trusted: isDay says day')
check(due(None, 0) == [] and due(None, 1) == ALL, 'no almanac: isDay')
check(due(None, 0, text='{"gen') == [], 'a half-written almanac: isDay')
check(due() == ALL, 'neither file: record rather than stop for good')

# The card and the larger view use the same light
js = read('divumwx', 'cardsBundleNew.js'); js = js[js.index('/* ===== cardWebcam.js ===== */'):]
check('FIRST_LIGHT_ALT = -6;' in js and 'return alt > FIRST_LIGHT_ALT;' in js, 'cardWebcam: live above -6 degrees')
check('return alt > -6;' in read('divumwx', 'modalWebcam.html'), 'modalWebcam.html: live above -6 degrees')
print('\n%s' % ('ALL PASSED' if not fails else '%d FAILED' % fails)); sys.exit(1 if fails else 0)
