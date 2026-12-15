# StayHub PG Admin — Frontend Console

React 19 + Vite 8 single-page admin application for multi-property Paying Guest (PG) & Co-Living operations.

---

## Tech Stack

- **Framework**: React `19.2.8`
- **Build Tool**: Vite `8.3.0` (`@vitejs/plugin-react` `6.1.1`)
- **Routing**: React Router DOM `7.18.4`
- **HTTP Client**: Axios `1.20.0` (JWT Bearer + `X-Property-Id` interceptors in [src/api/client.js](./src/api/client.js))
- **Icons & PDFs**: `lucide-react` `1.52.0`, `jspdf` `4.2.1`
- **Linting**: `oxlint` `1.81.0`

---

## Requirements

- **Node.js `20.19+` or `22.12+`** and **npm** (required by Vite 8)
- **Backend API** running on `http://localhost:8080` (or configured via `VITE_API_URL`)

---

## Setup & Scripts

```bash
cd frontend
npm install
```

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server at `http://localhost:5173/` |
| `npm run build` | Builds production bundle into `dist/` |
| `npm run lint` | Runs `oxlint` across the frontend source |
| `npm run preview` | Previews the production build locally |

---

## Environment Configuration

By default, [src/api/client.js](./src/api/client.js) connects to `http://localhost:8080/api/v1`. To point to another backend URL, create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

---

## Folder Structure (`src/`)

```text
src/
├── api/
│   └── client.js                     # Axios instance, JWT & X-Property-Id interceptors
├── components/
│   └── layout/                       # AdminLayout, Sidebar, Header, BranchSwitcher, ProfileMenu
├── context/
│   ├── AuthContext.jsx               # Login/logout & stayhub_token storage
│   └── PropertyContext.jsx           # Active PG branch selection & persistence
├── features/
│   ├── auth/pages/LoginPage.jsx
│   ├── billing/pages/BillingPage.jsx # Rent ledger, payments & jsPDF invoice receipts
│   ├── complaints/pages/ComplaintsPage.jsx
│   ├── dashboard/pages/DashboardPage.jsx
│   ├── expenses/pages/ExpensesPage.jsx
│   ├── inventory/pages/BedMatrixPage.jsx
│   ├── mess/pages/MessPlannerPage.jsx
│   ├── notices/pages/NoticesPage.jsx
│   ├── properties/pages/
│   │   ├── PropertiesPage.jsx
│   │   └── SelectBranchPage.jsx
│   ├── reports/pages/ReportsPage.jsx
│   ├── settings/pages/SettingsPage.jsx
│   ├── staff/pages/StaffPage.jsx
│   ├── tenants/pages/TenantsPage.jsx
│   └── visitors/pages/VisitorsPage.jsx
├── App.jsx                           # Route definitions & Auth/Branch guards
└── main.jsx
```

For full backend, database, and demo credential details, see the root [README.md](../README.md).
