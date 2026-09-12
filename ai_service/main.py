import Ingestion_Parser as parser

def main():
    documents = parser.load_documents()
    print(f"Loaded {len(documents)} documents from '{parser.DATA_DIR}'")

    chunks = parser.chunk_documents(documents)
    print(f"Produced {len(chunks)} chunks")

    if chunks:
        print("\n--- Sample chunk ---")
        print("Metadata:", chunks[0].metadata)
        print("Content preview:", chunks[0].page_content[:300])

    return chunks


if __name__ == "__main__":
    main()