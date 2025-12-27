# Enable Webcam Capture and Fix Media Upload

## Problem
1.  **Bug**: Uploading media files (e.g., .jpeg) on the patients page fails with a `415 Unsupported Media Type` error. This is caused by the API client enforcing `Content-Type: application/json` even for multipart requests.
2.  **Feature Request**: Users currently can only upload existing files. There is a need to capture images directly from the webcam (e.g., for patient photos or quick documentation) within the application.

## Solution
1.  **Fix Upload**: Modify the `uploadMedia` API call to correctly handle `Content-Type`, allowing the browser to set the appropriate multipart boundary.
2.  **Webcam Integration**: Add a webcam capture interface to the "Upload Media" modal on the patient details page. This will allow users to switch between file upload and webcam capture.

## Scope
- `src/lib/api.ts`: Fix `uploadMedia` headers.
- `src/app/(dashboard)/patients/[id]/page.tsx`: Add webcam UI and logic.
- `src/app/(dashboard)/patients/[id]/patientDetail.module.css`: Add styles for the webcam interface.
