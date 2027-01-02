from fastapi import APIRouter

from app.db import query
from app.services.filters import build_where

router = APIRouter()

_cache: dict = {}
_CACHE_MAX = 200


@router.get("/kpis")
def kpis(date_from: str | None = None, date_to: str | None = None,
         country: str | None = None, product: str | None = None):
    key = (date_from, date_to, country, product)
    if key in _cache:
        return _cache[key]
    where, params = build_where(date_from, date_to, country, product)
    row = query(
        "SELECT "
        "COALESCE(SUM(CASE WHEN status='sale' THEN line_total END),0) AS gross, "
        "COALESCE(ABS(SUM(CASE WHEN status='cancelled_or_returned' "
        "THEN line_total END)),0) AS refunded, "
        "COUNT(DISTINCT CASE WHEN status='sale' THEN invoice_id END) AS orders, "
        "COALESCE(SUM(CASE WHEN status='sale' THEN quantity END),0) AS units, "
        "COUNT(DISTINCT CASE WHEN status='sale' THEN customer_id END) AS customers "
        f"FROM transactions {where}",
        params,
    )[0]
    gross, refunded, orders = row["gross"], row["refunded"], row["orders"]
    result = {
        "data_status": "ok" if orders > 0 else "insufficient",
        "gross_revenue": round(gross, 2),
        "refunded_value": round(refunded, 2),
        "net_revenue": round(gross - refunded, 2),
        "orders": orders,
        "units": row["units"],
        "average_order_value": round(gross / orders, 2) if orders else None,
        "active_customers": row["customers"],
    }
    if len(_cache) < _CACHE_MAX:
        _cache[key] = result
    return result