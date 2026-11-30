"""places.json for the radar maps: every town near the station, only the
larger ones farther out, largest first.   python3 tests/test_places.py"""
import gzip, os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bin', 'user'))
import divumwx_librewxr as R

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

rows = [('Bigtown', 51.5, -0.1, 900000), ('Village', 51.95, -0.98, 2100), ('Fartown', 54.0, -1.0, 40000),
        ('Farvillage', 54.0, -1.1, 3000), ('Midtown', 53.5, -1.0, 6000), ('Abroad', 40.0, -3.7, 3000000),
        ('Tab\tname', 51.9, -1.0, 2500)]
fd, path = tempfile.mkstemp(suffix='.tsv.gz'); os.close(fd)
with gzip.open(path, 'wt', encoding='utf-8') as fh:
    fh.write('# test\n')
    for n, la, lo, p in sorted(rows, key=lambda r: -r[3]):
        fh.write('%s\t%s\t%s\t%d\n' % (n, la, lo, p))
names = [x[0] for x in R.places_near(51.94, -0.987, path=path)]
check(names[:2] == ['Bigtown', 'Fartown'], 'largest first: %s' % names)
check('Village' in names and 'Midtown' in names, 'small towns near (all) and mid-distance (5000+) kept')
check('Farvillage' not in names and 'Abroad' not in names, 'small far towns and anything beyond 700 km dropped')
check('Tab' not in ''.join(names), 'malformed line skipped')
doc = R.places_document(51.94, -0.987, path=path, now=1000)
check(doc['credit'].startswith('GeoNames') and doc['generated'] == 1000 and doc['places'], 'document with credit')
real = R.places_near(51.94, -0.987)
check(len(real) > 1000 and any(x[0] == 'Steeple Claydon' for x in real), 'the shipped file: %d places, the station village included' % len(real))
os.remove(path)
print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
