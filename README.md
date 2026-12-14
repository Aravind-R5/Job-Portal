# WorkNest — Job Portal & Recruitment System

A modern full-stack **SaaS-style Job Portal** built with Django and React.

> ⚠️ **Note:** The backend is hosted on Render's free tier. On the first visit, it may take **30–60 seconds** to load data due to a cold start. Thank you for your patience!

## ⚡ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11, Django, Django REST Framework |
| Auth | JWT (SimpleJWT) |
| Database | PostgreSQL |
| Frontend | React 19 (Vite), Tailwind CSS 3 |
| Charts | Recharts |
| HTTP | Axios with interceptors |

## 🎯 Features

🔶 **Candidate** — Browse jobs, search/filter, apply with resume, track applications, manage profile.

🔶 **Recruiter** — Post jobs, manage companies, view applicants, accept/reject applications, dashboard with stats.

🔶 **Admin** — Platform analytics with charts, manage all users, manage all jobs.

🔶 **UI** — Glassmorphism design, dark/light mode, animations, skeleton loading, responsive mobile-first layout.

## 🤖 AI Matching (Semantic Retrieval)

WorkNest includes an additive RAG retrieval layer (`backend/ai_matching`) powered by **ChromaDB** and **FastEmbed** (`BAAI/bge-small-en-v1.5`) for resume-to-job matching:

- **Architecture**: **PostgreSQL** remains the sole source of truth for all job, application, and profile data. **ChromaDB** (`PersistentClient`) stores only vector embeddings plus PostgreSQL IDs and minimal metadata across two collections (`jobs` and `resumes`), synchronized automatically via Django `post_save` / `post_delete` signals.
- **Endpoints**:
  - `GET /api/ai/recommended-jobs/` *(Candidate)* — Returns the top 5 active jobs matching the candidate's latest uploaded PDF resume with a `match_score` (`0–100`).
  - `GET /api/ai/jobs/<job_id>/ranked-applicants/` *(Recruiter)* — Ranks applicants for the recruiter's own job by resume-to-job similarity (`match_score`).
- **Environment Variables**:
  - `AI_MATCHING_ENABLED` (default `True`) — Set to `False` to disable vector sync and return empty match lists safely.
  - `CHROMA_PATH` (default `./chroma_db`) — Filesystem path for ChromaDB persistence.
  - `AI_EMBEDDING_BACKEND` (default `fastembed`, optional `sentence-transformers`).
  - `AI_EMBEDDING_MODEL` (default `BAAI/bge-small-en-v1.5`).
- **Backfilling Vectors**: Because free-tier hosting disks (such as Render) are ephemeral, run the management command after deployment or restart to rebuild vectors from PostgreSQL:
  ```bash
  python manage.py rebuild_vectors
  ```
- **Cold Start Note**: On Render's free tier, the first AI request after a cold start may take extra time while the embedding model loads and vectors warm up.
