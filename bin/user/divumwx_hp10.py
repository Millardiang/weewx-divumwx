"""
##############################################################################################
# divumwx_hp10.py version 1.0.0
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################

Ecowitt WittCam HP10 for DivumWX's webcam card.

The HP10 gives its picture on the local network at http://<camera-ip>/capture
(a JPEG). Visitors' browsers can't reach a camera on the station's LAN, so
this service fetches the picture on the station and saves it in the DivumWX
web folder, where the webcam card, the timelapse and modalWebcam.html read it
like any other webcam image. With the HP10 chosen in the installer, it is
webcam 1 (cardWebcam) and the timelapse's source image.

Settings, in weewx.conf (written by the installer):

    [DivumWXHP10]
        enable = true                # false: the service stays idle
        host = 192.168.1.50          # the camera's local IP address (or name[:port])
        image = img/hp10.jpg         # where the picture is saved, in the DivumWX web folder
        interval = 60                # seconds between fetches (minimum 15)
        timeout = 20                 # seconds to wait for the camera
        site_root = divumwx          # the DivumWX web folder, under HTML_ROOT

The picture is written to a temporary file and moved into place, so the card
never reads half a file. Anything that isn't a JPEG (an error page, an empty
answer) is ignored and the last good picture stays. Test from the command line:

    python3 divumwx_hp10.py --host 192.168.1.50 --out /tmp/hp10.jpg
"""

import logging
import os
import threading
import time
import urllib.error
import urllib.request

try:
    from weewx.engine import StdService
except ImportError:                       # command-line test without WeeWX
    StdService = object

log = logging.getLogger(__name__)

HP10_VERSION = '1.0.0'
DEFAULT_IMAGE = 'img/hp10.jpg'
DEFAULT_INTERVAL = 60
MIN_INTERVAL = 15
DEFAULT_TIMEOUT = 20
MIN_JPEG_BYTES = 1024
# After this many failures in a row, only every Nth failure is logged.
LOG_EVERY_N_FAILURES = 30


def to_bool(value):
    return str(value).strip().lower() in ('1', 'true', 'yes', 'on')


def to_int(value, default):
    try:
        return int(float(str(value).strip()))
    except (TypeError, ValueError):
        return default


def normalise_host(host):
    """'http://192.168.1.50/capture/' -> '192.168.1.50'. Keeps a :port."""
    host = str(host or '').strip()
    for prefix in ('http://', 'https://'):
        if host.lower().startswith(prefix):
            host = host[len(prefix):]
    host = host.split('/', 1)[0].strip()
    return host


def capture_url(host):
    return 'http://%s/capture' % normalise_host(host)


def is_jpeg(data):
    """A whole JPEG: starts FF D8, ends FF D9 (allowing trailing padding)."""
    return (bool(data) and len(data) >= MIN_JPEG_BYTES and data[:2] == b'\xff\xd8'
            and b'\xff\xd9' in data[-64:])


def fetch_capture(host, timeout=DEFAULT_TIMEOUT, opener=None):
    """Returns the HP10's current picture (JPEG bytes). Raises on failure."""
    url = capture_url(host)
    req = urllib.request.Request(url, headers={'User-Agent': 'DivumWX-HP10/%s' % HP10_VERSION})
    open_ = opener or urllib.request.urlopen
    with open_(req, timeout=timeout) as resp:
        data = resp.read()
    if not is_jpeg(data):
        raise ValueError('the camera answered, but not with a JPEG picture (%d bytes)' % len(data or b''))
    return data


def save_atomic(path, data):
    """Writes data to path via a temporary file in the same folder."""
    folder = os.path.dirname(path)
    if folder and not os.path.isdir(folder):
        os.makedirs(folder, exist_ok=True)
    tmp = '%s.tmp-%d' % (path, os.getpid())
    with open(tmp, 'wb') as fh:
        fh.write(data)
    os.chmod(tmp, 0o644)
    os.replace(tmp, path)


