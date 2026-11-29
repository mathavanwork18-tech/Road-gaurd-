-- Query 08: Resolve Road Issue
-- Purpose: Mark issue as resolved by authorities with resolution timestamp.
-- Type: Data modification

UPDATE public.road_issues
SET status = 'Resolved',
    resolved_at = NOW()
WHERE id = 'RG-2026-TEST001'
RETURNING id, status, resolved_at;
