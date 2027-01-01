from fastapi import APIRouter

from app.db import query
from app.services.filters import build_where

router = APIRouter()

VALUE_EDGES = [0, 50, 100, 200, 500, 1000, 2000, 5000, 10000]
ORDER_BINS = [(1, 1, "1"), (2, 2, "2"), (3, 3, "3"),
              (4, 5, "4-5"), (6, 10, "6-10"), (11, None, "11+")]


def _and(where: str, cond: str) -> str:
    return f"{where} AND {cond}" if where else f"WHERE {cond}"


@router.get("/customers/repeat")
def repeat(date_from: str | None = None, date_to: str | None = None,
           country: str | None = None):
    where, params = build_where(date_from, date_to, country, None)
    w_sale = _and(where, "status='sale'")
    w_cust = _and(w_sale, "customer_id IS NOT NULL")

    invoices = query(
        "SELECT invoice_id, SUM(line_total) AS total "
        f"FROM transactions {w_sale} GROUP BY invoice_id",
        params,
    )
    customers = query(
        "SELECT customer_id, COUNT(DISTINCT invoice_id) AS orders "
        f"FROM transactions {w_cust} GROUP BY customer_id",
        params,
    )

    value_bins = []
    for i, lo in enumerate(VALUE_EDGES):
        hi = VALUE_EDGES[i + 1] if i + 1 < len(VALUE_EDGES) else None
        label = f"{lo}-{hi}" if hi else f"{lo}+"
        count = sum(1 for r in invoices
                    if r["total"] >= lo and (hi is None or r["total"] < hi))
        value_bins.append({"bin": label, "invoices": count})

    order_bins = []
    for lo, hi, label in ORDER_BINS:
        count = sum(1 for c in customers
                    if c["orders"] >= lo and (hi is None or c["orders"] <= hi))
        order_bins.append({"orders": label, "customers": count})

    n = len(customers)
    repeat_n = sum(1 for c in customers if c["orders"] >= 2)
    return {
        "data_status": "ok" if n > 0 else "insufficient",
        "customers": n,
        "repeat_customers": repeat_n,
        "one_time_customers": n - repeat_n,
        "repeat_share": round(repeat_n / n, 4) if n else None,
        "orders_per_customer": order_bins,
        "order_value_distribution": value_bins,
    }