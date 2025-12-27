# Design: Application Foundation

## Architecture Overview
The application will follow a decoupled **Client-Server architecture**:
- **Frontend**: Next.js (App Router) serving as the user interface.
- **Backend**: Django (DRF) serving as the API and business logic layer.
- **Database**: PostgreSQL for persistent storage.
- **Cache/Queue**: Redis for caching and background tasks.

All services will be containerized using Docker for consistent development and deployment environments.

## Directory Structure
```
clinic_2/
├── backend/                # Django Project
│   ├── config/             # Project settings
│   ├── core/               # Shared utilities and base models
│   ├── manage.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/               # Next.js Project
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   ├── components/     # Reusable UI components
│   │   └── styles/         # Global styles (Vanilla CSS)
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── openspec/               # Project Specifications
├── docker-compose.yml      # Orchestration
├── .env.example            # Environment variables template
└── README.md
```

## Technology Decisions

### Backend
- **Framework**: Django 5.x + Django REST Framework.
- **Database**: PostgreSQL 16.
- **Authentication**: `dj-rest-auth` + `django-allauth` (JWT) as per `project.md` requirements.

### Frontend
- **Framework**: Next.js 14+ (App Router).
- **Language**: TypeScript.
- **Styling**: Vanilla CSS / CSS Modules (strictly adhering to `project.md` to avoid Tailwind unless requested).
- **State Management**: React Context / Hooks (keep it simple initially).

### Infrastructure
- **Docker**: Multi-stage builds for production optimization.
- **Docker Compose**:
  - `backend`: Exposes port 8000.
  - `frontend`: Exposes port 3000.
  - `db`: PostgreSQL on port 5432.
  - `redis`: Redis on port 6379.

## Data Flow
1.  Frontend makes HTTP requests to `http://localhost:8000/api/`.
2.  Backend processes requests, interacts with DB/Redis, and returns JSON.
3.  CORS headers configured to allow Frontend origin.
