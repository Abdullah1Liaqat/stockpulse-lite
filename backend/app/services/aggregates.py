import pandas as pd

from app.db import get_conn

LAST_FULL_MONTH = "2011-11"

_monthly: pd.DataFrame | None = None


def load_monthly() -> pd.DataFrame:
    global _monthly
    with get_conn() as conn:
        _monthly = pd.read_sql_query(
            "SELECT stock_code, MAX(description) AS description, "
            "year_month, SUM(line_total) AS revenue, "
            "SUM(quantity) AS units "
            "FROM transactions "
            "WHERE status='sale' AND year_month <= ? "
            "GROUP BY stock_code, year_month",
            conn,
            params=(LAST_FULL_MONTH,),
        )
    return _monthly


def get_monthly() -> pd.DataFrame:
    if _monthly is None:
        load_monthly()
    return _monthly