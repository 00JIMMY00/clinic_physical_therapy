# patient-management Specification

## MODIFIED Requirements

### Requirement: Patient Management Interface
The system MUST provide a user interface for authorized staff to manage patient records.

#### Scenario: Add Patient via Admin
Given an authorized staff member on the Patients page
When they click the "Add Patient" button
Then they are redirected to the Django Admin "Add Patient" page
And they can create the patient record there.
