-- Query 04: Get Nearby Issues by Proximity
-- Purpose: Calculate spherical distance using Haversine approximation in pure SQL.
-- Parameters: Center point lat/lng and max radius in meters.
-- Type: Read-only

WITH user_pos AS (
    SELECT 13.0827 AS user_lat, 80.2707 AS user_lng
)
SELECT
    id,
    category,
    severity,
    location_name,
    latitude,
    longitude,
    status,
    ROUND(
        6371000 * 2 * ASIN(
            SQRT(
                POWER(SIN(RADIANS(latitude - user_lat) / 2), 2) +
                COS(RADIANS(user_lat)) * COS(RADIANS(latitude)) *
                POWER(SIN(RADIANS(longitude - user_lng) / 2), 2)
            )
        )
    ) AS distance_meters
FROM public.road_issues, user_pos
WHERE is_public_approved = TRUE
ORDER BY distance_meters ASC
LIMIT 20;
