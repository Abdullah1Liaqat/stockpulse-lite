from app.services.aggregates import get_monthly

MIN_UNITS = 50
MIN_MONTHS = 3


def compute_watchlist() -> list[dict]:
    df = get_monthly()
    rev = df.pivot_table(index="stock_code", columns="year_month",
                         values="revenue", aggfunc="sum", fill_value=0)
    cols = sorted(rev.columns)
    last2, last3, prev6 = cols[-2:], cols[-3:], cols[-9:-3]
    units = df.groupby("stock_code")["units"].sum()
    active = df[df["units"] > 0].groupby("stock_code")["year_month"].nunique()
    desc = df.groupby("stock_code")["description"].max()

    items = []
    for code, row in rev.iterrows():
        if units.get(code, 0) < MIN_UNITS or active.get(code, 0) < MIN_MONTHS:
            continue
        l3 = float(row[last3].mean())
        p6 = float(row[prev6].mean())
        earlier = float(row[cols[:-2]].sum())
        reason = None
        if float(row[last2].sum()) == 0 and earlier > 0:
            reason = "No sales in the last 2 full months (Oct and Nov 2011) but it sold earlier."
        elif p6 > 0 and l3 <= 0.5 * p6:
            drop = round((1 - l3 / p6) * 100, 1)
            reason = (f"Average monthly revenue in the last 3 months ({l3:.2f}) "
                      f"is {drop}% below the previous 6 months ({p6:.2f}).")
        if reason:
            items.append({
                "stock_code": code,
                "description": desc.get(code),
                "last3_avg_revenue": round(l3, 2),
                "prev6_avg_revenue": round(p6, 2),
                "reason": reason,
            })
    items.sort(key=lambda i: i["prev6_avg_revenue"], reverse=True)
    return items