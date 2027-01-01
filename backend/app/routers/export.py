import csv
import io

from fastapi import APIRouter
from fastapi.responses import Response

from app.services.watchlist import compute_watchlist

router = APIRouter()

FIELDS = ["stock_code", "description", "last3_avg_revenue",
          "prev6_avg_revenue", "reason"]


@router.get("/export/watchlist.csv")
def export_watchlist():
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=FIELDS)
    writer.writeheader()
    writer.writerows(compute_watchlist())
    return Response(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=watchlist.csv"},
    )