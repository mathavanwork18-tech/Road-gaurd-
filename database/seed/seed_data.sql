-- ====================================================================
-- RoadGuard India — Initial Seed Data
-- ====================================================================

-- Demo Police Officer
INSERT INTO public.users (id, email, phone, full_name, role, badge_number, station_code)
VALUES
    ('a0000000-0000-0000-0000-000000000001', 'inspector.selvan@police.gov.in', '+919840012345', 'Inspector R. Selvan', 'police', 'TN-TP-4091', 'Traffic Div-4 (Central)'),
    ('b0000000-0000-0000-0000-000000000002', 'citizen.contributor@roadguard.in', '+919876543210', 'Citizen Sentinel', 'citizen', NULL, NULL)
ON CONFLICT DO NOTHING;

-- Initial Seed Reports
INSERT INTO public.reports (id, user_id, type, category, description, location_name, latitude, longitude, status, severity, is_public_approved, officer_remarks)
VALUES
    ('RG-2026-8812', 'b0000000-0000-0000-0000-000000000002', 'violation', 'Signal jumping', 'White SUV crossed red light at high speed during peak school dispersal hours.', 'Anna Salai Junction, Near Guindy Metro, Chennai', 13.0067, 80.2038, 'Verified', 'High', FALSE, 'CCTV corroborated. Notice issued under MV Act Section 184.'),
    ('RG-2026-9043', 'b0000000-0000-0000-0000-000000000002', 'hazard', 'Potholes', 'Deep 1.5-foot crater on main arterial lane causing heavy swerving and bike skidding.', '100 Feet Road, Near Indiranagar Metro, Bengaluru', 12.9784, 77.6408, 'Under Review', 'High', TRUE, 'Emergency barricading requested with municipal works.'),
    ('RG-2026-7731', 'b0000000-0000-0000-0000-000000000002', 'violation', 'Wrong-side driving', 'Commercial auto-rickshaw driving against oncoming fast traffic on flyover descent.', 'Ring Road Flyover, South Extension, New Delhi', 28.5708, 77.2228, 'Resolved', 'Critical', FALSE, 'Vehicle intercepted at next checkpoint. Penalty assessed under dangerous driving regulations.')
ON CONFLICT DO NOTHING;
