# Patient Management Spec Delta

## MODIFIED Requirements

### Requirement: Patient Management Interface
The system MUST provide a user interface for staff to manage patient records, supporting both a dedicated management page and inline creation during appointment booking.

#### Scenario: Inline Patient Creation
Given a staff member booking an appointment for a new patient
When they enter the minimal required details (Name, Phone)
Then a new patient record is created immediately
And the user remains in the appointment booking flow.

### Requirement: Patient Search
The system MUST allow rapid searching for patients by name or phone number with autocomplete functionality.

#### Scenario: Quick Search
Given a staff member typing in the patient field
When they enter at least 3 characters of a name or phone number
Then a list of matching patients is displayed instantly.
