from fastapi import APIRouter

from app.db import query

router = APIRouter()


@router.get("/trends/weekday-hour")
def weekday_hour():
    rows = query(
        "SELECT weekday, hour, COUNT(DISTINCT invoice_id) AS orders "
        "FROM transactions WHERE status='sale' "
        "GROUP BY weekday, hour ORDER BY weekday, hour"
    )
    return {
        "data_status": "ok" if rows else "insufficient",
        "cells": rows,
    }