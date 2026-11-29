-- Migration 001: Create Profiles Table
-- Description: Creates user profiles extending Supabase auth.users for citizens and police officers.
-- Execution Order: 1

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE,
    full_name VARCHAR(150),
    role VARCHAR(20) DEFAULT 'citizen' NOT NULL CHECK (role IN ('citizen', 'police', 'admin')),
    badge_number VARCHAR(50),
    station_code VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
