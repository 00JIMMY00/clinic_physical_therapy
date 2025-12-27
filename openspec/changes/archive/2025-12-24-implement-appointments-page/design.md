# Design: Appointments Page Implementation

## Architecture

### Frontend (Next.js)
- **Page:** `/appointments`
- **Layout:**
    - **Sidebar/Header:** Navigation and global status.
    - **Main Area:**
        - **Queue View:** Kanban or List view of appointments grouped by status (Scheduled, Waiting, In Session, etc.).
        - **Calendar/Timeline View:** For visualizing doctor availability.
    - **Action Panel/Modal:** For "New Appointment" to keep context.
- **Components:**
    - `AppointmentCard`: Displays patient info, doctor, time, status.
    - `PatientLookup`: Autocomplete input to find patients by name/phone.
    - `InlinePatientForm`: Minimal form (Name, Phone, etc.) shown when patient not found.
    - `StatusBadge`: Visual indicator of appointment state.

### Backend (Django)
- **Models:**
    - `Appointment`:
        - Add `source` field: `ENUM(ONLINE, OFFLINE)`.
        - Add `status` field: `ENUM(SCHEDULED, CHECKED_IN, WAITING, IN_SESSION, COMPLETED, NO_SHOW, CANCELLED)`.
        - Ensure `doctor` and `duration` fields are present and validated.
- **API:**
    - `GET /api/appointments/`: Filter by date, doctor, status.
    - `POST /api/appointments/`: Create appointment.
        - Logic: If created by staff user, `source` = `OFFLINE`.
    - `PATCH /api/appointments/{id}/`: Update status, reassign doctor.
    - `GET /api/patients/search/`: Optimized search for autocomplete.

### Workflows

#### 1. Appointment Creation (Staff)
1.  User clicks "New Appointment".
2.  User types Patient Phone/Name.
3.  **Scenario A (Existing):** System finds patient -> User selects -> Form fills history.
4.  **Scenario B (New):** System shows "No match" -> User fills "New Patient" fields inline.
    - Frontend first calls `POST /api/patients/` to create record.
    - Then calls `POST /api/appointments/` with new Patient ID.
    - *Alternative:* `POST /api/appointments/` accepts `patient_data` object. *Decision:* Keep separate for cleaner separation of concerns, frontend handles the orchestration.

#### 2. Queue Management
- Drag-and-drop or simple dropdown to change status (e.g., "Check In").
- Backend validates transitions (e.g., cannot go from "Completed" to "Scheduled").

#### 3. Conflict Resolution
- `POST/PATCH` operations on Appointments must check for overlapping slots for the assigned doctor.
- Return `409 Conflict` with clear message if double-booked.

## Data Integrity
- `source` field is immutable after creation.
- Audit logs (using `django-simple-history` or similar if available, otherwise custom logging) for status changes.
