# Design: Project Architecture & Conventions

## Architecture
*   **Frontend**: Next.js (React) with TypeScript.
    *   Hosted on Vercel or similar (Contabo mentioned in spec).
    *   Uses TailwindCSS (implied by "modern web design" in system prompt, though spec says "Vanilla CSS" - I should clarify or stick to spec. Spec says "Vanilla CSS" in system prompt, but `project.md` doesn't specify CSS framework, just "TypeScript, React, Next.js". System prompt says "Avoid using TailwindCSS unless the USER explicitly requests it". I will stick to Vanilla CSS or CSS Modules unless user overrides).
*   **Backend**: Django (Python).
    *   API-first approach using Django REST Framework (DRF).
    *   PostgreSQL database.
*   **Infrastructure**: Docker Compose for local dev and production.

## Conventions
*   **Naming**: Domain-driven (e.g., `Patient`, `Appointment`).
*   **API**: RESTful, snake_case for JSON responses (standard Python/Django) or camelCase (standard JS)? *Decision*: Use camelCase for JSON APIs to match frontend conventions, or standard snake_case and transform on frontend. *Decision*: Django default is snake_case. Let's stick to snake_case for API to avoid extra overhead, unless requested otherwise.
*   **Testing**: Unit tests for backend logic, E2E for critical flows.
