-- Query 05: Get High Risk Incident Hotspots
-- Purpose: Aggregate reports by location corridor to identify high risk zones.
-- Type: Read-only

SELECT
    location_name,
    COUNT(*) AS total_hazards,
    COUNT(CASE WHEN severity IN ('High', 'Critical') THEN 1 END) AS high_severity_count,
    ROUND(AVG(confirmation_count), 1) AS avg_confirmations
FROM public.road_issues
WHERE is_public_approved = TRUE
  AND status != 'Resolved'
GROUP BY location_name
HAVING COUNT(*) >= 2
ORDER BY high_severity_count DESC, total_hazards DESC;
