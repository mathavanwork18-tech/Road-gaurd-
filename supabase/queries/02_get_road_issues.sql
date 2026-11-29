-- Query 02: Get All Active Public Road Issues
-- Purpose: Retrieve approved public road issues ordered by most recently reported.
-- Type: Read-only

SELECT
    id,
    category,
    severity,
    title,
    location_name,
    latitude,
    longitude,
    status,
    confirmation_count,
    reported_at
FROM public.road_issues
WHERE is_public_approved = TRUE
  AND status != 'Resolved'
ORDER BY reported_at DESC
LIMIT 50;