def hp10_settings(config_dict):
    """The [DivumWXHP10] settings, resolved. None when it isn't enabled or
    has no host."""
    hc = config_dict.get('DivumWXHP10', {}) or {}
    if not to_bool(hc.get('enable', False)):
        return None
    host = normalise_host(hc.get('host', ''))
    if not host:
        return None
    html_root = config_dict.get('StdReport', {}).get('HTML_ROOT', 'public_html')
    weewx_root = config_dict.get('WEEWX_ROOT', '.')
    if not os.path.isabs(html_root):
        html_root = os.path.join(weewx_root, html_root)
    site_root = str(hc.get('site_root', 'divumwx')).strip()
    site = os.path.join(html_root, site_root) if site_root else html_root
    image = str(hc.get('image', DEFAULT_IMAGE)).strip() or DEFAULT_IMAGE
    return {
        'host': host,
        'image_path': os.path.join(site, image),
        'interval': max(MIN_INTERVAL, to_int(hc.get('interval'), DEFAULT_INTERVAL)),
        'timeout': max(2, to_int(hc.get('timeout'), DEFAULT_TIMEOUT)),
    }


class HP10Fetcher(object):
    """One fetch-and-save at a time, with quiet logging of repeated failures."""

    def __init__(self, host, image_path, timeout=DEFAULT_TIMEOUT, opener=None):
        self.host = host
        self.image_path = image_path
        self.timeout = timeout
        self.opener = opener
        self.failures = 0
        self.last_ok = None

    def run_once(self):
        try:
            data = fetch_capture(self.host, self.timeout, self.opener)
            save_atomic(self.image_path, data)
        except (urllib.error.URLError, OSError, ValueError) as e:
            self.failures += 1
            reason = getattr(e, 'reason', None) or e
            if self.failures <= 3 or self.failures % LOG_EVERY_N_FAILURES == 0:
                log.warning("HP10 %s: couldn't get a picture from %s (%s); failure %d in a row, "
                            "the card keeps the last picture"
                            % (HP10_VERSION, capture_url(self.host), reason, self.failures))
            return False
        if self.failures:
            log.info("HP10 %s: pictures from %s again after %d failure(s)"
                     % (HP10_VERSION, capture_url(self.host), self.failures))
        elif self.last_ok is None:
            log.info("HP10 %s: first picture from %s saved to %s (%d bytes)"
                     % (HP10_VERSION, capture_url(self.host), self.image_path, len(data)))
        self.failures = 0
        self.last_ok = time.time()
        return True


class HP10Service(StdService):
    """Fetches the HP10's picture every [DivumWXHP10] interval seconds, in a
    thread of its own so a slow camera never holds up WeeWX."""

    def __init__(self, engine, config_dict):
        super(HP10Service, self).__init__(engine, config_dict)
        self._stop = threading.Event()
        self._thread = None
        s = hp10_settings(config_dict)
        if s is None:
            log.info("HP10 %s: not used (set [DivumWXHP10] enable = true and host)" % HP10_VERSION)
            return
        self.interval = s['interval']
        self.fetcher = HP10Fetcher(s['host'], s['image_path'], s['timeout'])
        log.info("HP10 %s: fetching %s every %d s into %s"
                 % (HP10_VERSION, capture_url(s['host']), self.interval, s['image_path']))
        self._thread = threading.Thread(target=self._run, name='DivumWX-HP10', daemon=True)
        self._thread.start()

    def _run(self):
        while not self._stop.is_set():
            started = time.time()
            try:
                self.fetcher.run_once()
            except Exception as e:          # never let the thread die
                log.error("HP10 %s: unexpected error: %s" % (HP10_VERSION, e))
            self._stop.wait(max(1.0, self.interval - (time.time() - started)))

    def shutDown(self):
        self._stop.set()
        if self._thread is not None:
            self._thread.join(timeout=5)


if __name__ == '__main__':
    import argparse
    import sys
    p = argparse.ArgumentParser(description='Fetch one picture from an Ecowitt WittCam HP10.')
    p.add_argument('--host', required=True, help="the camera's local IP address")
    p.add_argument('--out', default='hp10.jpg', help='where to save it')
    p.add_argument('--timeout', type=int, default=DEFAULT_TIMEOUT)
    a = p.parse_args()
    try:
        data = fetch_capture(a.host, a.timeout)
        save_atomic(a.out, data)
    except Exception as e:
        print("Couldn't get a picture from %s: %s" % (capture_url(a.host), e))
        sys.exit(1)
    print("Saved %d bytes from %s to %s" % (len(data), capture_url(a.host), a.out))
