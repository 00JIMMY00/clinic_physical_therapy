# Design: Comprehensive Patients Page Architecture

## 1. Timeline Architecture

The core of the Patients Page is the **Vertical Timeline**. This requires aggregating data from multiple disparate sources (Appointments, Clinical Notes, Media, Administrative Events) into a single chronological stream.

### 1.1. Aggregation Strategy (Backend)

We will implement a `PatientTimelineService` that:
1.  Accepts a `patient_id` and optional filters (date range, type, author).
2.  Queries relevant models:
    *   `Appointment` (Visits)
    *   `ClinicalNote` (SOAP notes, Diagnoses)
    *   `PatientMedia` (Documents, Images)
    *   `AdministrativeEvent` (created for audit logs or specific staff actions like "Registration", "Insurance Update")
3.  Normalizes these into a common `TimelineItem` structure:
    ```python
    @dataclass
    class TimelineItem:
        id: str  # globally unique ID (e.g., "appointment_123")
        type: str # "visit", "note", "media", "admin"
        timestamp: datetime
        author: UserSummary
        data: Dict # Payload specific to the type
        related_id: str # ID of the source object
    ```
4.  Sorts by `timestamp` (descending).
5.  Implements cursor-based pagination to handle large histories efficiently.

### 1.2. Frontend Rendering

The frontend will consume this unified stream.
*   **Component**: `TimelineFeed`
*   **Sub-components**: `VisitCard`, `NoteCard`, `MediaCard`, `AdminEventCard`.
*   **State**: `useInfiniteQuery` (TanStack Query) to handle pagination.

## 2. Data Models

### 2.1. Clinical Data
*   **`ClinicalNote`**: Linked to `Appointment` (optional) and `Patient`.
    *   Fields: `soap_data` (JSON), `diagnosis`, `treatment_plan`, `author` (Doctor).
    *   Versioning: Store history of edits to ensure immutability/auditability.

### 2.2. Media
*   **`PatientMedia`**:
    *   Fields: `file`, `type` (Enum: X-RAY, MRI, PRESCRIPTION, etc.), `tags` (Array), `uploaded_by`, `patient`, `visit` (FK to Appointment, nullable), `annotations` (JSON).

### 2.3. Administrative
*   **`Patient`** (Enhanced):
    *   Add fields for `emergency_contact`, `insurance_details`, `operational_notes`.
*   **`AdministrativeEvent`**:
    *   A generic log for significant non-clinical actions (e.g., "Insurance Updated", "No-Show Recorded").

## 3. Role-Based Access Control (RBAC)

We will use Django's permission system + DRF Permission Classes.

*   **`IsDoctor`**: Can create/edit `ClinicalNote`, `PatientMedia` (clinical tags). Can view all.
*   **`IsStaff`**: Can create/edit `AdministrativeEvent`, `Patient` (demographics). Read-only access to `Appointment` basic details. *Cannot* view detailed `ClinicalNote` content (SOAP notes) unless explicitly authorized (default to restricted).
*   **`CanViewPatient`**: Ensures the user has access to this specific patient (e.g., assigned doctor or clinic staff).

## 4. Intelligence & Assistance

*   **Gap Detection**: A utility function `analyze_patient_progress(patient)` runs periodically or on-read.
    *   Checks days since last visit.
    *   Checks for appointments marked "Completed" but missing `ClinicalNote`.
    *   Returns a list of `Alert` objects to be displayed in the **Patient Profile Summary**.

## 5. API Endpoints

*   `GET /api/patients/{id}/timeline/`: The aggregated stream.
*   `GET /api/patients/{id}/summary/`: The top section snapshot (alerts, next appointment, etc.).
*   `POST /api/patients/{id}/media/`: Upload endpoint.
*   `POST /api/patients/{id}/notes/`: Create clinical notes.
