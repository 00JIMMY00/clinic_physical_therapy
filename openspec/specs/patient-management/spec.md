# patient-management Specification

## Purpose
TBD - created by archiving change initialize-project-spec. Update Purpose after archive.
## Requirements
### Requirement: Patient Records
The system MUST maintain a comprehensive record for each patient, including personal details and medical history.

#### Scenario: Create Patient Profile
Given a new patient
When they register or are added by staff
Then a unique patient profile is created
And their data is stored securely.

### Requirement: Data Privacy
All patient data MUST be handled in compliance with HIPAA/GDPR principles.

#### Scenario: Access Log
Given a patient record
When it is accessed by a staff member
Then the access event is logged in the audit trail.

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

### Requirement: Unified Patient Timeline
The system MUST display all patient data (clinical, administrative, media) in a single, chronologically ordered vertical timeline.

#### Scenario: View Patient Timeline
Given a doctor viewing a patient profile
When they load the page
Then they see a vertical timeline containing visits, notes, and media
And the newest items are at the top.

### Requirement: Clinical Documentation (Doctor Only)
The system MUST allow Doctors to record detailed clinical data (SOAP notes, diagnosis) which is immutable after finalization.

#### Scenario: Add SOAP Note
Given a doctor conducting a session
When they submit a SOAP note
Then the note is saved to the patient's timeline
And it is attributed to the doctor
And Staff users cannot edit or delete it.

### Requirement: Media Management
The system MUST allow uploading and tagging of medical media (X-Rays, MRIs) linked to the patient record.

#### Scenario: Upload X-Ray
Given a doctor with a digital X-Ray file
When they upload it to the patient profile
And tag it as "X-Ray"
Then it appears in the Media Timeline and the main timeline.

### Requirement: Role-Based Data Access
The system MUST enforce strict visibility rules: Staff see administrative data; Doctors see full clinical data.

#### Scenario: Staff View Restrictions
Given a staff member viewing a patient
When they look at the timeline
Then they see appointment dates and statuses
But they DO NOT see the detailed SOAP notes or private clinical remarks.

### Requirement: Intelligence Alerts
The system MUST proactively identify and flag missing documentation or gaps in care.

#### Scenario: Missing Note Alert
Given a completed appointment with no associated clinical note
When the doctor views the patient summary
Then a warning "Missing Clinical Note" is displayed.

