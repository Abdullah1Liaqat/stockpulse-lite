FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FASTEMBED_CACHE_PATH=/app/fastembed_cache

WORKDIR /app/backend

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

RUN python -c "from fastembed import TextEmbedding; TextEmbedding(model_name='BAAI/bge-small-en-v1.5')"

COPY backend/app ./app
COPY backend/scripts ./scripts
COPY backend/models ./models
COPY backend/rag_index ./rag_index
COPY data/processed/transactions_clean.csv.gz /app/data/processed/transactions_clean.csv.gz

RUN python scripts/build_db.py

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]