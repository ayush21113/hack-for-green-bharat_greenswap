-- Complete Fleet Data for GREEN LANTERN - Delhi Only
-- ====================================================
-- Each Delhi warehouse has its own dedicated fleet

-- Clear existing data
TRUNCATE TABLE pickups, routes, vehicle_state, vehicles CASCADE;

-- Vehicle Type Capacities Reference:
-- Moped (2 Wheeler): 80 kg
-- Maxima (4 Wheeler): 400 kg
-- Intra (4 Wheeler): 1250 kg
-- Bolero (4 Wheeler): 1900 kg

-- Fleet Distribution by Delhi Warehouse:
-- Delhi Main Warehouse: 4 Mopeds + 1 Intra + 1 Bolero = 6 vehicles
-- Devli: 6 Mopeds
-- Azadpur: 6 Mopeds
-- Mayur Vihar: 3 Mopeds
-- Jhandewalan: 2 Mopeds
-- Gurgaon: 3 Mopeds + 1 Maxima = 4 vehicles
-- Ghaziabad: 3 Mopeds + 1 Maxima = 4 vehicles
-- Faridabad: 1 Moped = 1 vehicle
-- TOTAL: 32 vehicles

-- Insert Fleet Vehicles

-- Delhi Main Warehouse Fleet (6 vehicles)
INSERT INTO vehicles (id, type, capacity_kg, fuel_type) VALUES
-- 4 Mopeds (2 Wheeler)
('V001', 'moped', 80.0, 'petrol'),
('V002', 'moped', 80.0, 'petrol'),
('V003', 'moped', 80.0, 'petrol'),
('V004', 'moped', 80.0, 'petrol'),
-- 1 Intra (4 Wheeler)
('V005', 'intra', 1250.0, 'cng'),
-- 1 Bolero (4 Wheeler)
('V006', 'bolero', 1900.0, 'diesel'),

-- Devli Fleet (6 Mopeds)
('V007', 'moped', 80.0, 'petrol'),
('V008', 'moped', 80.0, 'petrol'),
('V009', 'moped', 80.0, 'petrol'),
('V010', 'moped', 80.0, 'petrol'),
('V011', 'moped', 80.0, 'petrol'),
('V012', 'moped', 80.0, 'petrol'),

-- Azadpur Fleet (6 Mopeds)
('V013', 'moped', 80.0, 'petrol'),
('V014', 'moped', 80.0, 'petrol'),
('V015', 'moped', 80.0, 'petrol'),
('V016', 'moped', 80.0, 'petrol'),
('V017', 'moped', 80.0, 'petrol'),
('V018', 'moped', 80.0, 'petrol'),

-- Mayur Vihar Fleet (3 Mopeds)
('V019', 'moped', 80.0, 'petrol'),
('V020', 'moped', 80.0, 'petrol'),
('V021', 'moped', 80.0, 'petrol'),

-- Jhandewalan Fleet (2 Mopeds)
('V022', 'moped', 80.0, 'petrol'),
('V023', 'moped', 80.0, 'petrol'),

-- Gurgaon Fleet (3 Mopeds, 1 Maxima)
('V024', 'moped', 80.0, 'petrol'),
('V025', 'moped', 80.0, 'petrol'),
('V026', 'moped', 80.0, 'petrol'),
('V027', 'maxima', 400.0, 'cng'),

-- Ghaziabad Fleet (3 Mopeds, 1 Maxima)
('V028', 'moped', 80.0, 'petrol'),
('V029', 'moped', 80.0, 'petrol'),
('V030', 'moped', 80.0, 'petrol'),
('V031', 'maxima', 400.0, 'cng'),

-- Faridabad Fleet (1 Moped)
('V032', 'moped', 80.0, 'petrol')

ON CONFLICT (id) DO UPDATE SET
    type = EXCLUDED.type,
    capacity_kg = EXCLUDED.capacity_kg,
    fuel_type = EXCLUDED.fuel_type;

-- Initialize Vehicle States at their respective warehouses

-- Delhi Main Warehouse (Uttam Nagar) - 28.6250, 77.0441
INSERT INTO vehicle_state (vehicle_id, lat, lng, speed, load_kg, updated_at) VALUES
('V001', 28.6250, 77.0441, 0, 0, NOW()),
('V002', 28.6250, 77.0441, 0, 0, NOW()),
('V003', 28.6250, 77.0441, 0, 0, NOW()),
('V004', 28.6250, 77.0441, 0, 0, NOW()),
('V005', 28.6250, 77.0441, 0, 0, NOW()),
('V006', 28.6250, 77.0441, 0, 0, NOW()),

-- Devli - 28.5147, 77.2341
('V007', 28.5147, 77.2341, 0, 0, NOW()),
('V008', 28.5147, 77.2341, 0, 0, NOW()),
('V009', 28.5147, 77.2341, 0, 0, NOW()),
('V010', 28.5147, 77.2341, 0, 0, NOW()),
('V011', 28.5147, 77.2341, 0, 0, NOW()),
('V012', 28.5147, 77.2341, 0, 0, NOW()),

-- Azadpur - 28.7159, 77.1709
('V013', 28.7159, 77.1709, 0, 0, NOW()),
('V014', 28.7159, 77.1709, 0, 0, NOW()),
('V015', 28.7159, 77.1709, 0, 0, NOW()),
('V016', 28.7159, 77.1709, 0, 0, NOW()),
('V017', 28.7159, 77.1709, 0, 0, NOW()),
('V018', 28.7159, 77.1709, 0, 0, NOW()),

-- Mayur Vihar - 28.6019, 77.2982
('V019', 28.6019, 77.2982, 0, 0, NOW()),
('V020', 28.6019, 77.2982, 0, 0, NOW()),
('V021', 28.6019, 77.2982, 0, 0, NOW()),

