# WorkNest — Deployment & Installation Guide

## Prerequisites

### 1. Install PostgreSQL (Windows)

1. **Download** PostgreSQL from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/)
2. **Run the installer** — Choose version 16.x (latest stable)
3. During installation:
   - ✅ Select all components (PostgreSQL Server, pgAdmin, Command Line Tools)
   - Set **superuser password** to something you'll remember (e.g., `postgres`)
   - Keep **port** as `5432`
   - Keep **locale** as default
4. Click **Next** → **Install** → **Finish**

### 2. Create the Database

Open **pgAdmin 4** (installed with PostgreSQL) or use the command line:

```bash
# Option A: Using psql command line
psql -U postgres
CREATE DATABASE job_portal;
\q

# Option B: Using pgAdmin
# 1. Open pgAdmin 4
# 2. Right-click "Databases" → Create → Database
# 3. Name: job_portal → Save
```

### 3. Install Python 3.11+

Download from [python.org/downloads](https://www.python.org/downloads/)
- ✅ Check "Add Python to PATH" during installation

### 4. Install Node.js 18+

Download from [nodejs.org](https://nodejs.org/) (LTS version recommended)

---

## Backend Setup

```powershell
# Navigate to backend
cd "e:\Private\Besant Technologies [Full Stack Course]\Projects\job-portal\backend"

# Create virtual environment
python -m venv venv

# Activate it
.\venv\Scripts\Activate

# Install dependencies
pip install -r requirements.txt

# Edit .env file — Update DB_PASSWORD to your PostgreSQL password
# Open .env and change: DB_PASSWORD=your_actual_password

# Run migrations
python manage.py makemigrations accounts
python manage.py makemigrations jobs
python manage.py migrate

# Seed sample data (creates demo users, companies, jobs)
python manage.py seed_data

# Start the server
python manage.py runserver
```

The backend API will be running at **http://localhost:8000**

### Demo Accounts (created by seed_data):
| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Recruiter | recruiter1 | recruiter123 |
| Recruiter | recruiter2 | recruiter123 |
| Candidate | candidate1 | candidate123 |
| Candidate | candidate2 | candidate123 |

---

## Frontend Setup

```powershell
# Navigate to frontend (in a NEW terminal)
cd "e:\Private\Besant Technologies [Full Stack Course]\Projects\job-portal\frontend"

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be running at **http://localhost:5173**

---

## Production Deployment

### Backend → Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate`
   - **Start Command**: `gunicorn backend.wsgi:application`
5. Add environment variables:
   - `SECRET_KEY` = (generate a new one)
   - `DEBUG` = False
   - `ALLOWED_HOSTS` = your-app.onrender.com
   - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` (from Render PostgreSQL)
   - `CORS_ALLOWED_ORIGINS` = https://your-frontend.vercel.app

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → Import Project
2. Connect your GitHub repo
3. Settings:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add environment variable:
   - `VITE_API_URL` = https://your-backend.onrender.com/api

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `psycopg2` install fails | Install Visual C++ Build Tools or use `pip install psycopg2-binary` |
| Port 8000 in use | Use `python manage.py runserver 8001` |
| CORS errors | Check `CORS_ALLOWED_ORIGINS` in `.env` matches your frontend URL |
| Database connection refused | Ensure PostgreSQL service is running (Start → Services → postgresql) |
