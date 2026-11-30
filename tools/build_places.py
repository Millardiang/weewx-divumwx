#!/usr/bin/env python3
"""Build bin/user/divumwx_places.tsv.gz, the place names drawn on the radar
maps (in the browser's own font, in place of CARTO's image labels).

Source: GeoNames (geonames.org), CC BY 4.0, places of 1000 people or more
(cities1000), from either GeoNames' own cities1000.txt
(download.geonames.org/export/dump/cities1000.zip) or the cities1000.json
in the Python package geonamescache (its data/ folder):

    python3 tools/build_places.py <cities1000.txt or cities1000.json> [MIN_POPULATION]

Output: one place per line, tab-separated: name, latitude, longitude,
population; largest first. divumwx_librewxr.py reads it and writes the
places near the station to jsondata/places.json.
"""
import gzip
import json
import os
import sys


def read_places(path):
    if path.endswith('.json'):
        data = json.load(open(path, encoding='utf-8'))
        for c in (data.values() if isinstance(data, dict) else data):
            yield str(c.get('name') or ''), float(c['latitude']), float(c['longitude']), int(c.get('population') or 0)
    else:   # GeoNames dump: name is column 2, lat 5, lon 6, population 15
        with open(path, encoding='utf-8') as fh:
            for line in fh:
                f = line.rstrip('\n').split('\t')
                if len(f) > 14:
                    yield f[1], float(f[4]), float(f[5]), int(f[14] or 0)


def main():
    src = sys.argv[1]
    min_pop = int(sys.argv[2]) if len(sys.argv) > 2 else 2000
    rows = sorted(((pop, name.replace('\t', ' ').strip(), la, lo)
                   for name, la, lo, pop in read_places(src) if pop >= min_pop and name.strip()),
                  key=lambda r: -r[0])
    dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bin', 'user', 'divumwx_places.tsv.gz')
    text = '# GeoNames (geonames.org), CC BY 4.0: name, lat, lon, population\n' + \
        ''.join('%s\t%.3f\t%.3f\t%d\n' % (n, la, lo, p) for p, n, la, lo in rows)
    with gzip.open(dst, 'wb', compresslevel=9) as fh:
        fh.write(text.encode('utf-8'))
    print(os.path.normpath(dst), len(rows), 'places,', os.path.getsize(dst), 'bytes')


if __name__ == '__main__':
    main()