-- Jhandewalan - 28.6441, 77.1995
('V022', 28.6441, 77.1995, 0, 0, NOW()),
('V023', 28.6441, 77.1995, 0, 0, NOW()),

-- Gurgaon - 28.4595, 77.0266
('V024', 28.4595, 77.0266, 0, 0, NOW()),
('V025', 28.4595, 77.0266, 0, 0, NOW()),
('V026', 28.4595, 77.0266, 0, 0, NOW()),
('V027', 28.4595, 77.0266, 0, 0, NOW()),

-- Ghaziabad - 28.6692, 77.4538
('V028', 28.6692, 77.4538, 0, 0, NOW()),
('V029', 28.6692, 77.4538, 0, 0, NOW()),
('V030', 28.6692, 77.4538, 0, 0, NOW()),
('V031', 28.6692, 77.4538, 0, 0, NOW()),

-- Faridabad - 28.4089, 77.3178
('V032', 28.4089, 77.3178, 0, 0, NOW())

ON CONFLICT (vehicle_id) DO UPDATE SET
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    speed = EXCLUDED.speed,
    load_kg = EXCLUDED.load_kg,
    updated_at = EXCLUDED.updated_at;

-- Initialize Routes for all vehicles
INSERT INTO routes (vehicle_id, polyline_json, updated_at)
SELECT id, '[]', NOW() FROM vehicles
ON CONFLICT (vehicle_id) DO UPDATE SET
    polyline_json = EXCLUDED.polyline_json,
    updated_at = EXCLUDED.updated_at;

-- Insert Sample Pickup Requests from various restaurants
INSERT INTO pickups (id, restaurant_id, requested_load_kg, status, created_at) VALUES
('P001', 'R001', 75.0, 'pending', NOW()),
('P002', 'R008', 60.0, 'pending', NOW()),
('P003', 'R015', 55.0, 'pending', NOW()),
('P004', 'R020', 70.0, 'pending', NOW()),
('P005', 'R025', 40.0, 'pending', NOW()),
('P006', 'R010', 65.0, 'pending', NOW()),
('P007', 'R018', 80.0, 'pending', NOW()),
('P008', 'R022', 50.0, 'pending', NOW())
ON CONFLICT (id) DO UPDATE SET
    restaurant_id = EXCLUDED.restaurant_id,
    requested_load_kg = EXCLUDED.requested_load_kg,
    status = EXCLUDED.status;

-- Verify data loaded
SELECT 'Fleet Data Summary - General' as info;
SELECT '==================' as separator;

-- Count by vehicle type
SELECT 
    type as vehicle_type,
    COUNT(*) as count,
    AVG(capacity_kg) as avg_capacity_kg,
    STRING_AGG(DISTINCT fuel_type, ', ') as fuel_types
FROM vehicles
GROUP BY type
ORDER BY avg_capacity_kg DESC;

SELECT '==================' as separator;

-- Count by warehouse location
SELECT 
    CASE 
        WHEN vs.lat BETWEEN 28.62 AND 28.63 AND vs.lng BETWEEN 77.04 AND 77.05 THEN 'Delhi Main (Uttam Nagar)'
        WHEN vs.lat BETWEEN 28.51 AND 28.52 AND vs.lng BETWEEN 77.23 AND 77.24 THEN 'Devli'
        WHEN vs.lat BETWEEN 28.71 AND 28.72 AND vs.lng BETWEEN 77.17 AND 77.18 THEN 'Azadpur'
        WHEN vs.lat BETWEEN 28.60 AND 28.61 AND vs.lng BETWEEN 77.29 AND 77.30 THEN 'Mayur Vihar'
        WHEN vs.lat BETWEEN 28.64 AND 28.65 AND vs.lng BETWEEN 77.19 AND 77.20 THEN 'Jhandewalan'
        WHEN vs.lat BETWEEN 28.45 AND 28.46 AND vs.lng BETWEEN 77.02 AND 77.03 THEN 'Gurgaon'
        WHEN vs.lat BETWEEN 28.66 AND 28.67 AND vs.lng BETWEEN 77.45 AND 77.46 THEN 'Ghaziabad'
        WHEN vs.lat BETWEEN 28.40 AND 28.41 AND vs.lng BETWEEN 77.31 AND 77.32 THEN 'Faridabad'
        ELSE 'Other'
    END as warehouse,
    COUNT(*) as vehicle_count
FROM vehicle_state vs
GROUP BY warehouse
ORDER BY vehicle_count DESC;

SELECT '==================' as separator;
SELECT 'Total Fleet:' as metric, COUNT(*) as value FROM vehicles
UNION ALL
SELECT 'Total Capacity (kg):', SUM(capacity_kg)::INTEGER FROM vehicles
UNION ALL
SELECT 'Pending Pickups:', COUNT(*) FROM pickups WHERE status = 'pending';

SELECT '==================' as separator;
SELECT 'Fleet Breakdown by Warehouse:' as info;
SELECT '- Delhi Main: 4 Mopeds + 1 Intra + 1 Bolero = 6 vehicles' as detail
UNION ALL SELECT '- Devli: 6 Mopeds'
UNION ALL SELECT '- Azadpur: 6 Mopeds'
UNION ALL SELECT '- Mayur Vihar: 3 Mopeds'
UNION ALL SELECT '- Jhandewalan: 2 Mopeds'
UNION ALL SELECT '- Gurgaon: 3 Mopeds + 1 Maxima = 4 vehicles'
UNION ALL SELECT '- Ghaziabad: 3 Mopeds + 1 Maxima = 4 vehicles'
UNION ALL SELECT '- Faridabad: 1 Moped = 1 vehicle'
UNION ALL SELECT '- TOTAL: 32 vehicles';
