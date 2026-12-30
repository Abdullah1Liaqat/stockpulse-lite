from fastapi import APIRouter, Query

from app.services.watchlist import compute_watchlist

router = APIRouter()


@router.get("/watchlist")
def watchlist(limit: int = Query(100, ge=1, le=1000)):
    items = compute_watchlist()
    return {
        "data_status": "ok" if items else "insufficient",
        "rule": ("Passes min 50 units and 3 active months, and either last-3-month "
                 "average revenue is at least 50% below the previous 6 months, "
                 "or no sales in the last 2 full months."),
        "total_flagged": len(items),
        "products": items[:limit],
    }