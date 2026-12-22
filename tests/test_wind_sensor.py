# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""Wind sensors: the installer asks mechanical / piezo / both (on a first
install with the rain question, once on an upgrade), and the answer decides
the wind cards: Wind Instrument, Piezo Wind or both. Also the 4.0.0 swap of
the arc gauge cards for the brass instruments.

    python3 tests/test_wind_sensor.py     (needs WeeWX installed)
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'bin'))
try:
    import weewx
    import install as I
    from user.divumwx_cards import DivumwxCards
    import user.divumwx as D
except ImportError as e:
    print('skipped: needs WeeWX installed (%s)' % e)
    sys.exit(0)

fails = 0
def check(c, m):
    global fails; print(('ok    ' if c else 'FAIL  ') + m); fails += 0 if c else 1

WI, WP = I.DIVUMWX_WIND_INSTRUMENT_CARD, I.DIVUMWX_WIND_PIEZO_CARD
ARC = ['cardAnemometer', 'cardWindCompass', 'cardAnemometer2', 'cardWindCompass2',
       'cardBarometer', 'cardHumidity', 'cardSolarRadiation', 'cardUvIndex']

# First install: the wind card for the sensor, and no arc gauge card
for choice, want in (('mechanical', [WI]), ('piezo', [WP]), ('both', [WI, WP]), (None, [WI])):
    cards, n = I.compute_enabled_cards('both', I.DIVUMWX_OPTIONAL_CARDS_ORDER, choice)
    check([c for c in cards if c in (WI, WP)] == want, 'first install, %s: %s' % (choice, want))
    check(not any(c in cards for c in ARC), 'first install, %s: no arc gauge cards' % choice)
    check(len(set(cards)) == len(cards) == n <= I.DIVUMWX_CARD_TARGET_TOTAL, 'first install, %s: no card twice, all fit' % choice)
check(n and I.DIVUMWX_CARD_TARGET_TOTAL == I.compute_enabled_cards('both', I.DIVUMWX_OPTIONAL_CARDS_ORDER, 'both')[1],
      'the card total is the most there can be')
cfg = {}
I.apply_divumwx_cards_merge(cfg, rain_choice='tipping', optional_selected=['cardUvIndex'], wind_choice='both')
dc = cfg['DivumWXCards']
check(dc['wind_sensor'] == 'both' and WI in dc['enabled_cards'] and WP in dc['enabled_cards'],
      'first install: wind_sensor recorded and both wind cards in enabled_cards')
check('cardUvMeter' in dc['enabled_cards'] and 'cardUvIndex' not in dc['enabled_cards'], 'an old optional name gives the brass card')

# Upgrade to 4.0.0: each arc gauge card replaced in its place, once
OLD = ['cardTemperature', 'cardAnemometer', 'cardWindCompass', 'cardBarometer', 'cardHumidity',
       'cardMoonPhase', 'cardAneroid', 'cardSolarRadiation', 'cardPyranometer', 'cardUvIndex']
def up(cards, sensor):
    c = {'DivumWXCards': dict({'enabled_cards': cards}, **({'wind_sensor': sensor} if sensor else {}))}
    r = I.apply_brass_cards(c)
    again = I.apply_brass_cards(c)
    check(not again, 'upgrade, %s: nothing more to change on the next run' % sensor)
    return r, c['DivumWXCards']['enabled_cards']
r, got = up(list(OLD), 'mechanical')
check(r and got == ['cardTemperature', WI, 'cardAneroid', 'cardHygrometer', 'cardMoonPhase', 'cardPyranometer', 'cardUvMeter'],
      'upgrade, mechanical: swapped in place, no card twice')
check(up(list(OLD), 'piezo')[1][1] == WP, 'upgrade, piezo: Piezo Wind in the wind gauges\' place')
check(up(['cardAnemometer', 'cardWindCompass', 'cardAnemometer2', 'cardWindCompass2', WI, WP], 'both')[1] == [WP, WI],
      'upgrade, both: one card for each sensor')
check(up('cardBarometer', None)[1] == ['cardAneroid'], 'a single card given as a string')
check(I.apply_brass_cards({}) is False, 'no card list yet: nothing to do')
import user.divumwx_cards as DC
for sensor in (None, 'mechanical', 'piezo', 'both'):
    for cards in (OLD, ARC, ARC + [WI, WP], ['cardCurrent']):
        check(DC.brass_card_list(cards, sensor) == I.brass_card_list(cards, sensor),
              'archive.json gives the same cards as the installer (%s, %d)' % (sensor, len(cards)))

