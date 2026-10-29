# 🔌 03. REST API Specification
## Unified API Contract for Admin Console & Tenant Portal

---

## 1. API Global Standards

* **Base URL**: `/api/v1`
* **Response Wrapper**:
  ```json
  {
    "success": true,
    "message": "Operation completed successfully",
    "data": { ... },
    "timestamp": "2026-10-05T22:30:00Z"
  }
  ```
* **Error Response Wrapper**:
  ```json
  {
    "success": false,
    "message": "Validation failed / Resource not found",
    "errors": [
      { "field": "phone", "issue": "Invalid phone number format" }
    ],
    "timestamp": "2026-10-05T22:30:00Z"
  }
  ```
* **Authentication Header**:
  ```http
  Authorization: Bearer <JWT_ACCESS_TOKEN>
  ```
* **Property Scoping Header (for Admin queries)**:
  ```http
  X-Property-Id: <PROPERTY_UUID>
  ```

---

## 2. Authentication & Authorization

### 2.1 Admin / Staff Login
* **`POST /api/v1/auth/login`** (Public)
  * **Request**:
    ```json
    {
      "phoneOrEmail": "owner@zenith.com",
      "password": "Password123!"
    }
    ```
  * **Response**:
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
      "tokenType": "Bearer",
      "expiresIn": 86400,
      "user": {
        "id": "u-uuid",
        "name": "Pranav Sharma",
        "role": "ORG_OWNER",
        "accessibleProperties": [
          { "id": "p-uuid-1", "name": "Zenith Koramangala", "code": "ZH-KOR-01" },
          { "id": "p-uuid-2", "name": "Zenith Electronic City", "code": "ZH-EC-02" }
        ]
      }
    }
    ```

### 2.2 Tenant Login
* **`POST /api/v1/auth/tenant-login`** (Public)
  * **Request**:
    ```json
    {
      "phone": "+919876543210",
      "password": "TenantPassWord1!"
    }
    ```
  * **Response**:
    ```json
    {
      "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
      "role": "TENANT",
      "tenantId": "t-uuid-1",
      "propertyId": "p-uuid-1"
    }
    ```

---

## 3. Inventory & Visual Bed Matrix APIs (Admin)

### 3.1 Get Visual Bed Matrix
* **`GET /api/v1/inventory/properties/{propertyId}/matrix`**
  * **Role**: `ORG_OWNER`, `BRANCH_MANAGER`, `STAFF`
  * **Response**:
    ```json
    {
      "floors": [
        {
          "floorNumber": 1,
          "rooms": [
            {
              "roomId": "r-uuid-1",
              "roomNumber": "101",
              "roomType": "DOUBLE_SHARING",
              "hasAC": true,
              "beds": [
                {
                  "bedId": "b-uuid-1",
                  "bedCode": "A",
                  "status": "OCCUPIED",
                  "tenantName": "Rahul Verma",
                  "monthlyRent": 9000.00
                },
                {
                  "bedId": "b-uuid-2",
                  "bedCode": "B",
                  "status": "AVAILABLE",
                  "tenantName": null,
                  "monthlyRent": 9000.00
                }
              ]
            }
          ]
        }
      ]
    }
    ```

### 3.2 Create Room & Auto-Generate Beds
* **`POST /api/v1/inventory/rooms`**
  * **Request**:
    ```json
    {
      "propertyId": "p-uuid-1",
      "roomNumber": "201",
      "floorNumber": 2,
      "roomType": "TRIPLE_SHARING",
      "baseRentPerBed": 8500.00,
      "hasAttachedBathroom": true,
      "hasAirConditioner": false,
      "bedCodes": ["A", "B", "C"]
    }
    ```

---

## 4. Tenant Onboarding & Lifecycle APIs (Admin)

### 4.1 Onboard New Resident
* **`POST /api/v1/tenants/onboard`**
  * **Request**:
    ```json
    {
      "propertyId": "p-uuid-1",
      "bedId": "b-uuid-2",
      "fullName": "Aryan Singh",
      "phone": "+919812345678",
      "email": "aryan@example.com",
      "gender": "MALE",
      "checkInDate": "2026-10-10",
      "agreedMonthlyRent": 9000.00,
      "securityDepositPaid": 15000.00,
      "emergencyContactName": "Ramesh Singh (Father)",
      "emergencyContactPhone": "+919811122233",
      "idProofType": "AADHAAR",
      "idProofNumber": "1234-5678-9012"
    }
    ```
  * **Logic**: Atomically marks bed as `OCCUPIED`, generates tenant record, active allocation, and initial deposit receipt.

### 4.2 Initiate Checkout Notice
* **`POST /api/v1/tenants/{id}/checkout-notice`**
  * **Request**:
    ```json
    {
      "noticeDate": "2026-10-05",
      "requestedCheckOutDate": "2026-11-05"
    }
    ```

---

## 5. Billing & Invoicing APIs (Admin)

### 5.1 Query Invoices
* **`GET /api/v1/billing/invoices?propertyId={id}&monthYear=2026-10&status=PENDING`**
* **`POST /api/v1/billing/payments`** — Record an offline payment (Cash/UPI):
  * **Request**:
    ```json
    {
      "invoiceId": "inv-uuid-1",
      "amount": 9000.00,
      "paymentMethod": "UPI",
      "transactionReference": "UPI/20261005/982348",
      "notes": "Paid via Google Pay directly to manager"
    }
    ```

---

## 6. Tenant Self-Service Portal APIs (Tenant Role Only)

All endpoints here extract the tenant ID directly from the validated JWT token.

### 6.1 Tenant Home & Financial Status
* **`GET /api/v1/tenant-portal/dashboard`**
  * **Response**:
    ```json
    {
      "tenantName": "Aryan Singh",
      "property": "Zenith Koramangala",
      "roomNumber": "101",
      "bedCode": "B",
      "roomType": "DOUBLE_SHARING",
      "roommates": [
        { "name": "Rahul Verma", "bed": "A" }
      ],
      "currentDue": {
        "invoiceId": "inv-uuid-2",
        "billingMonth": "2026-10",
        "amount": 9000.00,
        "dueDate": "2026-10-10",
        "status": "PENDING"
      },
      "todayMeals": {
        "breakfast": "Poha, Boiled Eggs, Tea",
        "lunch": "Rice, Dal, Paneer Butter Masala",
        "dinner": "Roti, Mixed Veg, Kheer"
      },
      "openTicketsCount": 1
    }
    ```

### 6.2 Raise Maintenance/Complaint Ticket
* **`POST /api/v1/tenant-portal/complaints`**
  * **Request**:
    ```json
    {
      "category": "PLUMBING",
      "title": "Bathroom tap dripping constantly",
      "description": "The bathroom sink tap in 101 has been leaking since yesterday.",
      "priority": "MEDIUM"
    }
    ```

### 6.3 Daily Meal Opt-Out
* **`POST /api/v1/tenant-portal/meal-opt-out`**
  * **Request**:
    ```json
    {
      "date": "2026-10-06",
      "mealType": "DINNER",
      "reason": "Office team dinner"
    }
    ```

---

## 7. Operations & Ticketing APIs (Staff / Admin)

* **`GET /api/v1/complaints?propertyId={id}&status=OPEN`** — View all pending tickets.
* **`PATCH /api/v1/complaints/{id}/assign`** — Assign ticket to supervisor/plumber.
* **`PATCH /api/v1/complaints/{id}/resolve`** — Resolve ticket with repair note.
* **`GET /api/v1/food-menu/headcount?propertyId={id}&date=2026-10-06`** — Total diners forecast for kitchen staff.
* **`POST /api/v1/expenses`** — Record operational expenses (utilities, repair parts, groceries).
