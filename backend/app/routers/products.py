from fastapi import APIRouter, HTTPException, Query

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
@router.get("/products/{stock_code}")
def product_detail(
    stock_code: str,
    date_from: str | None = None,
    date_to: str | None = None,
    country: str | None = None,
):
    date_to = date_to or "2011-11-30"
    where, params = build_where(date_from, date_to, country, None)
    where = f"{where} AND stock_code = ?"
    params = params + (stock_code.upper(),)

    months = query(
        "SELECT year_month, "
        "COALESCE(SUM(CASE WHEN status='sale' THEN line_total END),0) AS revenue, "
        "COALESCE(SUM(CASE WHEN status='sale' THEN quantity END),0) AS units, "
        "COALESCE(ABS(SUM(CASE WHEN status='cancelled_or_returned' "
        "THEN quantity END)),0) AS returned_units "
        f"FROM transactions {where} GROUP BY year_month ORDER BY year_month",
        params,
    )
    if not months:
        raise HTTPException(status_code=404, detail="Product not found")

    desc = query(
        f"SELECT MAX(description) AS d FROM transactions {where}", params
    )[0]["d"]

    sold = sum(m["units"] for m in months)
    returned = sum(m["returned_units"] for m in months)
    revenue = sum(m["revenue"] for m in months)
    active = sum(1 for m in months if m["units"] > 0)
    enough = sold >= 50 and active >= 3

    return {
        "data_status": "ok" if enough else "insufficient",
        "stock_code": stock_code.upper(),
        "description": desc,
        "gross_revenue": round(revenue, 2),
        "sold_units": sold,
        "returned_units": returned,
        "return_rate": round(returned / sold, 4) if enough else None,
        "active_months": active,
        "monthly_history": [
            {
                "year_month": m["year_month"],
                "revenue": round(m["revenue"], 2),
                "units": m["units"],
            }
            for m in months
        ],
    }