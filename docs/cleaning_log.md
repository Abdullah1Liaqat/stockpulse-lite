| rule                           |   rows_before |   rows_affected |   rows_after | reason                                                                 |
|:-------------------------------|--------------:|----------------:|-------------:|:-----------------------------------------------------------------------|
| drop_exact_duplicates          |       1067371 |           34335 |      1033036 | Rows identical in every column are repeated entries                    |
| classify_non_product           |       1033036 |            5980 |      1027056 | Stock code is not a product code (postage, fees, manual, test)         |
| classify_inventory_adjustment  |       1027056 |            3362 |      1023694 | Non-C invoice with zero or negative quantity (write-off)               |
| classify_cancelled_or_returned |       1023694 |           17914 |      1005780 | Invoice starts with C (kept, reported separately)                      |
| classify_bad_price             |       1005780 |            2566 |      1003214 | Zero or negative unit price on remaining rows                          |
| standardize_description        |       1033036 |           70602 |      1033036 | Most frequent non-empty description per stock code; UNKNOWN if none    |
| map_country_eire               |       1033036 |           17667 |      1033036 | EIRE renamed to Ireland                                                |
| derive_columns                 |       1033036 |         1021128 |      1033036 | Added line_total and invoice time fields; status assigned to kept rows |
| flag_quantity_outliers         |       1033036 |             993 |      1033036 | Quantity above the 99.9th percentile (504); rows kept                  |