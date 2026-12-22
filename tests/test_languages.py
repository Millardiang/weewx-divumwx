# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Every language file has every phrase the English one has."""
import glob, os, sys
import configobj
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'skins', 'DivumWX', 'lang')
def keys(c, pre=''):
    out = {}
    for k, v in c.items():
        if isinstance(v, dict): out.update(keys(v, pre + k + '/'))
        else: out[pre + k] = v
    return out
en = keys(configobj.ConfigObj(os.path.join(ROOT, 'en.conf'), encoding='utf-8'))
fails = 0
for f in sorted(glob.glob(os.path.join(ROOT, '*.conf'))):
    k = keys(configobj.ConfigObj(f, encoding='utf-8'))
    missing = [x.split('/', 1)[-1] for x in en if x not in k]
    lists = [x for x, v in k.items() if isinstance(v, list)]   # an unquoted comma splits a phrase
    ok = not missing and not lists
    fails += 0 if ok else 1
    print(('ok    ' if ok else 'FAIL  ') + os.path.basename(f) + ('' if ok else ': missing %s%s' % (missing[:8], ', split %s' % lists if lists else '')))
print('\n%s' % ('ALL PASSED' if not fails else '%d FAILED' % fails)); sys.exit(1 if fails else 0)
