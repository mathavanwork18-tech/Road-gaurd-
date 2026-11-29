-- Migration 003: Create Report Evidence Table
-- Description: Stores photographic or video evidence URLs for road problems.
-- Execution Order: 3

CREATE TABLE IF NOT EXISTS public.report_evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    issue_id VARCHAR(30) REFERENCES public.road_issues(id) ON DELETE CASCADE NOT NULL,
    media_url TEXT NOT NULL,
    media_type VARCHAR(20) DEFAULT 'image' NOT NULL CHECK (media_type IN ('image', 'video')),
    file_size_bytes BIGINT,
    is_private BOOLEAN DEFAULT FALSE NOT NULL,
    uploaded_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
