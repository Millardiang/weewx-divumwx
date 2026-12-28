#!/usr/bin/env python3
# test_cache_versions.py version 1.0.0
#  Copyright (C) 2026 Ian Millard
#  GPLv3
#  Every page that loads one of DivumWX's own scripts or style sheets with
#  ?v= must ask for the file's current version, or browsers keep showing the
#  old copy after an update.
import glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bad = []
for d in ('divumwx', 'divumwx-classic'):
    base = os.path.join(ROOT, d)
    for p in glob.glob(base + '/**/*.html', recursive=True) + glob.glob(base + '/**/*.js', recursive=True):
        if '.min.' in p:
            continue
        s = open(p, encoding='utf-8', errors='ignore').read()
        for m in re.finditer(r'''["'(]([\w./-]+\.(?:js|css))\?v=([\d.]+)''', s):
            ref, v = m.groups()
            for c in (os.path.normpath(os.path.join(os.path.dirname(p), ref)),
                      os.path.join(base, ref), os.path.join(ROOT, 'divumwx', ref)):
                if os.path.isfile(c):
                    mm = re.search(r'version\s+v?([\d.]+)', open(c, encoding='utf-8', errors='ignore').read(3000))
                    if mm and mm.group(1) != v:
                        bad.append('%s asks for %s?v=%s, but the file is %s' % (os.path.relpath(p, ROOT), ref, v, mm.group(1)))
                    break
for b in bad:
    print('FAIL', b)
print('%d stale cache number(s)' % len(bad))
sys.exit(1 if bad else 0)
