"""
##############################################################################################
# divumwx_librewxr.py version 1.6.0
#  Copyright (C) 2026 Ian Millard, Sean Balfour
#  GPLv3
##############################################################################################
Radar nowcast for DivumWX from LibreWXR: rain (or snow) at the station now and
over the next hour, for the radar card's minimal mode, written to
jsondata/radar.json.

LibreWXR (https://github.com/JoshuaKimsey/LibreWXR) is a self-hostable radar
tile server by Joshua Kimsey, licensed AGPL-3.0-or-later, compatible with the
Rain Viewer v2 API. This module only calls its API (the public server
api.librewxr.net, CC BY 4.0, or your own); no LibreWXR code is included.
Radar data comes from national services and others (EUMETNET OPERA, NOAA
MRMS and RRQPE, MSC, JMA, DPC and more, depending on where the station is);
the dashboard credits LibreWXR and its sources wherever the radar is shown.

LibreWXRService runs on its own thread. Every poll_interval seconds it reads
LibreWXR's frame list (weather-maps.json); when there is a new radar frame it
reads small radar images centred on the station, one per frame: the last hour
of radar and LibreWXR's nowcast for the next hour. Past frames never change,
so each is read once. It uses colour scheme 0, Rain Viewer's documented raw
format: dBZ = (red & 127) - 32, the top bit marking snow, transparent = none.
Rain rate is estimated from dBZ with Marshall-Palmer (Z = 200 R^1.6).

Needs Pillow (PIL), which WeeWX itself uses for its plots.

It also writes jsondata/places.json once a day: the towns within 700 km of
the station (GeoNames, geonames.org, CC BY 4.0, places of 2000 people or
more, from divumwx_places.tsv.gz beside this file, built by
tools/build_places.py), which the radar maps draw as their place names.

And jsondata/wind.json once an hour: Open-Meteo's 10 m wind on a 13 x 13
grid round the station (open-meteo.com, CC BY 4.0), for the larger map's
Wind layer, so visitors' browsers make no Open-Meteo calls of their own.
Open-Meteo's free allowance (10000 calls a day, 5000 an hour, 600 a minute)
is counted per internet address, each grid point a call: 169 an hour here.
radar.json carries the last fetch's status (wind_model), shown in the map's
wind key when the wind is missing.

[DivumWXRadar]
    enable = false               # true: write radar.json (the radar card uses LibreWXR)
    server = https://api.librewxr.net   # or your own LibreWXR, e.g. http://localhost:8080
    poll_interval = 300          # seconds between checks for a new frame (LibreWXR adds one every 10 min)
    rain_dbz = 15                # this strong or more at the station counts as rain (15 dBZ ~ 0.3 mm/h)
    colour_scheme = 2            # the radar map's colours: LibreWXR scheme 0-14 (2 Universal Blue)
    carto_key =                  # optional: a free CARTO basemaps key (carto.com/basemaps/apikey)
                                 # for CARTO's dark/light base map; empty: OpenStreetMap's map.
                                 # The key goes to visitors' browsers in the map's tile addresses.
    map_brightness = 1           # the base map's brightness (Windy-style slate map); the larger
                                 # map's Map slider overrides it in that visitor's browser
    timeout = 20                 # seconds per request
    site_root = divumwx          # DivumWX site folder below HTML_ROOT ('' if HTML_ROOT is it)
    json_file = jsondata/radar.json
    wind_model = true            # fetch the larger map's wind (Open-Meteo) here, into wind.json
    wind_model_every = 3600      # seconds between fetches (minimum 900); each costs wind_model_grid^2
    wind_model_grid = 13         #   of Open-Meteo's 10000 free calls a day: 13 -> 169, ~4000 a day
    wind_model_km = 900          # the grid reaches this far from the station each way

Test without WeeWX (prints the radar.json document):
    python3 divumwx_librewxr.py --lat 51.94 --lon -0.987 [--server URL]
    python3 divumwx_librewxr.py --lat 51.94 --lon -0.987 --wind     # test the wind fetch (Open-Meteo)
"""
import gzip
import io
import json
import logging
import math
import os
import threading
import time
import urllib.error
import urllib.request

try:
    import weewx
    from weewx.engine import StdService
except ImportError:  # running standalone
    weewx = None
    StdService = object

