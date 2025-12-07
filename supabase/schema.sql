-- BARQ Fleet Management Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ORGANIZATIONS
-- ============================================
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    owner_id UUID REFERENCES auth.users(id),
    address TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- USERS (extends Supabase auth.users)
-- ============================================
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    role TEXT DEFAULT 'Driver' CHECK (role IN ('admin', 'Driver', 'Supervisor', 'HROfficer', 'FinanceOfficer', 'FleetManager')),
    organization_id UUID REFERENCES organizations(id),
    contact_number TEXT,
    joining_date DATE,
    nationality TEXT,
    position TEXT,
    license_number TEXT,
    license_expiry_date DATE,
    iqama_number TEXT,
    annual_leave_balance INTEGER DEFAULT 21,
    sick_leave_balance INTEGER DEFAULT 14,
    status TEXT DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DRIVERS
-- ============================================
CREATE TABLE drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    license_number TEXT,
    license_expiry DATE,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'On Leave', 'Pending Onboarding', 'Offboarding', 'Inactive')),
    employee_id TEXT,
    contact_number TEXT,
    joining_date DATE,
    nationality TEXT,
    position TEXT,
    iqama_number TEXT,
    annual_leave_balance INTEGER DEFAULT 21,
    sick_leave_balance INTEGER DEFAULT 14,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VEHICLES
