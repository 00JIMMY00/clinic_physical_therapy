# appointment-scheduling Specification

## Purpose
TBD - created by archiving change initialize-project-spec. Update Purpose after archive.
## Requirements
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

### Requirement: Manage Appointments
The system MUST allow receptionists to view, create, and manage appointments via a dedicated Appointments Page, without relying on the Django Admin interface.

#### Scenario: Create Appointment (Existing Patient)
Given a receptionist on the Appointments Page
When they search for an existing patient by phone or name
And select the patient
Then the patient's data is linked to the new appointment form.

#### Scenario: Create Appointment (New Patient)
Given a receptionist on the Appointments Page
When they enter a phone number that does not exist
Then they are prompted to create a new patient record inline
And the new patient is linked to the appointment upon creation.

### Requirement: Appointment Source Classification
The system MUST classify every appointment as either "Online" or "Offline" at the time of creation.

#### Scenario: Offline Reservation
Given a receptionist creating an appointment via the internal Appointments Page
When the appointment is saved
Then the source is automatically set to "Offline"
And this source cannot be changed later.

#### Scenario: Online Reservation
Given a patient creating an appointment via the public website/app
When the appointment is saved
Then the source is automatically set to "Online".

### Requirement: Queue Management
The system MUST track the real-time status of appointments to manage patient flow.

#### Scenario: Status Lifecycle
Given an appointment in "Scheduled" state
When the patient arrives
Then the receptionist can update the status to "Checked In"
And the appointment moves to the waiting queue.

#### Scenario: Status Options
The valid statuses MUST include: Scheduled, Checked In, Waiting, In Session, Completed, No Show, Cancelled.

### Requirement: Doctor and Resource Assignment
The system MUST ensure every appointment is assigned to a specific doctor and has a valid duration, preventing conflicts.

#### Scenario: Prevent Double Booking
Given a doctor has an appointment at 10:00 AM for 30 minutes
When a receptionist tries to book another appointment for the same doctor at 10:15 AM
Then the system MUST reject the creation
And suggest alternative times or doctors.

