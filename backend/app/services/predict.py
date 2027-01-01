from pathlib import Path

import joblib
import pandas as pd

from app.services.aggregates import get_monthly

MODEL_FILE = Path(__file__).resolve().parents[2] / "models" / "revenue_model.joblib"
LAST_MONTH = "2011-11"
TARGET_MONTH = "2011-12"
_model = None


def get_model():
    global _model
    if _model is None:
        _model = joblib.load(MODEL_FILE)
    return _model


def top100_codes() -> set:
    df = get_monthly()
    return set(df.groupby("stock_code")["revenue"].sum().nlargest(100).index)


def build_features(code: str):
    df = get_monthly()
    p = df[df["stock_code"] == code].set_index("year_month")
    desc = p["description"].max()
    months = pd.period_range(p.index.min(), LAST_MONTH, freq="M").astype(str)
    p = p.reindex(months)
    rev = p["revenue"].fillna(0)
    units = p["units"].fillna(0)
    price = (rev / units).where(units > 0).ffill()

    lag2 = rev.iloc[-2] if len(rev) >= 2 else 0.0
    lag3 = rev.iloc[-3] if len(rev) >= 3 else 0.0
    lag1 = rev.iloc[-1]
    row = {
        "rev_lag1": lag1,
        "rev_lag2": lag2,
        "rev_lag3": lag3,
        "rev_roll_mean3": (lag1 + lag2 + lag3) / 3,
        "units_lag1": units.iloc[-1],
        "avg_price_lag1": price.iloc[-1],
        "months_since_first_sale": len(months) - 1,
        "is_q4": 1,
        "month_number": 12,
    }
    return pd.DataFrame([row]), desc, float(lag1)