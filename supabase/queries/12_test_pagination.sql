-- Query 12: Test Pagination over Road Issues
-- Purpose: Verify zero-offset index scans and correct page slicing for 1,000+ records.
-- Type: Read-only

SELECT
    id,
    category,
    location_name,
    status,
    reported_at
FROM public.road_issues
ORDER BY reported_at DESC
OFFSET 20
LIMIT 20;
