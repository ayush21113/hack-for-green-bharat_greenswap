-- Sample Data for GREEN LANTERN
-- ================================
-- Populates the database with initial test data

-- Insert Warehouses (Delhi locations)
INSERT INTO warehouses (id, name, state, lat, lng) VALUES
('W001', 'Central Delhi Warehouse', 'Delhi', 28.6139, 77.2090),
('W002', 'North Delhi Hub', 'Delhi', 28.7041, 77.1025),
('W003', 'South Delhi Depot', 'Delhi', 28.5355, 77.3910)
ON CONFLICT (id) DO NOTHING;

-- Insert Restaurants (Delhi locations)
INSERT INTO restaurants (id, name, area, city, lat, lng) VALUES
('R001', 'Spice Garden Restaurant', 'Connaught Place', 'Delhi', 28.6315, 77.2167),
('R002', 'Delhi Darbar', 'Karol Bagh', 'Delhi', 28.6519, 77.1909),
('R003', 'Punjabi Dhaba', 'Lajpat Nagar', 'Delhi', 28.5677, 77.2431),
('R004', 'Tandoor Palace', 'Nehru Place', 'Delhi', 28.5494, 77.2501),
('R005', 'Royal Kitchen', 'Dwarka', 'Delhi', 28.5921, 77.0460),
('R006', 'Green Leaf Cafe', 'Saket', 'Delhi', 28.5244, 77.2066),
('R007', 'Masala Magic', 'Rohini', 'Delhi', 28.7489, 77.0674),
('R008', 'Curry House', 'Pitampura', 'Delhi', 28.6942, 77.1314),
('R009', 'Biryani Blues', 'Janakpuri', 'Delhi', 28.6219, 77.0831),
('R010', 'Desi Tadka', 'Mayur Vihar', 'Delhi', 28.6082, 77.2952)
ON CONFLICT (id) DO NOTHING;

-- Insert Vehicles
INSERT INTO vehicles (id, type, capacity_kg, fuel_type) VALUES
('V001', 'truck', 500.0, 'diesel'),
('V002', 'truck', 500.0, 'diesel'),
('V003', 'van', 300.0, 'cng')
ON CONFLICT (id) DO NOTHING;

-- Insert Initial Vehicle States (starting at Central Warehouse)
INSERT INTO vehicle_state (vehicle_id, lat, lng, speed, load_kg, updated_at) VALUES
('V001', 28.6139, 77.2090, 0, 0, NOW()),
('V002', 28.6139, 77.2090, 0, 0, NOW()),
('V003', 28.6139, 77.2090, 0, 0, NOW())
ON CONFLICT (vehicle_id) DO UPDATE SET
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    speed = EXCLUDED.speed,
    load_kg = EXCLUDED.load_kg,
    updated_at = EXCLUDED.updated_at;

-- Insert Initial Routes (empty routes)
INSERT INTO routes (vehicle_id, polyline_json, updated_at) VALUES
('V001', '[]', NOW()),
('V002', '[]', NOW()),
('V003', '[]', NOW())
ON CONFLICT (vehicle_id) DO UPDATE SET
    polyline_json = EXCLUDED.polyline_json,
    updated_at = EXCLUDED.updated_at;

-- Insert Sample Pickup Requests
INSERT INTO pickups (id, restaurant_id, requested_load_kg, status, created_at) VALUES
('P001', 'R001', 50.0, 'pending', NOW()),
('P002', 'R003', 75.0, 'pending', NOW()),
('P003', 'R005', 60.0, 'pending', NOW())
ON CONFLICT (id) DO NOTHING;

-- Verify data
SELECT 'Warehouses:' as table_name, COUNT(*) as count FROM warehouses
UNION ALL
SELECT 'Restaurants:', COUNT(*) FROM restaurants
UNION ALL
SELECT 'Vehicles:', COUNT(*) FROM vehicles
UNION ALL
SELECT 'Vehicle States:', COUNT(*) FROM vehicle_state
UNION ALL
SELECT 'Routes:', COUNT(*) FROM routes
UNION ALL
SELECT 'Pickups:', COUNT(*) FROM pickups;
