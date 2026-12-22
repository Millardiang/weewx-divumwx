# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""The installer sets up Boltek lightning only on a station with a Boltek.

Needs WeeWX (install.py imports weecfg):  python3 tests/test_install_boltek.py
"""
import os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
try:
    import configobj
    import install as I
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

def conf(cards=None, detector=None, extra=''):
    text = '[StdReport]\n    HTML_ROOT = public_html\n[DivumWXCards]\n'
    if cards is not None:
        text += '    enabled_cards = %s\n' % ', '.join(cards)
    if detector:
        text += '    lightning_detector = %s\n' % detector
    return configobj.ConfigObj((text + extra).splitlines())

# Said no: cardLightning, detector other
cfg = conf(['cardTemperature', 'cardLightning'], 'other')
check(not I.boltek_in_use(cfg), 'said no to Boltek: not in use')
check(I.remove_unused_boltek_config(cfg) == [] and 'DataBindings' not in cfg and 'BoltekLightning' not in cfg,
      'said no: nothing added to weewx.conf')

# Said yes: the Boltek card
cfg = conf(['cardTemperature', 'cardBoltekLightning'], 'boltek')
check(I.boltek_in_use(cfg), 'said yes: in use')
r = I.apply_boltek_merge(cfg, site_root='divumwx')
check(r['binding_created'] and r['database_created'], 'said yes: binding and database added')
check(dict(cfg['DataBindings']['boltek_binding']) == I.DIVUMWX_BOLTEK_BINDING_DEFAULTS
      and dict(cfg['Databases']['boltek_sqlite']) == I.DIVUMWX_BOLTEK_DATABASE_DEFAULTS, 'with the usual settings')

# A station set up by an earlier installer that added it all regardless
extra = ('[DataBindings]\n    [[wx_binding]]\n        database = archive_sqlite\n'
         '    [[boltek_binding]]\n        database = boltek_sqlite\n        table_name = archive\n'
         '        manager = weewx.manager.Manager\n        schema = user.divumwx_boltek.schema\n'
         '[Databases]\n    [[archive_sqlite]]\n        database_name = weewx.sdb\n        database_type = SQLite\n'
         '    [[boltek_sqlite]]\n        database_name = divumwx_boltek.sdb\n        database_type = SQLite\n'
         '[BoltekLightning]\n    source_file = NSDRealtime.json\n')
cfg = conf(['cardLightning'], 'other', extra)
removed = I.remove_unused_boltek_config(cfg)
check(removed == ['[DataBindings] boltek_binding', '[Databases] boltek_sqlite'], 'earlier install: Boltek binding and database removed')
check('wx_binding' in cfg['DataBindings'] and 'archive_sqlite' in cfg['Databases'], "the station's own binding and database untouched")
check('BoltekLightning' in cfg, '[BoltekLightning] kept for later')

# Changed by hand: left alone
cfg = conf(['cardLightning'], 'other', extra.replace('divumwx_boltek.sdb', 'my_lightning.sdb'))
check(I.remove_unused_boltek_config(cfg) == ['[DataBindings] boltek_binding']
      and 'boltek_sqlite' in cfg['Databases'], 'a database entry changed by hand is left alone')

# enable = true runs it without the card
cfg = conf(['cardLightning'], 'other', '[BoltekLightning]\n    enable = true\n')
check(I.boltek_in_use(cfg), 'enable = true: in use')

# Where the old database file is reported
d = tempfile.mkdtemp()
cfg = configobj.ConfigObj(['WEEWX_ROOT = %s' % d, '[DatabaseTypes]', '    [[SQLite]]', '        SQLITE_ROOT = archive'])
check(I.boltek_database_path(cfg) == os.path.join(d, 'archive', 'divumwx_boltek.sdb'), 'database file path from SQLITE_ROOT')

print('\n%d failure(s)' % fails); sys.exit(1 if fails else 0)
