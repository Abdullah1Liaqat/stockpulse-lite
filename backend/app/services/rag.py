import os
from pathlib import Path

from langchain_core.embeddings import Embeddings
from langchain_community.vectorstores import FAISS

INDEX_DIR = Path(__file__).resolve().parents[2] / "rag_index"
EMBED_MODEL = "BAAI/bge-small-en-v1.5"
MAX_DISTANCE = float(os.getenv("RAG_MAX_DISTANCE", "0.8"))
NO_EVIDENCE = "I don't have enough evidence in my sources."

_store = None

class LocalEmbeddings(Embeddings):
    def __init__(self, model_name=EMBED_MODEL):
        from fastembed import TextEmbedding

        self._model = TextEmbedding(model_name=model_name)

    def embed_documents(self, texts):
        return [v.tolist() for v in self._model.embed(texts)]

    def embed_query(self, text):
        return next(iter(self._model.embed([text]))).tolist()


def get_embeddings():
    return LocalEmbeddings()


def _get_store():
    global _store
    if _store is None:
        _store = FAISS.load_local(
            str(INDEX_DIR), get_embeddings(), allow_dangerous_deserialization=True
        )
    return _store


def search(question, k=4):
    return _get_store().similarity_search_with_score(question, k=k)


def answer_knowledge(question):
    from app.services import llm

    hits = search(question, 4)
    good = [(d, s) for d, s in hits if s <= MAX_DISTANCE]
    if not good:
        return {"answer": NO_EVIDENCE + " I can only answer about this retail dataset "
                "and the retail analytics topics in my sources.",
                "route": "KNOWLEDGE", "sources": []}
    context = "\n\n".join(d.page_content for d, _ in good)
    prompt = (
        "Answer the question using ONLY the context below. "
        "If the context does not contain the answer, reply exactly: " + NO_EVIDENCE + "\n"
        "Keep it under 5 sentences.\n\nContext:\n" + context + "\n\nQuestion: " + question
    )
    try:
        text = llm.generate(prompt)
    except Exception:
        text = "The language model is unavailable right now. Relevant excerpts are listed below."
    sources, seen = [], set()
    for d, _ in good:
        m = d.metadata
        key = m.get("file", "")
        if key in seen:
            continue
        seen.add(key)
        sources.append({
            "title": m.get("title", ""), "url": m.get("url", ""),
            "file": key, "snippet": d.page_content[:200],
        })
    if text.strip().startswith(NO_EVIDENCE):
        sources = []
    return {"answer": text, "route": "KNOWLEDGE", "sources": sources}