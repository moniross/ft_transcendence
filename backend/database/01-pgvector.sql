CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS knowledge_embeddings (
    id VARCHAR(255) PRIMARY KEY,

    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,

    content TEXT NOT NULL,
    summary TEXT,

    -- all-MiniLM-L6-v2 produces 384-dimensional embeddings
    embedding vector(384),

    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- HNSW index for cosine similarity search
CREATE INDEX IF NOT EXISTS knowledge_embedding_hnsw_idx
ON knowledge_embeddings
USING hnsw (embedding vector_cosine_ops);