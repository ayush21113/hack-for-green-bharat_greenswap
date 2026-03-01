-- Real Data for GREEN LANTERN - Delhi Focus
-- ============================================
-- Based on actual warehouse and restaurant data

-- Clear existing data (optional)
TRUNCATE TABLE pickups, routes, vehicle_state, vehicles, restaurants, warehouses CASCADE;

-- Insert Delhi Warehouses
INSERT INTO warehouses (id, name, state, address, lat, lng) VALUES
('WH001', 'Uttam Nagar WH', 'Delhi', '84-85, Shiv Vihar, Vikas Nagar, Uttam Nagar, New Delhi - 110059', 28.6250, 77.0441),
('WH002', 'AZADPUR CC', 'Delhi', 'Ground Floor, No 25, Suranj Nagar, Azadpur, New Delhi - 110033', 28.7159, 77.1709),
('WH003', 'DEVLI CC', 'Delhi', 'No. A - 166, Sardare Market, Devli Road, Khanpur, New Delhi - 11080', 28.5147, 77.2341),
('WH004', 'MAYUR VIHAR CC', 'Delhi', 'Shop No 4, Hari Singh Market, Kotla Main Road, Mayur Vihar East Delhi, Delhi 110091', 28.6019, 77.2982),
('WH005', 'Jhandewalan CC', 'Delhi', 'E4/2, Ground Floor Jhandewalan Extn, New Delhi - 110055', 28.6441, 77.1995)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    state = EXCLUDED.state,
    address = EXCLUDED.address,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng;

-- Insert Delhi Restaurants (Top 30 from your data)
INSERT INTO restaurants (id, name, lat, lng, city, area) VALUES
('R001', 'Indian Accent', 28.5918, 77.2382, 'Delhi', 'The Lodhi'),
('R002', 'Bukhara', 28.5971, 77.1737, 'Delhi', 'ITC Maurya'),
('R003', 'Dum Pukht', 28.5971, 77.1737, 'Delhi', 'ITC Maurya'),
('R004', 'Megu', 28.5803, 77.1897, 'Delhi', 'The Leela Palace'),
('R005', 'Tamra Restaurant', 28.6210, 77.2182, 'Delhi', 'Shangri-La'),
('R006', 'Raajsik - Indian Cuisine', 28.5257, 77.0985, 'Delhi', 'Dwarka'),
('R007', 'AMA Cafe', 28.7026, 77.2284, 'Delhi', 'Rohini'),
('R008', 'Gulati Restaurant', 28.6078, 77.2301, 'Delhi', 'Pandara Road'),
('R009', 'Olive Bar & Kitchen', 28.5258, 77.1841, 'Delhi', 'Mehrauli'),
('R010', 'Burma Burma Restaurant', 28.5283, 77.2188, 'Delhi', 'Saket'),
('R011', 'Shang Palace', 28.6210, 77.2182, 'Delhi', 'Shangri-La'),
('R012', 'Kheer - Roseate House', 28.5510, 77.1207, 'Delhi', 'Aerocity'),
('R013', 'Thyme Restaurant', 28.5256, 77.0984, 'Delhi', 'Dwarka'),
('R014', 'Lakhori', 28.6533, 77.2324, 'Delhi', 'Civil Lines'),
('R015', 'Farzi Cafe', 28.6326, 77.2215, 'Delhi', 'Connaught Place'),
('R016', 'Yeti - The Himalayan Kitchen', 28.6342, 77.2191, 'Delhi', 'Connaught Place'),
('R017', 'Sidecar', 28.5331, 77.2415, 'Delhi', 'Greater Kailash'),
('R018', 'Daryaganj Restaurant', 28.6301, 77.2171, 'Delhi', 'Connaught Place'),
('R019', 'Leo''s Artisan Pizza', 28.5586, 77.1638, 'Delhi', 'Vasant Kunj'),
('R020', 'Punjab Grill', 28.6285, 77.2197, 'Delhi', 'Connaught Place'),
('R021', 'PCO Bar', 28.5615, 77.1555, 'Delhi', 'Vasant Kunj'),
('R022', 'Dakshin, Sheraton', 28.5268, 77.2161, 'Delhi', 'Saket'),
('R023', 'Town Hall', 28.6002, 77.2269, 'Delhi', 'Khan Market'),
('R024', 'Perch Wine & Coffee Bar', 28.6000, 77.2263, 'Delhi', 'Khan Market'),
('R025', 'Diggin Cafe', 28.5952, 77.1978, 'Delhi', 'Chanakyapuri'),
('R026', 'The Big Chill Cafe', 28.6006, 77.2276, 'Delhi', 'Khan Market'),
('R027', 'Cafe Lota', 28.6136, 77.2425, 'Delhi', 'Pragati Maidan'),
('R028', 'Kwality', 28.6300, 77.2171, 'Delhi', 'Connaught Place'),
('R029', 'United Coffee House', 28.6324, 77.2214, 'Delhi', 'Connaught Place'),
('R030', 'K3 - Food Theatre', 28.5530, 77.1215, 'Delhi', 'Aerocity')
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    city = EXCLUDED.city,
    area = EXCLUDED.area;

