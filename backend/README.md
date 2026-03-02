# Job Portal Backend

## Quick Start

```bash
# Create virtual environment
python -m venv venv
venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Set up .env (copy and edit)
copy .env.example .env

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Seed sample data (optional)
python manage.py seed_data

# Run development server
python manage.py runserver
```

## API Endpoints

### Auth
- `POST /api/auth/register/` — Register
- `POST /api/auth/login/` — Login (JWT)
- `POST /api/auth/token/refresh/` — Refresh token
- `GET/PUT /api/auth/profile/` — User profile
- `GET /api/auth/users/` — List users (admin)
- `GET/PUT/DELETE /api/auth/users/:id/` — Manage user (admin)

### Jobs
- `GET /api/jobs/` — Browse jobs (public)
- `GET /api/jobs/:id/` — Job detail (public)
- `GET/POST /api/jobs/recruiter/` — Recruiter jobs
- `GET/PUT/DELETE /api/jobs/recruiter/:id/` — Manage job
- `POST /api/jobs/apply/` — Apply to job
- `GET /api/jobs/applications/` — My applications
- `GET /api/jobs/:id/applicants/` — Job applicants (recruiter)
- `PATCH /api/jobs/applications/:id/status/` — Update status

### Companies
- `GET/POST /api/jobs/companies/` — List/Create
- `GET/PUT/DELETE /api/jobs/companies/:id/` — Detail

### Analytics
- `GET /api/analytics/dashboard/` — Admin stats
- `GET /api/analytics/recruiter/` — Recruiter stats
