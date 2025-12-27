# Implement Patients Page

## Context
The system currently has a basic `User` model with roles, but lacks a dedicated interface for managing patients. The `patient-management` spec requires maintaining patient records.

## Problem
There is no frontend page to view, search, or manage patients. The backend `PatientListView` only provides minimal data for dropdowns.

## Solution
Implement a comprehensive Patients page in the frontend and enhance the backend API to support patient management.

## Scope
- **Frontend**:
    - Create `/patients` page with a list of patients.
    - Implement search/filtering.
    - Create `/patients/[id]` for patient details.
- **Backend**:
    - Create `PatientViewSet` to provide full patient details (filtered by role='patient').
    - Ensure proper permissions (Staff/Doctor can view/manage).

## Risks
- Privacy: Ensure only authorized roles can access patient data.
