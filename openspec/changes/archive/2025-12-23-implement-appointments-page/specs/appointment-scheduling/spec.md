# Specification: Appointment Scheduling

## ADDED Requirements

### Requirement: Manage Appointments
The system MUST allow users to view, create, and cancel appointments.

#### Scenario: View Appointments List
Given I am an authenticated user (doctor or staff)
When I visit the Appointments page
Then I should see a list of upcoming appointments
And I should see details like Patient Name, Date, Time, and Status

#### Scenario: Book an Appointment
Given I am an authenticated user
When I click "New Appointment"
And I fill in the patient, doctor, date, and time
And I submit the form
Then a new appointment should be created
And I should see it in the list

#### Scenario: Cancel Appointment
Given I am an authenticated user
When I click "Cancel" on an appointment
Then the appointment status should change to "Cancelled"
