from pathlib import Path
import sqlite3

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = ROOT / "data" / "processed" / "transactions_clean.csv.gz"
DB_PATH = ROOT / "data" / "processed" / "transactions.db"


def build_db(csv_path: Path = CSV_PATH, db_path: Path = DB_PATH) -> None:
    if not csv_path.exists():
        raise FileNotFoundError(f"Clean transactions CSV not found: {csv_path}")

    db_path.parent.mkdir(parents=True, exist_ok=True)
    df = pd.read_csv(csv_path)

    with sqlite3.connect(db_path) as connection:
        df.to_sql("transactions", connection, if_exists="replace", index=False)
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_transactions_stock_code "
            "ON transactions(stock_code)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_transactions_year_month "
            "ON transactions(year_month)"
        )
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_transactions_country "
            "ON transactions(country)"
        )


if __name__ == "__main__":
    build_db()
    print(f"Built SQLite database: {DB_PATH}")
