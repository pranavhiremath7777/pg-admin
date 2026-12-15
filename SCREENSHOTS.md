# StayHub PG Admin Platform — Application Screenshots & Reference

All screenshots were captured directly from the live running application (`http://localhost:5173/` and `http://localhost:8080/swagger-ui/index.html`) for **Koramangala Main Branch (`SH-KOR-01`)**.

---

## 1. Login Screen (`/login`)
![Login Screen](./screenshots/01_login.png)

## 2. Branch Selector (`/select-branch`)
![Branch Selector](./screenshots/02_select_branch.png)

## 3. Admin Dashboard (`/dashboard`)
![Dashboard](./screenshots/03_dashboard.png)

## 4. Branch Switcher Dropdown
![Branch Switcher](./screenshots/04_branch_switcher.png)

## 5. Rooms & Visual Bed Matrix (`/rooms`)
![Rooms and Bed Matrix](./screenshots/05_rooms_bed_matrix.png)

## 6. Resident / Tenant Management (`/tenants`)
![Tenants Management](./screenshots/06_tenants.png)

## 7. Billing & Rent Ledger (`/billing`)
![Billing Ledger](./screenshots/07_billing.png)

## 8. Invoice Breakdown Modal (`/billing`)
![Invoice Details Modal](./screenshots/08_invoice_details_modal.png)

## 9. Generated PDF Rent Invoice / Receipt
![Generated PDF Receipt](./screenshots/09_pdf_receipt.png)

## 10. Maintenance & Complaints (`/complaints`)
![Complaints Board](./screenshots/10_complaints.png)

## 11. Food & Mess Planning (`/mess`)
![Mess Planner](./screenshots/11_mess.png)

## 12. Expenses & Financial P&L (`/expenses`)
![Expenses and P&L](./screenshots/12_expenses_pnl.png)

## 13. Financial & Occupancy Reports (`/reports`)
![Reports](./screenshots/13_reports.png)

## 14. Staff Management (`/staff`)
![Staff Management](./screenshots/14_staff.png)

## 15. Gate & Visitor Management (`/visitors`)
![Visitors Log](./screenshots/15_visitors.png)

## 16. Notice Board & Broadcast (`/notices`)
![Notice Board](./screenshots/16_notices.png)

## 17. Branch & System Settings (`/settings`)
![Settings](./screenshots/17_settings.png)

## 18. Swagger UI / OpenAPI Documentation (`/swagger-ui/index.html`)
![Swagger UI](./screenshots/18_swagger_ui.png)

---

## 19. Frontend Folder Structure (`frontend/src/`)

```text
frontend/src/
├── api/
│   └── client.js
├── assets/
│   ├── hero.png
│   ├── react.svg
│   └── vite.svg
├── components/
│   └── layout/
│       ├── AdminLayout.jsx
│       ├── BranchSwitcher.jsx
│       ├── Footer.jsx
│       ├── Header.jsx
│       ├── NotificationsDropdown.jsx
│       ├── ProfileMenu.jsx
│       └── Sidebar.jsx
├── context/
│   ├── AuthContext.jsx
│   └── PropertyContext.jsx
├── features/
│   ├── auth/pages/LoginPage.jsx
│   ├── billing/pages/BillingPage.jsx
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
├── utils/
│   └── dummyCanvg.js
├── App.css
├── App.jsx
├── index.css
└── main.jsx
```