# The sensor changed, or a card taken off, by hand in weewx.conf
c = {'DivumWXCards': {'enabled_cards': ['cardTemperature', WI, 'cardAneroid']}}
I.set_wind_sensor(c, 'piezo')
check(c['DivumWXCards']['enabled_cards'] == ['cardTemperature', WP, 'cardAneroid'], 'changed to piezo: Piezo Wind in its place')
I.set_wind_sensor(c, 'mechanical')
check(c['DivumWXCards']['enabled_cards'] == ['cardTemperature', WI, 'cardAneroid'], 'changed back to mechanical: Wind Instrument in its place')
c['DivumWXCards']['enabled_cards'].remove(WI)
I.set_wind_sensor(c, 'mechanical')
check(WI not in c['DivumWXCards']['enabled_cards'], 'removed by hand: stays removed')

# Upgrade: asked once, the answer applied to enabled_cards
def run(cfg, answers):
    asked = []
    it = iter(answers)
    def prompt(q, d, o):
        asked.append((q, d, o))
        a = next(it, None)
        return d if a is None else a
    return I.ask_wind_sensor_once(cfg, prompt), asked

base = list(I.compute_enabled_cards('tipping', [])[0])
c = {'DivumWXCards': {'enabled_cards': list(base)}}
r, asked = run(c, ['both'])
cards = c['DivumWXCards']['enabled_cards']
check(r == 'both' and len(asked) == 1 and asked[0][1] == 'mechanical'
      and asked[0][2] == ['mechanical', 'piezo', 'both'], 'upgrade: asked once, default mechanical')
check(cards.index(WP) == cards.index(WI) + 1, 'upgrade, both: the two wind cards side by side')
r, asked = run(c, ['piezo'])
check(r is None and not asked and c['DivumWXCards']['enabled_cards'] == cards, 'answered: not asked again')

c['DivumWXCards']['wind_sensor'] = 'piezo'   # changed by hand in weewx.conf
run(c, [])
check(WI not in c['DivumWXCards']['enabled_cards'] and WP in c['DivumWXCards']['enabled_cards'], 'changed to piezo: Piezo Wind only')
c['DivumWXCards']['wind_sensor'] = 'both'
run(c, [])
check(c['DivumWXCards']['enabled_cards'].count(WI) == 1, 'back to both: added once')

c = {'DivumWXCards': {'enabled_cards': list(base)}}
r, asked = run(c, ['wind', 'cups', 'nope'])
check(r == 'mechanical' and len(asked) == 3 and c['DivumWXCards']['wind_sensor'] == 'mechanical',
      'three bad answers: the default')
c = {'DivumWXCards': {'enabled_cards': list(base)}}
r, asked = run(c, ['x', 'Piezo'])
check(r == 'piezo' and len(asked) == 2, 'a mistyped answer is asked again')
check(run({}, [])[0] is None and run({'DivumWXCards': {}}, [])[0] is None, 'no card list yet: not asked')

# archive.json meta.wind_sensor
check(DivumwxCards._wind_sensor({'wind_sensor': ' Both '}) == 'both'
      and DivumwxCards._wind_sensor({}) is None and DivumwxCards._wind_sensor({'wind_sensor': 'x'}) is None,
      'archive.json: wind_sensor published, null when unknown')

# The extras database keeps the second sensor; wind run as WeeWX works it out
cols = dict(D.schema)
check(all(k in cols and k in D.AUTO_ADD_COLS for k in ('windSpeed2', 'windGust2', 'windDir2', 'windrun2')),
      'extras database: windSpeed2, windGust2, windDir2, windrun2 (added to an existing one)')
check(abs(D.wind_run(10.0, 5, weewx.US) - 10 * 5 / 60) < 1e-9
      and abs(D.wind_run(36.0, 5, weewx.METRIC) - 3.0) < 1e-9
      and abs(D.wind_run(10.0, 5, weewx.METRICWX) - 3.0) < 1e-9
      and D.wind_run(None, 5, weewx.US) is None, 'windrun2: miles / km per interval')
g = weewx.units.obs_group_dict
check(g.get('windSpeed2') == 'group_speed' and g.get('windGust2') == 'group_speed'
      and g.get('windDir2') == 'group_direction' and g.get('windDir10_2') == 'group_direction'
      and g.get('windrun2') == 'group_distance', 'unit groups: converted like windSpeed in loop.json')

# The cards
js = open(os.path.join(HERE, '..', 'divumwx', 'cardsBundleNew.js'), encoding='utf-8').read()
for page in ('index.html', 'kiosk.html'):
    html = open(os.path.join(HERE, '..', 'divumwx', page), encoding='utf-8').read()
    check('data-card-id="cardWindInstrument"' in html and 'data-card-id="cardWindPiezo"' in html, page + ': both wind cards mounted')
    check(not any('data-card-id="%s"' % c in html for c in ARC), page + ': no arc gauge cards')
check(not any('===== %s.js =====' % c in js for c in ARC), 'no arc gauge card in the bundle')

print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
