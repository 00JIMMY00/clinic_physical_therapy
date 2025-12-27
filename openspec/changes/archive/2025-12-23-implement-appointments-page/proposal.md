# Implement Appointments Page

## Summary
Implement the Appointments page on the frontend and the necessary backend infrastructure (models, APIs) to support appointment management.

## Problem
The system currently lacks the ability to schedule, view, or manage appointments. There is no backend model for appointments and no frontend interface for users to interact with them.

## Solution
1.  **Backend**:
    *   Create an `Appointment` model in `core` app.
    *   Implement API endpoints for CRUD operations on appointments.
2.  **Frontend**:
    *   Create a new `/appointments` page in the dashboard.
    *   Implement a list view of appointments.
    *   Add functionality to book a new appointment.
