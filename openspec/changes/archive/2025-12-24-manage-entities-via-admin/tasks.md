# Tasks

- [x] Configure Admin Credentials <!-- id: config-admin-creds -->
    - [x] Add `DJANGO_SUPERUSER_USERNAME` and `DJANGO_SUPERUSER_PASSWORD` to `.env`.
    - [x] Create a management command to create the superuser automatically if it doesn't exist.
    - [x] Django Admin is used only for permissions management.
- [x] Update Patients Page <!-- id: update-patients-page -->
    - [x] Add "Add Patient" button to `frontend/src/app/(dashboard)/patients/page.tsx`.
    - [x] Implement patient creation modal form directly in the website.
    - [x] Form includes: first name, last name, username, email, phone, password.
- [x] Update Appointments Page <!-- id: update-appointments-page -->
    - [x] Add "New Appointment" button to `frontend/src/app/(dashboard)/appointments/page.tsx`.
    - [x] Implement appointment creation modal form directly in the website.
    - [x] Form includes: patient selection, doctor selection, date, start time, end time, notes.
- [x] Verify Admin Access <!-- id: verify-admin -->
    - [x] Ensure the admin interface is accessible for permissions management.
    - [x] Superuser has been created with credentials from .env.
