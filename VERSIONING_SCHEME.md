## Versioning scheme

- **Release version (authoritative)** — `bin/user/divumwx_version.py`
  (`DIVUMWX_VERSION`). This is the one number that identifies a DivumWX
  release: `weectl extension list` reports it, WeeWX logs it at startup,
  and the dashboard footer displays it (via `archive.json`). Change it
  there when cutting a release, then run `python3 tools/check_version.py`,
  which fails if any label below, the guide's download URL or the latest
  changelog entry disagrees.
- **Alpha and beta releases** — `DIVUMWX_VERSION` is always plain ASCII,
  e.g. `3.0.0-beta`: it names the release tag (`ver.3.0.0-beta`), the
  update packages and what `weectl extension list` shows, which people
  type. Wherever the version is *shown* — the dashboard footer (via
  `archive.json`), the `divumwf.html` badge, the README title, the guide's
  "covers DivumWX" line and the changelog heading — `-alpha`/`-beta` is
  written with the Greek letter: **3.0.0β** (`version_label()` in
  `divumwx_version.py`). The `index.html` header banner and the guide's
  download links keep the plain form. `tools/check_version.py` checks
  each label against the right form. Release candidates (`-RC1`) are
  shown as they are.
- **Collection version** — tracked in `index.html`'s own header banner
  (`# index.html version X.Y.Z`). Always equal to the release version;
  `tools/check_version.py` enforces this.
- **Per-file version** — every `.html`, `.js` and `.css` file carries its own
  `# <filename> version X.Y.Z` line in its header banner, and bumps
  independently of the collection version whenever *that file* is amended.
  `cardsBundleNew.js` is a single concatenated file (built from several card
  modules); it carries one version number for the whole bundle rather than
  a separate number per embedded module.

### What bumps which number (X.Y.Z = MAJOR.MINOR.PATCH)

**PATCH** (`x.y.Z` → `x.y.Z+1`) — a fix or refinement that changes nothing
a caller/user has to react to:
- Bug fixes (wrong output, broken layout, a crash, a stuck UI state).
- Visual/CSS-only tweaks (spacing, colour, sizing) that don't change what a
  section contains or how it's used.
- Making an *existing* feature more accurate, precise or reliable, without
  adding a new capability, new UI element, or new option — e.g. a reverse
  geocode call returning a more detailed place name than before, using the
  same lookup the page already had.
- Copy/wording changes, comment cleanup, refactors with no behaviour change.

**MINOR** (`x.Y.0` → `x.Y+1.0`, patch resets to 0) — new, backward-compatible
capability:
- A new feature, control, data source, card, or search method that wasn't
  there before (e.g. adding UK postcode lookup alongside the existing
  place-name search).
- A meaningful new option a user can choose (a new unit system, a new
  language, a new page/view).
- Any patch-level fixes bundled into the same round of changes are covered
  by the minor bump — they don't also need their own separate patch bump.

**MAJOR** (`X.0.0` → `X+1.0.0`, minor and patch reset to 0) — a breaking
change: something else in the collection (or a user's saved settings/
bookmarks) would need to change to keep working. On this static,
no-build-step site that typically means:
- Renaming or removing a DOM `id`/class, a global function, or a
  `localStorage` key that another file (or a saved link) depends on.
- Changing a JSON data file's shape/fields in a way older consumers can't
  read.
- Removing a page/file, or changing a URL/query-param contract another
  page relies on.
- In practice this should be rare on a site this size — most work here is
  PATCH or MINOR.

### Update packages

Each release also gets an **update package**: a zip of only the files that
changed since the previous release, which stations install with
`weectl extension install` without going through the full, interactive
installer. `install.py` switches to update mode when it finds
`divumwx_update.json` next to itself (see "Update packages" in
`install.py`).

- **Built automatically.** Publishing a GitHub release for a `ver.X.Y.Z` tag
  runs `.github/workflows/update-package.yml`, which runs
  `tools/check_version.py`, builds the package from the previous release
  tag to the new one, and attaches it to the release as
  `divumwx-update-<old>-to-<new>.zip`.
- **By hand:** `python3 tools/build_update.py` (previous tag → `HEAD`),
  `--from`/`--to` for any two refs, or `--worktree` to package work that
  isn't committed yet. Output goes to `dist/`. The workflow can also be run
  from the Actions tab, e.g. to build a package that skips a release.
- **What goes in:** changed files under `bin/`, `skins/` and `divumwx/`,
  changed repo-root files (the ones a full install copies next to
  `weewx.conf`), and always `install.py` and `bin/user/divumwx_version.py`.
  `tests/`, `tools/`, `.github/` and other dev files are left out. Files
  deleted from those places are listed for removal.
- **The version must be bumped.** The package records both releases'
  `DIVUMWX_VERSION`, and a station only accepts it if it is on the older
  one (or already on the newer one). A package between two refs with the
  same version is refused at build time.
- **weewx.conf is never changed by an update package.** If a release adds
  or changes settings, say so in the release notes so stations run the full
  installer. The builder flags a release whose `install.py` changed beyond
  its file and language lists (`installer_changed`), and the package then
  prints a note telling stations to check the release notes. If the change
  doesn't touch settings, rebuild with `--installer-unchanged` (or tick the
  matching box when running the workflow by hand).
