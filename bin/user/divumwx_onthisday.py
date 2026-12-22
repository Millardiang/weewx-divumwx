# Copyright (C) 2026 Ian Millard
# GPLv3: see the LICENSE file

"""
divumwx_onthisday.py -- the figures behind DivumWX-3's On This Day page.

Builds the content of jsondata/onthisday.json: for today's calendar date
and for the current calendar month, one row per year the station has
data for, so the page can show each year's figures side by side, pick out
the records, and say when today or this month is on course to beat one.

Read from WeeWX's daily summaries (archive_day_<obs> tables), never the
archive table itself, so even 20+ years of history costs one small
indexed query per observation per year. The daily summaries keep the time
of each day's highest and lowest value, so the page can say *when* the
record was set (e.g. "11.2 degC at 14:20").

Values are always published in the DivumWX report's base units -- degC,
hPa, mm, m/s -- whatever unit system the database uses, and the page
converts them to the unit set the visitor picks (units.js), as it does
for archive.json and charts.json. Times are Unix epoch seconds; the page
shows them in the station's time zone (stationTime.js).

For the page's date picker it also keeps one file per calendar month,
jsondata/onthisday/01.json .. 12.json: every day of that month and the
month as a whole, in every year. The current month's file is rewritten each
run; the others about once a day, since only history is in them.

Used through the $divumwx_onthisday tag (user.divumwx_cards.DivumwxCards),
which only runs when a template asks for it -- in practice only
skins/DivumWX/jsondata/onthisday.json.tmpl.
"""

import calendar
import datetime
import json
import logging
import os
import time

log = logging.getLogger(__name__)

# The units every figure is published in (the DivumWX report's base units).
TARGET_UNITS = {
    'group_temperature': 'degree_C',
    'group_pressure': 'hPa',
    'group_rain': 'mm',
    'group_speed': 'meter_per_second',
}

# Observation -> the daily-summary columns this page uses.
OBS = ('outTemp', 'barometer', 'rain', 'windSpeed', 'windGust')

DAY_COLUMNS = 'dateTime, min, mintime, max, maxtime, sum, count, wsum, sumtime'


def _local_midnight(year, month, day):
    """Unix time of local midnight at the start of year-month-day -- the
    same instant WeeWX uses as the dateTime of that day's summary row."""
    return int(time.mktime((year, month, day, 0, 0, 0, 0, 0, -1)))


def _month_after(year, month):
    return (year + 1, 1) if month == 12 else (year, month + 1)


class _Converter(object):
    """Converts a value from the database's unit system to TARGET_UNITS."""

    def __init__(self, std_unit_system):
        import weewx.units
        self._units = weewx.units
        self._usys = std_unit_system
        self._cache = {}

    def __call__(self, obs, value):
        if value is None:
            return None
        if obs not in self._cache:
            unit, group = self._units.getStandardUnitType(self._usys, obs)
            self._cache[obs] = (unit, group, TARGET_UNITS.get(group))
        unit, group, target = self._cache[obs]
        if unit is None or target is None or unit == target:
            return value
        return self._units.convert(self._units.ValueTuple(value, unit, group), target)[0]


def _rows_for_span(dbm, start, stop):
    rows = {obs: _rows(dbm, obs, start, stop) for obs in OBS}
    # Gusts: older schemas have no windGust summary; WeeWX's combined
    # 'wind' summary keeps the day's highest gust as its max.
    if not any(r['count'] for r in rows['windGust']):
        rows['windGust'] = _rows(dbm, 'wind', start, stop)
    return rows


def _rows(dbm, obs, start, stop):
    """Daily-summary rows for obs with start <= dateTime < stop, as dicts.
    Returns [] if the station has no daily summary for obs."""
    table = '%s_day_%s' % (dbm.table_name, obs)
    sql = 'SELECT %s FROM %s WHERE dateTime >= ? AND dateTime < ? ORDER BY dateTime' % (DAY_COLUMNS, table)
    keys = [k.strip() for k in DAY_COLUMNS.split(',')]
    try:
        return [dict(zip(keys, row)) for row in dbm.genSql(sql, (start, stop))]
    except Exception as e:
        log.debug("onthisday: no daily summary for %s: %s", obs, e)
        return []


def _avg(rows):
    """Time-weighted mean over rows (wsum/sumtime), as WeeWX's own 'avg'
    aggregate; falls back to sum/count for summaries without sumtime."""
    wsum = sum(r['wsum'] or 0 for r in rows if r['count'])
    sumtime = sum(r['sumtime'] or 0 for r in rows if r['count'])
    if sumtime:
        return wsum / sumtime
    total = sum(r['sum'] or 0 for r in rows if r['count'])
    count = sum(r['count'] or 0 for r in rows)
    return total / count if count else None


def _extreme(rows, which):
    """(value, time) of the lowest ('min') or highest ('max') value in rows."""
    best = None
    for r in rows:
        if not r['count'] or r[which] is None:
            continue
        if best is None or (r[which] < best[0] if which == 'min' else r[which] > best[0]):
            best = (r[which], r[which + 'time'])
    return best or (None, None)


def _r(value, places):
    return None if value is None else round(value, places)


