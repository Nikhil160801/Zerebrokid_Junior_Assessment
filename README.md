# Oakridge Academy — School ERP Student Directory

A clean, responsive student directory built for a school administrator using **React**, **Tailwind CSS**, **Express**, and **SQLite** (`node:sqlite`).

> **Stack note:** While Laravel and MySQL are preferred, the assignment allows SQLite or an equivalent web stack. Because PHP/Composer/MySQL were not installed in this environment, this solution uses **Node.js (v24 built-in SQLite)**, **Express**, **React**, **TypeScript**, and **Tailwind CSS** with zero external database setup required.

---

## Features Implemented

- **Seeded Local SQLite Database (`data/school_erp.sqlite`)**
  - Seeds **2 classes** (`Grade 10 - Section A` and `Grade 10 - Section B`) and **8 fictional students** on first run.
  - Enforces a relational foreign key (`students.class_id -> classes.id`) and a case-insensitive unique constraint (`UNIQUE COLLATE NOCASE`) on `admission_number`.
- **Unified Student Directory**
  - Displays each student's **Name**, **Admission Number**, and **Class**.
  - **Combined Search & Class Filter**: Search by student name or admission number while filtering by class (`GET /api/students?search=...&classId=...`). Both criteria work together seamlessly.
  - **Empty State**: Clear zero-match state showing active filters and a one-click reset action.
- **Add Student Form with Field-Level Validation**
  - Required-field validation on both client and server (`name`, `admissionNumber`, `classId`).
  - Rejects duplicate admission numbers (case-insensitive and whitespace-trimmed) with HTTP `409` and a helpful field error directly below the Admission Number input.
  - Newly added records persist in SQLite across page reloads and immediately appear at the top of the directory.
- **Responsive Desktop & Mobile Design**
  - Desktop: Summary KPI strip, two-column workspace with table directory and sticky enrollment panel.
  - Mobile: Quick `+ Add Student` jump action, stacked search/filter controls, and dedicated mobile student cards (no horizontal table overflow).
  - Accessible labels, `aria-invalid` / `aria-describedby` error wiring, and clear keyboard focus rings.

---

## Prerequisites

- **Node.js 22.5+** (tested on **Node.js v24.11.1**) and **npm 10+**

---

## Setup & Running Locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Build the frontend and start the server**

   ```bash
   npm run build
   npm start
   ```

   Open **http://localhost:3000** in your browser. The SQLite database (`data/school_erp.sqlite`) is automatically created and seeded on first startup.

3. **Development mode (hot reload for API & Vite)**

   ```bash
   npm run dev
   ```

   - Frontend dev server: `http://localhost:5173` (proxies `/api` requests to port `3000`)
   - Backend API server: `http://localhost:3000`

4. **Reset / re-seed sample data (optional)**

   ```bash
   npm run seed
   ```

---

## Automated Tests

Run the automated test suite using Node's built-in test runner against an isolated in-memory SQLite database:

```bash
npm test
```

The test suite (`tests/directory.test.js`) verifies:
- Seeding of 2 classes and at least 6 fictional students
- Search by student name and admission number
- Filtering by class, and combined search + class filtering
- Rejection of missing/blank required fields with field-specific errors
- Rejection of duplicate admission numbers (case-insensitive and trimmed)
- Persistence of newly created students across subsequent directory queries

---

## Seeded Fictional Sample Data

| Class | Code | Seeded Students |
| --- | --- | --- |
| Grade 10 - Section A | `10-A` | Aarav Sharma (`ADM-1001`), Maya Lin (`ADM-1002`), Liam O'Connor (`ADM-1003`), Sofia Alvarez (`ADM-1004`) |
| Grade 10 - Section B | `10-B` | Noah Patel (`ADM-1005`), Zara Khan (`ADM-1006`), Ethan Brooks (`ADM-1007`), Chloe Martin (`ADM-1008`) |

---

## Project Structure

```text
├── server/
│   ├── app.js          # Express app, REST endpoints (/api/classes, /api/students)
│   ├── db.js           # SQLite schema initialization & idempotent seeding
│   ├── index.js        # Server entrypoint
│   ├── seed.js         # Manual database re-seed script
│   └── validation.js   # Server-side input validation & duplicate check
├── src/
│   ├── components/
│   │   ├── AddStudentForm.tsx
│   │   ├── DirectorySection.tsx
│   │   ├── Header.tsx
│   │   └── StatsStrip.tsx
│   ├── lib/api.ts      # Typed API client
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── tests/
│   └── directory.test.js
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Assumptions & Scope Notes

- **No authentication:** A sign-in screen was explicitly excluded per the assignment instructions.
- **Focused CRUD scope:** Only listing, searching/filtering, and creating students are implemented, matching the assignment requirements. Editing, deleting, bulk CSV import, and class management screens are intentionally left out of scope.
- **Admission number normalization:** Admission numbers are trimmed and stored uppercase (e.g., `adm-1009` becomes `ADM-1009`) and checked case-insensitively to prevent near-duplicate records.
- **Experimental SQLite warning:** Node 24 emits an `ExperimentalWarning` for `node:sqlite`; npm scripts pass `--no-warnings` for clean terminal output.
