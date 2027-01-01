import pytest

ENDPOINTS = [
    ("/kpis", {"gross_revenue", "refunded_value", "net_revenue", "orders",
               "units", "average_order_value", "active_customers"}),
    ("/trends/monthly", {"months"}),
    ("/products/top", {"products", "ranked_by"}),
    ("/products/bottom", {"products", "rule"}),
    ("/products/85123A", {"monthly_history", "return_rate"}),
    ("/countries", {"countries"}),
    ("/customers/repeat", {"customers", "order_value_distribution"}),
    ("/returns/products", {"products", "products_ranked"}),
    ("/watchlist", {"products", "total_flagged", "rule"}),
    ("/transactions?page_size=5", {"rows", "total_rows"}),
    ("/model/metrics", {"results", "features", "limitation"}),
]


@pytest.mark.parametrize("path,keys", ENDPOINTS)
def test_endpoint_keys(client, path, keys):
    r = client.get(path)
    assert r.status_code == 200
    assert keys <= set(r.json())


def test_watchlist_csv(client):
    r = client.get("/export/watchlist.csv")
    assert r.status_code == 200
    assert r.text.startswith("stock_code,description")


def test_revenue_identity(client):
    d = client.get("/kpis").json()
    assert round(d["gross_revenue"] - d["refunded_value"], 2) == d["net_revenue"]


def test_predict_ok(client):
    d = client.post("/predict", json={"stock_code": "85123A"}).json()
    assert d["data_status"] == "ok"
    assert isinstance(d["estimate"], float)
    assert d["limitation"]


def test_predict_insufficient(client):
    d = client.post("/predict", json={"stock_code": "ZZZ999"}).json()
    assert d["data_status"] == "insufficient"
    assert d["limitation"]


def test_unknown_product_404(client):
    assert client.get("/products/ZZZ999").status_code == 404


def test_minimum_data_rule(client):
    d = client.get("/returns/products?n=100").json()
    assert d["products_excluded_insufficient"] > 0
    assert all(p["sold_units"] >= 50 and p["active_months"] >= 3
               for p in d["products"])