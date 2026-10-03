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
├── Ingestion_Parser.py          # Markdown loader and header-based text splitter
├── app.py (under main.py currently) # main app, uv fastapi
├── requirements.txt             # Python dependencies
├── PLAN.md                      # Detailed architecture, plan, study guides & schedule
└── README.md
```

---

Currently working on structuing the code, splitting the phases into modules and classes, I will have RAGEngine and VectoreStore as well as a Generator