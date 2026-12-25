#!/usr/bin/env python3
# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""
Release check: every version label in the repo must agree with
bin/user/divumwx_version.py (the single authoritative DivumWX version).

Run from the repository root before tagging a release:

    python3 tools/check_version.py

Exits non-zero, listing each mismatch, if anything is out of step.

Versions are X.Y.Z, or X.Y.Z-<pre-release> for a release candidate, e.g.
2.0.0-RC2 (tagged ver.2.0.0-RC2). Labels people read (the footer
fallback, the forecast badge, the guide, the README title and the
changelog heading) show an -alpha or -beta pre-release with the Greek
letter, as version_label() in divumwx_version.py does: 3.0.0-beta is
shown as 3.0.0β. The index.html banner and the guide's download links
keep the plain version. For a pre-release the README title and the
latest changelog entry may give the version it leads up to (2.0.0), and the
changelog's top entry may still be "## Unreleased — for 2.0.0"; every other
label must show the full version. After a release, work for the next one
goes under "## Unreleased — for 4.1.0" at the top: the check then reads the
first released heading below it, which must still be this version.
"""

import importlib.util
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def authoritative_version():
    path = os.path.join(ROOT, 'bin', 'user', 'divumwx_version.py')
    spec = importlib.util.spec_from_file_location('divumwx_version', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.DIVUMWX_VERSION


def display_label(version):
    """3.0.0-beta -> 3.0.0β, as divumwx_version.version_label()."""
    return re.sub(r'-(alpha|beta)(\d*)$',
                  lambda m: ('α' if m.group(1).lower() == 'alpha' else 'β') + m.group(2),
                  version, flags=re.IGNORECASE)


# X.Y.Z with an optional pre-release suffix (2.0.0-RC1)
VERSION_RE = r'\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?'
# ...or its display form (3.0.0β)
LABEL_RE = r'\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+|[αβ]\d*)?'

# (file, regex whose group 1 must equal the release version, description,
#  whether a pre-release may give its base version X.Y.Z here instead,
#  whether people read it: then it shows the display label, 3.0.0β)
CHECKS = [
    ('divumwx/index.html', r'# index\.html version (\S+)', 'collection version banner', False, False),
    ('divumwx/index.html', r'id="footerDivumwxVer">([^<]+)<', 'footer fallback label', False, True),
    ('divumwx/divumwf.html', r'id="wfBrandVersion">v([^<]+)<', 'brand badge', False, True),
    ('divumwx-classic/index.html', r'DivumWX Classic ver <span id="footerDivumwxVer">([^<]+)<', 'Classic footer fallback label', False, True),
    ('divumwx-classic/divumwf.html', r'id="wfBrandVersion">v([^<]+)<', 'Classic brand badge', False, True),
    ('INSTALLATION_GUIDE.md', r'covers DivumWX \*\*([^*]+)\*\*', 'guide version', False, True),
    ('README.md', r'WeeWX Version (' + LABEL_RE + ')', 'README title', True, True),
    # the top entry: a released "## X.Y.Z[-pre]", or "## Unreleased — for X.Y.Z"
    ('CHANGELOG.md', r'^## (?:Unreleased\s+\S+\s+for\s+)?(' + LABEL_RE + ')', 'latest changelog entry', True, True),
]


def base_version(version):
    """2.0.0-RC1 -> 2.0.0; 2.0.0 -> 2.0.0."""
    return version.split('-', 1)[0]


def main():
    version = authoritative_version()
    problems = []
    if not re.fullmatch(VERSION_RE, version):
        problems.append(f"bin/user/divumwx_version.py: {version!r} isn't X.Y.Z or X.Y.Z-<pre-release>")
    prerelease = version != base_version(version)

    for rel, pattern, what, base_ok, shown in CHECKS:
        path = os.path.join(ROOT, rel)
        try:
            text = open(path, encoding='utf-8').read()
        except OSError as e:
            problems.append(f"{rel}: cannot read ({e})")
            continue
        match = re.search(pattern, text, re.MULTILINE)
        if rel == 'CHANGELOG.md':
            # only the first "## " heading counts as the latest entry; after
            # a release, an Unreleased heading above it is the next one's
            heads = re.findall(r'^## .*$', text, re.MULTILINE)
            if not prerelease:
                heads = [h for h in heads if not h.startswith('## Unreleased')]
            match = re.match(pattern, heads[0]) if heads else None
        allowed = {display_label(version) if shown else version} | ({base_version(version)} if prerelease and base_ok else set())
        if not match:
            problems.append(f"{rel}: {what} not found")
        elif match.group(1) not in allowed:
            problems.append(f"{rel}: {what} is {match.group(1)}, expected {' or '.join(sorted(allowed))}")

    guide = open(os.path.join(ROOT, 'INSTALLATION_GUIDE.md'), encoding='utf-8').read()
    for url_tag in re.findall(r'archive/refs/tags/([^/\s]+)\.zip', guide):
        if url_tag != f'ver.{version}':
            problems.append(f"INSTALLATION_GUIDE.md: download URL uses tag {url_tag}, expected ver.{version}")
    if 'refs/heads/' in guide:
        problems.append("INSTALLATION_GUIDE.md: links to a branch archive; use the release tag")

    if os.path.exists(os.path.join(ROOT, 'divumwx_update.json')):
        problems.append("divumwx_update.json is in the repo root. It belongs only inside an update "
                        "package (divumwx-update-*.zip) -- delete it, or every download of this "
                        "release runs as an update package. Upload divumwx-<version>-changed-files.zip "
                        "to the repo, never an update package's contents.")

    if problems:
        print(f"Version check FAILED for DivumWX {version}:")
        for p in problems:
            print(f"  - {p}")
        return 1
    label = display_label(version)
    print(f"Version check passed: everything says DivumWX {version}" + (f" (shown as {label})." if label != version else "."))
    return 0


if __name__ == '__main__':
    sys.exit(main())
