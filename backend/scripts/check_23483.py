import sqlite3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings

con = sqlite3.connect(str(settings.db_file))
sql = (
    "SELECT invoice_id, quantity, invoice_date, status, line_total "
    "FROM transactions WHERE stock_code = '23843' "
    "AND ABS(quantity) > 1000"
)
for row in con.execute(sql):
    print(row)