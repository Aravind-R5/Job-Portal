# WorkNest — Job Portal & Recruitment System

A modern full-stack **SaaS-style Job Portal** built with Django and React.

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

**Candidate** — Browse jobs, search/filter, apply with resume, track applications, manage profile

**Recruiter** — Post jobs, manage companies, view applicants, accept/reject applications, dashboard with stats

**Admin** — Platform analytics with charts, manage all users, manage all jobs

**UI** — Glassmorphism design, dark/light mode, animations, skeleton loading, responsive mobile-first layout

## 🚀 Quick Start

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for full instructions including PostgreSQL installation.

```bash
# Backend
cd backend
python -m venv venv && .\venv\Scripts\Activate
pip install -r requirements.txt
python manage.py migrate && python manage.py seed_data
python manage.py runserver

# Frontend (new terminal)
cd frontend
npm install && npm run dev
```

Open **http://localhost:5173** and login with `admin / admin123`
