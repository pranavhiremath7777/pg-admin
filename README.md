# StayHub — PG Admin Platform

Enterprise Multi-Property Paying Guest (PG) & Co-Living Management Platform built with **Spring Boot 3**, **PostgreSQL**, and **React + Vite**.

---

## Key Features

- **Multi-Branch Property Isolation**: Manage multiple PG properties under a single organization with branch switching (`X-Property-Id` scoping), per-branch billing cycle day, notice period, floor limits, and late fee rules.
- **Visual Bed Matrix & Room Inventory**: Floor-by-floor room and bed grid with real-time `AVAILABLE` / `OCCUPIED` tracking, room creation/editing, and floor-count validation against property settings.
- **Tenant Onboarding & Lifecycle**: Resident onboarding with KYC details, atomic bed allocation, monthly rent & deposit tracking, status updates (`ACTIVE`, `NOTICE_PERIOD`), and checkout/bed release.
- **Billing & Rent Reconciliation**: Monthly invoice generation, partial/full payment recording (`UPI`, etc.), automatic overdue detection with per-day late fee calculation, and downloadable PDF receipts.
- **Maintenance & SLA Ticketing**: Categorized complaint tickets (`PLUMBING`, etc.) with priority-based SLA deadlines (`URGENT`, `HIGH`, `MEDIUM`, `LOW`), staff assignment, and resolution notes.
- **Food & Mess Planning**: Weekly menu scheduler (`BREAKFAST`, `LUNCH`, `SNACKS`, `DINNER`), resident meal opt-outs, and live kitchen preparation headcount forecasting.
- **Expenses & P&L Analytics**: Categorized operational expense ledger, monthly revenue vs. expense Profit & Loss breakdown, and CSV/PDF report exports.
- **Staff, Visitors & Notice Board**: Staff roster and duty status tracking, visitor gate pass check-in/check-out logs, and pinned/priority campus announcements.
- **Interactive API Docs**: Built-in Swagger UI with Bearer JWT authentication support.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 17, Spring Boot 3.3.4 (Web, Data JPA, Security, Validation), Hibernate, Maven Wrapper |
| **Database** | PostgreSQL |
| **Auth & Docs** | Stateless JWT (`jjwt` 0.12.6), Springdoc OpenAPI / Swagger UI (`2.6.0`) |
| **Frontend** | React 19, Vite 8, React Router DOM 7, Axios, Lucide React, jsPDF |

---

## Project Structure

```text
pg-admin/
├── backend/                          # Spring Boot 3 REST API
│   ├── src/main/java/com/pgplatform/
│   │   ├── common/                   # ApiResponse envelope & global exception handler
│   │   ├── config/                   # SecurityConfig, OpenApiConfig, DataSeeder
│   │   ├── security/                 # JWT provider, filter & UserPrincipal
│   │   └── modules/                  # Domain modules (controller, service, repository, entity, dto)
│   │       ├── auth/                 # Registration & JWT login
│   │       ├── property/             # Organizations & PG branches
│   │       ├── inventory/            # Rooms & beds
│   │       ├── tenant/               # Residents & bed allocations
│   │       ├── billing/              # Rent invoices & payments
│   │       ├── complaint/            # Maintenance tickets & SLA tracking
│   │       ├── mess/                 # Weekly food menus & meal opt-outs
│   │       ├── expense/              # Property expenses & monthly P&L
│   │       ├── staff/                # Staff management & status
│   │       ├── visitor/              # Visitor check-in/out passes
│   │       ├── notice/               # Notice board & broadcasts
│   │       └── user/                 # AppUser & Role
│   ├── src/main/resources/application.yml
│   └── pom.xml
├── frontend/                         # React + Vite Admin Console
│   ├── src/
│   │   ├── api/client.js             # Axios client with JWT & X-Property-Id interceptors
│   │   ├── components/layout/        # AdminLayout, Sidebar, Header, BranchSwitcher, ProfileMenu
│   │   ├── context/                  # AuthContext & PropertyContext
│   │   └── features/                 # Feature-sliced pages (auth, dashboard, inventory, tenants, etc.)
│   └── package.json
├── 01_SYSTEM_ARCHITECTURE.md         # System & isolation architecture documentation
├── 02_DATABASE_SCHEMA.sql            # PostgreSQL relational schema reference
├── 03_API_SPECIFICATION.md           # REST API design specification
└── 04_FEATURE_ROADMAP.md             # Feature breakdown & algorithms
```

---

## Prerequisites

- **Java 17** (JDK 17+)
- **Node.js 18+** & **npm**
- **PostgreSQL** running locally on port `5432`

---

## Getting Started

### 1. Database Setup

Create the PostgreSQL database (Hibernate is configured with `ddl-auto: update` in `backend/src/main/resources/application.yml`, and `DataSeeder` seeds initial data on startup):

```sql
CREATE DATABASE pg_admin;
```

Update `backend/src/main/resources/application.yml` (or pass `DB_URL`) if your PostgreSQL host, database name, or credentials differ from the default `jdbc:postgresql://localhost:5432/pg_admin`.

### 2. Run the Backend

From the `backend/` directory:

**Windows (PowerShell):**
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**
```bash
cd backend
./mvnw spring-boot:run
```

- Backend API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`

### 3. Run the Frontend

From the `frontend/` directory:

```bash
cd frontend
npm install
npm run dev
```

- Admin Console: `http://localhost:5173/`

---

## Demo Credentials & Seeded Data

On first startup against an empty database, `DataSeeder` automatically initializes:

- **Organization**: `StayHub Living Group`
- **Owner Account**:
  - **Phone**: `9876543210` (or **Email**: `admin@stayhub.com`)
  - **Password**: `admin123`
- **Seeded Branches**:
  - `Koramangala Main Branch` (`SH-KOR-01`)
  - `HSR Layout Luxury Branch` (`SH-HSR-02`)

---

## REST API Modules

All protected endpoints expect `Authorization: Bearer <accessToken>` and branch-scoped endpoints accept `X-Property-Id: <propertyUuid>` (or `propertyId` query parameter):

| Module | Base Path |
| :--- | :--- |
| **Auth** | `/api/v1/auth` |
| **Properties** | `/api/v1/properties` |
| **Inventory (Rooms & Beds)** | `/api/v1/inventory` |
| **Tenants** | `/api/v1/tenants` |
| **Billing & Payments** | `/api/v1/billing` |
| **Complaints** | `/api/v1/complaints` |
| **Mess & Meal Planning** | `/api/v1/mess` |
| **Expenses & P&L** | `/api/v1/expenses` |
| **Staff** | `/api/v1/staff` |
| **Visitors** | `/api/v1/visitors` |
| **Notices** | `/api/v1/notices` |

---

## Documentation

- [01_SYSTEM_ARCHITECTURE.md](./01_SYSTEM_ARCHITECTURE.md)
- [02_DATABASE_SCHEMA.sql](./02_DATABASE_SCHEMA.sql)
- [03_API_SPECIFICATION.md](./03_API_SPECIFICATION.md)
- [04_FEATURE_ROADMAP.md](./04_FEATURE_ROADMAP.md)
