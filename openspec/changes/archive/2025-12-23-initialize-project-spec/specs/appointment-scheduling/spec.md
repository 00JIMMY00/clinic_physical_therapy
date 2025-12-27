# Appointment Scheduling Specification

## ADDED Requirements

### Requirement: Online Booking
Patients and staff MUST be able to book appointments online based on real-time availability.

#### Scenario: Book Available Slot
Given a doctor with available slots
When a patient selects a slot
Then the slot is reserved
And a confirmation is sent to both parties.

### Requirement: Conflict Prevention
The system MUST prevent double-booking of doctors or resources.

#### Scenario: Concurrent Booking Attempt
Given a slot that is being booked by User A
When User B tries to book the same slot
Then User B should receive an error message indicating the slot is no longer available.