-- ============================================
CREATE TABLE vehicles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    plate_number TEXT NOT NULL,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    vin TEXT,
    insurance_expiry_date DATE,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'In Maintenance', 'Decommissioned')),
    fuel_type TEXT CHECK (fuel_type IN ('Petrol', 'Diesel', 'Electric', 'Hybrid')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VEHICLE ASSIGNMENTS
-- ============================================
CREATE TABLE vehicle_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    assignment_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    return_date TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- VEHICLE LOGS
-- ============================================
CREATE TABLE vehicle_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    vehicle_id UUID NOT NULL REFERENCES vehicles(id),
    date_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    mileage INTEGER NOT NULL,
    log_type TEXT NOT NULL CHECK (log_type IN ('Fueling', 'Maintenance', 'Check-out', 'Check-in', 'Other')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ORDERS
-- ============================================
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    city TEXT NOT NULL CHECK (city IN ('Riyadh', 'Jeddah', 'Dammam', 'Mecca', 'Medina')),
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processing', 'Assigned', 'In Transit', 'Delivered', 'Cancelled')),
    assigned_driver_id UUID REFERENCES drivers(id),
    vehicle_id UUID REFERENCES vehicles(id),
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ORDER ITEMS
-- ============================================
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_name TEXT NOT NULL,
    sku TEXT,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- LEAVE REQUESTS
-- ============================================
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    driver_name TEXT NOT NULL,
    supervisor_id UUID NOT NULL,
    leave_type TEXT NOT NULL CHECK (leave_type IN ('Annual', 'Sick', 'Emergency', 'Unpaid')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status TEXT DEFAULT 'Pending Approval' CHECK (status IN ('Pending Approval', 'Approved', 'Rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- LOAN REQUESTS
-- ============================================
CREATE TABLE loan_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    driver_name TEXT NOT NULL,
    supervisor_id UUID NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    installments INTEGER NOT NULL,
    paid_amount DECIMAL(10,2) DEFAULT 0,
    reason TEXT,
    status TEXT DEFAULT 'Pending Approval' CHECK (status IN ('Pending Approval', 'Approved', 'Rejected')),
    repayment_status TEXT DEFAULT 'Ongoing' CHECK (repayment_status IN ('Ongoing', 'Paid Off')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- EXPENSES
-- ============================================
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    driver_id UUID REFERENCES drivers(id),
    vehicle_id UUID REFERENCES vehicles(id),
    category TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    receipt_url TEXT,
    status TEXT DEFAULT 'Pending Approval' CHECK (status IN ('Pending Approval', 'Approved', 'Rejected', 'Paid')),
    submitted_by UUID,
    approved_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- COD LOGS
-- ============================================
CREATE TABLE cod_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    order_id TEXT NOT NULL,
    transaction_date DATE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'Collected' CHECK (status IN ('Collected', 'Pending Settlement', 'Settled')),
    settlement_date DATE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ACCOMMODATIONS (Buildings)
-- ============================================
CREATE TABLE accommodations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name TEXT NOT NULL,
    city TEXT NOT NULL CHECK (city IN ('Riyadh', 'Jeddah', 'Dammam', 'Mecca', 'Medina')),
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- APARTMENTS
-- ============================================
CREATE TABLE apartments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    accommodation_id UUID NOT NULL REFERENCES accommodations(id),
    apartment_number TEXT NOT NULL,
    floor INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROOMS
-- ============================================
CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    apartment_id UUID NOT NULL REFERENCES apartments(id),
    room_identifier TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- BEDS
-- ============================================
CREATE TABLE beds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    room_id UUID NOT NULL REFERENCES rooms(id),
    bed_number TEXT NOT NULL,
    status TEXT DEFAULT 'Available' CHECK (status IN ('Available', 'Occupied', 'Maintenance')),
    assigned_driver_id UUID REFERENCES drivers(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FACILITIES LOGS
-- ============================================
CREATE TABLE facilities_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    log_date_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    issue_type TEXT NOT NULL CHECK (issue_type IN ('Electrical', 'Plumbing', 'AC', 'Cleaning', 'Pest Control', 'Damage', 'Other')),
    description TEXT NOT NULL,
    status TEXT DEFAULT 'Reported' CHECK (status IN ('Reported', 'In Progress', 'Resolved', 'Closed')),
    reported_by_id UUID NOT NULL,
    accommodation_id UUID REFERENCES accommodations(id),
    apartment_id UUID REFERENCES apartments(id),
    room_id UUID REFERENCES rooms(id),
    bed_id UUID REFERENCES beds(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WARNINGS
-- ============================================
CREATE TABLE warnings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    warning_date DATE NOT NULL,
    reason TEXT NOT NULL,
    severity TEXT DEFAULT 'Low' CHECK (severity IN ('Low', 'Medium', 'High')),
    issued_by_id UUID NOT NULL,
    acknowledged BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- PENALTIES
-- ============================================
CREATE TABLE penalties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    penalty_date DATE NOT NULL,
    reason TEXT NOT NULL,
    amount DECIMAL(10,2),
    issued_by_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WORKFLOWS
-- ============================================
CREATE TABLE workflows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('Driver Onboarding', 'Vehicle Maintenance', 'Leave Approval', 'Loan Processing', 'Expense Approval', 'Facility Issue Resolution', 'Performance Review', 'Document Renewal', 'Incident Management', 'Asset Transfer', 'COD Settlement', 'Salary Processing', 'Warning Issuance')),
    status TEXT DEFAULT 'Draft' CHECK (status IN ('Draft', 'Active', 'Paused', 'Completed', 'Cancelled')),
    priority TEXT DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
    initiated_by_id UUID NOT NULL,
    assigned_to_id UUID,
    related_entity_type TEXT NOT NULL CHECK (related_entity_type IN ('Driver', 'Vehicle', 'LeaveRequest', 'LoanRequest', 'Expense', 'FacilitiesLog', 'Accommodation')),
    related_entity_id UUID NOT NULL,
    current_step INTEGER DEFAULT 1,
    total_steps INTEGER NOT NULL,
    due_date DATE,
    completed_date TIMESTAMPTZ,
    notes TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WORKFLOW STEPS
-- ============================================
CREATE TABLE workflow_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    workflow_id UUID NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
    step_number INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Skipped', 'Failed')),
    assigned_to_id UUID,
    required_role TEXT CHECK (required_role IN ('admin', 'Driver', 'Supervisor', 'HROfficer', 'FinanceOfficer', 'FleetManager')),
    started_date TIMESTAMPTZ,
    completed_date TIMESTAMPTZ,
    due_date DATE,
    completed_by_id UUID,
    comments TEXT,
    attachments TEXT[],
    is_optional BOOLEAN DEFAULT FALSE,
    auto_complete BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DOCUMENTS
-- ============================================
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('License', 'Insurance', 'Contract', 'Iqama', 'Visa', 'Medical Certificate', 'Training Certificate', 'Vehicle Registration', 'Promissory Note', 'Receipt', 'Report', 'Other')),
    file_url TEXT NOT NULL,
    file_name TEXT NOT NULL,
    file_size INTEGER,
    mime_type TEXT,
    related_entity_type TEXT NOT NULL CHECK (related_entity_type IN ('Driver', 'Vehicle', 'Expense', 'LeaveRequest', 'LoanRequest', 'FacilitiesLog', 'Workflow')),
    related_entity_id UUID NOT NULL,
    uploaded_by_id UUID NOT NULL,
    issued_date DATE,
    expiry_date DATE,
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Expired', 'Expiring Soon', 'Pending Renewal', 'Archived')),
    tags TEXT[],
    description TEXT,
    is_confidential BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- NOTIFICATIONS
-- ============================================
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    user_id UUID NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    link TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SALARY RECORDS
-- ============================================
CREATE TABLE salary_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    driver_id UUID NOT NULL REFERENCES drivers(id),
    month INTEGER NOT NULL,
    year INTEGER NOT NULL,
    base_salary DECIMAL(10,2) NOT NULL,
    bonus DECIMAL(10,2) DEFAULT 0,
    deductions DECIMAL(10,2) DEFAULT 0,
    net_salary DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Processed', 'Paid')),
    paid_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- AUDIT LOGS
-- ============================================
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    user_id UUID NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE cod_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE accommodations ENABLE ROW LEVEL SECURITY;
ALTER TABLE apartments ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE warnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE penalties ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for organization-based access
-- Users can only see data from their organization

CREATE POLICY "Users can view their organization" ON organizations
    FOR SELECT USING (id IN (
        SELECT organization_id FROM user_profiles WHERE id = auth.uid()
    ) OR owner_id = auth.uid());

CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (id = auth.uid());

-- Generic organization-based policies for all other tables
DO $$
DECLARE
    tbl TEXT;
    tables TEXT[] := ARRAY['drivers', 'vehicles', 'vehicle_assignments', 'vehicle_logs', 'orders', 'order_items', 'leave_requests', 'loan_requests', 'expenses', 'cod_logs', 'accommodations', 'apartments', 'rooms', 'beds', 'facilities_logs', 'warnings', 'penalties', 'workflows', 'workflow_steps', 'documents', 'notifications', 'salary_records', 'audit_logs'];
BEGIN
    FOREACH tbl IN ARRAY tables
    LOOP
        EXECUTE format('
            CREATE POLICY "org_isolation_select_%s" ON %s
                FOR SELECT USING (
                    organization_id IN (
                        SELECT organization_id FROM user_profiles WHERE id = auth.uid()
                    )
                );
            CREATE POLICY "org_isolation_insert_%s" ON %s
                FOR INSERT WITH CHECK (
                    organization_id IN (
                        SELECT organization_id FROM user_profiles WHERE id = auth.uid()
                    )
                );
            CREATE POLICY "org_isolation_update_%s" ON %s
                FOR UPDATE USING (
                    organization_id IN (
                        SELECT organization_id FROM user_profiles WHERE id = auth.uid()
                    )
                );
            CREATE POLICY "org_isolation_delete_%s" ON %s
                FOR DELETE USING (
                    organization_id IN (
                        SELECT organization_id FROM user_profiles WHERE id = auth.uid()
                    )
                );
        ', tbl, tbl, tbl, tbl, tbl, tbl, tbl, tbl);
    END LOOP;
END $$;

-- ============================================
-- INDEXES for better performance
-- ============================================
CREATE INDEX idx_drivers_org ON drivers(organization_id);
CREATE INDEX idx_drivers_status ON drivers(status);
CREATE INDEX idx_vehicles_org ON vehicles(organization_id);
CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_orders_org ON orders(organization_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_driver ON orders(assigned_driver_id);
CREATE INDEX idx_leave_requests_org ON leave_requests(organization_id);
CREATE INDEX idx_leave_requests_driver ON leave_requests(driver_id);
CREATE INDEX idx_workflows_org ON workflows(organization_id);
CREATE INDEX idx_workflows_status ON workflows(status);
CREATE INDEX idx_workflow_steps_workflow ON workflow_steps(workflow_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_documents_entity ON documents(related_entity_type, related_entity_id);

-- ============================================
-- FUNCTION: Auto-create user profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, first_name, last_name)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'first_name',
        NEW.raw_user_meta_data->>'last_name'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
