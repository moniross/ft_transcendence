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

load_dotenv()

rag_engine: Optional[RAGEngine] = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize the RAG engine on startup and clean up on shutdown."""
    global rag_engine
    print("[ai_service] Initializing RAG engine …")
    cache_path = Path(__file__).resolve().parent / "vector_cache.pkl"
    force_reindex = not cache_path.exists()
    start = time.time()
    rag_engine = RAGEngine(force_reindex=force_reindex)
    print(f"[ai_service] RAG engine ready in {time.time() - start:.2f}s")
    yield
    print("[ai_service] Shutting down.")

app = FastAPI(
    title="AI Service — Event Management Platform",
    version="1.0.0",
    lifespan=lifespan,
)

@app.get("/health")
async def health():
    """Returns service health status."""
    return {
        "status": "ok",
        "engine_loaded": rag_engine is not None,
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)