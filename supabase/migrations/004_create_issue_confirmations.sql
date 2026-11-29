-- Migration 004: Create Issue Confirmations Table
-- Description: Tracks independent community affirmations ("Still exists" / "Verified") to eliminate duplicates.
-- Execution Order: 4

CREATE TABLE IF NOT EXISTS public.issue_confirmations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    issue_id VARCHAR(30) REFERENCES public.road_issues(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    client_fingerprint VARCHAR(100),
    confirmed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    CONSTRAINT unique_user_issue_confirmation UNIQUE (issue_id, user_id)
);
