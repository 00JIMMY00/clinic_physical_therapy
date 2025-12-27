# Patient Management Specification

## ADDED Requirements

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
