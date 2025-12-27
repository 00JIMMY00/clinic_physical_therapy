# Spec: Webcam Capture

## ADDED Requirements

### Requirement: Webcam Interface
The system SHALL provide an interface for users to capture images directly from their device's camera.

#### Scenario: Accessing Webcam
- **Given** the media upload modal is open
- **When** the user selects "Take Photo"
- **Then** the browser should request camera permissions
- **And** a live video preview should appear

#### Scenario: Capturing Image
- **Given** the live video preview is active
- **When** the user clicks "Capture"
- **Then** the current video frame should be frozen/captured
- **And** the user should be able to preview the captured image
- **And** the user should be able to "Retake" or "Upload" the image

#### Scenario: Uploading Captured Image
- **Given** an image has been captured
- **When** the user submits the form
- **Then** the image should be uploaded as a file to the patient's media library
