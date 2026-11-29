-- Query 10: Duplicate Candidate Detection
-- Purpose: Find potential duplicate reports matching category and location within 100 meters.
-- Type: Read-only

WITH target AS (
    SELECT
        'Potholes' AS cat,
        13.0067 AS lat,
        80.2038 AS lng
)
SELECT
    i.id,
    i.category,
    i.location_name,
    i.status,
    ROUND(
        6371000 * 2 * ASIN(
            SQRT(
                POWER(SIN(RADIANS(i.latitude - t.lat) / 2), 2) +
                COS(RADIANS(t.lat)) * COS(RADIANS(i.latitude)) *
                POWER(SIN(RADIANS(i.longitude - t.lng) / 2), 2)
            )
        )
    ) AS distance_meters
FROM public.road_issues i, target t
WHERE i.category = t.cat
  AND i.status != 'Resolved'
  AND (
        6371000 * 2 * ASIN(
            SQRT(
                POWER(SIN(RADIANS(i.latitude - t.lat) / 2), 2) +
                COS(RADIANS(t.lat)) * COS(RADIANS(i.latitude)) *
                POWER(SIN(RADIANS(i.longitude - t.lng) / 2), 2)
            )
        )
      ) <= 100
ORDER BY distance_meters ASC;
