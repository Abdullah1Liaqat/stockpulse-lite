import pandas as pd
import numpy as np
from pathlib import Path

COLUMN_MAP = {
    "Invoice": "invoice_id",
    "StockCode": "stock_code",
    "Description": "description",
    "Quantity": "quantity",
    "InvoiceDate": "invoice_date",
    "Price": "unit_price",
    "Customer ID": "customer_id",
    "Country": "country",
}


def standardize(df: pd.DataFrame) -> pd.DataFrame:
    """Step 2.2: rename columns, parse types, strip text, uppercase stock codes."""
    df = df.rename(columns=COLUMN_MAP).copy()

    missing = set(COLUMN_MAP.values()) - set(df.columns)
    if missing:
        raise ValueError(f"Missing expected columns: {missing}")

    df["invoice_date"] = pd.to_datetime(df["invoice_date"])
    df["customer_id"] = df["customer_id"].astype("Int64")

    for col in ["invoice_id", "stock_code", "description", "country"]:
        df[col] = df[col].astype("string").str.strip()
    df["stock_code"] = df["stock_code"].str.upper()

    return df
def log_rule(log: list, rule: str, before: int, after: int, reason: str,
             affected: int | None = None) -> None:
    """Record one cleaning rule for docs/cleaning_log.md."""
    log.append({
        "rule": rule,
        "rows_before": before,
        "rows_affected": before - after if affected is None else affected,
        "rows_after": after,
        "reason": reason,
    })

def drop_exact_duplicates(df: pd.DataFrame, log: list) -> pd.DataFrame:
    """Step 2.3: drop rows identical across all columns."""
    before = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    log_rule(log, "drop_exact_duplicates", before, len(df),
             "Rows identical in every column are repeated entries")
    return df

PRODUCT_CODE_RE = r"^\d{5}[A-Z]{0,2}$"   # stock codes are already uppercased


def classify_rows(df: pd.DataFrame, log: list) -> pd.DataFrame:
    """Step 2.4: assign each row to exactly one bucket, rules in plan order."""
    code_ok = df["stock_code"].str.match(PRODUCT_CODE_RE).fillna(False).astype(bool)
    is_c = df["invoice_id"].str.startswith("C").fillna(False).astype(bool)

    conditions = [
        ~code_ok,                          # 1. not a product code
        (~is_c) & (df["quantity"] <= 0),   # 2. stock write-off
        is_c,                              # 3. cancelled / returned
        df["unit_price"] <= 0,             # 4. zero or negative price
    ]
    choices = ["non_product", "inventory_adjustment",
               "cancelled_or_returned", "bad_price"]
    df = df.copy()
    df["bucket"] = np.select(conditions, choices, default="sale")

    reasons = {
        "non_product": "Stock code is not a product code (postage, fees, manual, test)",
        "inventory_adjustment": "Non-C invoice with zero or negative quantity (write-off)",
        "cancelled_or_returned": "Invoice starts with C (kept, reported separately)",
        "bad_price": "Zero or negative unit price on remaining rows",
    }
    remaining = len(df)
    for b in choices:
        n = int((df["bucket"] == b).sum())
        log_rule(log, f"classify_{b}", remaining, remaining - n, reasons[b])
        remaining -= n
    return df

def fix_text(df: pd.DataFrame, log: list) -> pd.DataFrame:
    """Step 2.5: one clean description per stock code, EIRE -> Ireland."""
    df = df.copy()
    n = len(df)

    # Most frequent non-empty description per stock code (ties: alphabetical)
    desc = df["description"].str.upper().str.strip()
    desc = desc.mask(desc == "")
    counts = (
        pd.DataFrame({"stock_code": df["stock_code"], "d": desc})
        .dropna(subset=["d"])
        .groupby(["stock_code", "d"]).size().reset_index(name="n")
        .sort_values(["stock_code", "n", "d"], ascending=[True, False, True])
        .drop_duplicates("stock_code")
    )
    best = counts.set_index("stock_code")["d"]

    new_desc = df["stock_code"].map(best).fillna("UNKNOWN").astype("string")
    changed = int((df["description"].fillna("") != new_desc).sum())
    df["description"] = new_desc
    log_rule(log, "standardize_description", n, n,
             "Most frequent non-empty description per stock code; UNKNOWN if none",
             affected=changed)

    eire = int((df["country"] == "EIRE").sum())
    df["country"] = df["country"].replace({"EIRE": "Ireland"})
    log_rule(log, "map_country_eire", n, n, "EIRE renamed to Ireland", affected=eire)
    return df


def add_derived_columns(df: pd.DataFrame, log: list) -> pd.DataFrame:
    """Steps 2.6: add totals and time fields for rows that will be kept."""
    df = df.copy()
    kept = df["bucket"].isin(["sale", "cancelled_or_returned"]).copy()

    df["line_total"] = df["quantity"] * df["unit_price"]
    df["invoice_date_only"] = df["invoice_date"].dt.date
    df["year"] = df["invoice_date"].dt.year
    df["month"] = df["invoice_date"].dt.month
    df["year_month"] = df["invoice_date"].dt.to_period("M").astype("string")
    df["weekday"] = df["invoice_date"].dt.day_name()
    df["hour"] = df["invoice_date"].dt.hour
    df["status"] = df["bucket"].map({
        "sale": "sale",
        "cancelled_or_returned": "cancelled_or_returned",
    })

    log_rule(
        log,
        "derive_columns",
        len(df),
        len(df),
        "Added line_total and invoice time fields; status assigned to kept rows",
        affected=int(kept.sum()),
    )
    return df


def flag_outliers(df: pd.DataFrame, log: list) -> pd.DataFrame:
    """Step 2.7: flag, but do not remove, unusually large quantities."""
    df = df.copy()
    threshold = df.loc[df["quantity"] > 0, "quantity"].quantile(0.999)
    df["quantity_outlier"] = df["quantity"] > threshold
    affected = int(df["quantity_outlier"].sum())
    log_rule(
        log,
        "flag_quantity_outliers",
        len(df),
        len(df),
        f"Quantity above the 99.9th percentile ({threshold:g}); rows kept",
        affected=affected,
    )
    return df


def save_cleaning_outputs(
    df: pd.DataFrame,
    processed_dir,
    non_product_path,
    adjustments_path,
) -> pd.DataFrame:
    """Step 2.8: save kept transactions and separate excluded line files."""
    processed_dir = Path(processed_dir)
    processed_dir.mkdir(parents=True, exist_ok=True)

    kept = df[df["bucket"].isin(["sale", "cancelled_or_returned"])].copy()
    kept.to_csv(processed_dir / "transactions_clean.csv.gz", index=False, compression="gzip")

    non_product = df[df["bucket"] == "non_product"].copy()
    non_product.to_csv(non_product_path, index=False)

    adjustments = df[df["bucket"] == "inventory_adjustment"].copy()
    adjustments.to_csv(adjustments_path, index=False)
    return kept