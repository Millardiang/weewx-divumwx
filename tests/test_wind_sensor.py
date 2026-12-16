"""Wind sensors: the installer asks mechanical / piezo / both (on a first
install with the rain question, once on an upgrade), and with 'both' the
second wind pair (cardAnemometer2, cardWindCompass2) is shown, for the
mechanical sensor's windSpeed2 / windGust2 / windDir2 fields.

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

W2 = I.DIVUMWX_WIND2_CARDS

# Instrument dials that follow their optional card (Pyranometer, UV Meter)
for card, base in I.DIVUMWX_COMPANION_CARDS:
    cards = I.compute_enabled_cards('tipping', [base], 'mechanical')[0]
    check(cards[cards.index(base) + 1] == card, 'first install: %s just after %s' % (card, base))
    check(card not in I.compute_enabled_cards('tipping', [], 'mechanical')[0], 'first install, %s off: no %s' % (base, card))
    c = {'DivumWXCards': {'enabled_cards': ['cardTemperature']}}
    check(I.apply_companion_cards(c) == [], 'upgrade, %s off: %s waits' % (base, card))
    c['DivumWXCards']['enabled_cards'].append(base)
    check(I.apply_companion_cards(c) == [card], 'upgrade, %s turned on: %s added' % (base, card))
    c['DivumWXCards']['enabled_cards'].remove(card)
    check(I.apply_companion_cards(c) == [], 'removed by hand: %s stays removed' % card)

# First install: the card list
for choice in ('mechanical', 'piezo'):
    cards, n = I.compute_enabled_cards('tipping', [], choice)
    check(not any(c in cards for c in W2), '%s: no second wind pair' % choice)
cards, n = I.compute_enabled_cards('both', [], 'both')
i = cards.index('cardWindCompass')
check(cards[i + 1:i + 3] == W2, 'both: second pair straight after the first')
check(n == len(I.compute_enabled_cards('both', [])[0]) + 4, 'both: counts four more cards (the pair, the Wind Instrument and Piezo Wind)')

# The Wind Instrument card: for a mechanical sensor only
WI = I.DIVUMWX_WIND_INSTRUMENT_CARD
mech = I.compute_enabled_cards('tipping', [], 'mechanical')[0]
check(mech[mech.index('cardWindCompass') + 1] == WI, 'mechanical: Wind Instrument after the wind compass')
check(WI not in I.compute_enabled_cards('tipping', [], 'piezo')[0], 'piezo: no Wind Instrument')
both = I.compute_enabled_cards('tipping', [], 'both')[0]
check(both[both.index('cardWindCompass2') + 1] == WI, 'both: Wind Instrument after the second pair')
c = {'DivumWXCards': {'enabled_cards': list(I.DIVUMWX_MANDATORY_CARDS)}}
I.set_wind_sensor(c, 'mechanical')
check(WI in c['DivumWXCards']['enabled_cards'], 'upgrade, mechanical: Wind Instrument added')
c['DivumWXCards']['enabled_cards'] = [x for x in c['DivumWXCards']['enabled_cards'] if x != WI]
I.set_wind_sensor(c, 'mechanical')
check(WI not in c['DivumWXCards']['enabled_cards'], 'removed by hand: stays removed')
c = {'DivumWXCards': {'enabled_cards': list(I.DIVUMWX_MANDATORY_CARDS) + [WI]}}
I.set_wind_sensor(c, 'piezo')
check(WI not in c['DivumWXCards']['enabled_cards'], 'changed to piezo: Wind Instrument removed')

# Piezo Wind: for a piezo sensor only
WP = I.DIVUMWX_WIND_PIEZO_CARD
pz = I.compute_enabled_cards('tipping', [], 'piezo')[0]
check(pz[pz.index('cardWindCompass') + 1] == WP, 'piezo: Piezo Wind after the wind compass')
check(WP not in I.compute_enabled_cards('tipping', [], 'mechanical')[0], 'mechanical: no Piezo Wind')
check(both[both.index(WI) + 1] == WP, 'both: Piezo Wind after the Wind Instrument')
check(WP in c['DivumWXCards']['enabled_cards'], 'changed to piezo: Piezo Wind added')
I.set_wind_sensor(c, 'mechanical')
check(WP not in c['DivumWXCards']['enabled_cards'] and WI in c['DivumWXCards']['enabled_cards'],
      'changed to mechanical: Piezo Wind removed, Wind Instrument back')
c = {'DivumWXCards': {'enabled_cards': list(I.DIVUMWX_MANDATORY_CARDS)}}
I.set_wind_sensor(c, 'both')
e = c['DivumWXCards']['enabled_cards']
check(e.index(WI) + 1 == e.index(WP), 'upgrade, both: both pictures, side by side')
check(I.compute_enabled_cards('tipping', [])[0] == I.compute_enabled_cards('tipping', [], None)[0],
      'no wind answer: the list as before')
full, total = I.compute_enabled_cards('both', I.DIVUMWX_OPTIONAL_CARDS_ORDER, 'both')
check(total <= I.DIVUMWX_CARD_TARGET_TOTAL, 'every card fits the card total (%d <= %d)'
      % (total, I.DIVUMWX_CARD_TARGET_TOTAL))

cfg = {}
I.apply_divumwx_cards_merge(cfg, rain_choice='tipping', optional_selected=[], wind_choice='both')
dc = cfg['DivumWXCards']
check(dc['wind_sensor'] == 'both' and all(c in dc['enabled_cards'] for c in W2),
      'first install: wind_sensor recorded and the pair in enabled_cards')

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
check(cards[cards.index('cardWindCompass') + 1:cards.index('cardWindCompass') + 3] == W2,
      'upgrade, both: the pair added after the first')
r, asked = run(c, ['piezo'])
check(r is None and not asked and c['DivumWXCards']['enabled_cards'] == cards, 'answered: not asked again')

c['DivumWXCards']['wind_sensor'] = 'piezo'   # changed by hand in weewx.conf
run(c, [])
check(not any(x in c['DivumWXCards']['enabled_cards'] for x in W2), 'changed to piezo: the pair removed')
c['DivumWXCards']['wind_sensor'] = 'both'
run(c, [])
check(c['DivumWXCards']['enabled_cards'].count('cardAnemometer2') == 1, 'back to both: added once')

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
html = open(os.path.join(HERE, '..', 'divumwx', 'index.html'), encoding='utf-8').read()
check("mount: 'anemometer2Card34'" in js and "mount: 'compass2Card35'" in js
      and 'id="anemometer2Card34" data-card-id="cardAnemometer2"' in html
      and 'id="compass2Card35" data-card-id="cardWindCompass2"' in html, 'second pair mounted on the dashboard')
check("titleWithSensor('Anemometer', set.n, v.windSensor)" in js
      and "titleWithSensor('Direction | Windspeed', set.n, v.windSensor)" in js, 'titles name the sensor')

print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
