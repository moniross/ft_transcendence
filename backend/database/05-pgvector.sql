-- Enable the pgvector extension for vector similarity search
CREATE EXTENSION IF NOT EXISTS vector;

-- Table to store RAG Knowledge Document embeddings
CREATE TABLE IF NOT EXISTS knowledge_embeddings (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    embedding vector(768), -- Dimension 768 corresponds to Gemini text-embedding-004
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Fast HNSW Index for Cosine Distance vector similarity queries (<=>)
CREATE INDEX IF NOT EXISTS knowledge_embedding_hnsw_idx 
ON knowledge_embeddings USING hnsw (embedding vector_cosine_ops);
