-- Migration 009: Create Database Functions
-- Description: Stored SQL procedures for spatial bounding queries, incrementing confirmations, and distance.
-- Execution Order: 9

-- 1. Get issues within a rectangular geographic viewport
CREATE OR REPLACE FUNCTION get_issues_in_viewport(
    min_lat DOUBLE PRECISION,
    max_lat DOUBLE PRECISION,
    min_lng DOUBLE PRECISION,
    max_lng DOUBLE PRECISION
)
RETURNS SETOF public.road_issues
LANGUAGE sql
STABLE
AS $$
    SELECT *
    FROM public.road_issues
    WHERE latitude >= min_lat
      AND latitude <= max_lat
      AND longitude >= min_lng
      AND longitude <= max_lng
      AND is_public_approved = TRUE
    ORDER BY reported_at DESC
    LIMIT 200;
$$;

-- 2. Increment confirmation count atomically
CREATE OR REPLACE FUNCTION increment_issue_confirmation(target_issue_id VARCHAR(30))
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.road_issues
    SET confirmation_count = confirmation_count + 1,
        updated_at = NOW()
    WHERE id = target_issue_id;
END;
$$;
