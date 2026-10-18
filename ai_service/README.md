# AI Service (`/ai_service`)

AI-powered Assistant and RAG (Retrieval-Augmented Generation) pipeline for the **ft_transcendence** Event Management Platform.

---

## Overview

The AI service provides intelligent, context-aware answers to user inquiries regarding event creation, ticketing, cancellations, platform policies, and account usage. It works by querying a vector store of platform documentation (`pgvector` in PostgreSQL) and using a generative LLM to produce accurate, grounded responses.

---

## Directory Structure

```text
ai_service/
├── event_manager_rag_dataset/   # markdown documentation files
│   ├── event_management/        # Event creation, attendee management, publishing
│   ├── faq/                     # Cancellations, ticketing, general, accessibility
│   ├── policies/                # Cancellation, privacy, community guidelines
│   ├── subscriptions/           # Organizer & attendee tiers, payments, refunds
│   └── usage/                   # Search, filters, event details, user profiles
├── Ingestion_Parser.py          # Markdown loader, text splitter, EmbeddingEngine class
├── main.py                      # Entry point — currently runs embedding validation tests
├── rag_engine.py                # RAG orchestrator (WIP — depends on vector_store + generator)
├── vector_store.py              # Local vector cache & cosine search (WIP)
├── generator.py                 # LLM generation via Groq API (WIP)
├── requirements.txt             # Python dependencies
├── PLAN.md                      # Detailed architecture, plan, study guides & schedule
└── README.md
```

---

## Ingestion_Parser.py — Components

The `Ingestion_Parser.py` module implements the **first two phases** of the RAG pipeline: document loading/chunking and embedding generation.

### Embedding Engine (`EmbeddingEngine` class)

Wraps `sentence-transformers/all-MiniLM-L6-v2` to produce **384-dimensional normalized dense vectors**.

| Method               | Input           | Output                        | Description                 |
| -------------------- | --------------- | ----------------------------- | --------------------------- |
| `embed_query(query)` | Single string   | `np.ndarray` shape `(384,)`   | Embeds one search query     |
| `embed_texts(texts)` | List of strings | `np.ndarray` shape `(N, 384)` | Batch-embeds multiple texts |

Both methods return **L2-normalized** vectors, which means cosine similarity = dot product.

---

## How to Test Embeddings

```bash
cd ai_service
python3 -m venv .venv/
source .venv/bin/activate
pip3 install -r requirements.txt
```

Make sure your `.env` file has:
an API key from groq and embedding model name
GROQ_API_KEY="key_here"
EMBEDDING_MODEL="model_name_here"

### Run the embedding tests

```bash
python3 main.py
```

This will:
Load the `EmbeddingEngine` with `all-MiniLM-L6-v2`, **test `embed_query()`** and **test `embed_texts()`** — batch-embeds 5 sample sentences and finally **print cosine similarities** (how semantically close each sample text is to the query).

### Expected output

You should see three passing tests with output like:

```
  [1] 0.6842 ███████████████████████████   <- related (refund/cancel)
  [2] 0.3521 ██████████████               <- somewhat related
  [3] 0.0412 █                            <- unrelated
  ...
```

> [!TIP]
> Texts about refunds/cancellations should score **high** similarity to "How do refunds work?", while unrelated sentences (like weather) should score **low**. This confirms the embeddings capture semantic meaning.

---

## What's Next (WIP)

- **Vector Store** (`vector_store.py`) — local cosine search over cached embeddings
- **RAG Engine** (`rag_engine.py`) — orchestrates retrieval + generation
- **Generator** (`generator.py`) — LLM calls via Groq API
- **FastAPI app** — `/api/ai/chat`, `/api/ai/sync` endpoints
- **Docker + Compose** integration