log = logging.getLogger(__name__)

VERSION = "1.6.0"
USER_AGENT = "DivumWX-radar/%s (WeeWX weather station; https://github.com/Millardiang/weewx-divumwx3-beta)" % VERSION
DEFAULT_SERVER = "https://api.librewxr.net"
ZOOM = 7                 # station-centred images ~190 km across at mid latitudes
SIZE = 256
STATION_BOX = 1          # station value: strongest echo within +-1 px (~2 km at z7, 52 deg N)
PAST_FRAMES = 7          # the last hour of radar: the latest frame and six before it
MAX_STALE_S = 1800       # keep showing the last good reading for this long if LibreWXR can't be reached

CREDITS = [
    {"name": "LibreWXR", "by": "Joshua Kimsey", "url": "https://github.com/JoshuaKimsey/LibreWXR",
     "licence": "AGPL-3.0-or-later; public server api.librewxr.net CC BY 4.0"},
]


# ----------------------------------------------------------------------------- decoding

def pixel_dbz(r, a):
    """(dBZ, snow) for one scheme-0 pixel, or (None, False) where there is no echo."""
    if not a or not (r & 127):
        return None, False
    return (r & 127) - 32, bool(r & 128)


def rain_rate(dbz):
    """Rain rate in mm/h from reflectivity, Marshall-Palmer (Z = 200 R^1.6).
    For snow it is a rough liquid-equivalent only."""
    if dbz is None:
        return 0.0
    return (10 ** (dbz / 10.0) / 200.0) ** (1 / 1.6)


def km_per_px(lat, zoom=ZOOM):
    return 156543.03392 * math.cos(math.radians(lat)) / (2 ** zoom) / 1000.0


COMPASS = ("N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
           "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW")


def read_image(png):
    """RGBA bytes of a SIZE x SIZE PNG, as (width, height, bytes)."""
    from PIL import Image          # imported here so the module loads without Pillow
    im = Image.open(io.BytesIO(png)).convert("RGBA")
    return im.width, im.height, im.tobytes()


def station_value(img):
    """{dbz, snow} at the image centre (the station): the strongest echo in the box."""
    w, h, d = img
    cx, cy = w // 2, h // 2
    best, snow = None, False
    for y in range(cy - STATION_BOX, cy + STATION_BOX + 1):
        for x in range(cx - STATION_BOX, cx + STATION_BOX + 1):
            i = (y * w + x) * 4
            dbz, s = pixel_dbz(d[i], d[i + 3])
            if dbz is not None and (best is None or dbz > best):
                best, snow = dbz, s
    return {"dbz": best, "snow": snow}


