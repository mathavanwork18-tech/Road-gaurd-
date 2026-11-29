-- Query 06: Create Road Issue
-- Purpose: Insert a new citizen-reported road problem with collision-safe ID.
-- Type: Data modification (INSERT)

INSERT INTO public.road_issues (
    id,
    category,
    severity,
    title,
    description,
    location_name,
    latitude,
    longitude,
    accuracy_meters,
    status,
    is_public_approved
)
VALUES (
    'RG-2026-TEST001',
    'Potholes',
    'High',
    'Deep Crater on Arterial Road',
    'Severe 2-foot pothole causing sudden vehicle swerves.',
    'Anna Salai Junction, Chennai',
    13.0067,
    80.2038,
    12.5,
    'Pending',
    TRUE
)
ON CONFLICT (id) DO NOTHING
RETURNING *;
