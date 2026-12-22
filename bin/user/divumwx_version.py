# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""
The single authoritative DivumWX release version.

Read by install.py (the version `weectl extension list` reports), by
bin/user/divumwx.py (logged when WeeWX loads DivumWX), and by
bin/user/divumwx_cards.py (published in archive.json as
meta.divumwx_version, which the dashboard footer displays).

Change it here, and only here, when cutting a release. Then run
`python3 tools/check_version.py` to confirm the static fallback labels
in the frontend match.

DIVUMWX_VERSION stays plain ASCII (X.Y.Z or X.Y.Z-<pre-release>): it names
the release tag (ver.<version>), the update packages and what weectl
reports, all of which people type. Where the version is shown to people
-- the dashboard footer, the forecast badge, the README title, the guide
and the changelog heading -- a pre-release of -alpha or -beta is written
with the Greek letter instead: 3.0.0-beta is shown as 3.0.0β
(version_label below).
"""

import re

DIVUMWX_VERSION = "4.0.0-alpha"


def version_label(version=DIVUMWX_VERSION):
    """The version as shown to people: 3.0.0-beta -> 3.0.0β,
    3.0.0-beta2 -> 3.0.0β2, 3.0.0-alpha -> 3.0.0α; anything else
    (3.0.0, 2.0.0-RC1) unchanged."""
    if not version:
        return version
    return re.sub(r'-(alpha|beta)(\d*)$',
                  lambda m: ('α' if m.group(1) == 'alpha' else 'β') + m.group(2),
                  version, flags=re.IGNORECASE)


DIVUMWX_VERSION_LABEL = version_label()
