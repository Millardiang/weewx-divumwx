# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Ecowitt WittCam HP10: the installer question and the service that fetches
the camera's picture (http://<ip>/capture) into the web folder for the
webcam card. A fake HP10 runs on localhost over real HTTP.

    python3 tests/test_hp10.py        (installer parts need WeeWX installed)
"""
import os, sys, shutil, tempfile, threading, time
import http.server
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'bin', 'user'))
import divumwx_hp10 as H

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

JPEG = b'\xff\xd8\xff\xe0' + b'\x00' * 4000 + b'\xff\xd9'

# --- a fake HP10 -----------------------------------------------------------
class Cam(http.server.BaseHTTPRequestHandler):
    body = JPEG; status = 200; hits = 0
    def do_GET(self):
        Cam.hits += 1
        if self.path != '/capture':
            self.send_response(404); self.end_headers(); return
        self.send_response(Cam.status); self.send_header('Content-Type', 'image/jpeg')
        self.send_header('Content-Length', str(len(Cam.body))); self.end_headers()
        self.wfile.write(Cam.body)
    def log_message(self, *a): pass
srv = http.server.HTTPServer(('127.0.0.1', 0), Cam)
threading.Thread(target=srv.serve_forever, daemon=True).start()
host = '127.0.0.1:%d' % srv.server_port

# --- the service module ------------------------------------------------------
check(H.normalise_host('http://192.168.1.50/capture/') == '192.168.1.50', 'pasted URL -> host')
check(H.capture_url('192.168.1.50') == 'http://192.168.1.50/capture', 'capture URL')
check(H.is_jpeg(JPEG) and not H.is_jpeg(b'<html>error</html>') and not H.is_jpeg(b'\xff\xd8\xff\xd9'),
      'JPEG check: whole JPEGs only')

tmp = tempfile.mkdtemp()
out = os.path.join(tmp, 'divumwx', 'img', 'hp10.jpg')
f = H.HP10Fetcher(host, out, timeout=5)
check(f.run_once() and open(out, 'rb').read() == JPEG, 'fetches /capture over HTTP and saves it (folder made)')
check(oct(os.stat(out).st_mode & 0o777) == '0o644', 'saved readable by the web server (644)')
check(not [n for n in os.listdir(os.path.dirname(out)) if '.tmp-' in n], 'no temporary file left')

Cam.body = b'<html>busy</html>'
check(not f.run_once() and open(out, 'rb').read() == JPEG and f.failures == 1,
      'not a JPEG: ignored, the last picture stays')
Cam.body = JPEG; Cam.status = 500
check(not f.run_once() and f.failures == 2, 'HTTP error: counted, last picture stays')
Cam.status = 200
check(f.run_once() and f.failures == 0, 'recovers')
dead = H.HP10Fetcher('127.0.0.1:1', os.path.join(tmp, 'x.jpg'), timeout=2)
check(not dead.run_once() and not os.path.exists(os.path.join(tmp, 'x.jpg')), 'camera unreachable: no file, no crash')

conf = {'WEEWX_ROOT': tmp, 'StdReport': {'HTML_ROOT': 'public_html'},
        'DivumWXHP10': {'enable': 'true', 'host': host, 'interval': '5', 'site_root': 'divumwx'}}
s = H.hp10_settings(conf)
check(s['image_path'] == os.path.join(tmp, 'public_html', 'divumwx', 'img', 'hp10.jpg')
      and s['interval'] == H.MIN_INTERVAL, 'settings: path in the web folder, interval at least 15 s')
check(H.hp10_settings({'DivumWXHP10': {'enable': 'false', 'host': host}}) is None
      and H.hp10_settings({'DivumWXHP10': {'enable': 'true', 'host': ''}}) is None
      and H.hp10_settings({}) is None, 'idle unless enabled with a host')

# The service: its thread fetches straight away and stops on shutDown
class Engine:
    def bind(self, *a, **k): pass
Cam.hits = 0
svc = H.HP10Service(Engine(), conf)
for _ in range(50):
    if os.path.exists(s['image_path']): break
    time.sleep(0.1)
check(os.path.exists(s['image_path']) and Cam.hits >= 1, 'service: first picture saved at start')
t0 = time.time(); svc.shutDown()
check(not svc._thread.is_alive() and time.time() - t0 < 3, 'service: stops promptly on shutDown')
idle = H.HP10Service(Engine(), {'DivumWXHP10': {'enable': 'false'}})
check(idle._thread is None, 'service: no thread when not enabled')

# --- the installer -------------------------------------------------------------
try:
    import install as I
except ImportError as e:
    print('installer checks skipped: needs WeeWX (%s)' % e)
    I = None
if I:
    class Printer:
        def __init__(self): self.lines = []
        def out(self, m, level=0): self.lines.append(m)
    N = I.normalise_hp10_host
    check(N('192.168.1.50') == '192.168.1.50' and N(' http://192.168.1.50/capture ') == '192.168.1.50'
          and N('10.0.0.7:8080') == '10.0.0.7:8080' and N('wittcam.local') == 'wittcam.local',
          'installer accepts IPs, a pasted URL, host:port and names')
    check(all(N(x) is None for x in ('', '192.168.1', '192.168.1.300', '0.0.0.0', 'abc def',
                                     '10.0.0.7:99999', '224.0.0.1')),
          'installer rejects non-addresses')

    check('user.divumwx_hp10.HP10Service' in I.DIVUMWX_DATA_SERVICES, 'service registered by the installer')

    def base_cfg(cards=('cardWebcam',)):
        return {'StdReport': {'HTML_ROOT': '/var/www/html/divumwx'},
                'DivumWXCards': {'enabled_cards': list(cards), 'webcam_image': 'img/picam.jpg'},
                'Timelapse': {'source_image': 'img/picam.jpg', 'site_root': ''}}

    def run(cfg, yes, answers, tester=None):
        asked = {'yes': 0, 'host': 0}
        def ask_yes(q): asked['yes'] += 1; return yes
        it = iter(answers)
        def ask_host(q): asked['host'] += 1; return next(it, '')
        pr = Printer()
        r = I.ask_hp10_once(cfg, ask_yes, ask_host, pr, '', tester=tester)
        return r, asked, pr

    cfg = base_cfg(cards=('cardBarometer',))
    r, asked, _ = run(cfg, True, ['192.168.1.50'])
    check(r is None and asked['yes'] == 0 and 'DivumWXHP10' not in cfg, 'no webcam card: not asked')

    cfg = base_cfg()
    r, asked, _ = run(cfg, False, [])
    check(r is None and cfg['DivumWXHP10'] == {'enable': 'false'} and asked['host'] == 0
          and cfg['DivumWXCards']['webcam_image'] == 'img/picam.jpg', 'no: recorded, webcam left alone')
    r, asked, _ = run(cfg, True, ['192.168.1.50'])
    check(asked['yes'] == 0, 'asked only once')

    cfg = base_cfg()
    r, asked, pr = run(cfg, True, ['192.168.1.300', 'http://192.168.1.50/capture'],
                       tester=lambda h: (True, 123456))
    hc = cfg['DivumWXHP10']
    check(r == '192.168.1.50' and asked['host'] == 2 and any("isn't an IP" in l for l in pr.lines),
          'a mistyped address is asked again')
    check(hc['enable'] == 'true' and hc['host'] == '192.168.1.50' and hc['image'] == 'img/hp10.jpg'
          and hc['interval'] == '60' and hc['site_root'] == '', '[DivumWXHP10] written')
    check(cfg['DivumWXCards']['webcam_image'] == 'img/hp10.jpg'
          and cfg['Timelapse']['source_image'] == 'img/hp10.jpg',
          'HP10 is webcam 1 and the timelapse source')
    check(any('123456 bytes' in l for l in pr.lines), 'camera test result reported')

    cfg = base_cfg()
    r, _, pr = run(cfg, True, ['192.168.1.51'], tester=lambda h: (False, 'timed out'))
    check(r == '192.168.1.51' and cfg['DivumWXHP10']['enable'] == 'true'
          and any('WARNING' in l and 'timed out' in l for l in pr.lines),
          "camera not answering: set up anyway, with a warning")

    cfg = base_cfg()
    r, _, pr = run(cfg, True, [''])
    check(r is None and cfg['DivumWXHP10']['enable'] == 'false'
          and cfg['DivumWXCards']['webcam_image'] == 'img/picam.jpg', 'blank address: skipped')

    # The installer's own camera test, against the fake HP10
    ok, n = I.test_hp10_camera(host)
    check(ok and n == len(JPEG), "installer's camera test gets the picture")
    Cam.body = b'nope' * 400
    check(I.test_hp10_camera(host)[0] is False, "installer's camera test: not a JPEG")
    Cam.body = JPEG

    # First install: webcam questions don't ask for webcam 1's image path
    cfg = {'DivumWXCards': {'enabled_cards': ['cardWebcam'], 'webcam_image': 'img/hp10.jpg'},
           'DivumWXHP10': {'enable': 'true', 'host': '192.168.1.50'}}
    questions = []
    def prompt(q, d, o):
        questions.append(q)
        return '1' if q.startswith('How many') else (d if d is not None else '')
    I.ask_webcams_once(cfg, prompt, None)
    check(not any('Webcam 1 image path' in q for q in questions)
          and cfg['DivumWXCards']['webcam_image'] == 'img/hp10.jpg',
          "webcam questions: webcam 1's image is the HP10's, not asked")

    import divumwx_uninstall_helper as U
    check('DivumWXHP10' in U.DIVUMWX_OWNED_TOP_LEVEL_SECTIONS, 'uninstall removes [DivumWXHP10]')

srv.shutdown(); shutil.rmtree(tmp)
print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
