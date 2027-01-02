import sqlite3
from datetime import date
from functools import lru_cache

from app.config import settings


def _rows(sql, params=()):
    con = sqlite3.connect(str(settings.db_file))
    con.row_factory = sqlite3.Row
    try:
        return [dict(r) for r in con.execute(sql, params).fetchall()]
    finally:
        con.close()


@lru_cache(maxsize=1)
def data_range():
    r = _rows("SELECT MIN(invoice_date_only) a, MAX(invoice_date_only) b FROM transactions")[0]
    return date.fromisoformat(r["a"][:10]), date.fromisoformat(r["b"][:10])


def top_products(date_from, date_to, by="revenue", n=5):
    order = "units" if by == "units" else "revenue"
    sql = (
        "SELECT stock_code, MAX(description) AS description, "
        "ROUND(SUM(line_total), 2) AS revenue, SUM(quantity) AS units "
        "FROM transactions WHERE status = 'sale' "
        "AND invoice_date_only BETWEEN ? AND ? "
        "GROUP BY stock_code ORDER BY " + order + " DESC LIMIT ?"
    )
    return _rows(sql, (date_from, date_to, n))


def revenue_summary(date_from, date_to):
    sql = (
        "SELECT "
        "ROUND(SUM(CASE WHEN status = 'sale' THEN line_total ELSE 0 END), 2) AS gross, "
        "ROUND(-SUM(CASE WHEN status = 'cancelled_or_returned' THEN line_total ELSE 0 END), 2) AS refunded, "
        "COUNT(DISTINCT CASE WHEN status = 'sale' THEN invoice_id END) AS orders "
        "FROM transactions WHERE invoice_date_only BETWEEN ? AND ?"
    )
    r = _rows(sql, (date_from, date_to))[0]
    r["gross"] = r["gross"] or 0
    r["refunded"] = r["refunded"] or 0
    r["net"] = round(r["gross"] - r["refunded"], 2)
    return r


def product_returns(stock_code):
    sql = (
        "SELECT stock_code, MAX(description) AS description, "
        "SUM(CASE WHEN status = 'sale' THEN quantity ELSE 0 END) AS units_sold, "
        "-SUM(CASE WHEN status = 'cancelled_or_returned' THEN quantity ELSE 0 END) AS units_cancelled, "
        "SUM(CASE WHEN status = 'sale' THEN line_total ELSE 0 END) AS value_sold, "
        "-SUM(CASE WHEN status = 'cancelled_or_returned' THEN line_total ELSE 0 END) AS value_cancelled, "
        "COUNT(DISTINCT CASE WHEN status = 'sale' THEN year_month END) AS active_months "
        "FROM transactions WHERE stock_code = ? GROUP BY stock_code"
    )
    rows = _rows(sql, (stock_code.upper(),))
    if not rows:
        return None
    r = rows[0]
    ok = (r["units_sold"] or 0) >= 50 and (r["active_months"] or 0) >= 3
    r["data_status"] = "ok" if ok else "insufficient"
    if ok:
        r["unit_rate_pct"] = round(100 * r["units_cancelled"] / r["units_sold"], 2)
        r["value_rate_pct"] = round(100 * r["value_cancelled"] / r["value_sold"], 2)
    return r


def watchlist(n=5):
    from app.services.watchlist import compute_watchlist

    res = compute_watchlist()
    if hasattr(res, "to_dict"):
        res = res.to_dict("records")
    return list(res)[:n]