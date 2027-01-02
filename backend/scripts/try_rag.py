import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.services.rag import search

QUESTIONS = [
    "What is average order value?",
    "How do I handle slow-moving inventory?",
    "What is markup versus margin?",
    "Who won the cricket world cup?",
    "Write me a poem about the sea",
]
for q in QUESTIONS:
    hits = search(q, 4)
    print(round(min(s for _, s in hits), 3), "|", q)