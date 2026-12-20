# CityCare System Architecture

CityCare uses a serverless three-tier cloud architecture built on React 18, TypeScript, Tailwind CSS, Leaflet, and Firebase (Authentication, Cloud Firestore, Cloud Storage, and Cloud Functions v2).

## Architectural Layers

1. **Presentation Layer (React 18 + Vite + Tailwind CSS + Leaflet)**
   - **Public Portal**: Landing page (`/`), About (`/about`), Contact (`/contact`), and auth flows (`/login`, `/register`, `/forgot-password`) with client-side environment configuration guards.
   - **Citizen Portal**: Dashboard (`/citizen`), Geo-tagged Issue Submission (`/citizen/submit`), Complaint List with Card/Table/Interactive Map views (`/citizen/complaints`), Live Status Tracker (`/citizen/complaints/:id`, `/citizen/track`), Complaint History, and Profile Management.
   - **Administrator Portal**: Operations Dashboard (`/admin`), Citywide Live Issue Map (`/admin/map`), Complaint Triage & Filtering (`/admin/complaints`), Department & Field Staff Assignment (`/admin/assign`), Department Directory (`/admin/departments`), User & Role Management (`/admin/users`), Analytics & CSV Export (`/admin/analytics`), and System Diagnostics (`/admin/settings`).

2. **Application & Service Layer (`src/services/`, `src/context/`, `src/hooks/`)**
   - `AuthContext` and `NotificationContext` manage Firebase session tokens, server-verified `role` custom claims (`citizen` | `admin`), and real-time notification subscriptions.
   - Domain services (`complaintService`, `userService`, `departmentService`, `storageService`, `analyticsService`, `notificationService`) isolate Firestore queries, Storage resumable uploads, and Cloud Function RPC calls behind strict TypeScript interfaces and Zod schemas.

3. **Backend & Data Layer (Firebase Cloud Functions v2 + Firestore + Cloud Storage)**
   - **Callable Cloud Functions (`functions/src/index.ts`)**:
     - `createComplaint`: Validates Zod schemas, generates atomic sequential IDs (`CC-YYYY-XXXX`) inside a Firestore transaction, creates the initial `statusHistory` record, and emits a citizen notification.
     - `updateComplaintStatus`: Enforces administrator custom claim (`token.role === "admin"`), validates status state-machine transitions (`STATUS_TRANSITIONS`), updates `resolvedAt`, records `statusHistory`, and dispatches status notifications.
     - `manageUserAccount`: Allows admins to promote/demote roles (updating Auth custom claims + Firestore `users/{uid}`) or activate/suspend accounts via Firebase Admin SDK.
     - `recomputeAnalytics`: Rebuilds the aggregate `analytics/overview` summary document on demand.
   - **Firestore Trigger**: `onComplaintWritten` keeps `analytics/overview` synchronized automatically whenever a complaint document is created, updated, or deleted.
   - **Zero-Trust Security Rules**: `firestore.rules` and `storage.rules` restrict direct writes to critical workflows (`complaints`, `statusHistory`, `notifications`, `analytics`, `counters`) so state transitions and audit logs remain tamper-proof.
