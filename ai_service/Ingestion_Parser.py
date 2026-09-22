"""
Loading, chunking and embedding stage for the event_manager RAG pipeline.

- Loading: langchain_community.document_loaders
- Chunking: langchain_text_splitters.MarkdownHeaderTextSplitter
- Embedding: sentence-transformers/all-MiniLM-L6-v2
"""

from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_text_splitters import MarkdownHeaderTextSplitter
from sentence_transformers import SentenceTransformer

DATA_DIR = "event_manager_rag_dataset"
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

# Headers to split on.
HEADERS_TO_SPLIT_ON = [
    ("#", "Header 1"),
    ("##", "Header 2"),
    ("###", "Header 3"),
    ("####", "Header 4"),
]

def load_documents(directory: str = DATA_DIR) -> list:
    """Load all .md files from `directory` as LangChain Document objects."""
    loader = DirectoryLoader(
        directory,
        glob="**/*.md",
        loader_cls=TextLoader,
        loader_kwargs={"encoding": "utf-8"},
        show_progress=True,
    )
    documents = loader.load()
    return documents

def chunk_documents(documents: list) -> list:
    """Split documents by Markdown header hierarchy."""

    markdown_splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=HEADERS_TO_SPLIT_ON,
        strip_headers=False,
    )

    all_chunks = []
    for doc in documents:
        header_chunks = markdown_splitter.split_text(doc.page_content)
        for chunk in header_chunks:
            chunk.metadata = {
                **doc.metadata,
                **chunk.metadata
            }

        all_chunks.extend(header_chunks)

    return all_chunks


def embed_chunks(chunks: list):
    """
    Generate an embedding vector for every chunk.

    Returns:
        embeddings: list of 384-dimensional vectors
    """

    model = SentenceTransformer(EMBEDDING_MODEL)

    texts = [chunk.page_content for chunk in chunks]

    embeddings = model.encode(
        texts,
        normalize_embeddings=True,
        show_progress_bar=True,
    )

    return embeddings