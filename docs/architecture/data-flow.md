# CityCare Data Flow & State Lifecycle

## 1. Citizen Issue Submission Flow
1. Citizen authenticates via Firebase Auth and opens `/citizen/submit`.
2. Citizen captures or enters location details using `LocationPickerMap` (browser geolocation + interactive Leaflet pin placement) and attaches up to 5 images (validated for JPEG/PNG/WebP and <= 5 MB).
3. Client uploads media directly to Firebase Storage under `complaints/{userId}/{draftId}/...` with per-file progress tracking.
4. Client invokes HTTPS Callable `createComplaint` with Zod-validated payload and Storage download URLs.
5. Cloud Function runs an atomic Firestore transaction:
   - Reads and increments `counters/complaints_{YYYY}`.
   - Formats `CC-YYYY-XXXX` and writes `complaints/{complaintId}` with `status: "Submitted"`.
   - Writes initial audit record in `statusHistory`.
   - Creates confirmation document in `notifications`.
6. Firestore trigger `onComplaintWritten` refreshes `analytics/overview`.

## 2. Administrator Triage, Assignment & Resolution Flow
1. Admin inspects incoming issues via `/admin/complaints` or visually on `/admin/map` (`CityIssueMap`).
2. Admin selects a complaint and submits `updateComplaintStatus` (`departmentId`, `assignedStaffId`, `newStatus`, `remarks`).
3. Cloud Function checks `request.auth.token.role === "admin"` and validates the state transition against `STATUS_TRANSITIONS`:
   - `Submitted -> Under Review | Assigned | Rejected`
   - `Under Review -> Assigned | In Progress | Rejected`
   - `Assigned -> In Progress | Under Review | Rejected`
   - `In Progress -> Resolved | Rejected`
   - `Resolved` and `Rejected` are terminal states.
4. Transaction updates complaint document (`resolvedAt` stamped on `Resolved`), appends to `statusHistory`, and notifies the citizen in real time.
