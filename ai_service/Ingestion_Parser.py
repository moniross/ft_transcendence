"""
Document loading, chunking, and embedding pipeline for the event_manager RAG system.

- Loading: Reads Markdown documents from event_manager_rag_dataset/
- Chunking: Header-based semantic splitting with MarkdownHeaderTextSplitter
- Embedding: sentence-transformers/all-MiniLM-L6-v2 (384-dimensional dense vectors)
"""

from pathlib import Path
from typing import List, Dict, Any
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_text_splitters import MarkdownHeaderTextSplitter
from sentence_transformers import SentenceTransformer
import numpy as np
import os
from dotenv import load_dotenv

load_dotenv()

# Dynamic path resolution to dataset folder
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "event_manager_rag_dataset"
EMBEDDING_MODEL_NAME = os.getenv("EMBEDDING_MODEL")

HEADERS_TO_SPLIT_ON = [
    ("#", "Header 1"),
    ("##", "Header 2"),
    ("###", "Header 3"),
    ("####", "Header 4"),
]


def load_documents(directory: Path = DATA_DIR) -> list:
    """
    Load all Markdown files from the dataset directory.
    Enriches document metadata with the folder-based category and relative path.
    """
    if not directory.exists():
        raise FileNotFoundError(f"Dataset directory not found at: {directory}")

    loader = DirectoryLoader(
        str(directory),
        glob="**/*.md",
        loader_cls=TextLoader,
        loader_kwargs={"encoding": "utf-8"},
        show_progress=False,
    )
    raw_documents = loader.load()

    # Enrich metadata
    for doc in raw_documents:
        file_path = Path(doc.metadata.get("source", ""))
        # Category is the parent directory name (e.g., 'policies', 'faq', etc.)
        category = file_path.parent.name if file_path.parent != directory else "general"
        doc.metadata["category"] = category
        doc.metadata["filename"] = file_path.name

    return raw_documents


def chunk_documents(documents: list) -> list:
    """
    Split markdown documents based on header hierarchy.
    Preserves document-level metadata (source, category, filename) and merges
    it with header-level section paths.
    """
    markdown_splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=HEADERS_TO_SPLIT_ON,
        strip_headers=False,
    )

    all_chunks = []
    for doc in documents:
        header_chunks = markdown_splitter.split_text(doc.page_content)
        for i, chunk in enumerate(header_chunks):
            # Extract primary title from headers or filename
            title = (
                chunk.metadata.get("Header 1")
                or chunk.metadata.get("Header 2")
                or doc.metadata.get("filename", "Untitled")
            )
            chunk.metadata = {
                **doc.metadata,
                **chunk.metadata,
                "title": title,
                "chunk_id": f"{doc.metadata.get('filename')}_chunk_{i}",
            }
            all_chunks.append(chunk)

    return all_chunks


class EmbeddingEngine:
    """
    Wrapper around SentenceTransformer all-MiniLM-L6-v2.
    Produces normalized 384-dimensional embeddings.
    """

    def __init__(self, model_name: str = EMBEDDING_MODEL_NAME):
        self.model_name = model_name
        self.model = SentenceTransformer(model_name)
        self.embedding_dimension = 384

    def embed_texts(self, texts: List[str]) -> np.ndarray:
        """
        Encode a list of text strings into normalized 384-dim numpy vectors.
        """
        embeddings = self.model.encode(
            texts,
            normalize_embeddings=True,
            show_progress_bar=False,
            convert_to_numpy=True,
        )
        return embeddings

    def embed_query(self, query: str) -> np.ndarray:
        """
        Encode a single search query into a normalized 384-dim vector.
        """
        return self.embed_texts([query])[0]