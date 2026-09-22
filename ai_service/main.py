import Ingestion_Parser as parser

def main():
    documents = parser.load_documents()
    print(f"Loaded {len(documents)} documents from '{parser.DATA_DIR}'")

    chunks = parser.chunk_documents(documents)
    print(f"Produced {len(chunks)} chunks")

    embeddings = parser.embed_chunks(chunks)

    print(f"Generated {len(embeddings)} embeddings")
    print(f"Embedding dimension: {embeddings.shape[1]}")

    if chunks:
        print("\n--- Sample chunk ---")
        print("Metadata:", chunks[0].metadata)
        print("Content preview:", chunks[0].page_content[:300])

        print("\n--- Sample embedding ---")
        print("First 10 values:", embeddings[0][:10])

    return chunks, embeddings


if __name__ == "__main__":
    main()