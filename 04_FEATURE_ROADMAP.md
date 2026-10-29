# 🚀 04. Feature Roadmap & Implementation Guide
## Step-by-Step Feature Breakdown & Engineering Rules

---

## 1. Feature Breakdown Matrix

| # | Feature Module | Core Deliverables | Critical Business Rules & Algorithms |
|---|---|---|---|
| **01** | **Multi-Property Setup** | Property profile, amenities, branch rules, code generator | - Unique property code prefix generation.<br>- Manager and staff scoped permissions. |
| **02** | **Visual Bed Matrix** | Interactive floor/room/bed status grid | - Color-coded status (`Available`, `Occupied`, `Reserved`, `Maintenance`).<br>- Atomic state transitions during booking. |
| **03** | **Tenant Onboarding & KYC** | Multi-step onboarding wizard, ID proof store | - Bed lock during onboarding to avoid race condition.<br>- Auto-provisions Tenant Portal login credentials. |
| **04** | **Automated Rent Engine** | 1st-of-month invoice generator, partial payments | - `@Scheduled` cron at 00:01 on billing cycle day.<br>- Dynamic daily late fee calculation on overdue bills. |
| **05** | **Tenant Self-Service App** | Mobile-first portal for payments, dues, tickets | - Strict JWT isolation using `tenant_id` claim.<br>- Instant payment receipt PDF generation. |
| **06** | **Complaints & SLA System** | Categorized ticket board, SLA timers, ratings | - Escalation if open > 48 hours.<br>- Tenant feedback rating (1-5 stars) upon resolution. |
| **07** | **Food & Mess Planning** | Weekly menu builder, meal opt-out engine | - Real-time diner count: $\text{Active Tenants} - \text{Opt-outs}$.<br>- Cutoff time enforcement (e.g. 5 PM for dinner). |
| **08** | **Staff & Visitor Log** | Staff attendance, visitor entry & exit log | - One-click gate check-in with host tenant verification. |
| **09** | **Expense & P&L Engine** | Expense categorization, monthly net profit chart | - Formula: $\text{Net Profit} = \sum \text{Rent Paid} - \sum \text{Expenses}$. |
| **10** | **Notice Board & Broadcast** | Announcement wall, emergency push alerts | - Pinned notices with expiry date auto-archive. |

---

## 2. Deep-Dive: Core Business Logic & Algorithms

### 2.1 The Automated Rent Invoicing Engine (Spring Boot Cron)
```java
@Component
public class RentBillingScheduler {

    @Scheduled(cron = "0 1 0 1 * ?") // 00:01 AM on the 1st of every month
    @Transactional
    public void generateMonthlyInvoices() {
        String currentMonthYear = YearMonth.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));
        List<BedAllocation> activeAllocations = allocationRepository.findAllByIsActiveTrue();

        for (BedAllocation allocation : activeAllocations) {
            boolean alreadyBilled = invoiceRepository.existsByAllocationAndBillingMonthYear(
                allocation, currentMonthYear
            );
            if (!alreadyBilled) {
                RentInvoice invoice = new RentInvoice();
                invoice.setInvoiceNumber("INV-" + currentMonthYear.replace("-", "") + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
                invoice.setProperty(allocation.getProperty());
                invoice.setTenant(allocation.getTenant());
                invoice.setAllocation(allocation);
                invoice.setBillingMonthYear(currentMonthYear);
                invoice.setBaseRent(allocation.getAgreedMonthlyRent());
                invoice.setTotalAmount(allocation.getAgreedMonthlyRent());
                invoice.setPaidAmount(BigDecimal.ZERO);
                invoice.setDueDate(LocalDate.now().withDayOfMonth(allocation.getProperty().getBillingCycleDay()).plusDays(5));
                invoice.setStatus(InvoiceStatus.PENDING);
                invoiceRepository.save(invoice);
            }
        }
    }
}
```

### 2.2 Late Fee Calculation Algorithm
```
For every Pending/Partially Paid Invoice:
  IF (Current Date > Due Date) THEN:
    Overdue Days = Current Date - Due Date
    Calculated Late Fee = Overdue Days * Property.late_fee_per_day
    Updated Total = Base Rent + Addons + Calculated Late Fee - Discount
    Status = OVERDUE
```

### 2.3 Kitchen Headcount Forecast Algorithm
```
Diners for [Property P, Date D, Meal M]:
  Total Active Residents = Count(Tenants where property = P and status = ACTIVE)
  Total Opt Outs = Count(TenantMealOptOuts where property = P, date = D, mealType = M)
  Kitchen Preparation Headcount = Total Active Residents - Total Opt Outs
```

---

## 3. Phased Milestone Execution Plan

### 📍 Milestone 1: Foundation & Security Setup (Week 1)
- [ ] Initialize Spring Boot 3 + PostgreSQL project.
- [ ] Run `02_DATABASE_SCHEMA.sql` DDL migrations.
- [ ] Implement Spring Security 6 with stateless JWT filter.
- [ ] Implement `PropertyAccessFilter` and `PropertyContextHolder`.
- [ ] Scaffold React + Vite application with Router & Layout shells.

### 📍 Milestone 2: Multi-Branch & Visual Bed Matrix (Week 2)
- [ ] Implement Organization & Property CRUD APIs.
- [ ] Build Room & Bed Inventory management.
- [ ] Build the interactive Visual Bed Matrix in React (Color-coded grid with room/bed filters).
- [ ] Implement Branch Switcher dropdown in the top navigation bar.

### 📍 Milestone 3: Tenant Lifecycle & Onboarding Wizard (Week 3)
- [ ] Implement multi-step Tenant Onboarding form (Personal details, ID proof upload, bed selection).
- [ ] Atomic allocation: link Tenant $\leftrightarrow$ Bed $\rightarrow$ Bed status becomes `OCCUPIED`.
- [ ] Auto-provision Tenant Portal login credentials and send welcome notification.
- [ ] Notice period tracking and deposit settlement calculator on checkout.

### 📍 Milestone 4: Billing Engine & Payment Reconciliation (Week 4)
- [ ] Implement monthly rent invoice scheduler (`@Scheduled`).
- [ ] Offline payment recording modal (Cash, UPI, NEFT).
- [ ] Tenant payment history ledger and dynamic PDF receipt generation.
- [ ] Overdue dues calculation with daily late fees.

### 📍 Milestone 5: Tenant Self-Service Mobile Portal (Week 5)
- [ ] Dedicated Tenant Login screen (Phone + Password).
- [ ] Mobile-responsive Tenant Home dashboard (Current due banner, room details, roommates).
- [ ] Raise maintenance complaint with category & description.
- [ ] Daily food menu display and 1-click meal opt-out button with cutoff timer.

### 📍 Milestone 6: Operations, Analytics & P&L Reporting (Week 6)
- [ ] Complaints Kanban board for staff with assignment and status workflow.
- [ ] Expense logging by category with receipt attachments.
- [ ] Financial Analytics dashboard: Net Revenue vs Expenses = Monthly Profit/Loss.
- [ ] Occupancy rate trends and export to Excel/CSV.
