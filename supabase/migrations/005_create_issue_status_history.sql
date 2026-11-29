-- Migration 005: Create Issue Status History Table
-- Description: Immutable audit log tracking lifecycle changes (Pending -> Under Review -> Verified -> Resolved).
-- Execution Order: 5

CREATE TABLE IF NOT EXISTS public.issue_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    issue_id VARCHAR(30) REFERENCES public.road_issues(id) ON DELETE CASCADE NOT NULL,
    changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
