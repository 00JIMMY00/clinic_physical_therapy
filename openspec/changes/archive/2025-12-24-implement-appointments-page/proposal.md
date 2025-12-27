# Implement Appointments Page

## Goal
Implement a dedicated, operationally focused Appointments page for receptionists to manage daily clinic operations, including patient flow, reservations, and queue management.

## Context
The current system relies on Django Admin for appointment and patient creation. This change introduces a custom, high-efficiency UI for the front desk to manage the entire appointment lifecycle (booking, check-in, completion) and patient records inline, without context switching.

## Key Requirements
1.  **Unified Operations:** Handle patient identification, appointment creation, and queue management from a single screen.
2.  **Inline Patient Management:** Create new patients or look up existing ones directly within the appointment flow.
3.  **Source Classification:** Automatically classify appointments as "Online" (patient-created) or "Offline" (staff-created).
4.  **Queue Management:** Visual states for Scheduled, Checked In, Waiting, In Session, Completed, No Show, Cancelled.
5.  **Resource Assignment:** Prevent double-booking and ensure correct duration/doctor assignment.
6.  **Smart Assistance:** Detect duplicates, warn about delays, and suggest actions.
