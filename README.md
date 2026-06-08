> **About this repository**
> This is a **group academic project** built at KIIT University by a team. I host it on
> my profile to showcase the component I personally designed and implemented: the
> **Retrieval-Augmented Generation (RAG) subsystem**.
>
> Credit for the rest of the system — the Next.js frontend, authentication, adaptive
> survey engine, clinician/mentor dashboards, and encryption layer — belongs to my
> teammates.

## 🧩 My Contribution — RAG Subsystem

I designed and built the full retrieval-augmented generation pipeline:

- `backend/src/services/ingestion.service.ts` — knowledge-base chunking & loading
- `backend/src/services/embedding.service.ts` — text-to-vector embedding generation
- `backend/src/services/vector.service.ts` — vector storage & similarity retrieval
- `backend/src/services/rag.service.ts` — retrieval + generation orchestration
- `backend/src/routes/rag.routes.ts` — RAG API endpoints
- `backend/migrations/003_vector_storage.sql` — pgvector schema for embeddings
- `backend/src/scripts/seed_knowledge.ts` — knowledge-base seeding

**What it does:** ingests a curated mental-health knowledge base, embeds it into a
pgvector store, and at query time retrieves the most relevant passages to ground the
system's responses in vetted material rather than free-form generation.

---
# KIIT Student Wellness Space

A safe, confidential, and adaptive mental health screening system for KIIT students.

![Status](https://img.shields.io/badge/Status-Production%20Ready-green)
![Privacy](https://img.shields.io/badge/Privacy-100%25%20Anonymous-blue)

## 🌟 Key Features

- **Safe Space**: Designed to be non-clinical and non-judgmental.
- **Adaptive Questions**: 32 questions that adapt based on your responses (you might not see them all).
- **Encrypted**: All data is AES-256 encrypted. No names or roll numbers stored.
- **Immediate Support**: Detects high-risk patterns and provides immediate, compassionate path to support.

## 🚀 Quick Start (Production)

This system is Dockerized and ready to deploy.

```bash
# 1. Start all services
docker-compose up -d

# 2. Access the secure frontend
open http://localhost:3000

# 3. Access clinician dashboard (for staff)
open http://localhost:3000/clinician
```

## 🛠️ Development

### Backend (Express)
```bash
cd backend
npm install
npm run dev
```

### Frontend (Next.js 14)
```bash
cd frontend
npm install
npm run dev
```

## 🔒 Security & Privacy

- **No PII**: We strictly do not collect Personally Identifiable Information.
- **Encryption**: Responses are encrypted at rest.
- **Opt-out**: Students can exit at any time without data being saved.

## 🏥 Clinical Protocols

- **Green**: Wellness promotion.
- **Yellow/Orange**: Counseling recommendation.
- **Red**: Immediate escalation logic (Suicide/Self-harm risk) triggers resource display.

---
Built for KIIT University.
