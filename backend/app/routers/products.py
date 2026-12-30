from fastapi import APIRouter, Query

from app.db import query
from app.services.filters import build_where

router = APIRouter()


@router.get("/products/top")
def top_products(
    n: int = Query(10, ge=1, le=100),
    by: str = Query("revenue", pattern="^(revenue|units)$"),
    date_from: str | None = None,
    date_to: str | None = None,
    country: str | None = None,
    product: str | None = None,
):
    where, params = build_where(date_from, date_to, country, product)
    sale = "status='sale'"
    where = f"{where} AND {sale}" if where else f"WHERE {sale}"
    order = "revenue" if by == "revenue" else "units"

    total = query(
        "SELECT COALESCE(SUM(line_total),0) AS rev, "
        "COALESCE(SUM(quantity),0) AS units "
        f"FROM transactions {where}",
        params,
    )[0]

    rows = query(
        "SELECT stock_code, MAX(description) AS description, "
        "SUM(line_total) AS revenue, SUM(quantity) AS units "
        f"FROM transactions {where} "
        f"GROUP BY stock_code ORDER BY {order} DESC LIMIT ?",
        params + (n,),
    )
    base = total["rev"] if by == "revenue" else total["units"]
    products = [
        {
            "stock_code": r["stock_code"],
            "description": r["description"],
            "revenue": round(r["revenue"], 2),
            "units": r["units"],
            "share": round(r[order] / base, 4) if base else None,
        }
        for r in rows
    ]
    return {
        "data_status": "ok" if products else "insufficient",
        "ranked_by": by,
        "products": products,
    }
@router.get("/products/bottom")
def bottom_products(
    n: int = Query(10, ge=1, le=100),
    date_from: str | None = None,
    date_to: str | None = None,
    country: str | None = None,
    product: str | None = None,
):
    where, params = build_where(date_from, date_to, country, product)
    sale = "status='sale'"
    where = f"{where} AND {sale}" if where else f"WHERE {sale}"
    rows = query(
        "SELECT stock_code, MAX(description) AS description, "
        "SUM(line_total) AS revenue, SUM(quantity) AS units, "
        "COUNT(DISTINCT year_month) AS active_months "
        f"FROM transactions {where} "
        "GROUP BY stock_code "
        "HAVING SUM(quantity) >= 50 AND COUNT(DISTINCT year_month) >= 3 "
        "ORDER BY revenue ASC LIMIT ?",
        params + (n,),
    )
    items = [
        {
            "stock_code": r["stock_code"],
            "description": r["description"],
            "revenue": round(r["revenue"], 2),
            "units": r["units"],
            "active_months": r["active_months"],
            "data_status": "ok",
        }
        for r in rows
    ]
    return {
        "data_status": "ok" if items else "insufficient",
        "rule": "min 50 units sold and 3 active months",
        "products": items,
    }