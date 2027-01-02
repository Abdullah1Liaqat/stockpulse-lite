import calendar
import re
from datetime import date

MONTHS = {m.lower(): i for i, m in enumerate(calendar.month_name) if m}


def _quarter(year, q):
    m1 = 3 * (q - 1) + 1
    m3 = m1 + 2
    return date(year, m1, 1), date(year, m3, calendar.monthrange(year, m3)[1])


def _month(year, month):
    return date(year, month, 1), date(year, month, calendar.monthrange(year, month)[1])


def _shift(year, n, size, delta):
    idx = year * size + (n - 1) + delta
    return idx // size, idx % size + 1


def resolve_period(text, data_start, data_end):
    t = text.lower()
    start = end = None
    label = "whole dataset"
    cq = (data_end.month - 1) // 3 + 1
    iso = re.findall(r"\d{4}-\d{2}-\d{2}", t)
    m_q = re.search(r"\bq([1-4])\s*(?:of\s*)?(\d{4})\b", t)
    names = "|".join(MONTHS)
    m_my = re.search(r"\b(" + names + r")\s+(\d{4})\b", t)
    m_y = re.search(r"\b(?:19|20)\d{2}\b", t)
    try:
        if iso:
            start = date.fromisoformat(iso[0])
            end = date.fromisoformat(iso[-1])
            if start > end:
                start, end = end, start
            label = "explicit dates"
        elif "this quarter" in t:
            start, end = _quarter(data_end.year, cq)
            label = "this quarter"
        elif "last quarter" in t:
            y, q = _shift(data_end.year, cq, 4, -1)
            start, end = _quarter(y, q)
            label = "last quarter"
        elif "this month" in t:
            start, end = _month(data_end.year, data_end.month)
            label = "this month"
        elif "last month" in t:
            y, m = _shift(data_end.year, data_end.month, 12, -1)
            start, end = _month(y, m)
            label = "last month"
        elif m_q:
            start, end = _quarter(int(m_q.group(2)), int(m_q.group(1)))
            label = "Q" + m_q.group(1) + " " + m_q.group(2)
        elif m_my:
            start, end = _month(int(m_my.group(2)), MONTHS[m_my.group(1)])
            label = m_my.group(0)
        elif "this year" in t:
            start, end = date(data_end.year, 1, 1), date(data_end.year, 12, 31)
            label = "this year"
        elif "last year" in t:
            y = data_end.year - 1
            start, end = date(y, 1, 1), date(y, 12, 31)
            label = "last year"
        elif m_y:
            y = int(m_y.group(0))
            start, end = date(y, 1, 1), date(y, 12, 31)
            label = "in " + str(y)
    except ValueError:
        return {"date_from": None, "date_to": None, "label": label,
                "partial": False, "error": "I could not read that date."}

    if start is None:
        return {"date_from": data_start.isoformat(), "date_to": data_end.isoformat(),
                "label": "whole dataset", "partial": False, "error": None}

    if end < data_start or start > data_end:
        msg = ("That period is outside the data. The dataset covers "
               + data_start.isoformat() + " to " + data_end.isoformat() + ".")
        return {"date_from": None, "date_to": None, "label": label,
                "partial": False, "error": msg}

    partial = end > data_end or start < data_start
    return {"date_from": max(start, data_start).isoformat(),
            "date_to": min(end, data_end).isoformat(),
            "label": label, "partial": partial, "error": None}