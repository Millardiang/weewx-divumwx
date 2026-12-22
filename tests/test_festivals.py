# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Festival greetings: [DivumWXCards] festivals switches the alert bar's
greetings on, off, or to a list (divumwx_cards.py, published as archive.json
meta.festivals), and the installer writes festivals = on, with its comment,
into a [DivumWXCards] that hasn't got it.

    python3 tests/test_festivals.py     (needs WeeWX installed)
"""
import io, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'bin'))
try:
    import weewx
    import install as I
    from user.divumwx_cards import DivumwxCards
    from configobj import ConfigObj
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

F = DivumwxCards._festivals
check(F({}) == 'all', 'not set: all')
for v in ('on', 'On', 'yes', 'true', 'all'):
    check(F({'festivals': v}) == 'all', '%s: all' % v)
for v in ('off', 'Off', 'no', 'false', 'none', ''):
    check(F({'festivals': v}) == [], '%r: none' % v)
check(F({'festivals': ['Christmas', 'new_year', 'Diwali', 'bogus']}) == ['christmas', 'newyear', 'diwali'],
      'a list: the known names')
check(F({'festivals': 'thanksgiving'}) == ['thanksgiving'], 'one name')

# the names match alertBar.js's FESTIVALS keys
bundle = open(os.path.join(HERE, '..', 'divumwx', 'cardsBundleNew.js'), encoding='utf-8').read()
js_keys = re.findall(r"\{ key: '([a-z]+)', span:", bundle)
check(sorted(js_keys) == sorted(DivumwxCards.FESTIVALS), 'divumwx_cards.py FESTIVALS = alertBar.js keys')
check(all(k in ' '.join(I.DIVUMWX_FESTIVALS_COMMENT) for k in js_keys), 'every name in the weewx.conf comment')
for k in js_keys:
    icon = re.search(r"key: '%s'.*?icon: '([a-z]+)'" % k, bundle, re.S).group(1)
    check(os.path.exists(os.path.join(HERE, '..', 'divumwx', 'img', 'festivals', icon + '.svg')), '%s icon %s.svg' % (k, icon))

# the installer adds the setting once, and leaves an existing one alone
c = ConfigObj(io.StringIO("[DivumWXCards]\n    enabled_cards = cardA,\n"))
check(I.ensure_festivals_setting(c) is True and c['DivumWXCards']['festivals'] == 'on', 'added: festivals = on')
check(any('festivals = christmas' in l for l in c['DivumWXCards'].comments['festivals']), 'with its comment')
check(I.ensure_festivals_setting(c) is False, 'not added twice')
c = ConfigObj(io.StringIO("[DivumWXCards]\n    festivals = off\n"))
check(I.ensure_festivals_setting(c) is False and c['DivumWXCards']['festivals'] == 'off', 'festivals = off kept')
check(I.ensure_festivals_setting(ConfigObj(io.StringIO(""))) is False, 'no [DivumWXCards]: nothing added')

print('%d failed' % fails if fails else 'all passed')
sys.exit(1 if fails else 0)
