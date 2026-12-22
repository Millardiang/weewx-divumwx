# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""The installer's dashboard copy keeps going past a file or folder it
can't write, and lists what failed.

Needs WeeWX (install.py imports weecfg):  python3 tests/test_install_frontend.py
"""
import os, sys, tempfile, shutil
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
try:
    import install as I
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

class Printer:
    def __init__(self): self.lines = []
    def out(self, msg, level=0): self.lines.append(msg)

def make_source(base):
    for rel in ('index.html', 'modalWindyRadar.html', 'css/a.css', 'js/d3.js', 'js/data.json',
                'js/maplib-1.0/maplib.js', 'js/maplib-1.0/images/marker.png', 'jsondata/x.json'):
        p = os.path.join(base, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
        open(p, 'w').write(rel)

tmp = tempfile.mkdtemp()
src, dst = os.path.join(tmp, 'src'), os.path.join(tmp, 'dst')
make_source(src)

# Everything writable: all copied, listed
pr = Printer()
got = I.copy_divumwx_frontend(src, dst, pr)
check(got is not None and len(got) == 8 and os.path.isfile(os.path.join(dst, 'js/maplib-1.0/images/marker.png')),
      'all 8 files copied, new folders made')

# A folder that can't be made and a file that can't be written
shutil.rmtree(dst)
real_makedirs, real_copy = os.makedirs, shutil.copy
def makedirs(path, exist_ok=False):
    if path.endswith('maplib-1.0'): raise PermissionError(13, 'Permission denied', path)
    return real_makedirs(path, exist_ok=exist_ok)
def copy(a, b):
    if b.endswith('d3.js'): raise PermissionError(13, 'Permission denied', b)
    return real_copy(a, b)
I.os.makedirs, I.shutil.copy = makedirs, copy
pr = Printer()
got = I.copy_divumwx_frontend(src, dst, pr)
I.os.makedirs, I.shutil.copy = real_makedirs, real_copy
check(got is None, 'a failure returns None (no pruning)')
check(os.path.isfile(os.path.join(dst, 'js/data.json')) and os.path.isfile(os.path.join(dst, 'jsondata/x.json'))
      and os.path.isfile(os.path.join(dst, 'modalWindyRadar.html')), 'every other file still copied')
text = '\n'.join(pr.lines)
check('js/maplib-1.0/' in text and 'js/d3.js' in text and 'sudo' in text, 'the failures are listed, with the fix')
check(not os.path.exists(os.path.join(dst, 'js/maplib-1.0/images')), 'nothing attempted under the folder that failed')

# Copied files get the install time (WeeWX's FTP sends only newer files)
old = 1_000_000_000
for r, d, f in os.walk(src):
    for n in f: os.utime(os.path.join(r, n), (old, old))
shutil.rmtree(dst); I.copy_divumwx_frontend(src, dst, Printer())
check(os.path.getmtime(os.path.join(dst, 'js/data.json')) > old + 1e8, 'copies carry the install time, not the release date')

shutil.rmtree(tmp)
print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
