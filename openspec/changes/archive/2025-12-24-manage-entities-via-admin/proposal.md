# Manage Entities via Admin Proposal

## Goal
Enable manual management of entities (Patients, Appointments) via the Django Admin interface, avoiding implicit in-app creation forms for now. Provide direct access to these admin forms from the frontend.

## Requirements
1.  **Admin Management**: All creation and management of Patients and Appointments must be done via Django Admin.
2.  **Frontend Links**:
    *   Add an "Add Patient" button on the Patients page that redirects to the Django Admin add patient page.
    *   Add an "Add Appointment" button on the Appointments page that redirects to the Django Admin add appointment page.
3.  **Admin Credentials**:
    *   Store Django Admin superuser username and password in `.env`.
    *   Ensure a script or process exists to create this superuser if it doesn't exist.

## Motivation
The user prefers to handle data entry manually through the robust Django Admin interface rather than building custom forms in the application at this stage. This simplifies the frontend and leverages built-in Django functionality.
