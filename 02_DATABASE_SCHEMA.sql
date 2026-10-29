-- =============================================================================
-- PG PLATFORM: PRODUCTION POSTGRESQL RELATIONAL SCHEMA
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. ORGANIZATIONS & MULTI-PROPERTY SETUP
-- -----------------------------------------------------------------------------

CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    business_reg_no VARCHAR(100),
    contact_email VARCHAR(120) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    property_code VARCHAR(30) UNIQUE NOT NULL, -- e.g. "SR-KOR-01"
    address_line TEXT NOT NULL,
    city VARCHAR(60) NOT NULL,
    state VARCHAR(60) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    manager_name VARCHAR(100),
    manager_phone VARCHAR(20),
    total_floors INT NOT NULL DEFAULT 1,
    amenities TEXT[], -- ['WIFI', 'AC', '3_MEALS', 'LAUNDRY', 'SECURITY']
    notice_period_days INT DEFAULT 30,
    late_fee_per_day NUMERIC(8,2) DEFAULT 100.00,
    billing_cycle_day INT DEFAULT 1,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE app_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES organizations(id),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) UNIQUE,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL, -- 'SUPER_ADMIN', 'ORG_OWNER', 'BRANCH_MANAGER', 'STAFF', 'TENANT'
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_property_access (
    user_id UUID REFERENCES app_users(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, property_id)
);

-- -----------------------------------------------------------------------------
-- 2. INVENTORY: FLOORS, ROOMS & BEDS
-- -----------------------------------------------------------------------------

CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    room_number VARCHAR(30) NOT NULL,
    floor_number INT NOT NULL,
    room_type VARCHAR(30) NOT NULL, -- 'SINGLE', 'DOUBLE_SHARING', 'TRIPLE_SHARING', 'FOUR_SHARING'
    base_rent_per_bed NUMERIC(10,2) NOT NULL,
    has_attached_bathroom BOOLEAN DEFAULT TRUE,
    has_air_conditioner BOOLEAN DEFAULT FALSE,
    has_balcony BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) DEFAULT 'ACTIVE', -- 'ACTIVE', 'UNDER_MAINTENANCE', 'DECOMMISSIONED'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_property_room UNIQUE (property_id, room_number)
);

CREATE TABLE beds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    bed_code VARCHAR(20) NOT NULL, -- 'A', 'B', 'C'
    monthly_rent NUMERIC(10,2) NOT NULL,
    status VARCHAR(30) DEFAULT 'AVAILABLE', -- 'AVAILABLE', 'RESERVED', 'OCCUPIED', 'MAINTENANCE'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_room_bed UNIQUE (room_id, bed_code)
);

-- -----------------------------------------------------------------------------
-- 3. TENANTS, ONBOARDING & ALLOCATIONS
-- -----------------------------------------------------------------------------

CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES app_users(id) ON DELETE SET NULL,
    property_id UUID NOT NULL REFERENCES properties(id),
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(120),
    gender VARCHAR(15), -- 'MALE', 'FEMALE', 'OTHER'
    date_of_birth DATE,
    emergency_contact_name VARCHAR(120),
    emergency_contact_phone VARCHAR(20),
    permanent_address TEXT,
    id_proof_type VARCHAR(40), -- 'AADHAAR', 'PASSPORT', 'DRIVING_LICENSE'
    id_proof_number VARCHAR(100),
    id_proof_document_url TEXT,
    tenant_status VARCHAR(30) DEFAULT 'ACTIVE', -- 'ACTIVE', 'NOTICE_PERIOD', 'CHECKED_OUT'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE bed_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    bed_id UUID NOT NULL REFERENCES beds(id),
    property_id UUID NOT NULL REFERENCES properties(id),
    check_in_date DATE NOT NULL,
    expected_check_out_date DATE,
    actual_check_out_date DATE,
    agreed_monthly_rent NUMERIC(10,2) NOT NULL,
    security_deposit_paid NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    deposit_refund_status VARCHAR(30) DEFAULT 'NOT_APPLICABLE', -- 'PENDING', 'PROCESSED', 'DEDUCTED'
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 4. BILLING, INVOICES & PAYMENTS
-- -----------------------------------------------------------------------------

