from fastapi import APIRouter, Query

from app.db import query
from app.services.filters import build_where

router = APIRouter()

MIN_UNITS = 50
MIN_MONTHS = 3


@router.get("/returns/products")
def returns_products(
    n: int = Query(15, ge=1, le=100),
    date_from: str | None = None,
    date_to: str | None = None,
    country: str | None = None,
    product: str | None = None,
):
    where, params = build_where(date_from, date_to, country, product)
    rows = query(
        "SELECT stock_code, MAX(description) AS description, "
        "COALESCE(SUM(CASE WHEN status='sale' THEN quantity END),0) AS sold_units, "
        "COALESCE(ABS(SUM(CASE WHEN status='cancelled_or_returned' "
        "THEN quantity END)),0) AS returned_units, "
        "COALESCE(SUM(CASE WHEN status='sale' THEN line_total END),0) AS sold_value, "
        "COALESCE(ABS(SUM(CASE WHEN status='cancelled_or_returned' "
        "THEN line_total END)),0) AS returned_value, "
        "COUNT(DISTINCT CASE WHEN status='sale' THEN year_month END) AS active_months "
        f"FROM transactions {where} GROUP BY stock_code",
        params,
    )
    passing = [r for r in rows
               if r["sold_units"] >= MIN_UNITS and r["active_months"] >= MIN_MONTHS]
    passing.sort(key=lambda r: r["returned_units"] / r["sold_units"], reverse=True)
    items = [
        {
            "stock_code": r["stock_code"],
            "description": r["description"],
            "sold_units": r["sold_units"],
            "returned_units": r["returned_units"],
            "return_rate": round(r["returned_units"] / r["sold_units"], 4),
            "returned_value": round(r["returned_value"], 2),
            "active_months": r["active_months"],
            "data_status": "ok",
        }
        for r in passing[:n]
    ]
    return {
        "data_status": "ok" if items else "insufficient",
        "rule": f"min {MIN_UNITS} units sold and {MIN_MONTHS} active months",
        "products_ranked": len(passing),
        "products_excluded_insufficient": len(rows) - len(passing),
        "products": items,
    }