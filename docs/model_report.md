# Model report

## Goal
Estimate each product's gross revenue for the next month from its own history.

## Data and setup
- Top 100 products by gross revenue, sale rows only, full months Dec 2009 to Nov 2011 (Dec 2011 is incomplete and excluded).
- One row per product per target month; a product's first month is dropped because it has no history. 2,102 rows in total.
- Months with no sales are filled with 0 only after a product's first sale. A lag that reaches before the first sale counts as 0 revenue; a missing price carries the last known average price forward.
- Features (all known at the end of the previous month): rev_lag1, rev_lag2, rev_lag3, rev_roll_mean3, units_lag1, avg_price_lag1, months_since_first_sale, is_q4, and month_number (one-hot).
- Split is chronological, with no shuffling: train on target months Jan 2010 to Aug 2011 (1,802 rows), test on Sep, Oct and Nov 2011 (300 rows).
- Leakage check: rev_lag1 matches the previous month's actual revenue for every row.

## Models
- Naive baseline: last month's revenue.
- Second baseline: mean of the last 3 months.
- Linear regression (scaler plus LinearRegression in a scikit-learn Pipeline). This is the saved model.
- Random forest: comparison only, not saved.

## Results (test set, Sep to Nov 2011)
| Model | MAE (GBP) | RMSE (GBP) | R2 |
|---|---|---|---|
| Naive (last month) | 1511.30 | 2710.09 | 0.38 |
| Mean of last 3 months | 1527.73 | 3134.63 | 0.17 |
| Linear regression | 1629.12 | 2832.10 | 0.33 |
| Random forest (comparison only) | 1500.02 | 2727.82 | 0.38 |

The linear regression beats the naive baseline for 41% of products (lower total absolute error over the 3 test months). The random forest does so for 54%. It also produced 3 negative revenue predictions out of 300.

**The linear model did not beat the naive baseline.** The random forest is level with it, not clearly better. No model clearly improved on repeating last month's revenue.

## Error analysis
All 10 largest errors fall in Oct and Nov 2011, and every one is an under-prediction. Mean absolute error rises from £1,088 (Sep) to £1,448 (Oct) and £2,352 (Nov). The biggest misses are Christmas products such as RABBIT NIGHT LIGHT (actual £34,478 in Nov, predicted £7,897). The training data has only one earlier Christmas season, and a linear model applies a roughly fixed Q4 adjustment to every product. See notebooks/03_model.ipynb for the plot and the table.

## Limitations
- Only 23 target months of history, and only one earlier Christmas peak in the training data.
- Wholesale orders are lumpy, so single bulk orders can move a month's revenue sharply.
- The test window includes the Christmas peak, which is the hardest period to predict.
- There is no cost data, so profit cannot be modelled.
- Only 100 products are modelled, which hold 29.0% of gross revenue in the period.
- No hyperparameter tuning was done, to avoid overfitting to a 3-month test window.

## Files
- backend/models/revenue_model.joblib (saved linear regression pipeline)
- backend/models/revenue_model_metrics.json (metrics and feature list)
- docs/charts/11_predicted_vs_actual.png, docs/charts/12_feature_correlation.png