from fastapi import APIRouter

from app.db import query
from app.services.filters import build_where

router = APIRouter()

LAST_FULL_DAY = "2011-11-30"


@router.get("/trends/monthly")
def monthly(date_from: str | None = None, date_to: str | None = None,
            country: str | None = None, product: str | None = None):
    date_to = date_to or LAST_FULL_DAY
    where, params = build_where(date_from, date_to, country, product)
    rows = query(
        "SELECT year_month, "
        "COALESCE(SUM(CASE WHEN status='sale' THEN line_total END),0) AS gross, "
        "COALESCE(ABS(SUM(CASE WHEN status='cancelled_or_returned' "
        "THEN line_total END)),0) AS refunded, "
        "COUNT(DISTINCT CASE WHEN status='sale' THEN invoice_id END) AS orders "
        f"FROM transactions {where} "
        "GROUP BY year_month ORDER BY year_month",
        params,
    )
    months = []
    for r in rows:
        gross, refunded, orders = r["gross"], r["refunded"], r["orders"]
        months.append({
            "year_month": r["year_month"],
            "gross_revenue": round(gross, 2),
            "refunded_value": round(refunded, 2),
            "net_revenue": round(gross - refunded, 2),
            "orders": orders,
            "average_order_value": round(gross / orders, 2) if orders else None,
        })
    return {
        "data_status": "ok" if len(months) >= 3 else "limited" if months else "insufficient",
        "months": months,
    }