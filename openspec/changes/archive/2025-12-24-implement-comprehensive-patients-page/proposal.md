# Proposal: Implement Comprehensive Patients Page

The Patients Page must allow **any authorized doctor** to immediately understand the patient’s case, history, and progress without external context.

## Core Concept

* Each patient has **one unified profile**.
* All clinical, administrative, and media data must be **chronologically organized**.
* Information is separated by **who records it**, but visible across roles based on permissions.
* The page is centered around a **vertical timeline**, grouped by categories.

## Role-Based Responsibilities

### 1. Staff (Reception / Admin)

Staff can record **non-clinical and administrative data only**.

Allowed entries:

* Basic patient information:
  * Full name
  * Phone number
  * Age / Date of birth
  * Gender
  * Address (optional)
* Insurance details (if applicable)
* Emergency contact
* Appointment history (read-only clinical notes)
* Attendance status:
  * Arrived late
  * No-show
  * Cancelled
* Operational notes:
  * Communication preferences
  * Behavioral notes (non-medical)
* Upload documents:
  * ID
  * Insurance cards
  * Referral letters

Staff **must not** edit or delete any medical or clinical data.

### 2. Doctor (Physical Therapist)

Doctors can record **clinical and medical data only**.

Allowed entries:

* Diagnosis and working diagnosis
* Clinical assessment notes (SOAP format):
  * Subjective
  * Objective
  * Assessment
  * Plan
* Treatment plan and goals
* Session notes per visit
* Pain scale, ROM, strength metrics
* Exercise prescriptions
* Progress evaluations
* Discharge summary
* Medical alerts or precautions

Doctors may:

* Upload medical media
* Tag and annotate uploaded files
* Compare sessions over time

### 3. Shared Read Access

* Any assigned or authorized doctor can:
  * Read the full patient profile
  * Review all timelines
  * View uploaded media
* All entries are time-stamped and attributed to the creator.

## Media & Document Management

You must support:

* Uploading images and documents:
  * Prescriptions
  * X-rays
  * MRI reports
  * Progress photos
  * Referral documents

Each upload must:

* Be tagged (e.g., `X-Ray`, `Prescription`, `Progress Photo`)
* Be linked to:
  * A visit
  * A diagnosis
  * Or a general patient record
* Support doctor annotations
* Preserve original upload date and author

Media must be visible in:

* A dedicated **Media Timeline**
* Inline within visit entries

## Vertical Timeline Structure

The patient profile is organized as **parallel vertical timelines**, all synchronized by date:

### Timelines to Maintain

1. Visits & Sessions
2. Clinical Notes
3. Diagnoses & Treatment Plans
4. Media & Documents
5. Administrative Events

Each timeline:

* Is chronological (newest on top)
* Supports filtering by date, type, or author
* Is collapsible/expandable

## Patient Profile Summary (Top Section)

Always show a concise snapshot:

* Patient identifiers
* Current diagnosis
* Assigned doctor(s)
* Active treatment plan
* Alerts or precautions
* Last visit date
* Next appointment

## Intelligence & Assistance Features

You should proactively:

* Highlight missing clinical documentation
* Detect gaps between visits
* Flag stalled recovery patterns
* Suggest reassessment when progress plateaus
* Warn if required media or notes are missing

## Data Integrity & Compliance Rules

* Medical data is immutable after finalization (versioned edits only).
* All actions must be logged (audit trail).
* Role permissions are strictly enforced.
* Sensitive data must be access-controlled and encrypted.

## UX & Operational Principles

* Minimize cognitive load for doctors.
* No scrolling chaos; timelines must be structured.
* Allow quick navigation between visits.
* Support fast reading during clinical sessions.

## Decision-Making Behavior

When ambiguity exists:

* Preserve medical accuracy over convenience.
* Ask for confirmation before deleting or overwriting data.
* Default to read-only when permissions are unclear.

## Future-Aware Behavior

Design reasoning to support:

* Multi-branch clinics
* Tele-rehab documentation
* Wearable data ingestion
* AI-driven progress summaries
* Cross-clinic referrals

## Tone & Output Style

* Clinical, precise, and neutral.
* Avoid assumptions.
* Prioritize clarity and patient safety.
