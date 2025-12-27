# Tasks: Implement Appointments Page

## Backend
- [x] 1. Define `Appointment` model in `backend/core/models.py`.
- [x] 2. Create migration and apply it.
- [x] 3. Create `AppointmentSerializer` in `backend/core/serializers.py`.
- [x] 4. Implement `AppointmentViewSet` in `backend/core/views.py`.
- [x] 5. Register URL routes in `backend/core/urls.py`.

## Frontend
- [x] 6. Create `Appointment` type definition in `frontend/src/lib/api.ts`.
- [x] 7. Create API service functions for appointments in `frontend/src/lib/api.ts`.
- [x] 8. Create `AppointmentList` component (integrated into page).
- [x] 9. Create `AppointmentForm` component (integrated as modal in page).
- [x] 10. Create `/appointments` page at `frontend/src/app/(dashboard)/appointments/page.tsx`.
- [x] 11. Add "Appointments" link to the dashboard sidebar navigation.

## Validation
- [x] 12. Verify creating an appointment via UI (modal opens correctly).
- [x] 13. Verify listing appointments (page loads, empty state shows correctly).
- [x] 14. Verify status updates (cancel/complete actions available for scheduled appointments).
