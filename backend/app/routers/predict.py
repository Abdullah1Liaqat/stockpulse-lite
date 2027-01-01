from fastapi import APIRouter
from pydantic import BaseModel

from app.services.predict import (TARGET_MONTH, build_features, get_model,
                                  top100_codes)

router = APIRouter()

NOTE = ("Estimate for Dec 2011 from a linear model. On the Sep to Nov 2011 "
        "test months it did not beat the naive last-month baseline, and it "
        "was never tested on December. Only 23 months of history; "
        "wholesale orders are lumpy; no cost data.")


class PredictIn(BaseModel):
    stock_code: str


@router.post("/predict")
def predict(body: PredictIn):
    code = body.stock_code.strip().upper()
    if code not in top100_codes():
        return {
            "data_status": "insufficient",
            "stock_code": code,
            "message": "Forecasts exist only for the top 100 products by gross revenue.",
            "limitation": NOTE,
        }
    X, desc, naive = build_features(code)
    estimate = float(get_model().predict(X)[0])
    return {
        "data_status": "ok",
        "stock_code": code,
        "description": desc,
        "target_month": TARGET_MONTH,
        "estimate": round(estimate, 2),
        "naive_baseline": round(naive, 2),
        "limitation": NOTE,
    }