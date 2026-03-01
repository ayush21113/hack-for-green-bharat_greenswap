-- Add Fleet Assignments table for tracking optimization history

CREATE TABLE IF NOT EXISTS fleet_assignments (
    id SERIAL PRIMARY KEY,
    assignment_name VARCHAR(255) NOT NULL,
    warehouse_id VARCHAR(20) REFERENCES warehouses(id) ON DELETE CASCADE,
    assignment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_restaurants INTEGER NOT NULL DEFAULT 0,
    total_uco_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
    total_distance_km DOUBLE PRECISION NOT NULL DEFAULT 0,
    total_co2_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
    vehicles_used INTEGER NOT NULL DEFAULT 0,
    routes_json TEXT NOT NULL DEFAULT '[]',
    restaurants_json TEXT NOT NULL DEFAULT '[]',
    status VARCHAR(20) NOT NULL DEFAULT 'planned',
    notes TEXT,
    created_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fleet_assignments_warehouse ON fleet_assignments(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_fleet_assignments_date ON fleet_assignments(assignment_date);
CREATE INDEX IF NOT EXISTS idx_fleet_assignments_status ON fleet_assignments(status);

SELECT 'Fleet assignments table created successfully' as status;
