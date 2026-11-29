-- Query 03: Get Issues in Viewport
-- Purpose: Bounded spatial query retrieving issues inside active map coordinates.
-- Parameters: :min_lat, :max_lat, :min_lng, :max_lng
-- Type: Read-only

SELECT *
FROM get_issues_in_viewport(12.9000, 13.2000, 80.1000, 80.3500);
