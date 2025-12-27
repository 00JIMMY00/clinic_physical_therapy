# Tasks: Implement Appointments Page

## Backend
- [x] Update `Appointment` model with `source` (Online/Offline) and `status` fields. <!-- id: model-update -->
- [x] Create Django migration for `Appointment` model changes. <!-- id: migration -->
- [x] Update `AppointmentSerializer` to make `source` read-only and default to 'OFFLINE' for staff endpoints. <!-- id: serializer-update -->
- [x] Implement `validate()` method in `AppointmentSerializer` to check for doctor availability (double-booking prevention). <!-- id: validation-logic -->
- [x] Create or update `PatientViewSet` to support efficient search by name/phone (e.g., `?search=...`). <!-- id: patient-search-api -->

## Frontend
- [x] Create `AppointmentsPage` layout (`/appointments`) with sidebar and main content area. <!-- id: page-layout -->
- [x] Implement `PatientLookup` component with autocomplete using the patient search API. <!-- id: patient-lookup -->
- [x] Implement `InlinePatientForm` component for creating new patients (Name, Phone) without leaving the page. <!-- id: inline-patient-form -->
- [x] Implement `AppointmentForm` that integrates `PatientLookup` and `InlinePatientForm`. <!-- id: appointment-form -->
- [x] Implement `AppointmentList` component to display appointments grouped by status (Kanban or List). <!-- id: appointment-list -->
- [x] Add drag-and-drop or dropdown functionality to `AppointmentList` to update appointment status. <!-- id: status-update-ui -->

## Integration & Verification
- [ ] Verify that creating an appointment for a new patient works in a single flow. <!-- id: verify-flow -->
- [ ] Verify that double-booking a doctor returns a clear error message. <!-- id: verify-conflict -->
- [ ] Verify that appointment source is correctly saved as "OFFLINE". <!-- id: verify-source -->
