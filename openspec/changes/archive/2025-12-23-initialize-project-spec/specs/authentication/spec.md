# Authentication Specification

## ADDED Requirements

### Requirement: Role-Based Access Control
The system MUST support distinct roles for Patients, Doctors, and Staff, each with specific permissions.

#### Scenario: Doctor Login
Given a user with the "Doctor" role
When they log in
Then they should be redirected to the Doctor Dashboard
And they should have access to their assigned patients.

### Requirement: Secure Authentication
The system MUST use JWT for session management and support OAuth for ease of access.

#### Scenario: Token Expiration
Given a logged-in user
When their session token expires
Then they should be prompted to re-authenticate or refresh the token automatically.
