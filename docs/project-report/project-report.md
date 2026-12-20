# CityCare Project Report

**Project Title:** CityCare — Cloud-Based Smart City Issue Reporting & Management System  
**Location:** `C:\Users\RAJ\OneDrive\Desktop\CityCare`  
**Stack:** React 18, TypeScript, Vite 6, Tailwind CSS, Leaflet (OpenStreetMap), Recharts, TanStack Table, Zod, Firebase Authentication, Cloud Firestore, Cloud Storage, Cloud Functions v2  

---

## 1. Executive Summary
CityCare bridges citizens and municipal corporations through a transparent, cloud-backed civic issue reporting workflow. Citizens submit geo-tagged urban problems (potholes, waste collection, water supply leaks, streetlight outages, sewage issues, sanitation, or public infrastructure faults) with photographic evidence and track resolution milestones in real time. Municipal administrators gain a unified operations hub featuring a **Citywide Live Issue Map**, departmental assignment workflows, role governance, and exportable analytical reports.

## 2. Technology Choices & Rationale
- **React 18 + TypeScript + Vite 6**: Fast development builds, strict static type safety (`strict: true`), and component-driven UI reuse across Citizen and Admin portals.
- **Tailwind CSS + Radix UI Primitives**: Consistent accessible dialogs, selects, badges, tables, and responsive utility styling without heavy UI runtime bloat.
- **Firebase Authentication (Email/Password + Custom Claims)**: Secure session tokens with server-authoritative `role` (`"citizen"` | `"admin"`) custom claims resolved via `getIdTokenResult(true)`.
- **Cloud Firestore + Real-time `onSnapshot` Listeners**: Instant synchronization of complaints, status timelines, notifications, and analytics without manual page refreshes.
- **Cloud Functions v2 + Zod Validation**: Authoritative server-side business rules, atomic sequential ID allocation (`CC-YYYY-XXXX`), enforced workflow state transitions (`STATUS_TRANSITIONS`), and tamper-proof audit logs (`statusHistory`).
- **Firebase Storage**: Direct resumable image uploads constrained by MIME type (`image/jpeg`, `image/png`, `image/webp`) and size (<= 5 MB).
- **Leaflet + React-Leaflet + OpenStreetMap**: Interactive `LocationPickerMap` for citizen geo-tagging and `CityIssueMap` for color-coded citywide pin visualization (toggleable by Priority or Status).
- **Recharts + TanStack Table**: Category, departmental, and 6-month trend visualizations paired with searchable, sortable administrative tables and CSV export.

## 3. Core Modules
1. **Authentication & Role-Based Routing (`src/context/AuthContext.tsx`, `src/routes/`)**: Guards citizen (`/citizen/*`) and administrator (`/admin/*`) routes using Firebase Auth + custom claims.
2. **Geo-tagged Issue Submission (`src/pages/citizen/AddComplaint.tsx`, `LocationPickerMap.tsx`)**: Captures GPS coordinates or map clicks, uploads up to 5 validated images, and calls `createComplaint`.
3. **Interactive Citywide Issue Map (`src/components/complaints/CityIssueMap.tsx`, `src/utils/mapHelpers.ts`)**: Color-coded SVG pins by priority or status, auto-fit bounds, interactive popup summaries, and direct deep links to complaint details (`AdminLayout` `/admin/map`, `AdminDashboard`, `CitizenDashboard`, and `MyComplaints` Map toggle).
4. **Administrative Triage & Assignment (`ManageComplaints.tsx`, `AssignComplaints.tsx`)**: Dispatches issues to municipal departments and staff members via `updateComplaintStatus`, logging every change to `statusHistory`.
5. **Security & Testing (`firestore.rules`, `storage.rules`, `tests/`)**: Zero-trust Firestore and Storage rules validated by Vitest unit, UI, and Firestore Rules Unit Testing suites.

## 4. Verification & Deployment Summary
- Configure live Firebase credentials in `.env` (or use `firebase emulators:start` with `VITE_USE_FIREBASE_EMULATORS=true`).
- Promote the first admin account via Firebase Admin SDK (`role: "admin"` custom claim + Firestore `users/{uid}.role = "admin"`), then manage additional admins from `/admin/users`.
- Launch locally on Windows using `run.bat`, VS Code Run (`F5`), or `npm run dev -- --open`.
