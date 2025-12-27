# Clinic Management System

A modern, scalable clinic management system tailored for physical therapy clinics, built with Django (backend) and Next.js (frontend).

## Tech Stack

- **Frontend**: Next.js 14+ (TypeScript, App Router, Vanilla CSS)
- **Backend**: Django 4.2 + Django REST Framework
- **Database**: PostgreSQL 16
- **Cache**: Redis 7
- **Infrastructure**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Docker & Docker Compose
- Node.js 24+ (for local development)
- Python 3.9+ (for local development)

### Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd clinic_2
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start all services**
   ```bash
   docker-compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - Admin: http://localhost:8000/admin

### Local Development (Without Docker)

#### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Project Structure

```
clinic_2/
├── backend/              # Django backend
│   ├── config/          # Django settings
│   ├── core/            # Core app (shared utilities)
│   └── manage.py
├── frontend/            # Next.js frontend
│   ├── src/
│   │   ├── app/        # App Router pages
│   │   └── components/ # React components
│   └── public/
├── openspec/            # Project specifications
└── docker-compose.yml   # Docker orchestration
```

## Features

- ✅ Containerized development environment
- ✅ REST API with Django REST Framework
- ✅ Modern React frontend with TypeScript
- ✅ PostgreSQL database
- ✅ Redis for caching
- ✅ CORS configured for frontend-backend communication

## Next Steps

Refer to `openspec/project.md` for the full project specification and roadmap.

## License

Proprietary - All rights reserved
