from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db import query
from app.routers import kpis, trends, products, countries, customers, returns, watchlist, export, transactions,model, predict,heatmap, assistant
from contextlib import asynccontextmanager

from app.services.aggregates import load_monthly

@asynccontextmanager
async def lifespan(app):
    load_monthly()
    yield


app = FastAPI(title="StockPulse Lite API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(kpis.router)
app.include_router(trends.router)
app.include_router(products.router)
app.include_router(countries.router)
app.include_router(customers.router)
app.include_router(returns.router)
app.include_router(watchlist.router)
app.include_router(export.router)
app.include_router(transactions.router)
app.include_router(model.router)
app.include_router(predict.router)
app.include_router(assistant.router)
app.include_router(heatmap.router)

@app.get("/health")
def health():
    row = query(
        "SELECT MIN(invoice_date_only) AS date_from, "
        "MAX(invoice_date_only) AS date_to, COUNT(*) AS rows "
        "FROM transactions"
    )[0]
    return {"status": "ok", **row}