-- RoadGuard India — Development Seed Data
-- Description: Realistic initial dataset of road hazards, potholes, waterlogging, and signals across India.

INSERT INTO public.road_issues (
    id, category, severity, title, description, location_name,
    latitude, longitude, accuracy_meters, status, is_public_approved, confirmation_count, risk_score
)
VALUES
    ('RG-2026-8812A4B1', 'Signal jumping', 'High', 'Signal Jumping Violation Zone', 'Vehicles regularly cross red signal at high speed during peak dispersal hours.', 'Anna Salai Junction, Near Guindy Metro, Chennai', 13.0067, 80.2038, 8.5, 'Verified', TRUE, 4, 72.0),
    ('RG-2026-9043C7F9', 'Potholes', 'High', 'Severe Pothole Cluster', 'Deep 1.5-foot crater on main arterial lane causing heavy swerving and two-wheeler skidding.', '100 Feet Road, Near Indiranagar Metro, Bengaluru', 12.9784, 77.6408, 12.0, 'Under Review', TRUE, 7, 68.5),
    ('RG-2026-7731E2D4', 'Wrong-side driving', 'Critical', 'Wrong-side Commercial Flow', 'Commercial auto-rickshaws driving against oncoming fast traffic on flyover descent.', 'Ring Road Flyover, South Extension, New Delhi', 28.5708, 77.2228, 5.0, 'Resolved', TRUE, 3, 0.0),
    ('RG-2026-6520B91A', 'Broken streetlights', 'Medium', 'Pitch-Black Curve Blindspot', 'Consecutive streetlights completely unlit creating blind spot around curve.', 'S.V. Road, Near Bandra West, Mumbai', 19.0596, 72.8295, 10.0, 'Verified', TRUE, 2, 45.0),
    ('RG-2026-5129D38F', 'Waterlogging', 'High', 'Knee-Deep Subway Flooding', 'Severe knee-deep flooding under subway after sudden rains, vehicles getting submerged.', 'Hebbal Subway, Bellary Road, Bengaluru', 13.0358, 77.5970, 15.0, 'Resolved', TRUE, 9, 0.0)
ON CONFLICT (id) DO NOTHING;
