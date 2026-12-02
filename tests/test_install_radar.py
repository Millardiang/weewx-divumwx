"""The installer asks which radar the card shows (Windy or LibreWXR) and,
for LibreWXR, an optional CARTO key; Enter keeps what is set.

Needs WeeWX (install.py imports weecfg):  python3 tests/test_install_radar.py
"""
import os, sys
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

class Printer:
    def __init__(self): self.lines = []
    def out(self, msg, level=0): self.lines.append(msg)

def answers(*replies):
    """ask() that gives the replies in turn ('' = Enter, which keeps the default) and records the questions."""
    asked, it = [], iter(replies)
    def ask(question, default, options):
        asked.append((question, default, options))
        r = next(it)
        return r if r != '' else default
    return ask, asked

def conf(extra=''):
    return configobj.ConfigObj(('[StdReport]\n    HTML_ROOT = public_html\n' + extra).splitlines())

# Fresh install, Enter: Windy, defaults written, no key question
cfg = conf(); ask, asked = answers('')
check(I.configure_radar(cfg, Printer(), ask, True) == 'windy', 'fresh install, Enter: windy')
check(asked[0][1] == 'windy' and len(asked) == 1, 'offered windy as the default, nothing else asked')
check(cfg['DivumWXRadar']['enable'] == 'false' and cfg['DivumWXRadar']['server'] == 'https://api.librewxr.net',
      'enable = false, the other settings written')

# Fresh install, LibreWXR with a key
cfg = conf(); ask, asked = answers('librewxr', ' cb1_abc ')
check(I.configure_radar(cfg, Printer(), ask, True) == 'librewxr', 'chose librewxr')
check(cfg['DivumWXRadar']['enable'] == 'true' and cfg['DivumWXRadar']['carto_key'] == 'cb1_abc', 'enabled, key stored trimmed')
check('leave blank' in asked[1][0], 'key question for a station with no key')

# Re-run: LibreWXR on, Enter twice keeps it and the key, and the key is never shown
cfg = conf('[DivumWXRadar]\n    enable = true\n    carto_key = cb1_secret\n    colour_scheme = 14\n')
ask, asked = answers('', '')
check(I.configure_radar(cfg, Printer(), ask, True) == 'librewxr', 're-run, Enter: stays librewxr')
check(asked[0][1] == 'librewxr', 'current choice offered as the default')
check(cfg['DivumWXRadar']['carto_key'] == 'cb1_secret' and 'already configured' in asked[1][0]
      and all('cb1_secret' not in q[0] and q[1] != 'cb1_secret' for q in asked), 'key kept and never shown')
check(cfg['DivumWXRadar']['colour_scheme'] == '14', 'own settings left alone')

# Switching back to Windy keeps the LibreWXR settings for later
ask, asked = answers('windy')
I.configure_radar(cfg, Printer(), ask, True)
check(cfg['DivumWXRadar']['enable'] == 'false' and cfg['DivumWXRadar']['carto_key'] == 'cb1_secret',
      'windy: off, key kept')

# LibreWXR without Pillow: warned
cfg = conf(); ask, asked = answers('librewxr', ''); pr = Printer()
I.configure_radar(cfg, pr, ask, False)
check(any('Pillow' in l for l in pr.lines) and cfg['DivumWXRadar']['carto_key'] == '', 'no Pillow: warned; blank key stays blank')

# Windy chosen: a radar.json left from LibreWXR is marked off at once
import json, tempfile, shutil as _sh
root = tempfile.mkdtemp(); os.makedirs(os.path.join(root, 'jsondata'))
rj = os.path.join(root, 'jsondata', 'radar.json')
json.dump({'frames': [{'time': 1}], 'frame_time': 1}, open(rj, 'w'))
cfg = conf('[DivumWXRadar]\n    enable = true\n'); ask, asked = answers('windy')
check(I.configure_radar(cfg, Printer(), ask, True) == 'windy', 'switched to windy')
pr = Printer()
check(I.mark_radar_off(cfg, root, pr) and json.load(open(rj))['frames'] == [] and json.load(open(rj))['enabled'] is False,
      'radar.json marked off (no frames)')
os.remove(rj)
check(I.mark_radar_off(cfg, root, Printer()) is False and not os.path.exists(rj), 'no radar.json: nothing written')
_sh.rmtree(root)

print('%d failure(s)' % fails)
sys.exit(1 if fails else 0)
