-- Migration 002: Create Road Issues Table
-- Description: Core table storing reported road hazards, potholes, waterlogging, and safety problems.
-- Execution Order: 2

CREATE TABLE IF NOT EXISTS public.road_issues (
    id VARCHAR(30) PRIMARY KEY, -- e.g. RG-2026-8812A4B1
    category VARCHAR(100) NOT NULL,
    severity VARCHAR(20) DEFAULT 'Medium' NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL CHECK (latitude >= -90.0 AND latitude <= 90.0),
    longitude DOUBLE PRECISION NOT NULL CHECK (longitude >= -180.0 AND longitude <= 180.0),
    accuracy_meters DOUBLE PRECISION,
    status VARCHAR(30) DEFAULT 'Pending' NOT NULL CHECK (status IN ('Pending', 'Under Review', 'Verified', 'Rejected', 'Resolved')),
    is_public_approved BOOLEAN DEFAULT TRUE NOT NULL,
    confirmation_count INTEGER DEFAULT 1 NOT NULL,
    risk_score DOUBLE PRECISION DEFAULT 0.0,
    reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reported_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    resolved_at TIMESTAMPTZ
);