def _summarise(rows_by_obs, conv):
    """One year's figures for a span (a day or a month) from its rows."""
    t = rows_by_obs['outTemp']
    p = rows_by_obs['barometer']
    rain = rows_by_obs['rain']
    ws = rows_by_obs['windSpeed']
    wg = rows_by_obs['windGust']

    t_min, t_min_time = _extreme(t, 'min')
    t_max, t_max_time = _extreme(t, 'max')
    p_min, p_min_time = _extreme(p, 'min')
    p_max, p_max_time = _extreme(p, 'max')
    g_max, g_max_time = _extreme(wg, 'max')
    rain_days = [r for r in rain if r['count']]
    rain_total = sum(r['sum'] or 0 for r in rain_days) if rain_days else None

    return {
        'days': len([r for r in t if r['count']]),
        't_avg': _r(conv('outTemp', _avg(t)), 1),
        't_min': _r(conv('outTemp', t_min), 1), 't_min_time': t_min_time,
        't_max': _r(conv('outTemp', t_max), 1), 't_max_time': t_max_time,
        'p_min': _r(conv('barometer', p_min), 1), 'p_min_time': p_min_time,
        'p_max': _r(conv('barometer', p_max), 1), 'p_max_time': p_max_time,
        'rain': _r(conv('rain', rain_total), 1),
        'wind_avg': _r(conv('windSpeed', _avg(ws)), 2),
        'gust_max': _r(conv('windGust', g_max), 2), 'gust_max_time': g_max_time,
    }


def _day_means(rows, conv):
    """[(dateTime, mean)] for each day in rows that has temperature data."""
    out = []
    for r in rows:
        if r['count']:
            mean = _avg([r])
            if mean is not None:
                out.append((r['dateTime'], _r(conv('outTemp', mean), 1)))
    return out


def _compact(row):
    """Drop empty fields: the page treats a missing field as no data."""
    return {k: v for k, v in row.items() if v is not None}


def build_month(dbm, month, first_year, last_year, conv):
    """Every year's figures for one calendar month: the month as a whole
    ('months', one row per year) and each of its days ('days', keyed by day
    of the month, one row per year)."""
    months, days = [], {}
    for year in range(first_year, last_year + 1):
        start = _local_midnight(year, month, 1)
        ny, nm = _month_after(year, month)
        stop = _local_midnight(ny, nm, 1)
        rows = _rows_for_span(dbm, start, stop)

        # --- each day of this month in this year
        by_day = {}
        for obs, obs_rows in rows.items():
            for r in obs_rows:
                d = datetime.date.fromtimestamp(r['dateTime']).day
                by_day.setdefault(d, {o: [] for o in OBS})[obs].append(r)
        for d in sorted(by_day):
            row = _summarise(by_day[d], conv)
            if row['days'] or row['rain'] is not None:
                del row['days']
                row['year'] = year
                days.setdefault(str(d), []).append(_compact(row))

        # --- the month as a whole in this year
        row = _summarise(rows, conv)
        if row['days'] or row['rain'] is not None:
            means = _day_means(rows['outTemp'], conv)
            warm = max(means, key=lambda m: m[1]) if means else None
            cold = min(means, key=lambda m: m[1]) if means else None
            row.update({
                'year': year,
                'days_in_month': calendar.monthrange(year, month)[1],
                'warm_day': list(warm) if warm else None,
                'cold_day': list(cold) if cold else None,
            })
            months.append(_compact(row))
    return {'month': month, 'months': months, 'days': days}


def _header(report_time, first):
    today = datetime.date.fromtimestamp(report_time)
    return {
        'generated': int(report_time),
        'first': int(first),
        # the station's date at report time: rows for this day and this
        # month in this year are still in progress
        'today': [today.year, today.month, today.day],
        'units': {'temp': 'C', 'pressure': 'hPa', 'rain': 'mm', 'wind': 'm/s'},
    }


def _write_atomic(path, text):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, path)


def write_month_files(dbm, report_time, out_dir, conv, first, current):
    """Keep out_dir/01.json .. 12.json up to date for the page's date picker.

    The current month's file is rewritten on every run (today's figures
    change). The others only change when history does, so each is rebuilt
    when missing, more than a day old, or older than the start of the
    current month (so last month gets its final figures)."""
    os.makedirs(out_dir, exist_ok=True)
    today = datetime.date.fromtimestamp(report_time)
    first_year = datetime.date.fromtimestamp(first).year
    month_start = _local_midnight(today.year, today.month, 1)
    for month in range(1, 13):
        path = os.path.join(out_dir, '%02d.json' % month)
        if month != today.month:
            try:
                mtime = os.path.getmtime(path)
                if mtime > report_time - 86400 and mtime >= month_start:
                    continue
            except OSError:
                pass
            data = build_month(dbm, month, first_year, today.year, conv)
        else:
            data = current
        doc = dict(_header(report_time, first), **data)
        _write_atomic(path, json.dumps(doc, separators=(',', ':')))


def build(dbm, report_time, out_dir=None):
    """Today's On This Day figures as a dict (see the module docstring), and,
    with out_dir, the month files behind the page's date picker."""
    conv = _Converter(dbm.std_unit_system)
    today = datetime.date.fromtimestamp(report_time)
    first = dbm.firstGoodStamp()
    if first is None:
        return {'error': 'no data'}
    first_year = datetime.date.fromtimestamp(first).year

    current = build_month(dbm, today.month, first_year, today.year, conv)
    if out_dir:
        try:
            write_month_files(dbm, report_time, out_dir, conv, first, current)
        except Exception as e:
            log.error("onthisday: could not write the month files in %s: %s", out_dir, e)

    doc = _header(report_time, first)
    doc.update({
        'year': today.year,
        'month': today.month,
        'day': today.day,
        'day_stats': current['days'].get(str(today.day), []),
        'month_stats': current['months'],
    })
    return doc


def build_json(dbm, report_time, out_dir=None):
    """build() as a JSON string, or a JSON error object if it fails, so one
    bad query never breaks the template render."""
    try:
        return json.dumps(build(dbm, report_time, out_dir), separators=(',', ':'))
    except Exception as e:
        log.error("onthisday: could not build onthisday.json: %s", e)
        return json.dumps({'error': str(e)})
