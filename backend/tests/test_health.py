def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["rows"] > 0
    assert body["date_from"] == "2009-12-01"
    assert body["date_to"] == "2011-12-09"