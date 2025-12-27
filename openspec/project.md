# Project Context

## Purpose

The purpose of this project is to build a **modern, scalable clinic management system** tailored specifically for **physical therapy clinics**.
The system aims to digitize and streamline **patient care, clinical workflows, scheduling, and operations** while improving outcomes, reducing administrative overhead, and enabling data-driven decision-making.

Primary goals:

* Enable **online reservations** for patients, doctors, and staff
* Provide a **single system of record** for clinical data
* Optimize therapist utilization and patient flow
* Improve patient experience before, during, and after visits
* Support future expansion (multi-branch, tele-rehab, AI features)

---

## Tech Stack

* **Frontend:** TypeScript, React, Next.js
* **Backend:** Django (API-first)
* **Database:** PostgreSQL (primary), Redis (caching & queues)
* **Authentication:** JWT + OAuth (role-based)
* **Infrastructure:** Docker, CI/CD pipelines
* **Hosting:** Cloud-based (contabo)
* **Messaging & Notifications:** WhatsApp API (for notifications & confirmations) webhook to trigger n8n workflow
* **Analytics:** Event-based tracking + dashboard layer

---

## Project Conventions

### Code Style

* TypeScript-first approach (strict mode enabled)
* Clear domain-driven naming (e.g., `Patient`, `TreatmentSession`)
* No business logic inside UI components
* Prefer explicitness over magic
* RESTful naming for APIs
* Consistent folder-based domain separation

Formatting:

* Prettier for formatting
* ESLint with strict rules
* No unused variables or implicit `any`

---

### Architecture Patterns

* **API-first architecture**
* **Domain-Driven Design (DDD)** concepts where applicable
* Clear separation of:

  * Presentation layer
  * Application layer
  * Domain logic
  * Infrastructure layer
* Event-driven design for:

  * Appointments
  * Notifications
  * Status changes
* Modular services (appointments, users, billing, EMR)

---

### Testing Strategy

* Unit tests for:

  * Domain logic
  * Scheduling rules
  * Permissions & access control
* Integration tests for:

  * Booking flow
  * Authentication
  * Billing logic
* End-to-end tests for:

  * Patient reservation flow
  * Doctor session workflow
* Test data must anonymize patient information
* CI blocks merging if tests fail

---

### Git Workflow

* Branching strategy:

  * `main` → production
  * `develop` → active development
  * `feature/*` → new features
  * `fix/*` → bug fixes
* Commit messages follow:

  * `feat:`
  * `fix:`
  * `refactor:`
  * `test:`
  * `docs:`
* Small, focused commits only
* Pull requests require review and passing CI

---

## Domain Context

* A **patient** can have multiple appointments and treatment sessions
* A **doctor (physical therapist)** is responsible for assigned patients
* Each session includes:

  * Clinical notes
  * Exercises
  * Progress metrics
* Appointments may be:

  * In-clinic
  * Tele-rehab (future)
* Scheduling must consider:

  * Therapist availability
  * Session duration
  * Equipment/room constraints
* Medical data is sensitive and must be protected at all times

---

## Important Constraints

* Must support **HIPAA / GDPR-like data protection principles**
* System must be usable by **non-technical clinic staff**
* Downtime must not block clinic operations
* Audit trails are mandatory for clinical actions
* Performance must support peak booking hours
* Scalability for multi-branch clinics is required

---

## External Dependencies

* WhatsApp Business API (notifications & confirmations)
* Email service (transactional emails)
* SMS provider (fallback notifications)
* Payment gateway (future billing support)
* Calendar integrations (Google Calendar)
* Optional wearable or telehealth APIs (future phase)
