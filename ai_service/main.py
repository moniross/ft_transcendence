"""
Endpoints:
  GET  /health        — Checks service readiness.
  POST /api/ai/chat   — (WIP), it will accept { message, history }, and return { answer, sources }.
  POST /api/ai/sync   — (WIP), i am planning to have it re-index the documentation knowledge base on demand.
"""

import time
from contextlib import asynccontextmanager
from typing import Optional
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException

from rag_engine import RAGEngine
from Ingestion_Parser import EmbeddingEngine
import numpy as np
from vector_store import VectorStore

load_dotenv()

rag_engine: Optional[RAGEngine] = None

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

# ── Simple test sentences for embedding validation ───────────────────────────

SAMPLE_TEXTS = [
    "How do I cancel my event and get a refund?",
    "What are the organizer subscription plans?",
    "The weather is sunny today.",
    "I need help with wheelchair accessibility at the venue.",
    "Tell me about ticketing and check-in procedures.",
]

def test_vector_store():
    """
    A simple test for add_chunks and search functionality of the VectorStore.
    """
    print("[test_vector_store] Initializing embedding engine and vector store...")
    embedding_engine = EmbeddingEngine()
    vector_store = VectorStore()

    print("[test_vector_store] Generating embeddings for sample texts...")
    embeddings = embedding_engine.embed_texts(SAMPLE_TEXTS)

    # Create dummy chunks with metadata
    chunks = []
    for i, text in enumerate(SAMPLE_TEXTS):
        chunk = type("Chunk", (), {})()  # Create a simple object
        chunk.page_content = text
        chunk.metadata = {
            "chunk_id": f"chunk_{i}",
            "title": f"Sample Chunk {i}",
            "category": "test",
            "source": f"sample_{i}.md",
        }
        chunks.append(chunk)

    print("[test_vector_store] Adding chunks to vector store...")
    vector_store.add_chunks(chunks, embeddings)

    # Test search with a query similar to one of the sample texts
    query_text = "How can I get a refund for my event?"
    query_embedding = embedding_engine.embed_query(query_text)
    results = vector_store.search(query_embedding, top_k=3)

    print(f"[test_vector_store] Search results for query: '{query_text}'")
    for result in results:
        print(f"- {result['title']} (Score: {result['similarity_score']:.4f})")

if __name__ == "__main__":
    # import uvicorn
    # uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
    # test_embeddings()
    test_vector_store()