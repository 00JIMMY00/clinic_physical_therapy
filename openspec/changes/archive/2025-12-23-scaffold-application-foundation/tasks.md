# Tasks: Scaffold Application Foundation

- [x] **Initialize Backend Project** <!-- id: init-backend -->
  - Create `backend` directory.
  - Set up a Python virtual environment (optional, but good for local).
  - Install Django and DRF.
  - Run `django-admin startproject config .` inside `backend`.
  - Create a `core` app for shared logic.
  - Validation: `python manage.py runserver` starts the default Django page.

- [x] **Configure Backend Settings** <!-- id: config-backend -->
  - Configure `DATABASES` to use PostgreSQL (via env vars).
  - Configure `CORS_ALLOWED_ORIGINS` to allow `http://localhost:3000`.
  - Install `psycopg2-binary`, `django-cors-headers`, `djangorestframework`.
  - Create `requirements.txt`.
  - Validation: `python manage.py check` passes.

- [x] **Initialize Frontend Project** <!-- id: init-frontend -->
  - Create `frontend` directory.
  - Run `npx create-next-app@latest . --typescript --eslint --no-tailwind --src-dir` inside `frontend`.
  - Clean up default boilerplate (remove default page content).
  - Validation: `npm run dev` starts the default Next.js page.

- [x] **Dockerize Application** <!-- id: docker-setup -->
  - Create `backend/Dockerfile`.
  - Create `frontend/Dockerfile`.
  - Create `docker-compose.yml` at root with `backend`, `frontend`, `db`, and `redis` services.
  - Create `.env.example` and `.env`.
  - Validation: `docker-compose up --build` starts all services without errors.

- [x] **Verify Integration** <!-- id: verify-integration -->
  - Create a simple "Health Check" API endpoint in Django (`/api/health/`).
  - Create a page in Next.js that fetches from this endpoint.
  - Validation: Visiting the Next.js page displays the message from the Django API.
