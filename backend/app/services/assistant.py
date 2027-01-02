import re

from app.services import llm, rag, tools
from app.services.periods import resolve_period

CODE_RE = re.compile(r"\b(\d{5}[a-z]{0,2})\b", re.I)
PERIOD_RE = re.compile(
    r"(this|last) (quarter|month|year)|\bq[1-4]\s*(of\s*)?\d{4}\b|\b(19|20)\d{2}\b", re.I)
DATA_RE = re.compile(
    r"\b(top|most|highest|best[- ]selling|how many|how much|total|watchlist|units sold)\b", re.I)


def classify(q):
    if CODE_RE.search(q) or "watchlist" in q.lower():
        return "DATA"
    if PERIOD_RE.search(q) or DATA_RE.search(q):
        return "DATA"
    return "KNOWLEDGE"


def _money(x):
    return "{:,.2f}".format(x)


def _phrase(question, facts):
    prompt = (
        "You are a retail analytics assistant. Answer the question using ONLY the facts "
        "below. Do not add, change or calculate any numbers. Max 4 sentences. "
        "Never mention field names, code identifiers or the word 'facts'.\n\n"
        "Question: " + question + "\n\nFacts:\n" + facts
    )
    try:
        return llm.generate(prompt)
    except Exception:
        return facts


def answer_data(q):
    start, end = tools.data_range()
    p = resolve_period(q, start, end)
    if p["error"]:
        return {"answer": p["error"], "route": "DATA", "sources": []}
    d1, d2 = p["date_from"], p["date_to"]
    t = q.lower()
    code = CODE_RE.search(q)

    if "watchlist" in t or "slow" in t or "declining" in t:
        rows = tools.watchlist(5)
        facts = "Watchlist (first 5): " + str(rows)
        d1, d2 = start.isoformat(), end.isoformat()
    elif code:
        r = tools.product_returns(code.group(1))
        if r is None:
            facts = "No product with stock code " + code.group(1).upper() + " was found."
        else:
            facts = "Product " + r["stock_code"] + " " + str(r["description"]) + ": " + str(r)
        d1, d2 = start.isoformat(), end.isoformat()
    elif re.search(r"\b(top|most|highest|best[- ]selling)\b", t):
        m = re.search(r"top (\d+)", t)
        n = min(int(m.group(1)), 20) if m else 5
        by = "units" if re.search(r"unit|quantity|sold|selling", t) else "revenue"
        rows = tools.top_products(d1, d2, by, n)
        lines = [str(i + 1) + ". " + r["stock_code"] + " " + str(r["description"])
                 + " - revenue " + _money(r["revenue"]) + ", units " + str(r["units"])
                 for i, r in enumerate(rows)]
        facts = "Top " + str(n) + " products by " + by + ":\n" + "\n".join(lines)
    elif re.search(r"revenue|sales|orders|refund", t):
        r = tools.revenue_summary(d1, d2)
        facts = ("Gross revenue " + _money(r["gross"]) + ", refunded " + _money(r["refunded"])
                 + ", net " + _money(r["net"]) + ", orders " + str(r["orders"]))
    else:
        return {"answer": "I can answer: top products, revenue for a period, "
                "cancelled/returned rate for a product code, and the watchlist.",
                "route": "DATA", "sources": []}

    text = _phrase(q, facts)
    tail = "\n\nPeriod used: " + d1 + " to " + d2
    if p["partial"]:
        tail += " (partial period)"
    return {"answer": text + tail, "route": "DATA",
            "sources": [{"title": "Computed from the transactions database",
                         "url": "", "file": "transactions.db", "snippet": facts[:200]}]}


def ask(question):
    q = (question or "").strip()
    if not q:
        return {"answer": "Please type a question.", "route": "KNOWLEDGE", "sources": []}
    if classify(q) == "DATA":
        return answer_data(q)
    return rag.answer_knowledge(q)