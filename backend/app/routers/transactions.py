from fastapi import APIRouter, Query

from app.db import query
from app.services.filters import build_where

router = APIRouter()

SORT_COLUMNS = {
    "invoice_id", "stock_code", "description", "quantity",
    "invoice_date", "unit_price", "customer_id", "country",
    "line_total", "status",
}


@router.get("/transactions")
def transactions(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    search: str | None = None,
    sort: str = Query("invoice_date"),
    order: str = Query("desc", pattern="^(asc|desc)$"),
    date_from: str | None = None,
    date_to: str | None = None,
    country: str | None = None,
):
    if sort not in SORT_COLUMNS:
        sort = "invoice_date"
    where, params = build_where(date_from, date_to, country, search)

    total = query(
        f"SELECT COUNT(*) AS n FROM transactions {where}", params
    )[0]["n"]

    rows = query(
        "SELECT invoice_id, stock_code, description, quantity, "
        "invoice_date, unit_price, customer_id, country, "
        "line_total, status "
        f"FROM transactions {where} "
        f"ORDER BY {sort} {order.upper()}, rowid "
        "LIMIT ? OFFSET ?",
        params + (page_size, (page - 1) * page_size),
    )
    return {
        "data_status": "ok" if total > 0 else "insufficient",
        "page": page,
        "page_size": page_size,
        "total_rows": total,
        "total_pages": -(-total // page_size),
        "rows": rows,
    }