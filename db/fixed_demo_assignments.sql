-- Fixed Demo Assignments for Pathway Demonstration
-- ==================================================
-- Pre-assigns restaurants to warehouses for hackathon demo
-- This creates a fixed scenario to demonstrate Pathway's real-time processing

-- Clear any existing assignments
DELETE FROM fleet_assignments;

-- First, reset all restaurants to no user
UPDATE restaurants SET user_id = NULL;

-- Assign restaurants to warehouses (fixed for demo)
-- Each warehouse gets 5-6 restaurants in its vicinity
-- We'll use warehouse_id to track assignments

-- Add warehouse_id column if it doesn't exist
ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS warehouse_id VARCHAR(10);

-- WH001: Uttam Nagar WH (West Delhi)
-- Assigned restaurants: R006, R009, R013, R019, R021
UPDATE restaurants SET user_id = 1, warehouse_id = 'WH001' WHERE id IN ('R006', 'R009', 'R013', 'R019', 'R021');

-- WH002: AZADPUR CC (North Delhi)
-- Assigned restaurants: R007, R014, R027
UPDATE restaurants SET user_id = 1, warehouse_id = 'WH002' WHERE id IN ('R007', 'R014', 'R027');

-- WH003: DEVLI CC (South Delhi)
-- Assigned restaurants: R010, R017, R022
UPDATE restaurants SET user_id = 1, warehouse_id = 'WH003' WHERE id IN ('R010', 'R017', 'R022');

-- WH004: MAYUR VIHAR CC (East Delhi)
-- Assigned restaurants: R001, R023, R024, R026
UPDATE restaurants SET user_id = 1, warehouse_id = 'WH004' WHERE id IN ('R001', 'R023', 'R024', 'R026');

-- WH005: Jhandewalan CC (Central Delhi)
-- Assigned restaurants: R015, R016, R018, R020, R028, R029
UPDATE restaurants SET user_id = 1, warehouse_id = 'WH005' WHERE id IN ('R015', 'R016', 'R018', 'R020', 'R028', 'R029');

-- Set UCO amounts for each restaurant (realistic values 30-80 kg)
UPDATE restaurants SET uco_pickup_history = ARRAY[
    CASE 
        WHEN id IN ('R006', 'R013') THEN 45
        WHEN id IN ('R009', 'R019') THEN 55
        WHEN id IN ('R021') THEN 35
        WHEN id IN ('R007', 'R014') THEN 50
        WHEN id IN ('R027') THEN 40
        WHEN id IN ('R010', 'R022') THEN 60
        WHEN id IN ('R017') THEN 45
        WHEN id IN ('R001', 'R023') THEN 70
        WHEN id IN ('R024', 'R026') THEN 50
        WHEN id IN ('R015', 'R018', 'R020') THEN 65
        WHEN id IN ('R016', 'R028') THEN 55
        WHEN id IN ('R029') THEN 60
        ELSE 50
    END
] WHERE id IN (
    'R006', 'R009', 'R013', 'R019', 'R021',
    'R007', 'R014', 'R027',
    'R010', 'R017', 'R022',
    'R001', 'R023', 'R024', 'R026',
    'R015', 'R016', 'R018', 'R020', 'R028', 'R029'
);

-- Assign fleets to warehouses (from complete_fleet_data.sql)
-- WH001: Uttam Nagar WH
INSERT INTO fleets (vehicle, vehicle_type, count, capacity, fuel_type, warehouse_id, available, user_id)
VALUES 
    ('Bolero Pickup', 'Pickup', 2, 1000, 'Diesel', 'WH001', 2, 1),
    ('Tata Ace', 'Mini Truck', 3, 750, 'Diesel', 'WH001', 3, 1),
    ('Moped', '2-Wheeler', 5, 50, 'Petrol', 'WH001', 5, 1)
ON CONFLICT DO NOTHING;

-- WH002: AZADPUR CC
INSERT INTO fleets (vehicle, vehicle_type, count, capacity, fuel_type, warehouse_id, available, user_id)
VALUES 
    ('Tata Ace', 'Mini Truck', 2, 750, 'Diesel', 'WH002', 2, 1),
    ('Moped', '2-Wheeler', 4, 50, 'Petrol', 'WH002', 4, 1)
ON CONFLICT DO NOTHING;

-- WH003: DEVLI CC
INSERT INTO fleets (vehicle, vehicle_type, count, capacity, fuel_type, warehouse_id, available, user_id)
VALUES 
    ('Bolero Pickup', 'Pickup', 1, 1000, 'Diesel', 'WH003', 1, 1),
    ('Tata Ace', 'Mini Truck', 2, 750, 'Diesel', 'WH003', 2, 1),
    ('Moped', '2-Wheeler', 3, 50, 'Petrol', 'WH003', 3, 1)
ON CONFLICT DO NOTHING;

-- WH004: MAYUR VIHAR CC
INSERT INTO fleets (vehicle, vehicle_type, count, capacity, fuel_type, warehouse_id, available, user_id)
VALUES 
    ('Tata Ace', 'Mini Truck', 2, 750, 'Diesel', 'WH004', 2, 1),
    ('Moped', '2-Wheeler', 5, 50, 'Petrol', 'WH004', 5, 1)
ON CONFLICT DO NOTHING;

-- WH005: Jhandewalan CC
INSERT INTO fleets (vehicle, vehicle_type, count, capacity, fuel_type, warehouse_id, available, user_id)
VALUES 
    ('Bolero Pickup', 'Pickup', 2, 1000, 'Diesel', 'WH005', 2, 1),
    ('Tata Ace', 'Mini Truck', 3, 750, 'Diesel', 'WH005', 3, 1),
    ('Moped', '2-Wheeler', 6, 50, 'Petrol', 'WH005', 6, 1)
ON CONFLICT DO NOTHING;

-- Add mileage data to vehicles table
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS mileage_km_per_liter FLOAT DEFAULT 15.0;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS co2_per_liter FLOAT DEFAULT 2.68;

-- Update mileage for different vehicle types
UPDATE vehicles SET 
    mileage_km_per_liter = CASE 
        WHEN type = 'truck' THEN 12.0
        WHEN type = 'van' THEN 15.0
        WHEN type = '2-wheeler' THEN 45.0
        ELSE 15.0
    END,
    co2_per_liter = 2.68
WHERE mileage_km_per_liter IS NULL OR mileage_km_per_liter = 15.0;

COMMIT;

-- Summary
SELECT 'Fixed Demo Assignments Complete' AS status;
SELECT w.id, w.name, COUNT(r.id) AS assigned_restaurants, SUM((r.uco_pickup_history)[1]) AS total_uco_kg
FROM warehouses w
LEFT JOIN restaurants r ON r.warehouse_id = w.id
WHERE w.id IN ('WH001', 'WH002', 'WH003', 'WH004', 'WH005')
GROUP BY w.id, w.name
ORDER BY w.id;
