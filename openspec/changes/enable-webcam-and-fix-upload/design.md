# Design: Webcam Integration and Upload Fix

## 1. Media Upload Fix
The `AxiosError: Request failed with status code 415` occurs because the global axios instance is configured with `Content-Type: application/json`. When sending `FormData`, this header overrides the browser's automatic `multipart/form-data; boundary=...` header generation.

**Solution**:
Explicitly set `Content-Type` to `undefined` (or `multipart/form-data` without boundary, though `undefined` is safer for axios to detect FormData) in the `uploadMedia` function call configuration. This forces the browser to generate the correct header with the boundary.

## 2. Webcam Capture UI
The "Upload Media" modal will be updated to support two modes:
1.  **File Upload** (Default): Existing functionality.
2.  **Webcam Capture**: New functionality.

**UI Components**:
- **Mode Switcher**: Tabs or buttons to toggle between "Upload File" and "Take Photo".
- **Video Preview**: A `<video>` element showing the live webcam feed.
- **Capture Button**: A button to freeze the frame and capture the image.
- **Review**: A canvas or image element showing the captured photo.
- **Actions**: "Retake" (clears capture, restarts stream) and "Use Photo" (converts to File and proceeds to upload).

**Technical Implementation**:
- Use `navigator.mediaDevices.getUserMedia({ video: true })` to access the camera.
- Use a `<canvas>` element to draw the video frame and convert it to a Blob/File using `toBlob()`.
- The resulting File object will be passed to the existing `handleUploadMedia` logic, treating it exactly like a user-uploaded file.
- Ensure the stream is stopped (tracks stopped) when the modal closes or component unmounts to release the camera.

## 3. CSS Styling
- New styles in `patientDetail.module.css` for the video container, capture overlay, and mode switchers.
- Ensure responsive design for the camera view.
