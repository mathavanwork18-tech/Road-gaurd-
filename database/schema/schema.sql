-- ====================================================================
-- RoadGuard India — Supabase PostgreSQL Database Schema
-- Production & Hackathon Modular Architecture
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum Types
CREATE TYPE user_role AS ENUM ('citizen', 'police', 'admin');
CREATE TYPE report_type AS ENUM ('violation', 'hazard');
CREATE TYPE report_status AS ENUM ('Pending', 'Under Review', 'Verified', 'Rejected', 'Resolved');
CREATE TYPE report_severity AS ENUM ('Low', 'Medium', 'High', 'Critical');

-- 1. Users Table (aligned with Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE,
    full_name VARCHAR(150),
    role user_role DEFAULT 'citizen' NOT NULL,
    badge_number VARCHAR(50),
    station_code VARCHAR(100),
    preferred_language VARCHAR(10) DEFAULT 'en' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. Reports Table (Violations and Road Hazards)
CREATE TABLE IF NOT EXISTS public.reports (
    id VARCHAR(30) PRIMARY KEY, -- e.g. 'RG-2026-8812'
    user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    type report_type NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    status report_status DEFAULT 'Pending' NOT NULL,
    severity report_severity DEFAULT 'Medium' NOT NULL,
    is_public_approved BOOLEAN DEFAULT FALSE NOT NULL,
    assigned_officer_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    officer_remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. Evidence Media Table (Private violation photos/videos vs Public hazards)
CREATE TABLE IF NOT EXISTS public.report_evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id VARCHAR(30) REFERENCES public.reports(id) ON DELETE CASCADE NOT NULL,
    media_url TEXT NOT NULL,
    media_type VARCHAR(20) DEFAULT 'image' NOT NULL,
    is_redacted BOOLEAN DEFAULT FALSE,
    is_private BOOLEAN DEFAULT TRUE NOT NULL,
    file_size_bytes BIGINT,
    uploaded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 4. Status History Timeline Table (Audit Ledger)
CREATE TABLE IF NOT EXISTS public.report_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id VARCHAR(30) REFERENCES public.reports(id) ON DELETE CASCADE NOT NULL,
    changed_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
    from_status report_status,
    to_status report_status NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    report_id VARCHAR(30) REFERENCES public.reports(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    notification_type VARCHAR(50) DEFAULT 'status_update' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for lightning fast queries and filtering
CREATE INDEX IF NOT EXISTS idx_reports_type ON public.reports(type);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_category ON public.reports(category);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_location ON public.reports(latitude, longitude);
