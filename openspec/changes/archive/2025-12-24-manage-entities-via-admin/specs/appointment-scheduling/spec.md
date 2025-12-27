# appointment-scheduling Specification

## MODIFIED Requirements

### Requirement: Manage Appointments
The system MUST allow users to view, create, and cancel appointments.

#### Scenario: Book Appointment via Admin
Given I am an authenticated user on the Appointments page
When I click "New Appointment" (or "Add Appointment")
Then I am redirected to the Django Admin "Add Appointment" page
And I can create the appointment record there.
