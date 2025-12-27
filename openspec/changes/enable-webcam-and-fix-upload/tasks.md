# Tasks: Enable Webcam and Fix Upload

## 1. Fix Media Upload
- [x] Modify `src/lib/api.ts` in `uploadMedia` to override `Content-Type` header. <!-- id: 0 -->
- [ ] Verify file upload works with `.jpeg` and `.png` files without 415 error. <!-- id: 1 -->

## 2. Implement Webcam Capture
- [x] Update `patientDetail.module.css` with styles for webcam container, video element, and controls. <!-- id: 2 -->
- [x] Update `src/app/(dashboard)/patients/[id]/page.tsx` to include state for webcam (stream, isCapturing, capturedImage). <!-- id: 3 -->
- [x] Implement `startCamera`, `stopCamera`, `capturePhoto`, and `retakePhoto` functions. <!-- id: 4 -->
- [x] Add UI to toggle between "Upload File" and "Take Photo" in the media modal. <!-- id: 5 -->
- [x] Integrate the captured Blob/File with the existing upload submission logic. <!-- id: 6 -->
- [x] Ensure camera tracks are stopped when modal closes. <!-- id: 7 -->

## 3. Validation
- [ ] Test uploading a file from disk. <!-- id: 8 -->
- [ ] Test capturing a photo from webcam and uploading it. <!-- id: 9 -->
- [ ] Verify the uploaded media appears in the timeline. <!-- id: 10 -->
