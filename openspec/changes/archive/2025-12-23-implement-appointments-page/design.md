# Design: Appointments Implementation

## Backend Design

### Data Model (`Appointment`)
*   `patient`: ForeignKey to User (role='patient')
*   `doctor`: ForeignKey to User (role='doctor')
*   `appointment_date`: Date of the appointment
*   `start_time`: Time
*   `end_time`: Time
*   `status`: Enum (Scheduled, Completed, Cancelled, No Show)
*   `notes`: Text (optional)
*   `created_at`, `updated_at`: Timestamps

### API Endpoints
*   `GET /api/appointments/`: List appointments (filterable by date, doctor, patient).
*   `POST /api/appointments/`: Create a new appointment.
*   `GET /api/appointments/{id}/`: Retrieve details.
*   `PATCH /api/appointments/{id}/`: Update status or details.
*   `DELETE /api/appointments/{id}/`: Cancel/Delete.

## Frontend Design

### Page: `/appointments`
*   **Layout**: Dashboard layout.
*   **Components**:
    *   **Header**: Title and "New Appointment" button.
    *   **Filter Bar**: Filter by date range, status.
    *   **Appointment List**: Table or Card view showing:
        *   Date/Time
        *   Patient Name
        *   Doctor Name
        *   Status (colored badge)
        *   Actions (Edit, Cancel)
    *   **New Appointment Modal**: Form to select patient, doctor, date, time.

### UX/UI
*   Use the existing design system (Tailwind CSS).
*   Responsive design for mobile and desktop.
*   Loading states and error handling for API requests.
