"""
Loading and chunking stage for the event_manager RAG pipeline.

- Loading: langchain_community.document_loaders (DirectoryLoader + TextLoader)
- Chunking: langchain_text_splitters.MarkdownHeaderTextSplitter (header-based, semantic chunks)
"""

from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_text_splitters import MarkdownHeaderTextSplitter

DATA_DIR = "../event_manager_rag_dataset"

# Headers to split on. Add more (e.g. "####") if your docs go deeper.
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

def chunk_documents(documents : list) -> list:
    """Split each document's markdown content by header hierarchy.

    Each resulting chunk keeps the header path it was split under
    (e.g. {"Header 1": "...", "Header 2": "..."}) plus the original
    document metadata (e.g. source file path), merged together.
    """
    markdown_splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=HEADERS_TO_SPLIT_ON,
        strip_headers=False,  # keep header text inside the chunk content too
    )

    all_chunks = []
    for doc in documents:
        header_chunks = markdown_splitter.split_text(doc.page_content)
        for chunk in header_chunks:
            # merge original doc metadata (e.g. 'source') with header metadata
            # using dictionary unpacking operator
            chunk.metadata = {**doc.metadata, **chunk.metadata}
        all_chunks.extend(header_chunks)

    return all_chunks