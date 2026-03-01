-- Add mileage (fuel consumption) column to vehicles table
-- This enables emission-based route optimization

ALTER TABLE vehicles 
ADD COLUMN IF NOT EXISTS mileage_km_per_liter FLOAT DEFAULT NULL;

-- Update existing vehicles with realistic mileage data based on vehicle type
-- Mileage values are in km/liter (higher is better/more efficient)

-- 2-Wheelers (Mopeds) - Most fuel efficient
UPDATE vehicles 
SET mileage_km_per_liter = 45.0 
WHERE type = 'Moped' OR type = 'moped' OR type = '2 Wheeler';

-- 4-Wheelers - Varies by size
UPDATE vehicles 
SET mileage_km_per_liter = 18.0 
WHERE type = 'Intra' OR type = 'intra';

UPDATE vehicles 
SET mileage_km_per_liter = 12.0 
WHERE type = 'Bolero' OR type = 'bolero';

UPDATE vehicles 
SET mileage_km_per_liter = 15.0 
WHERE type = 'Maxima' OR type = 'maxima';

-- Generic types
UPDATE vehicles 
SET mileage_km_per_liter = 10.0 
WHERE type = 'truck' AND mileage_km_per_liter IS NULL;

UPDATE vehicles 
SET mileage_km_per_liter = 12.0 
WHERE type = 'van' AND mileage_km_per_liter IS NULL;

UPDATE vehicles 
SET mileage_km_per_liter = 8.0 
WHERE type = 'mini-truck' AND mileage_km_per_liter IS NULL;

UPDATE vehicles 
SET mileage_km_per_liter = 11.0 
WHERE type = 'pickup' AND mileage_km_per_liter IS NULL;

-- Electric vehicles - Convert to equivalent (using energy efficiency)
-- 1 liter diesel ≈ 10 kWh, electric vehicles use ~0.2 kWh/km
-- So equivalent mileage = 50 km/liter equivalent
UPDATE vehicles 
SET mileage_km_per_liter = 50.0 
WHERE fuel_type = 'electric' AND mileage_km_per_liter IS NULL;

-- CNG vehicles - Better than diesel
UPDATE vehicles 
SET mileage_km_per_liter = 20.0 
WHERE fuel_type = 'cng' AND mileage_km_per_liter IS NULL;

-- Default for any remaining vehicles
UPDATE vehicles 
SET mileage_km_per_liter = 10.0 
WHERE mileage_km_per_liter IS NULL;

-- Add CO2 emission factor column (kg CO2 per liter of fuel)
ALTER TABLE vehicles 
ADD COLUMN IF NOT EXISTS co2_per_liter FLOAT DEFAULT NULL;

-- CO2 emission factors by fuel type
UPDATE vehicles SET co2_per_liter = 2.68 WHERE fuel_type = 'diesel';
UPDATE vehicles SET co2_per_liter = 2.31 WHERE fuel_type = 'petrol';
UPDATE vehicles SET co2_per_liter = 1.85 WHERE fuel_type = 'cng'; -- kg CO2 per kg CNG
UPDATE vehicles SET co2_per_liter = 0.50 WHERE fuel_type = 'electric'; -- Indirect emissions from electricity

-- Default
UPDATE vehicles SET co2_per_liter = 2.68 WHERE co2_per_liter IS NULL;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_vehicles_mileage ON vehicles(mileage_km_per_liter);
CREATE INDEX IF NOT EXISTS idx_vehicles_fuel_type ON vehicles(fuel_type);

-- Add comment
COMMENT ON COLUMN vehicles.mileage_km_per_liter IS 'Fuel efficiency in kilometers per liter (higher is better)';
COMMENT ON COLUMN vehicles.co2_per_liter IS 'CO2 emissions in kg per liter of fuel consumed';
