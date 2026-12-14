<div align="center">

# WorkNest

### Job Portal and Recruitment System

A full-stack, SaaS-style platform connecting candidates and recruiters, with AI-powered resume-to-job matching.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit-2ea44f?style=for-the-badge)](https://job-portal-neon-theta.vercel.app)
[![Code](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Aravind-R5/Job-Portal)

![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django_REST-092E20?logo=django&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![ChromaDB](https://img.shields.io/badge/ChromaDB-FF6446)

</div>

> **Note:** The backend is hosted on Render's free tier. On the first visit, data may take **30-60 seconds** to load because of a cold start. Thank you for your patience!

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [AI Matching](#ai-matching)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Demo Access](#demo-access)
- [Author](#author)

---

## Overview

WorkNest is a role-based job portal with three user types: **Candidates**, **Recruiters**, and **Admins**. It combines a secure REST API, a responsive React interface, and a semantic search layer that matches resumes to jobs by meaning instead of keywords.

## Features

| Role          | Capabilities                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Candidate** | Browse jobs, live search and filtering, apply with PDF resume, track applications, manage profile, view AI-recommended jobs |
| **Recruiter** | Post jobs, manage companies, view applicants, accept or reject applications, dashboard with stats, AI-ranked applicants     |
| **Admin**     | Platform analytics with charts, manage all users, manage all jobs                                                           |

**UI:** glassmorphism design, dark/light mode, animations, skeleton loading, responsive mobile-first layout.

## AI Matching

WorkNest includes an additive semantic retrieval layer (`backend/ai_matching`), the retrieval half of a RAG pipeline, powered by **ChromaDB** and **FastEmbed** (`BAAI/bge-small-en-v1.5`) for resume-to-job matching.

**How it works**

1. A job is created or updated, and its text is embedded and stored in ChromaDB.
2. A candidate uploads a PDF resume, which is parsed, embedded, and stored.
3. The query embedding is compared against stored vectors to find the closest matches.
4. Django loads the full records from PostgreSQL by the returned IDs and attaches a `match_score` (0-100).

**Design decisions**

- **PostgreSQL is the single source of truth.** ChromaDB (`PersistentClient`) stores only embeddings, PostgreSQL IDs, and minimal metadata in two collections: `jobs` and `resumes`.
- **Automatic sync** through Django `post_save` and `post_delete` signals.
- **Switchable:** set `AI_MATCHING_ENABLED=False` to disable vector sync and return empty match lists safely.
- **Ephemeral disk aware:** free-tier disks are wiped on redeploy, so vectors can be rebuilt from PostgreSQL at any time:

```bash
python manage.py rebuild_vectors
```

> **Cold start note:** on Render's free tier, the first AI request after a cold start may take longer while the embedding model loads.

## Tech Stack

| Layer       | Technology                                 |
| ----------- | ------------------------------------------ |
| Backend     | Python 3.11, Django, Django REST Framework |
| Auth        | JWT (SimpleJWT)                            |
| Database    | PostgreSQL                                 |
| AI / Search | ChromaDB, FastEmbed, pypdf                 |
| Frontend    | React 19 (Vite), Tailwind CSS 3            |
| Charts      | Recharts                                   |
| HTTP        | Axios with interceptors                    |
| Hosting     | Vercel (frontend), Render (backend)        |

## Architecture

```mermaid
flowchart LR
    A["React + Vite"] -->|Axios + JWT| B["Django REST API"]
    B -->|ORM read/write| C[("PostgreSQL<br/>source of truth")]
    B -->|signals sync via FastEmbed| D[("ChromaDB<br/>vectors")]
    D -->|matching IDs + scores| B
    B -->|full records| A
```

<details>
<summary>Plain-text architecture flow</summary>

```text
React + Vite
  |
  | (Axios + JWT)
  v
Django REST API <-----> PostgreSQL (source of truth: users, jobs, resumes, applications)
  |         ^
  | signals | matching IDs + similarity scores
  | sync    |
  | (FastEmbed vectors)
  v         |
ChromaDB (PersistentClient collections: jobs, resumes)
  |
  +--> Django hydrates matching IDs from PostgreSQL and returns full records to React + Vite
```

</details>

## API Reference

AI endpoints (JWT required):

| Method | Endpoint                                   | Role      | Description                                                                      |
| ------ | ------------------------------------------ | --------- | -------------------------------------------------------------------------------- |
| GET    | `/api/ai/recommended-jobs/`                | Candidate | Top 5 active jobs matching the candidate's latest PDF resume, with `match_score` |
| GET    | `/api/ai/jobs/<job_id>/ranked-applicants/` | Recruiter | Applicants for the recruiter's own job, ranked by `match_score`                  |

## Getting Started

**Prerequisites:** Python 3.11+, Node.js 18+, PostgreSQL

```bash
# Clone
git clone https://github.com/Aravind-R5/Job-Portal.git
cd Job-Portal

# Backend
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py rebuild_vectors
python manage.py runserver

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

## Environment Variables

| Variable               | Default                  | Description                                            |
| ---------------------- | ------------------------ | ------------------------------------------------------ |
| `AI_MATCHING_ENABLED`  | `True`                   | Set to `False` to disable vector sync and AI endpoints |
| `CHROMA_PATH`          | `./chroma_db`            | Filesystem path for ChromaDB persistence               |
| `AI_EMBEDDING_BACKEND` | `fastembed`              | Optional: `sentence-transformers`                      |
| `AI_EMBEDDING_MODEL`   | `BAAI/bge-small-en-v1.5` | Embedding model name                                   |

## Demo Access

| Role      | Email                             | Password        |
| --------- | --------------------------------- | --------------- |
| Candidate | `your-demo-candidate@example.com` | `your-password` |
| Recruiter | `your-demo-recruiter@example.com` | `your-password` |
| Admin     | `your-demo-admin@example.com`     | `your-password` |

## Author

**Aravind R**
[GitHub](https://github.com/Aravind-R5) | [LinkedIn](https://linkedin.com/in/aravind-r-778491246) | aravindrvkmr600@gmail.com
