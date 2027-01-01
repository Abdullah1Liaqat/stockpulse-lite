def build_where(date_from=None, date_to=None, country=None, product=None):
    conds, params = [], []
    if date_from:
        conds.append("invoice_date_only >= ?")
        params.append(date_from)
    if date_to:
        conds.append("invoice_date_only <= ?")
        params.append(date_to)
    if country:
        conds.append("country = ?")
        params.append(country)
    if product:
        conds.append("(description LIKE ? OR stock_code LIKE ?)")
        like = f"%{product}%"
        params += [like, like]
    where = ("WHERE " + " AND ".join(conds)) if conds else ""
    return where, tuple(params)