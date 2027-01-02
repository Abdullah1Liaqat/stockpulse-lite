import time

import httpx

BASE = "http://127.0.0.1:8000"
CASES = [
    ("Which products generated the most revenue this quarter?", "DATA"),
    ("What was the total revenue in 2010?", "DATA"),
    ("Top 3 products by units sold last quarter", "DATA"),
    ("What is the cancelled rate for product 22423?", "DATA"),
    ("Show the watchlist", "DATA"),
    ("What is average order value?", "KNOWLEDGE"),
    ("What is the difference between markup and margin?", "KNOWLEDGE"),
    ("How should I handle slow-moving inventory?", "KNOWLEDGE"),
    ("What is ABC analysis?", "KNOWLEDGE"),
    ("Why can't profit be calculated in this project?", "KNOWLEDGE"),
    ("Who won the cricket world cup?", "KNOWLEDGE"),
    ("Revenue in 2015", "DATA"),
]

for i, (q, want) in enumerate(CASES, 1):
    r = httpx.post(BASE + "/assistant/ask", json={"question": q}, timeout=60)
    d = r.json()
    ok = "OK  " if d["route"] == want else "DIFF"
    print("=" * 70)
    print(i, ok, "route:", d["route"], "(want", want + ")", "| sources:", len(d["sources"]))
    print("Q:", q)
    print("A:", d["answer"][:350].replace("\n", " "))
    time.sleep(3)

print("=" * 70)
print("GET /products/top for case 1:")
t = httpx.get(BASE + "/products/top",
              params={"date_from": "2011-10-01", "date_to": "2011-12-09"}, timeout=60)
print(t.text[:700])