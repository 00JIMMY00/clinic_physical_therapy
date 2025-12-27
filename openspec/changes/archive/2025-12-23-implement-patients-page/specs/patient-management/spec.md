# patient-management Specification

## ADDED Requirements

### Requirement: Patient Management Interface
The system MUST provide a user interface for authorized staff to manage patient records.

#### Scenario: View Patient List
Given an authorized staff member
When they navigate to the patients page
Then they see a list of all registered patients
And the list displays key information (Name, Email, Phone).

#### Scenario: View Patient Details
Given a patient list
When the staff member clicks on a patient
Then they are redirected to the patient's detail page
And they see the full patient profile.

### Requirement: Patient Search
The system MUST allow searching for patients by name, email, or phone number.

#### Scenario: Search Patient
Given a list of patients
When the user enters a search query
Then the list is filtered to show only matching patients.
