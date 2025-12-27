# patient-management Specification Deltas

## ADDED Requirements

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