CREATE TABLE rent_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    allocation_id UUID NOT NULL REFERENCES bed_allocations(id),
    invoice_number VARCHAR(50) UNIQUE NOT NULL, -- "INV-202610-0042"
    billing_month_year VARCHAR(7) NOT NULL,    -- "2026-10"
    base_rent NUMERIC(10,2) NOT NULL,
    electricity_charge NUMERIC(10,2) DEFAULT 0.00,
    maintenance_charge NUMERIC(10,2) DEFAULT 0.00,
    other_addons NUMERIC(10,2) DEFAULT 0.00,
    late_fee NUMERIC(10,2) DEFAULT 0.00,
    discount NUMERIC(10,2) DEFAULT 0.00,
    total_amount NUMERIC(10,2) NOT NULL,
    paid_amount NUMERIC(10,2) DEFAULT 0.00,
    due_date DATE NOT NULL,
    status VARCHAR(30) DEFAULT 'PENDING', -- 'PENDING', 'PARTIALLY_PAID', 'PAID', 'OVERDUE'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    invoice_id UUID REFERENCES rent_invoices(id),
    payment_number VARCHAR(60) UNIQUE NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL, -- 'UPI', 'BANK_TRANSFER', 'CASH', 'RAZORPAY'
    payment_gateway_ref VARCHAR(100),
    status VARCHAR(30) DEFAULT 'SUCCESS', -- 'SUCCESS', 'FAILED', 'PENDING_VERIFICATION'
    payment_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    notes TEXT
);

-- -----------------------------------------------------------------------------
-- 5. OPERATIONS: COMPLAINTS, REPAIRS & TICKETING
-- -----------------------------------------------------------------------------

CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    room_id UUID REFERENCES rooms(id),
    bed_id UUID REFERENCES beds(id),
    category VARCHAR(40) NOT NULL, -- 'PLUMBING', 'ELECTRICAL', 'WIFI', 'CLEANING', 'FOOD', 'ROOMMATE', 'OTHER'
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'MEDIUM', -- 'LOW', 'MEDIUM', 'HIGH', 'EMERGENCY'
    status VARCHAR(30) DEFAULT 'OPEN',     -- 'OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'
    assigned_staff_id UUID REFERENCES app_users(id),
    resolution_notes TEXT,
    resolved_at TIMESTAMP WITH TIME ZONE,
    tenant_rating INT CHECK (tenant_rating BETWEEN 1 AND 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 6. FOOD & MESS MANAGEMENT
-- -----------------------------------------------------------------------------

CREATE TABLE food_menus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    day_of_week VARCHAR(15) NOT NULL, -- 'MONDAY', 'TUESDAY'...
    meal_type VARCHAR(20) NOT NULL,   -- 'BREAKFAST', 'LUNCH', 'EVENING_SNACKS', 'DINNER'
    menu_items TEXT NOT NULL,
    special_notes VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    CONSTRAINT uq_property_day_meal UNIQUE (property_id, day_of_week, meal_type)
);

CREATE TABLE tenant_meal_opt_outs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    date DATE NOT NULL,
    meal_type VARCHAR(20) NOT NULL,
    reason VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_date_meal UNIQUE (tenant_id, date, meal_type)
);

-- -----------------------------------------------------------------------------
-- 7. EXPENSES, NOTICES & VISITOR LOG
-- -----------------------------------------------------------------------------

CREATE TABLE property_expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    category VARCHAR(50) NOT NULL, -- 'ELECTRICITY_BILL', 'WATER_BILL', 'GROCERY', 'STAFF_SALARY', 'INTERNET', 'REPAIRS'
    amount NUMERIC(10,2) NOT NULL,
    expense_date DATE NOT NULL,
    payment_mode VARCHAR(30),
    vendor_name VARCHAR(120),
    invoice_attachment_url TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    title VARCHAR(150) NOT NULL,
    content TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'NORMAL', -- 'NORMAL', 'URGENT'
    pinned BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE visitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    visitor_name VARCHAR(120) NOT NULL,
    visitor_phone VARCHAR(20) NOT NULL,
    check_in_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    check_out_time TIMESTAMP WITH TIME ZONE,
    purpose VARCHAR(200)
);

-- -----------------------------------------------------------------------------
-- 8. PERFORMANCE INDEXES
-- -----------------------------------------------------------------------------

CREATE INDEX idx_properties_org ON properties(organization_id);
CREATE INDEX idx_rooms_property ON rooms(property_id);
CREATE INDEX idx_beds_property_status ON beds(property_id, status);
CREATE INDEX idx_tenants_property ON tenants(property_id, tenant_status);
CREATE INDEX idx_allocations_active ON bed_allocations(tenant_id, is_active);
CREATE INDEX idx_invoices_status_due ON rent_invoices(property_id, status, due_date);
CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_complaints_property_status ON complaints(property_id, status);
CREATE INDEX idx_expenses_property_date ON property_expenses(property_id, expense_date);
