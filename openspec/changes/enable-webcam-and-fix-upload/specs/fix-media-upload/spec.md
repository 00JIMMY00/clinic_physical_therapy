# Spec: Fix Media Upload

## MODIFIED Requirements

### Requirement: Upload Media API
The system SHALL correctly handle multipart form data uploads for patient media.

#### Scenario: Uploading a JPEG file
- **Given** a user selects a `.jpeg` file to upload
- **When** the upload request is sent to the server
- **Then** the server should receive the correct `Content-Type` with boundary
- **And** the server should respond with 201 Created (not 415)
