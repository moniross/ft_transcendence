"""
Main RAG Engine combining Ingestion, Embedding, Vector Search, and Groq Generation.
"""
import os
from dotenv import load_dotenv
from pathlib import Path
from typing import List, Dict, Any, Optional

from Ingestion_Parser import load_documents, chunk_documents, EmbeddingEngine
from vector_store import VectorStore

load_dotenv()

class RAGEngine:
    """
    Complete RAG orchestrator for the Event Management Platform.
    WIP: Generator integratio with Groq API for LLM responses.
    """

    def __init__(
        self,
        groq_api_key: Optional[str] = None,
        embedding_model_name: str = os.getenv("EMBEDDING_MODEL"),
        llm_model: str = os.getenv("LLM_MODEL"),
        force_reindex: bool = False,
    ):
        self.embedding_engine = EmbeddingEngine(model_name=embedding_model_name)
        self.vector_store = VectorStore()
        self._initialize_knowledge_base(force_reindex=force_reindex)

    def _initialize_knowledge_base(self, force_reindex: bool = False):
        """Load from vector cache if available, otherwise index dataset from scratch."""
        if not force_reindex and self.vector_store.load_cache():
            print(f"[RAGEngine] Loaded {len(self.vector_store.chunks)} chunks from local vector cache.")
            return

        print("[RAGEngine] Indexing documentation dataset...")
        docs = load_documents()
        chunks = chunk_documents(docs)
        print(f"[RAGEngine] Extracted {len(chunks)} semantic chunks from {len(docs)} documents.")

        print(f"[RAGEngine] Generating embeddings with {self.embedding_engine.model_name}...")
        texts = [chunk.page_content for chunk in chunks]
        embeddings = self.embedding_engine.embed_texts(texts)

        self.vector_store.add_chunks(chunks, embeddings)
        self.vector_store.save_cache()
        print(f"[RAGEngine] Indexed and cached {len(chunks)} chunks successfully.")

