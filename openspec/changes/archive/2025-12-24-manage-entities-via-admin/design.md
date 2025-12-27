# Design

## Architecture
The solution leverages the existing Django Admin interface for data entry, reducing the need for complex frontend forms in the early stages.

### Frontend
- The Next.js frontend will contain "Add" buttons on the Patients and Appointments pages.
- These buttons will be simple anchor tags (`<a>`) pointing to the Django Admin URLs (e.g., `http://localhost:8000/admin/core/patient/add/`).
- This decouples the frontend from the creation logic for now.

### Backend
- Django Admin is already enabled.
- A superuser is required to access the admin.
- We will use environment variables (`DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_PASSWORD`) to securely configure the initial superuser.
- A startup script or management command will check for these variables and create the user if it doesn't exist.

## Security
- Access to the creation forms is protected by Django's authentication system.
- Users clicking the link will be prompted to log in to Django Admin if they haven't already (note: this is separate from the frontend JWT auth unless we implement SSO or session sharing, which is out of scope for this simple change. Users will likely need to log in twice or we assume admin users are distinct).
