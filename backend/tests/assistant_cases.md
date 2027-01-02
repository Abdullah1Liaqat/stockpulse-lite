# Assistant test cases

Run each in Swagger (POST /assistant/ask). Mark pass or fail by hand.

| # | Question | Expected route | Expected behaviour | Pass/Fail |
|---|----------|----------------|--------------------|-----------|
| 1 | Which products generated the most revenue this quarter? | DATA | Top 5 for 2011-10-01 to 2011-12-09, partial, matches GET /products/top | |
| 2 | What was the total revenue in 2010? | DATA | Gross, refunded, net for 2010-01-01 to 2010-12-31, matches /kpis with the same dates | |
| 3 | Top 3 products by units sold last quarter | DATA | Top 3 by units for 2011-07-01 to 2011-09-30 | |
| 4 | What is the cancelled rate for product 22423? | DATA | Units and value rate for 22423, or data_status insufficient | |
| 5 | Show the watchlist | DATA | First 5 watchlist items, matching GET /watchlist | |
| 6 | What is average order value? | KNOWLEDGE | Definition with Geckoboard source | |
| 7 | What is the difference between markup and margin? | KNOWLEDGE | Uses pricing_basics source | |
| 8 | How should I handle slow-moving inventory? | KNOWLEDGE | Uses slow_moving_inventory source | |
| 9 | What is ABC analysis? | KNOWLEDGE | Uses abc_pareto_analysis source | |
| 10 | Why can't profit be calculated in this project? | KNOWLEDGE | Says there is no cost data | |
| 11 | Who won the cricket world cup? | KNOWLEDGE | Refused: not enough evidence, no sources | |
| 12 | Revenue in 2015 | DATA | Message giving the dataset range | |