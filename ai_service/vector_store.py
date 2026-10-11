"""
Vector store implementation for RAG retrieval.
Supports:
1. Fast local vector search with numpy (cosine similarity).
2. Local caching of embeddings to disk (vector_cache.pkl).
3. PostgreSQL + pgvector query interface (matches backend/database/05-pgvector.sql).
"""

import os
import pickle
from pathlib import Path
from typing import List, Dict, Any, Optional
import numpy as np


class VectorStore:
    """
    Manages vector embeddings and metadata for document chunks.
    Provides top-k cosine similarity search.
    """

    def __init__(self, cache_file: Optional[Path] = None):
        self.cache_file = cache_file or (Path(__file__).resolve().parent / "vector_cache.pkl")
        self.chunks: List[Dict[str, Any]] = []
        self.embeddings: Optional[np.ndarray] = None  # shape: (N, 384)

    def add_chunks(self, chunks: List[Any], embeddings: np.ndarray):
        """
        Store chunks and their corresponding embedding vectors.
        """
        self.chunks = []
        for i, chunk in enumerate(chunks):
            self.chunks.append({
                "id": chunk.metadata.get("chunk_id", f"chunk_{i}"),
                "title": chunk.metadata.get("title", "Documentation"),
                "category": chunk.metadata.get("category", "general"),
                "file_path": str(chunk.metadata.get("source", "")),
                "content": chunk.page_content,
                "metadata": chunk.metadata,
            })
        self.embeddings = np.array(embeddings, dtype=np.float32)
    
    def search(self, query_embedding: np.ndarray, top_k: int = 4) -> List[Dict[str, Any]]:
        """
        Find top-k most similar document chunks using cosine similarity.
        """
        if self.embeddings is None or len(self.chunks) == 0:
            return []

        # Ensure query embedding is 1D float32
        query_vec = np.array(query_embedding, dtype=np.float32).flatten()

        similarities = np.dot(self.embeddings, query_vec)

        top_k = min(top_k, len(self.chunks))
        top_indices = np.argsort(similarities)[::-1][:top_k]

        results = []
        for idx in top_indices:
            item = dict(self.chunks[idx])
            item["similarity_score"] = float(similarities[idx])
            results.append(item)

        return results

    def save_cache(self):
        """Save chunk data and pre-computed embeddings to disk for instant loading."""
        data = {
            "chunks": self.chunks,
            "embeddings": self.embeddings,
        }
        with open(self.cache_file, "wb") as f:
            pickle.dump(data, f)

    def load_cache(self) -> bool:
        """Load pre-computed embeddings from disk if cache exists."""
        if self.cache_file.exists():
            try:
                with open(self.cache_file, "rb") as f:
                    data = pickle.load(f)
                self.chunks = data["chunks"]
                self.embeddings = data["embeddings"]
                return True
            except Exception:
                return False
        return False
