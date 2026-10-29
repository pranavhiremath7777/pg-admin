# 🏠 01. System Architecture Overview
## Multi-Property PG Management Platform & Tenant Portal

---

## 1. High-Level System Architecture

The platform is designed as a modular, cloud-ready web platform supporting multi-branch PG operations and two distinct user experiences:
1. **Admin & Owner Operations Portal**: Desktop-first web application for management, billing, room matrix, staff, and analytics.
2. **Tenant Self-Service Portal**: Mobile-responsive web portal for residents to view rent dues, download receipts, report complaints, and view meal schedules.

```
+-------------------------------------------------------------------------------+
|                                  CLIENT APPS                                  |
|                                                                               |
|   +------------------------------------+   +-------------------------------+  |
|   |       Admin & Owner Portal         |   |     Tenant Self-Service App   |  |
|   |      (React 18 + Vite + TS)        |   |     (Mobile-First React)      |  |
|   |      Role: OWNER, MANAGER, STAFF   |   |     Role: TENANT              |  |
|   +-----------------+------------------+   +---------------+---------------+  |
+---------------------|--------------------------------------|------------------+
                      |                                      |
                      | HTTPS / REST APIs (JSON + JWT)       |
                      +-------------------+------------------+
                                          |
                                          v
+-------------------------------------------------------------------------------+
|                            REVERSE PROXY & GATEWAY                            |
|             (Nginx - SSL Termination, CORS, Gzip Compression)                 |
+-----------------------------------------+-------------------------------------+
                                          |
                                          v
+-------------------------------------------------------------------------------+
|                      SPRING BOOT 3.x CORE BACKEND                             |
|                                                                               |
|  [Security & Auth]                                                            |
|  - Spring Security 6 (Stateless JWT Filter)                                   |
|  - Role-Based Access Control (RBAC)                                           |
|  - Property Context Filter (Extracts and validates X-Property-Id)             |
|                                                                               |
|  [REST API Controllers]                                                       |
|  - /api/v1/auth                 - /api/v1/properties                          |
|  - /api/v1/rooms & /beds        - /api/v1/tenants                             |
|  - /api/v1/invoices & /payments - /api/v1/complaints                          |
|  - /api/v1/food-menu            - /api/v1/expenses                            |
|  - /api/v1/tenant-portal/**     (Dedicated Tenant APIs)                       |
|                                                                               |
|  [Service & Business Logic Engine]                                            |
|  - InventoryAllocationEngine    - RentInvoicingScheduler (@Scheduled)         |
|  - LateFeeCalculationEngine     - NotificationDeliveryService                 |
|                                                                               |
|  [Data Access Layer]                                                          |
|  - Spring Data JPA + Hibernate 6.x + HikariCP Connection Pool                 |
+-----------------------------------------+-------------------------------------+
                                          |
                                          v
+-------------------------------------------------------------------------------+
|                            POSTGRESQL 15+ DATABASE                            |
|                                                                               |
|  - Multi-Property Scoped Tables (FK: property_id)                             |
|  - Composite Unique Constraints & Performance Indexes                        |
|  - Auto Audit Timestamps & Soft Deletes                                       |
+-------------------------------------------------------------------------------+
```

---

## 2. Multi-Property (Multi-PG) Isolation Architecture

To handle multiple branches cleanly under one business organization:

```
                  Organization (e.g., "Sunrise Living Group")
                                       |
             +-------------------------+-------------------------+
             |                                                   |
             v                                                   v
   Property 1: "Sunrise - Koramangala"          Property 2: "Sunrise - Whitefield"
   - Property Code: SR-KOR-01                   - Property Code: SR-WHF-02
   - Floors: 3 | Rooms: 24 | Beds: 52           - Floors: 4 | Rooms: 30 | Beds: 70
   - Manager: Rajesh Kumar                      - Manager: Amit Verma
   - Custom Late Fee & Billing Cycle            - Custom Late Fee & Billing Cycle
```

### Isolation Rules:
1. **Property Scoping**: Every operational record (`rooms`, `beds`, `tenants`, `invoices`, `payments`, `complaints`, `expenses`, `food_menus`) has a direct foreign key `property_id`.
2. **Context Passing**: The React Admin Portal maintains the currently selected PG in `PropertyContext`. All HTTP requests include:
   ```http
   X-Property-Id: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
   ```
3. **Backend Enforcement**:
   - `PropertyAccessFilter` validates whether the authenticated user has rights to that `property_id`.
   - Repositories automatically filter queries by `property_id`.
4. **Tenant Isolation**:
   - Tenants can only access their own data. Their `tenant_id` and assigned `property_id` are embedded inside their validated JWT claims. They cannot modify or query another property's data.

---

## 3. Dual-Portal Strategy

