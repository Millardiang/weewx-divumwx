# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""The LibreWXR radar is removed: an upgrade from an install that had it
loses the service registration, [DivumWXRadar], its bin/user files and the
JSON files it wrote, and nothing else. The radar card is Windy only.

Needs WeeWX (install.py imports weecfg):  python3 tests/test_install_radar_removed.py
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

def write(path, text=''):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w').write(text)

# The installer no longer declares or asks about LibreWXR
declared = [s for group in I.DIVUMWX_DECLARED_SERVICES.values() for s in group]
check(not any('librewxr' in s for s in declared), 'LibreWXRService no longer registered')
check(not hasattr(I, 'configure_radar'), 'no radar question')
check('user.divumwx_librewxr.LibreWXRService' in I.DIVUMWX_OBSOLETE_SERVICES['data_services'],
      'LibreWXRService listed as obsolete')

# weewx.conf from a 3.0.0 install with LibreWXR
cfg = {
    'Engine': {'Services': {'data_services': [
        'user.divumwx.LiveDataService', 'user.divumwx_meteoalarm.MeteoalarmService',
        'user.divumwx_librewxr.LibreWXRService', 'user.divumwx_visitors.VisitorsService']}},
    'DivumWXRadar': {'enable': 'true', 'carto_key': 'secret'},
    'DivumWXCards': {'warnings_source': 'meteoalarm'},
}
pr = Printer()
I.remove_obsolete_services(cfg, pr)
check(cfg['Engine']['Services']['data_services'] == [
        'user.divumwx.LiveDataService', 'user.divumwx_meteoalarm.MeteoalarmService',
        'user.divumwx_visitors.VisitorsService'],
      'service entry removed, the rest kept in order')

tmp = tempfile.mkdtemp()
user_dir, html_root = os.path.join(tmp, 'bin', 'user'), os.path.join(tmp, 'html', 'divumwx')
write(os.path.join(user_dir, 'divumwx_librewxr.py'), 'class LibreWXRService(StdService): pass\n')
write(os.path.join(user_dir, 'divumwx_places.tsv.gz'), 'x')
write(os.path.join(user_dir, '__pycache__', 'divumwx_librewxr.cpython-311.pyc'), 'x')
write(os.path.join(user_dir, '__pycache__', 'divumwx.cpython-311.pyc'), 'x')
write(os.path.join(user_dir, 'divumwx.py'), 'x')
for name in ('radar.json', 'wind.json', 'places.json', 'loop.json'):
    write(os.path.join(html_root, 'jsondata', name), '{}')

pr = Printer()
removed = I.remove_librewxr_radar(cfg, pr, user_dir=user_dir, html_root=html_root)
check('DivumWXRadar' not in cfg and 'DivumWXCards' in cfg, '[DivumWXRadar] removed, other sections kept')
check(not os.path.exists(os.path.join(user_dir, 'divumwx_librewxr.py'))
      and not os.path.exists(os.path.join(user_dir, 'divumwx_places.tsv.gz'))
      and not os.path.exists(os.path.join(user_dir, '__pycache__', 'divumwx_librewxr.cpython-311.pyc')),
      'service files and compiled copy removed')
check(os.path.exists(os.path.join(user_dir, 'divumwx.py'))
      and os.path.exists(os.path.join(user_dir, '__pycache__', 'divumwx.cpython-311.pyc')),
      'other bin/user files kept')
check(not any(os.path.exists(os.path.join(html_root, 'jsondata', n)) for n in ('radar.json', 'wind.json', 'places.json'))
      and os.path.exists(os.path.join(html_root, 'jsondata', 'loop.json')),
      'radar.json, wind.json, places.json removed; loop.json kept')
check(len(removed) == 7 and any('Windy' in l for l in pr.lines), 'what was removed is reported')

# Run again: nothing left to do, nothing said
pr = Printer()
check(I.remove_librewxr_radar(cfg, pr, user_dir=user_dir, html_root=html_root) == [] and not pr.lines,
      'a second run does nothing')

# A station owner's own file of the same name is left alone
write(os.path.join(user_dir, 'divumwx_librewxr.py'), '# my own script\n')
I.remove_librewxr_radar(cfg, Printer(), user_dir=user_dir, html_root=html_root)
check(os.path.exists(os.path.join(user_dir, 'divumwx_librewxr.py')), "someone else's file of that name kept")

# bin/user not found: still removes the section, no error
cfg2 = {'DivumWXRadar': {'enable': 'false'}}
I.remove_librewxr_radar(cfg2, Printer(), user_dir=None, html_root=None)
check('DivumWXRadar' not in cfg2, 'works without bin/user or HTML_ROOT')

# Finding bin/user
class Engine: pass
e = Engine(); e.root_dict = {'USER_DIR': user_dir}
check(I._divumwx_user_dir({}, e) == user_dir, "bin/user from the engine's USER_DIR")
e.root_dict = {'WEEWX_ROOT': tmp}
check(I._divumwx_user_dir({}, e) == os.path.join(tmp, 'bin', 'user'), 'else WEEWX_ROOT + bin/user')
e.root_dict = {}
check(I._divumwx_user_dir({}, e) is None, 'None when it cannot be found')

# Update packages (which otherwise leave weewx.conf alone) still drop the
# service, so WeeWX can start without its module; weewx.conf is saved only
# when something changed.
e = Engine(); e.printer = Printer(); e.root_dict = {'WEEWX_ROOT': tmp, 'USER_DIR': user_dir}
e.config_dict = {
    'Engine': {'Services': {'data_services': ['user.divumwx.LiveDataService', 'user.divumwx_librewxr.LibreWXRService'],
                            'report_services': ['weewx.engine.StdPrint']}},
    'DivumWXRadar': {'enable': 'true'}, 'Other': {'x': '1'},
}
check(I.remove_librewxr_radar_from_conf(e) is True, 'update mode: weewx.conf changed -> saved')
check(I.as_list(e.config_dict['Engine']['Services']['data_services']) == ['user.divumwx.LiveDataService']
      and 'DivumWXRadar' not in e.config_dict and 'Other' in e.config_dict
      and e.config_dict['Engine']['Services']['report_services'] == ['weewx.engine.StdPrint'],
      'update mode: only the LibreWXR entry and section removed')
check(I.remove_librewxr_radar_from_conf(e) is False, 'update mode: nothing to do -> weewx.conf not saved')

shutil.rmtree(tmp)
print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