-- Insert Fleet Vehicles (3 vehicles for demo)
INSERT INTO vehicles (id, type, capacity_kg, fuel_type) VALUES
('V001', 'truck', 500.0, 'diesel'),
('V002', 'truck', 500.0, 'diesel'),
('V003', 'van', 300.0, 'cng')
ON CONFLICT (id) DO UPDATE SET
    type = EXCLUDED.type,
    capacity_kg = EXCLUDED.capacity_kg,
    fuel_type = EXCLUDED.fuel_type;

-- Initialize Vehicle States (starting at Uttam Nagar WH)
INSERT INTO vehicle_state (vehicle_id, lat, lng, speed, load_kg, updated_at) VALUES
('V001', 28.6250, 77.0441, 0, 0, NOW()),
('V002', 28.6250, 77.0441, 0, 0, NOW()),
('V003', 28.6250, 77.0441, 0, 0, NOW())
ON CONFLICT (vehicle_id) DO UPDATE SET
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    speed = EXCLUDED.speed,
    load_kg = EXCLUDED.load_kg,
    updated_at = EXCLUDED.updated_at;

-- Initialize Routes (empty routes)
INSERT INTO routes (vehicle_id, polyline_json, updated_at) VALUES
('V001', '[]', NOW()),
('V002', '[]', NOW()),
('V003', '[]', NOW())
ON CONFLICT (vehicle_id) DO UPDATE SET
    polyline_json = EXCLUDED.polyline_json,
    updated_at = EXCLUDED.updated_at;

-- Insert Sample Pickup Requests (from various restaurants)
INSERT INTO pickups (id, restaurant_id, requested_load_kg, status, created_at) VALUES
('P001', 'R001', 45.0, 'pending', NOW()),
('P002', 'R008', 60.0, 'pending', NOW()),
('P003', 'R015', 55.0, 'pending', NOW()),
('P004', 'R020', 70.0, 'pending', NOW()),
('P005', 'R025', 40.0, 'pending', NOW())
ON CONFLICT (id) DO UPDATE SET
    restaurant_id = EXCLUDED.restaurant_id,
    requested_load_kg = EXCLUDED.requested_load_kg,
    status = EXCLUDED.status;

-- Verify data loaded
SELECT 'Data Load Summary' as info;
SELECT '==================' as separator;
SELECT 'Warehouses (Delhi):' as table_name, COUNT(*) as count FROM warehouses
UNION ALL
SELECT 'Restaurants (Delhi):', COUNT(*) FROM restaurants
UNION ALL
SELECT 'Vehicles:', COUNT(*) FROM vehicles
UNION ALL
SELECT 'Vehicle States:', COUNT(*) FROM vehicle_state
UNION ALL
SELECT 'Routes:', COUNT(*) FROM routes
UNION ALL
SELECT 'Pending Pickups:', COUNT(*) FROM pickups WHERE status = 'pending';

-- Show sample data
SELECT '==================' as separator;
SELECT 'Sample Warehouses:' as info;
SELECT id, name, lat, lng FROM warehouses LIMIT 5;

SELECT '==================' as separator;
SELECT 'Sample Restaurants:' as info;
SELECT id, name, area, lat, lng FROM restaurants LIMIT 5;

SELECT '==================' as separator;
SELECT 'Fleet Status:' as info;
SELECT v.id, v.type, v.capacity_kg, v.fuel_type, vs.lat, vs.lng, vs.load_kg 
FROM vehicles v 
LEFT JOIN vehicle_state vs ON v.id = vs.vehicle_id;
