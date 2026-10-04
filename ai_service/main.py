"""
Endpoints:
  GET  /health        — Checks service readiness.
  POST /api/ai/chat   — (WIP), it will accept { message, history }, and return { answer, sources }.
  POST /api/ai/sync   — (WIP), i am planning to have it re-index the documentation knowledge base on demand.
"""

# import time
# from contextlib import asynccontextmanager
# from typing import Optional
# from pathlib import Path

# from dotenv import load_dotenv
# from fastapi import FastAPI, HTTPException

# from rag_engine import RAGEngine

# load_dotenv()

# rag_engine: Optional[RAGEngine] = None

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

# app = FastAPI(
#     title="AI Service — Event Management Platform",
#     version="1.0.0",
#     lifespan=lifespan,
# )

# @app.get("/health")
# async def health():
#     """Returns service health status."""
#     return {
#         "status": "ok",
#         "engine_loaded": rag_engine is not None,
#     }

from Ingestion_Parser import EmbeddingEngine
import numpy as np

# ── Simple test sentences for embedding validation ───────────────────────────

SAMPLE_TEXTS = [
    "How do I cancel my event and get a refund?",
    "What are the organizer subscription plans?",
    "The weather is sunny today.",
    "I need help with wheelchair accessibility at the venue.",
    "Tell me about ticketing and check-in procedures.",
]

def test_embeddings():
    emb = EmbeddingEngine()
    print(f"\n✅ EmbeddingEngine loaded: {emb.model_name}")
    print(f"   Embedding dimension: {emb.embedding_dimension}\n")

    query = "How do refunds work?"
    query_vec = emb.embed_query(query)

    print(f"  Query:  \"{query}\"")
    print(f"  First 5 values: {query_vec[:5]}")

    batch_vecs = emb.embed_texts(SAMPLE_TEXTS)
    print(f"  Texts:  {len(SAMPLE_TEXTS)} sentences")
    print("-" * 10)
    print("TEST 3: Cosine similarity between query and sample texts")
    print("-" * 10)

    for i, text in enumerate(SAMPLE_TEXTS):
        similarity = float(np.dot(query_vec, batch_vecs[i]))
        bar = "█" * int(similarity * 40)
        print(f"  [{i+1}] {similarity:.4f} {bar}")
        print(f"      \"{text}\"\n")

if __name__ == "__main__":
    # import uvicorn
    # uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
    test_embeddings()