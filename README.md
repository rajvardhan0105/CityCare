# CityCare — Cloud-Based Smart City Issue Reporting & Management System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0284C7?logo=githubpages&logoColor=white)](https://rajvardhan0105.github.io/CityCare/)
![React 18](https://img.shields.io/badge/React-18-0284C7?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore%20%7C%20Functions-F59E0B?logo=firebase&logoColor=white)

> **Live Interactive Demo (GitHub Pages):** [https://rajvardhan0105.github.io/CityCare/](https://rajvardhan0105.github.io/CityCare/)  
> Instant Demo Workspace activates automatically when Firebase `.env` keys are absent — jump straight into the **Citizen Portal**, **Municipal Admin Console**, **Public Live Issue Map**, or **Public Complaint Tracker** with 1 click!

CityCare is a full-stack civic issue reporting and municipal management platform built with **React 18, TypeScript, Vite, Tailwind CSS, Leaflet, Recharts, TanStack Table, and Firebase (Auth, Firestore, Storage, Cloud Functions v2)**.

---

## Key Features

- **Public Transparency Portal**:
  - Responsive landing page with **Live Civic Pulse** stats, **Quick Track ID** search bar, **Top Community-Backed Issues** feed, and 1-click **Launch Citizen Demo** / **Launch Admin Demo** actions.
  - **Public Live Issue Explorer** (`/explore`) with interactive Leaflet map pins, category/priority filters, and community priority upvoting.
  - **Public Complaint Tracker** (`/track`) with sample ID quick-chips (`CC-2026-0001` .. `CC-2026-0004`), visual **5-stage Civic Resolution Stepper**, SLA badges, field evidence gallery, and audit timeline.
  - **Municipal Helpdesk Inquiry Desk** (`/contact`) generating trackable inquiry reference IDs (`INQ-YYYY-XXXX`).
- **Citizen Portal**:
  - Real-time KPI dashboard + geotagged **Interactive Issue Map** preview (`CityIssueMap`) + 1-click **Demo Role Switcher** in the header.
  - Geo-tagged complaint submission with interactive map pin picker, **Smart Nearby Duplicate Issue Detection** (Haversine proximity check), **Quick Ward Jump presets**, GPS support, and validated multi-image uploads (up to 5 JPEG/PNG/WebP photos, <= 5 MB each).
  - Switchable Card, Table, and Map views in **My Complaints** with CSV export, SLA countdown badges, community priority upvoting, evidence photo lightbox, printable receipts (`@media print` optimized), live status timeline (`statusHistory`), and instant notification bell alerts.
- **Municipal Admin Portal**:
  - Dedicated **Live Issue Map** (`/admin/map`) with Priority/Status pin color toggle, Urgent Open spotlight filter, rich popups, and quick auto-fit bounds.
  - **SLA Overdue Triage Filter** in **Manage Complaints** (`/admin/complaints`) and **SLA Compliance & Priority Severity** analytics in `/admin/analytics`.
  - Operations dashboard, department/staff triage & assignment, valid workflow enforcement (`Submitted -> Under Review -> Assigned -> In Progress -> Resolved | Rejected`), user role governance (`manageUserAccount`), CSV report export, and 1-click Demo Reset in Settings.
- **One-Click Windows Launcher**: Double-click `run.bat` (or press `F5` in VS Code) to bootstrap `.env`, install dependencies if missing, generate the favicon, and open the dev server automatically.

---

## Quick Start

1. Clone the repository:
   ```powershell
   git clone https://github.com/rajvardhan0105/CityCare.git
   cd CityCare
   ```
2. **Optional — Connect Live Cloud Firebase** in `.env` (copy `.env.example` to `.env`):
   - By default, **Instant Demo Workspace** starts automatically with pre-seeded civic complaints, field evidence photos, departments, notifications, and 1-click **Demo Citizen** / **Demo Admin** sign-in (`Password1`).
   - Whenever you want live cloud sync across devices, replace the placeholders in `.env` with your Firebase Console Web App keys (or set `VITE_USE_FIREBASE_EMULATORS=true` for Firebase Local Emulators).
3. **Run the app** (any of these ways):
   - **Double-click** `run.bat` on Windows
   - **VS Code**: Press **`F5`** (uses `.vscode/launch.json`) or run task **CityCare: Start Dev Server**
   - **Terminal (PowerShell / Bash)**:
     ```powershell
     npm install
     npm --prefix functions install
     npm run dev -- --open
     ```

---

## Deploying Backend & Bootstrapping an Admin User

1. Deploy Firestore rules, Storage rules, indexes, and Cloud Functions v2:
   ```powershell
   npm --prefix functions run build
   firebase deploy --only firestore,storage,functions
   ```
2. Register your first user in the app (`/register`), then grant them the `admin` custom claim and role document once using Firebase Admin SDK (or via Firebase Auth Emulator UI during local development). Afterward, sign out and sign back in so `getIdTokenResult(true)` picks up `role: "admin"`. From `/admin/users`, you can promote or manage other users directly.

---

## Scripts & Testing

- `npm run dev` / `npm start` — Start Vite development server (`start` opens browser automatically)
- `npm run build` — Run TypeScript project build (`tsc -b`) and code-split Vite production bundle
- `npm run lint` — Type-check with `tsc --noEmit`
- `npm test` — Run Vitest unit & component suites (`tests/auth.test.ts`, `tests/complaints.test.ts`)
- `npm run emulators` — Start Firebase Auth, Firestore, Storage, and Functions local emulators

> **Note on Firestore Rules Tests (`tests/security.test.ts`)**: `tests/security.test.ts` connects to `127.0.0.1:8080` when the Firestore Emulator is running and automatically skips those rules checks cleanly if no emulator is listening.
>
> Ready-to-use GitHub Actions CI/CD templates are stored in [`docs/workflows/`](./docs/workflows/).

---

## Documentation & Diagrams

- System Architecture: [`docs/architecture/system-architecture.md`](./docs/architecture/system-architecture.md)
- Data Flow Lifecycle: [`docs/architecture/data-flow.md`](./docs/architecture/data-flow.md)
- Mermaid UML/DFD/ER Diagrams: [`docs/diagrams/README.md`](./docs/diagrams/README.md)
- Full Project Report: [`docs/project-report/project-report.md`](./docs/project-report/project-report.md)
