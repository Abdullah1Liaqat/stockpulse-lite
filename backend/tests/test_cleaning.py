import pandas as pd

from app.services.cleaning import classify_rows, drop_exact_duplicates

COLS = ["invoice_id", "stock_code", "quantity", "unit_price"]


def make_df():
    rows = [
        ("1001", "85123A", 5, 2.5),     # sale
        ("1002", "POST", 1, 18.0),      # non_product
        ("1003", "22423", -3, 4.0),     # inventory_adjustment
        ("C1004", "22423", -2, 4.0),    # cancelled_or_returned
        ("1005", "21212", 4, 0.0),      # bad_price
        ("C1006", "POST", -1, 18.0),    # non_product beats C rule
        ("1007", "85099B", 0, 3.0),     # inventory_adjustment (qty 0)
    ]
    df = pd.DataFrame(rows, columns=COLS)
    for c in ["invoice_id", "stock_code"]:
        df[c] = df[c].astype("string")
    return df


def test_each_row_lands_in_one_bucket():
    log = []
    out = classify_rows(make_df(), log)
    assert list(out["bucket"]) == [
        "sale", "non_product", "inventory_adjustment",
        "cancelled_or_returned", "bad_price", "non_product",
        "inventory_adjustment",
    ]


def test_log_accounts_for_every_row():
    log = []
    out = classify_rows(make_df(), log)
    assert len(log) == 4
    removed = sum(r["rows_affected"] for r in log)
    sales = int((out["bucket"] == "sale").sum())
    assert removed + sales == len(out)
    assert log[-1]["rows_after"] == sales


def test_duplicates_dropped_and_logged():
    df = pd.concat([make_df(), make_df().iloc[[0]]], ignore_index=True)
    log = []
    out = drop_exact_duplicates(df, log)
    assert len(out) == len(make_df())
    assert log[0]["rows_affected"] == 1