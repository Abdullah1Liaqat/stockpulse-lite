import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from langchain_community.document_loaders import TextLoader
from langchain_community.vectorstores import FAISS
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.services.rag import INDEX_DIR, get_embeddings

ROOT = Path(__file__).resolve().parents[2]
FILES = sorted((ROOT / "knowledge").glob("*.md"))
FILES += [ROOT / "docs" / "data_dictionary.md", ROOT / "docs" / "cleaning_log.md"]


def parse(doc, path):
    text = doc.page_content
    title, url = path.stem.replace("_", " "), ""
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, re.S)
    if m:
        for line in m.group(1).splitlines():
            if line.startswith("source_title:"):
                title = line.split(":", 1)[1].strip()
            elif line.startswith("source_url:"):
                url = line.split(":", 1)[1].strip()
        text = text[m.end():]
    doc.page_content = text
    doc.metadata = {"title": title, "url": url, "file": path.relative_to(ROOT).as_posix()}
    return doc


docs = []
for f in FILES:
    if not f.exists():
        print("MISSING:", f)
        continue
    for d in TextLoader(str(f), encoding="utf-8").load():
        docs.append(parse(d, f))

splitter = RecursiveCharacterTextSplitter(chunk_size=600, chunk_overlap=100)
chunks = splitter.split_documents(docs)
print(len(docs), "files,", len(chunks), "chunks")

store = FAISS.from_documents(chunks, get_embeddings())
store.save_local(str(INDEX_DIR))
print("saved to", INDEX_DIR)