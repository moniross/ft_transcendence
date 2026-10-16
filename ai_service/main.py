"""
Endpoints:
  GET  /health        — Checks service readiness.
  POST /api/ai/chat   — (WIP), it will accept { message, history }, and return { answer, sources }.
  POST /api/ai/sync   — (WIP), i am planning to have it re-index the documentation knowledge base on demand.
"""

from typing import Optional
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
# from rag_engine import RAGEngine
from Ingestion_Parser import EmbeddingEngine
import numpy as np
from vector_store import VectorStore

load_dotenv()

# rag_engine: Optional[RAGEngine] = None

"""
WIP
"""
# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     """Initialize the RAG engine on startup and clean up on shutdown."""
#     global rag_engine
#     print("[ai_service] Initializing RAG engine …")
#     cache_path = Path(__file__).resolve().parent / "vector_cache.pkl"
#     force_reindex = not cache_path.exists()
#     start = time.time()
#     rag_engine = RAGEngine(force_reindex=force_reindex)
#     print(f"[ai_service] RAG engine ready in {time.time() - start:.2f}s")
#     yield
#     print("[ai_service] Shutting down.")

app = FastAPI(
    title="AI Service — Event Management Platform",
    version="1.0.0",
    # lifespan=lifespan,
)

@app.get("/health")
async def health():
    """Returns service health status."""
    return {
        "status": "ok",
        "engine_loaded": rag_engine is not None,
    }

# ── Simple test sentences for vectore store (cache) ───────────────────────────

SAMPLE_TEXTS = [
    "How do I cancel my event and get a refund?",
    "What are the organizer subscription plans?",
    "The weather is sunny today.",
    "I need help with wheelchair accessibility at the venue.",
    "Tell me about ticketing and check-in procedures.",
]

def test_vector_store():
    from types import SimpleNamespace

    emb = EmbeddingEngine()

    embeddings = emb.embed_texts(SAMPLE_TEXTS)

    docs = [
        SimpleNamespace(
            page_content=text,
            metadata={"chunk_id": f"doc_{i}", "title": f"Doc {i}", "category": "test", "source": ""},
        )
        for i, text in enumerate(SAMPLE_TEXTS)
    ]

    store = VectorStore(cache_file=Path(__file__).resolve().parent / "test_cache.pkl")
    store.add_chunks(docs, embeddings)
    store.save_cache()
    print(f"added {len(store.chunks)} chunks, shape {store.embeddings.shape}")
    print(f"Cache file exists: {store.cache_file.exists()}")

    query = "How can I get my money back?"
    results = store.search(emb.embed_query(query), top_k=3)
    print(f"\nQuery: \"{query}\"\n")
    for rank, r in enumerate(results, 1):
        score = r["similarity_score"]
        bar = "█" * int(score * 40)
        print(f"  #{rank}  {score:.4f}  {bar}  \"{r['content']}\"")

if __name__ == "__main__":
    # import uvicorn
    # uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
    test_vector_store()