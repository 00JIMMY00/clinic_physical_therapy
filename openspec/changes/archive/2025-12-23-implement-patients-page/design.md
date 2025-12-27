# Design: Patients Page Implementation

## Architecture
- **Frontend**: Next.js pages using existing Dashboard layout.
- **Backend**: Django REST Framework ViewSet for Patients.

## API Design
### `GET /api/patients/`
- Returns list of users with `role='patient'`.
- Supports pagination and search (by name, email, phone).
- Response: List of `UserSerializer` data.

### `GET /api/patients/{id}/`
- Returns details of a specific patient.
- Response: `UserSerializer` data + (future) medical history.

### `POST /api/patients/`
- Create a new patient user.
- Required: username, password, email, first_name, last_name, phone.
- Auto-set `role='patient'`.

## UI/UX
- **List View**: Table with Name, Email, Phone, Actions (View).
- **Detail View**: Card with patient info.