| Dimension | Admin & Owner Portal | Tenant Self-Service Portal |
| :--- | :--- | :--- |
| **Target User** | Owner, Branch Manager, Supervisor | Residing Tenants |
| **Primary Device** | Desktop / Tablet | Mobile Screen (Responsive Web) |
| **Primary Tasks** | Bed allocation, rent collection, P&L, ticket assignment | View dues, pay rent, log complaint, view meals |
| **Auth Mechanism** | Username/Email + Password + JWT | Mobile Number + Password/OTP + JWT |
| **Access Scope** | All assigned branches & rooms | Single room, bed, and personal account |

---

## 4. Backend Clean Architecture (Spring Boot 3)

The backend follows a domain-driven package organization:

```
com.pgplatform/
├── common/                     <-- Cross-cutting concerns
│   ├── api/
│   │   ├── ApiResponse.java    <-- Unified JSON envelope: { success, message, data, timestamp }
│   │   └── PageResponse.java   <-- Standard pagination response
│   ├── exception/              <-- Global exception handler & domain exceptions
│   └── context/                <-- ThreadLocal PropertyContextHolder
│
├── config/                     <-- SecurityConfig, JwtConfig, CorsConfig, SwaggerConfig
├── security/                   <-- JwtTokenProvider, JwtAuthFilter, UserPrincipal
│
└── modules/                    <-- Independent feature slices
    ├── auth/                   <-- Login, registration, token refresh
    ├── property/               <-- Organization & branch configuration
    ├── inventory/              <-- Rooms, beds, visual matrix
    ├── tenant/                 <-- Tenant profiles, KYC, bed allocation
    ├── billing/                <-- Invoices, payment recording, scheduler
    ├── ticketing/              <-- Complaint lifecycle, SLA tracking
    ├── mess/                   <-- Food menus, daily opt-outs
    ├── operations/             <-- Expenses, staff attendance, visitors, notices
    ├── tenantportal/           <-- Dedicated tenant-facing self-service APIs
    └── analytics/              <-- Occupancy, revenue vs expense, P&L
```

---

## 5. Frontend Architecture (React 18 + Vite - JavaScript)

The frontend is strictly built using **Feature-Based (Vertical Slice) Architecture**. Rather than grouping files by type (all components together, all hooks together), each business domain lives in an isolated, self-contained feature module under `src/features/`.

```
src/
├── api/                           <-- Global Axios client, interceptors & base config
├── components/ui/                 <-- Reusable UI library (Button, Modal, Input, Badge, Table)
├── context/                       <-- Global State (AuthContext, PropertyContext)
├── layouts/                       <-- Root Layouts (AdminLayout with Sidebar, TenantLayout with BottomNav)
│
└── features/                      <-- 🎯 ALL MODULES DEVELOPED INDEPENDENTLY
    │
    ├── auth/                      <-- Authentication & Session
    │   ├── api/authApi.ts
    │   ├── components/LoginForm.tsx
    │   ├── hooks/useAuth.ts
    │   ├── types/auth.types.ts
    │   └── pages/LoginPage.tsx
    │
    ├── properties/                <-- Multi-PG Branches & Settings
    │   ├── api/propertyApi.ts
    │   ├── components/BranchSwitcher.tsx
    │   ├── components/PropertyFormModal.tsx
    │   └── pages/PropertiesPage.tsx
    │
    ├── inventory/                 <-- Visual Room & Bed Grid
    │   ├── api/inventoryApi.ts
    │   ├── components/BedCard.tsx
    │   ├── components/FloorSection.tsx
    │   ├── hooks/useBedMatrix.ts
    │   └── pages/BedMatrixPage.tsx
    │
    ├── tenants/                   <-- Tenant Onboarding & KYC
    │   ├── api/tenantApi.ts
    │   ├── components/OnboardingWizard.tsx
    │   ├── components/TenantTable.tsx
    │   └── pages/TenantsPage.tsx
    │
    ├── billing/                   <-- Rent Invoicing & Dues Collection
    │   ├── api/billingApi.ts
    │   ├── components/InvoiceTable.tsx
    │   ├── components/RecordPaymentModal.tsx
    │   └── pages/BillingPage.tsx
    │
    ├── complaints/                <-- Maintenance Tickets & SLA Board
    │   ├── api/complaintsApi.ts
    │   ├── components/TicketKanbanBoard.tsx
    │   └── pages/ComplaintsPage.tsx
    │
    ├── mess/                      <-- Weekly Menu & Diner Headcount
    │   ├── api/messApi.ts
    │   ├── components/WeeklyMenuEditor.tsx
    │   └── pages/MessPlannerPage.tsx
    │
    └── tenant-portal/             <-- Mobile-First Resident Web App
        ├── api/tenantPortalApi.ts
        ├── components/DueSummaryCard.tsx
        ├── components/MealOptOutToggle.tsx
        ├── components/RaiseComplaintModal.tsx
        └── pages/
            ├── TenantDashboardPage.tsx
            ├── TenantInvoicesPage.tsx
            └── TenantRoomPage.tsx
```

