from fastapi import APIRouter

from app.db import query
from app.services.filters import build_where

router = APIRouter()


@router.get("/countries")
def countries(date_from: str | None = None, date_to: str | None = None,
              product: str | None = None):
    where, params = build_where(date_from, date_to, None, product)
    rows = query(
        "SELECT country, "
        "COALESCE(SUM(CASE WHEN status='sale' THEN line_total END),0) AS gross, "
        "COALESCE(ABS(SUM(CASE WHEN status='cancelled_or_returned' "
        "THEN line_total END)),0) AS refunded, "
        "COUNT(DISTINCT CASE WHEN status='sale' THEN invoice_id END) AS orders "
        f"FROM transactions {where} "
        "GROUP BY country ORDER BY gross DESC",
        params,
    )
    total = sum(r["gross"] for r in rows)
    items = [
        {
            "country": r["country"],
            "gross_revenue": round(r["gross"], 2),
            "refunded_value": round(r["refunded"], 2),
            "net_revenue": round(r["gross"] - r["refunded"], 2),
            "orders": r["orders"],
            "share": round(r["gross"] / total, 4) if total else None,
        }
        for r in rows
    ]
    return {
        "data_status": "ok" if items else "insufficient",
        "countries": items,
    }