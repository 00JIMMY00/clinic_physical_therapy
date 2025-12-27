# Tasks: Implement Comprehensive Patients Page

## Backend Implementation

- [x] **Define Enhanced Patient Models** <!-- id: 0 -->
    - Update `Patient` model with administrative fields (insurance, emergency contact).
    - Create `ClinicalNote` model (SOAP, diagnosis, versioning).
    - Create `PatientMedia` model (file, tags, annotations).
    - Create `AdministrativeEvent` model.
- [x] **Implement Timeline Service** <!-- id: 1 -->
    - Create `PatientTimelineService` to aggregate and sort data from all sources.
    - Implement cursor-based pagination.
- [x] **Create API Endpoints** <!-- id: 2 -->
    - `GET /patients/{id}/timeline/`: Aggregated feed.
    - `GET /patients/{id}/summary/`: Patient snapshot and alerts.
    - `POST /patients/{id}/media/`: Media upload with tags.
    - `POST /patients/{id}/notes/`: Clinical note creation.
    - `PATCH /patients/{id}/`: Update demographics (Staff only).
- [x] **Implement Intelligence Logic** <!-- id: 3 -->
    - Create service to detect missing notes and gaps in care.
    - Expose alerts via the Summary endpoint.
- [x] **Enforce RBAC** <!-- id: 4 -->
    - Create `IsDoctor` and `IsStaff` permission classes.
    - Apply field-level restrictions (Staff cannot see SOAP notes).

## Frontend Implementation

- [x] **Create Design System Components** <!-- id: 5 -->
    - `TimelineContainer`: Vertical layout wrapper.
    - `TimelineCard`: Base card for timeline items.
    - `StatusBadge`: For appointment/alert statuses.
- [x] **Build Patient Summary Section** <!-- id: 6 -->
    - Display patient info, alerts, and next appointment.
    - Implement "Quick Actions" (Add Note, Upload Media).
- [x] **Build Timeline Modules** <!-- id: 7 -->
    - `VisitCard`: Display appointment details.
    - `NoteCard`: Display SOAP notes (collapsible).
    - `MediaCard`: Display image thumbnails/documents.
- [x] **Implement Media Uploader** <!-- id: 8 -->
    - Drag-and-drop zone.
    - Tagging interface (X-Ray, MRI, etc.).
- [x] **Assemble Patient Profile Page** <!-- id: 9 -->
    - Integrate `useInfiniteQuery` for the timeline.
    - Connect Summary and Actions.
    - Ensure responsive design (mobile-friendly).

## Validation & Testing

- [ ] **Unit Tests** <!-- id: 10 -->
    - Test `PatientTimelineService` aggregation and sorting.
    - Test RBAC permissions (Doctor vs Staff access).
- [ ] **E2E Tests** <!-- id: 11 -->
    - Verify full flow: Doctor creates note -> appears on timeline.
    - Verify Staff cannot delete clinical data.

