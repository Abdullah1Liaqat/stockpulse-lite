import json
from pathlib import Path

from fastapi import APIRouter, HTTPException

router = APIRouter()

MODELS_DIR = Path(__file__).resolve().parents[2] / "models"
METRICS_FILE = MODELS_DIR / "revenue_model_metrics.json"


@router.get("/model/metrics")
def model_metrics():
    if not METRICS_FILE.exists():
        raise HTTPException(status_code=404, detail="Metrics file not found")
    return json.loads(METRICS_FILE.read_text(encoding="utf-8"))