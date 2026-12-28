# Data Dictionary

`transactions_clean.csv.gz` contains sale and cancelled_or_returned rows only. The non-product and inventory adjustment exclusions are stored separately.

- invoice_id: invoice identifier (C prefix indicates cancelled/returned)
- stock_code: standardized uppercase stock code
- description: standardized product description
- quantity: units on the line (negative for cancelled/returned)
- invoice_date: parsed invoice timestamp
- unit_price: price per unit in GBP
- customer_id: nullable integer customer identifier
- country: customer country (EIRE is standardized to Ireland; Unspecified is retained)
- line_total: quantity multiplied by unit_price
- status: sale or cancelled_or_returned
- quantity_outlier: quantity above the 99.9th percentile; retained for analysis

Product categories, cost, profit, stock-on-hand, and return reasons do not exist in Online Retail II; product analysis is grouped by standardized description and stock_code.
