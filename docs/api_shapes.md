# API shapes (for Lane B)

Base URL: `VITE_API_URL` (local: http://localhost:8000). All responses are JSON except the CSV export.
Every data response has `data_status`: `ok`, `limited` or `insufficient`. Show a clear message when it is `insufficient`.

## GET /watchlist?limit=100
```json
{
  "data_status": "ok",
  "rule": "Passes min 50 units and 3 active months, and either last-3-month average revenue is at least 50% below the previous 6 months, or no sales in the last 2 full months.",
  "total_flagged": 1423,
  "products": [
    {
      "stock_code": "47566",
      "description": "PARTY BUNTING",
      "last3_avg_revenue": 4946.8,
      "prev6_avg_revenue": 12641.17,
      "reason": "Average monthly revenue in the last 3 months (4946.80) is 60.9% below the previous 6 months (12641.17)."
    }
  ]
}
```

## GET /export/watchlist.csv
CSV file download. Use a plain link: `<a href={API_URL + "/export/watchlist.csv"}>`.

## POST /predict
Request: `{"stock_code": "85123A"}`
```json
{
  "data_status": "ok",
  "stock_code": "85123A",
  "description": "WHITE HANGING HEART T-LIGHT HOLDER",
  "target_month": "2011-12",
  "estimate": 7988.84,
  "naive_baseline": 14356.22,
  "limitation": "Estimate for Dec 2011 from a linear model. ..."
}
```
Not in the top 100 products:
```json
{
  "data_status": "insufficient",
  "stock_code": "ZZZ999",
  "message": "Forecasts exist only for the top 100 products by gross revenue.",
  "limitation": "..."
}
```
Product picker: use `GET /products/top?n=100&date_to=2011-11-30` (same top 100 as the model).

## GET /model/metrics
Returns the saved JSON as is. Keys: `target`, `train_target_months`, `test_target_months`,
`n_train_rows`, `n_test_rows`, `features`, `results` (list of {model, MAE, RMSE, R2}),
`pct_products_linear_beats_naive`, `pct_products_random_forest_beats_naive`, `limitation`.
Show `results` as the metrics table and `limitation` as text.

## POST /assistant/ask  (NOT LIVE YET, built in Phase 7)
Request: `{"question": "Which products generated the most revenue this quarter?"}`
```json
{
  "answer": "text",
  "route": "DATA",
  "sources": [
    {"title": "string", "url": "string or null", "file": "string or null", "snippet": "string"}
  ]
}
```
`route` is `DATA` or `KNOWLEDGE`. If evidence is weak, `answer` says "I don't have enough evidence in my sources." and `sources` is empty.

## Other endpoints partner may need
- GET /health -> `{"status","date_from","date_to","rows"}`
- GET /model/metrics, GET /kpis (for the About page numbers)