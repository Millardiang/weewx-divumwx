#!/usr/bin/env python3
"""Build divumwx/js/borders.json, the coastlines and country borders drawn
over the radar maps (modalLibreRadar.html, the radar card).

Source: Natural Earth (naturalearthdata.com), public domain:
  ne_10m_coastline, ne_10m_admin_0_boundary_lines_land,
  ne_10m_admin_0_boundary_lines_map_units (England/Scotland/Wales/...)
from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson

Usage: python3 tools/build_borders.py <folder with the .geojson files> [out]

Each line is simplified (Douglas-Peucker, EPS degrees), snapped to a
1/Q degree grid and stored as integers: the first point absolute, then
differences, as [lon, lat, dlon, dlat, ...]. Lines shorter than MIN_LEN
degrees (small islands), and lines wholly south of 60S or north of 75N,
are dropped.
"""
import json, math, os, sys

Q = 100          # grid: 0.01 degree (about 1.1 km)
EPS = 0.01      # simplification tolerance, degrees
MIN_LEN = 0.1    # drop lines shorter than this, degrees (small islands)

def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts); keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]; bx, by = pts[b]
        dx, dy = bx - ax, by - ay; n = math.hypot(dx, dy)
        best, bi = -1.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            d = math.hypot(px - ax, py - ay) if n == 0 else abs(dy * px - dx * py + bx * ay - by * ax) / n
            if d > best:
                best, bi = d, i
        if best > eps:
            keep[bi] = True
            stack += [(a, bi), (bi, b)]
    return [p for p, k in zip(pts, keep) if k]

def lines(path):
    for f in json.load(open(path, encoding='utf-8'))['features']:
        g = f['geometry']
        if not g:
            continue
        parts = [g['coordinates']] if g['type'] == 'LineString' else g['coordinates'] if g['type'] == 'MultiLineString' else []
        for p in parts:
            yield [(float(x), float(y)) for x, y, *_ in p]

def encode(path):
    out = []
    for pts in lines(path):
        if all(y < -60 or y > 75 for x, y in pts):    # Antarctica, the high Arctic
            continue
        if sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])) < MIN_LEN:
            continue
        q = []
        for x, y in rdp(pts, EPS):
            p = (round(x * Q), round(y * Q))
            if not q or p != q[-1]:
                q.append(p)
        if len(q) < 2:
            continue
        flat = [q[0][0], q[0][1]]
        for a, b in zip(q, q[1:]):
            flat += [b[0] - a[0], b[1] - a[1]]
        out.append(flat)
    return out

def main():
    src = sys.argv[1]
    dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'divumwx', 'js', 'borders.json')
    doc = {
        'about': 'Natural Earth 1:10m coastlines and country borders (public domain), simplified for DivumWX; tools/build_borders.py',
        'q': Q,
        'coast': encode(os.path.join(src, 'ne_10m_coastline.geojson')),
        'border': encode(os.path.join(src, 'ne_10m_admin_0_boundary_lines_land.geojson')),
        'unit': encode(os.path.join(src, 'ne_10m_admin_0_boundary_lines_map_units.geojson')),
    }
    with open(dst, 'w', encoding='utf-8') as fh:
        json.dump(doc, fh, separators=(',', ':'))
    print(dst, os.path.getsize(dst), 'bytes;', {k: len(v) for k, v in doc.items() if isinstance(v, list)})

if __name__ == '__main__':
    main()