def nearest_echo(img, lat, min_dbz):
    """The nearest echo of min_dbz or more in a station-centred image:
    {km, bearing, dir, dbz}, or None."""
    w, h, d = img
    cx, cy = w // 2, h // 2
    kpp = km_per_px(lat)
    best = None
    for y in range(h):
        row = y * w * 4
        for x in range(w):
            i = row + x * 4
            dbz, _ = pixel_dbz(d[i], d[i + 3])
            if dbz is None or dbz < min_dbz:
                continue
            r2 = (x - cx) ** 2 + (y - cy) ** 2
            if best is None or r2 < best[0]:
                best = (r2, x, y, dbz)
    if best is None:
        return None
    _, x, y, dbz = best
    dx, dy = (x - cx) * kpp, (cy - y) * kpp
    bearing = (math.degrees(math.atan2(dx, dy)) + 360) % 360
    return {"km": round(math.hypot(dx, dy), 1), "bearing": round(bearing),
            "dir": COMPASS[int((bearing + 11.25) // 22.5) % 16], "dbz": dbz}


# ----------------------------------------------------------------------------- the document

def summarise(frames, rain_dbz, now_frame_time):
    """What the card shows, from [{time, kind, dbz, snow}] (oldest first;
    kind 'past' or 'nowcast'). Times are Unix seconds.
      raining: the latest radar frame has rain_dbz or more at the station
      start:   if dry now, the first nowcast frame with rain {time, snow}
      end:     if raining now, the first nowcast frame without {time}
      peak:    the strongest frame from now on {time, dbz, rate, snow}"""
    now = [f for f in frames if f["kind"] == "past" and f["time"] == now_frame_time]
    ahead = [f for f in frames if f["kind"] == "nowcast" and f["time"] > now_frame_time]
    wet = lambda f: f["dbz"] is not None and f["dbz"] >= rain_dbz
    raining = bool(now) and wet(now[0])
    start = end = None
    if raining:
        end = next(({"time": f["time"]} for f in ahead if not wet(f)), None)
    else:
        start = next(({"time": f["time"], "snow": f["snow"]} for f in ahead if wet(f)), None)
    peak = None
    for f in now + ahead:
        if wet(f) and (peak is None or f["dbz"] > peak["dbz"]):
            peak = {"time": f["time"], "dbz": f["dbz"], "rate": round(rain_rate(f["dbz"]), 1), "snow": f["snow"]}
    return {"raining": raining, "start": start, "end": end, "peak": peak}


def radar_document(frames, now_frame_time, nearest, rain_dbz, server, error=None, generated=None, colour_scheme=2,
                   carto_key="", map_opts=None):
    for f in frames:
        f["rate"] = round(rain_rate(f["dbz"]), 2) if f["dbz"] is not None else 0
    doc = {
        "version": VERSION,
        "generated": int(generated if generated is not None else time.time()),
        "server": server,
        "colour_scheme": colour_scheme,     # for the radar map in the browser
        "carto_key": carto_key,             # base map: CARTO with this key, else OpenStreetMap
        "error": error,
        "threshold_dbz": rain_dbz,
        "frame_time": now_frame_time,
        "frames": frames,
        "nearest": nearest,
        "credits": CREDITS,
    }
    doc.update(map_opts or {})
    doc.update(summarise(frames, rain_dbz, now_frame_time) if frames else
               {"raining": False, "start": None, "end": None, "peak": None})
    return doc


# ----------------------------------------------------------------------------- downloading

def fetch(url, timeout):
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


class Radar:
    """Reads LibreWXR for one station and keeps the past frames it has read."""

    def __init__(self, server, lat, lon, rain_dbz=15, timeout=20, fetcher=fetch, colour_scheme=2, carto_key="",
                 map_opts=None):
        self.server = server.rstrip("/")
        self.map_opts = map_opts or {}
        self.colour_scheme = colour_scheme
        self.carto_key = carto_key
        self.lat, self.lon = float(lat), float(lon)
        self.rain_dbz = rain_dbz
        self.timeout = timeout
        self.fetch = fetcher
        self.past = {}            # frame time -> {dbz, snow}
        self.last_frame = None    # newest past frame time read
        self.last_doc = None
        self.last_good = 0

    def tile_url(self, host, path):
        return "%s%s/%d/%d/%.4f/%.4f/0/0_1.png" % (host, path, SIZE, ZOOM, self.lat, self.lon)

    def update(self, now=None):
        """Read any new frames; returns the radar.json document."""
        now = time.time() if now is None else now
        try:
            maps = json.loads(self.fetch(self.server + "/public/weather-maps.json", self.timeout))
            host = (maps.get("host") or self.server).rstrip("/")
            radar = maps.get("radar") or {}
            past = sorted(radar.get("past") or [], key=lambda f: f["time"])[-PAST_FRAMES:]
            nowcast = sorted(radar.get("nowcast") or [], key=lambda f: f["time"])
            if not past:
                raise ValueError("no radar frames in weather-maps.json")
            newest = past[-1]["time"]
            if newest == self.last_frame and self.last_doc is not None:
                return self.last_doc                    # nothing new: no images read
            frames, nearest = [], None
            for f in past:
                if f["time"] not in self.past or f["time"] == newest:
                    img = read_image(self.fetch(self.tile_url(host, f["path"]), self.timeout))
                    self.past[f["time"]] = station_value(img)
                    if f["time"] == newest:
                        nearest = nearest_echo(img, self.lat, self.rain_dbz)
                frames.append(dict(time=f["time"], kind="past", **self.past[f["time"]]))
            for t in list(self.past):
                if t < past[0]["time"]:
                    del self.past[t]
            for f in nowcast:
                img = read_image(self.fetch(self.tile_url(host, f["path"]), self.timeout))
                frames.append(dict(time=f["time"], kind="nowcast", **station_value(img)))
            self.last_frame = newest
            self.last_good = now
            self.last_doc = radar_document(frames, newest, nearest, self.rain_dbz, self.server, generated=now,
                                           colour_scheme=self.colour_scheme, carto_key=self.carto_key,
                                     map_opts=self.map_opts)
            return self.last_doc
        except Exception as e:
            why = describe_error(e)
            log.warning("radar: LibreWXR update failed: %s", why)
            if self.last_doc is not None and now - self.last_good < MAX_STALE_S:
                doc = dict(self.last_doc, error=why)    # last good reading, still recent
            else:
                doc = radar_document([], None, None, self.rain_dbz, self.server, error=why, generated=now,
                                     colour_scheme=self.colour_scheme, carto_key=self.carto_key,
                                     map_opts=self.map_opts)
            return doc


def describe_error(e, who="LibreWXR"):
    """A failure in a few words: "<who> answered HTTP 429: Daily API request
    limit exceeded..." (the server's own reason, from its JSON reply), a
    network reason, or the exception's text."""
    if isinstance(e, ImportError):
        return "Pillow (PIL) is not installed: pip install Pillow"
    code = getattr(e, "code", None)
    if code:
        why = ""
        try:
            body = e.read().decode("utf-8", "replace")
            try:
                why = str(json.loads(body).get("reason") or "")
            except ValueError:
                why = body.strip()[:160]
        except Exception:
            pass
        return "%s answered HTTP %s%s" % (who, code, ": " + why if why else "")
    reason = getattr(e, "reason", None)
    return str(reason if reason is not None else e)


# ----------------------------------------------------------------------------- the model's wind

OM_URL = "https://api.open-meteo.com/v1/forecast"
WIND_MODEL_EVERY_S = 3600     # Open-Meteo suggests hourly; its model updates about that often
WIND_MODEL_RETRY_S = 900      # after a failure other than a usage limit
WIND_GRID = 13                # points a side: 169 calls a fetch, ~4000 a day (free limit 10000)
WIND_KM = 900                 # the grid reaches this far from the station each way
OM_CREDIT = "Open-Meteo (open-meteo.com), CC BY 4.0"


def retry_after(why):
    """Seconds to wait after a failed Open-Meteo fetch: its daily limit
    lasts the day, its hourly limit the hour; anything else a quarter hour."""
    w = why.lower()
    if "daily" in w:
        return 3 * 3600
    if "hourly" in w:
        return 3600
    return WIND_MODEL_RETRY_S


def wind_box(lat, lon, km=WIND_KM):
    """(S, N, W, E) of the grid round the station."""
    dlat = km / 111.2
    dlon = km / (111.2 * max(0.2, math.cos(math.radians(lat))))
    return (max(-85.0, lat - dlat), min(85.0, lat + dlat), lon - dlon, lon + dlon)


def wind_document(lat, lon, km=WIND_KM, n=WIND_GRID, timeout=20, fetcher=None, now=None):
    """wind.json: Open-Meteo's 10 m wind on an n x n grid round the station,
    as [u, v] in m/s (u east, v north), rows south to north, west to east.
    One request; Open-Meteo counts each point as a call."""
    fetcher = fetcher or fetch
    S, N, W, E = wind_box(lat, lon, km)
    lats, lons = [], []
    for j in range(n):
        for i in range(n):
            lats.append("%.3f" % (S + (N - S) * j / (n - 1)))
            lons.append("%.3f" % (W + (E - W) * i / (n - 1)))
    url = "%s?latitude=%s&longitude=%s&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=ms" % (
        OM_URL, ",".join(lats), ",".join(lons))
    data = json.loads(fetcher(url, timeout))
    pts = data if isinstance(data, list) else [data]
    if len(pts) != n * n:
        raise ValueError("Open-Meteo gave %d points, not %d" % (len(pts), n * n))
    uv, when = [], None
    for p in pts:
        c = p.get("current") or {}
        sp, d = float(c.get("wind_speed_10m") or 0), math.radians(float(c.get("wind_direction_10m") or 0))
        uv.append([round(-sp * math.sin(d), 2), round(-sp * math.cos(d), 2)])
        when = when or c.get("time")
    return {"generated": int(now if now is not None else time.time()), "model_time": when, "source": OM_CREDIT,
            "S": round(S, 3), "N": round(N, 3), "W": round(W, 3), "E": round(E, 3), "n": n, "uv": uv}


# ----------------------------------------------------------------------------- the service

def to_bool(value):
    return str(value).strip().lower() in ("1", "true", "yes", "on")


# ----------------------------------------------------------------------------- place names

PLACES_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "divumwx_places.tsv.gz")
PLACES_KM = 700           # towns this near the station
PLACES_MAX = 6000         # the largest first
# (up to km from the station, smallest population): every town near the
# station, only the larger ones farther out, where the maps are zoomed out
PLACES_RINGS = ((150, 0), (350, 5000), (10 ** 9, 15000))
PLACES_EVERY_S = 86400
PLACES_CREDIT = "GeoNames (geonames.org), CC BY 4.0"


def places_near(lat, lon, km=PLACES_KM, path=PLACES_FILE, limit=PLACES_MAX):
    """[[name, lat, lon, population], ...] within km of lat/lon, largest first:
    all of them within 150 km, 5000+ people to 350 km, 15000+ beyond."""
    dlat = km / 111.2
    dlon = km / (111.2 * max(0.15, math.cos(math.radians(lat))))
    out = []
    with gzip.open(path, "rt", encoding="utf-8") as fh:
        for line in fh:
            if line.startswith("#"):
                continue
            f = line.rstrip("\n").split("\t")
            if len(f) != 4:
                continue
            la, lo = float(f[1]), float(f[2])
            if abs(la - lat) > dlat or abs((lo - lon + 540) % 360 - 180) > dlon:
                continue
            pop = int(f[3])
            # everything near the station, only the larger towns farther out
            dx = math.radians((lo - lon + 540) % 360 - 180) * math.cos(math.radians((la + lat) / 2))
            d_km = 6371 * math.hypot(dx, math.radians(la - lat))
            if d_km > km or pop < next(p for r, p in PLACES_RINGS if d_km <= r):
                continue
            out.append([f[0], la, lo, pop])
            if len(out) >= limit:
                break
    return out


def places_document(lat, lon, path=PLACES_FILE, now=None):
    return {"generated": int(now if now is not None else time.time()), "lat": round(lat, 3), "lon": round(lon, 3),
            "km": PLACES_KM, "credit": PLACES_CREDIT, "places": places_near(lat, lon, path=path)}


class LibreWXRService(StdService):
    """Writes jsondata/radar.json for the DivumWX radar card."""

    def __init__(self, engine, config_dict):
        super().__init__(engine, config_dict)
        own = config_dict.get("DivumWXRadar", {})
        self.enabled = to_bool(own.get("enable", False))
        self._stop = threading.Event()
        if not self.enabled:
            log.debug("radar: [DivumWXRadar] enable is not true; not running")
            return
        html_root = config_dict.get("StdReport", {}).get("HTML_ROOT", "public_html")
        weewx_root = config_dict.get("WEEWX_ROOT", ".")
        if not os.path.isabs(html_root):
            html_root = os.path.join(weewx_root, html_root)
        site_root = str(own.get("site_root", "divumwx")).strip()
        site = os.path.join(html_root, site_root) if site_root else html_root
        self.json_file = os.path.join(site, own.get("json_file", "jsondata/radar.json"))
        self.places_file = os.path.join(os.path.dirname(self.json_file), "places.json")
        self.places_at = 0
        self.wind_file = os.path.join(os.path.dirname(self.json_file), "wind.json")
        self.wind_model = to_bool(own.get("wind_model", True))
        self.wind_next = 0
        self.wind_status = None        # the last fetch: in radar.json, shown in the map's wind key

        def num(key, default, lo):
            try:
                return max(lo, type(default)(own.get(key, default)))
            except (TypeError, ValueError):
                return default
        self.poll_interval = num("poll_interval", 300, 120)
        self.wind_every = num("wind_model_every", WIND_MODEL_EVERY_S, 900)
        self.wind_km = min(3000.0, num("wind_model_km", float(WIND_KM), 200.0))
        self.wind_grid = min(25, num("wind_model_grid", WIND_GRID, 5))
        self.radar = Radar(str(own.get("server", DEFAULT_SERVER)).strip() or DEFAULT_SERVER,
                           engine.stn_info.latitude_f, engine.stn_info.longitude_f,
                           rain_dbz=num("rain_dbz", 15, 0), timeout=num("timeout", 20, 5),
                           colour_scheme=min(255, num("colour_scheme", 2, 0)),
                           carto_key=str(own.get("carto_key", "") or "").strip(),
                           map_opts={"map_brightness": max(0.3, min(3.0, num("map_brightness", 1.0, 0.3)))})
        self._thread = threading.Thread(target=self._run, name="DivumWXRadar", daemon=True)
        self._thread.start()
        log.info("radar %s: LibreWXR %s, writing %s, checking every %ss",
                 VERSION, self.radar.server, self.json_file, self.poll_interval)

    def shutDown(self):
        self._stop.set()

    def _run(self):
        while not self._stop.is_set():
            self._places()
            self._model_wind()
            try:
                doc = dict(self.radar.update())
                if self.wind_model:
                    # the station fetches the larger map's wind: browsers wait for wind.json and
                    # never ask Open-Meteo themselves (they would share, and use up, its allowance)
                    doc["wind_model"] = self.wind_status or {"ok": None}
                write_json(self.json_file, doc)
            except Exception as e:  # never take WeeWX down
                log.exception("radar: update failed: %s", e)
            self._stop.wait(self.poll_interval)

    def _model_wind(self):
        """jsondata/wind.json, every wind_model_every seconds (and at start)."""
        now = time.time()
        if not self.wind_model or now < self.wind_next:
            return
        try:
            write_json(self.wind_file, wind_document(self.radar.lat, self.radar.lon, km=self.wind_km,
                                                     n=self.wind_grid, timeout=self.radar.timeout, now=now))
            self.wind_next = now + self.wind_every
            self.wind_status = {"ok": True, "at": int(now), "next": int(self.wind_next)}
        except Exception as e:
            why = describe_error(e, "Open-Meteo")
            self.wind_next = now + retry_after(why)
            self.wind_status = {"ok": False, "error": why, "at": int(now), "next": int(self.wind_next)}
            log.warning("radar: model wind from Open-Meteo not read (%s); trying again in %d min",
                        why, (self.wind_next - now) // 60)

    def _places(self):
        """jsondata/places.json, once a day (and at start)."""
        now = time.time()
        if now - self.places_at < PLACES_EVERY_S:
            return
        self.places_at = now
        try:
            write_json(self.places_file, places_document(self.radar.lat, self.radar.lon, now=now))
        except Exception as e:
            log.warning("radar: place names not written (%s): the maps use CARTO's labels", e)


def write_json(path, doc):
    try:
        import tempfile
        folder = os.path.dirname(path)
        os.makedirs(folder, exist_ok=True)
        fd, tmp = tempfile.mkstemp(prefix=".radar-", suffix=".tmp", dir=folder)
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(doc, fh, ensure_ascii=False)
        os.chmod(tmp, 0o644)   # readable by the web server, like the other jsondata files
        os.replace(tmp, path)
    except OSError as e:
        log.error("radar: cannot write %s: %s", path, e)


# ----------------------------------------------------------------------------- command line

if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description="Print the radar.json document DivumWX would write.")
    p.add_argument("--lat", type=float, required=True)
    p.add_argument("--lon", type=float, required=True)
    p.add_argument("--server", default=DEFAULT_SERVER)
    p.add_argument("--rain-dbz", type=float, default=15)
    p.add_argument("--places", action="store_true", help="print a summary of places.json instead")
    p.add_argument("--wind", action="store_true", help="fetch the map's wind from Open-Meteo, as the service does")
    args = p.parse_args()
    if args.wind:
        try:
            d = wind_document(args.lat, args.lon)
            sp = [math.hypot(u, v) for u, v in d["uv"]]
            print("Open-Meteo answered: %d points, model time %s, wind %.1f to %.1f m/s"
                  % (len(sp), d["model_time"], min(sp), max(sp)))
        except Exception as e:
            print("Open-Meteo did not answer: %s" % describe_error(e, "Open-Meteo"))
            raise SystemExit(1)
        raise SystemExit
    if args.places:
        d = places_document(args.lat, args.lon)
        print(len(d["places"]), "places;", ", ".join(x[0] for x in d["places"][:12]))
        raise SystemExit
    logging.basicConfig(level=logging.INFO)
    print(json.dumps(Radar(args.server, args.lat, args.lon, rain_dbz=args.rain_dbz).update(), indent=1))
