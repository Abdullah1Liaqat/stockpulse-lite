import sqlite3
import sys
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = ROOT / "data" / "processed" / "transactions_clean.csv.gz"
DB_PATH = ROOT / "data" / "processed" / "transactions.db"

TEXT_COLS = {
    "invoice_id": str,
    "stock_code": str,
    "description": str,
    "country": str,
    "status": str,
    "year_month": str,
    "invoice_date": str,
    "invoice_date_only": str,
}

INDEXES = [
    ("idx_transactions_stock_code", "stock_code"),
    ("idx_transactions_year_month", "year_month"),
    ("idx_transactions_country", "country"),
    ("idx_transactions_date", "invoice_date_only"),
    ("idx_transactions_status_date", "status, invoice_date_only"),
    ("idx_transactions_invoice", "invoice_id"),
]


def build_db(csv_path: Path = CSV_PATH, db_path: Path = DB_PATH) -> int:
    if not csv_path.exists():
        raise FileNotFoundError(f"Clean transactions CSV not found: {csv_path}")

    db_path.parent.mkdir(parents=True, exist_ok=True)
    if db_path.exists():
        db_path.unlink()

    con = sqlite3.connect(db_path)
    try:
        first = True
        for chunk in pd.read_csv(csv_path, chunksize=100_000, dtype=TEXT_COLS):
            chunk.to_sql(
                "transactions",
                con,
                if_exists="replace" if first else "append",
                index=False,
            )
            first = False
        for name, cols in INDEXES:
            con.execute(
                "CREATE INDEX IF NOT EXISTS " + name + " ON transactions(" + cols + ")"
            )
        con.execute("ANALYZE")
        con.commit()
        return con.execute("SELECT COUNT(*) FROM transactions").fetchone()[0]
    finally:
        con.close()


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else DB_PATH
    rows = build_db(db_path=target)
    print("Built", target, "with", rows, "rows")