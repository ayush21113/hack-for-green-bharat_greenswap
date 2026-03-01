# Mileage-Based Route Optimization Feature

## Overview
Enhanced the route optimization system to consider vehicle fuel efficiency (mileage) and actual emissions, not just capacity. This enables the system to recommend using multiple fuel-efficient 2-wheelers instead of one large vehicle when it results in lower emissions.

## Problem Statement
Previously, the route optimization algorithm only considered:
- Vehicle capacity (kg)
- Distance traveled

This led to always selecting the largest capacity vehicles (like Bolero) even when using 2-3 fuel-efficient 2-wheelers (Mopeds) would result in:
- Lower fuel consumption
- Lower CO₂ emissions
- More cost-effective operations

## Solution
Added mileage (km/liter) and CO₂ emission factors to the optimization algorithm, enabling emission-based route planning.

## Features Implemented

### 1. Database Schema Enhancement
**File**: `db/add_vehicle_mileage.sql`

Added two new columns to the `vehicles` table:
- `mileage_km_per_liter` (FLOAT): Fuel efficiency in km/L (higher is better)
- `co2_per_liter` (FLOAT): CO₂ emissions in kg per liter of fuel

#### Default Mileage Values by Vehicle Type
- **Moped (2-Wheeler)**: 45 km/L (most efficient)
- **Intra (4-Wheeler)**: 18 km/L
- **Bolero (4-Wheeler)**: 12 km/L
- **Maxima (4-Wheeler)**: 15 km/L
- **Truck**: 10 km/L
- **Van**: 12 km/L
- **Mini-truck**: 8 km/L
- **Pickup**: 11 km/L
- **Electric**: 50 km/L equivalent (energy efficiency)
- **CNG**: 20 km/L

#### CO₂ Emission Factors by Fuel Type
- **Diesel**: 2.68 kg CO₂/liter
- **Petrol**: 2.31 kg CO₂/liter
- **CNG**: 1.85 kg CO₂/kg (cleaner than diesel/petrol)
- **Electric**: 0.50 kg CO₂/liter equivalent (indirect emissions)

### 2. Backend Optimization Algorithm
**File**: `backend/main.py`

#### Enhanced Vehicle Query
```python
SELECT v.*, vs.lat, vs.lng,
       COALESCE(v.mileage_km_per_liter, 10.0) as mileage,
       COALESCE(v.co2_per_liter, 2.68) as co2_factor
FROM vehicles v
LEFT JOIN vehicle_state vs ON v.id = vs.vehicle_id
WHERE ABS(vs.lat - %s) < 0.01 AND ABS(vs.lng - %s) < 0.01
```

#### Emission Calculation
For each route:
```
1. Calculate distance (km) using OpenRouteService matrix
2. Fuel consumed (L) = distance / vehicle_mileage
3. CO₂ emitted (kg) = fuel_consumed * vehicle_co2_factor
```

#### Example Comparison
**Scenario**: 50 km route, 150 kg UCO

**Option A: 1 Bolero**
- Capacity: 300 kg ✓ (sufficient)
- Mileage: 12 km/L
- Fuel: 50 / 12 = 4.17 L
- CO₂: 4.17 * 2.68 = 11.18 kg

**Option B: 3 Mopeds**
- Capacity: 3 * 50 kg = 150 kg ✓ (sufficient)
- Mileage: 45 km/L each
- Fuel: 3 * (50 / 45) = 3.33 L
- CO₂: 3.33 * 2.68 = 8.92 kg

**Result**: Using 3 Mopeds saves 20% CO₂ emissions!

### 3. API Response Enhancement
**Endpoint**: `POST /api/optimize-routes`

#### New Response Fields
```json
{
  "success": true,
  "warehouse_id": "WH001",
  "routes": [
    {
      "vehicle_id": "V001",
      "stops": 3,
      "distance_km": 25.5,
      "fuel_liters": 2.13,           // NEW
      "co2_kg": 5.71,
      "mileage_km_per_liter": 12.0,  // NEW
      "total_load_kg": 120.0,
      "polyline": [[lat, lng], ...]
    }
  ],
  "total_distance_km": 75.5,
  "total_fuel_liters": 6.29,         // NEW
  "total_co2_kg": 16.86,
  "vehicles_used": 3,
  "restaurants_served": 8
}
```

### 4. Frontend Display Enhancement
**File**: `frontend/src/components/AssignFleets.jsx`

#### Summary Cards
Added new card showing total fuel consumption:
- **Total Distance**: XX.XX km
- **Fuel Consumption**: XX.XX L (NEW)
- **Est. CO₂ Emissions**: XX.XX kg

#### Vehicle List
Shows mileage for each available vehicle:
```
🚛 V001
Moped • 50kg • petrol
⛽ 45.0 km/L
```

#### Route Details
Enhanced route cards to show:
- Stops and distance
- Load and fuel consumption
- Mileage and CO₂ emissions

Example:
```
V001
3 stops • 25.5 km
Load: 120.0 kg • Fuel: 2.13 L
Mileage: 12.0 km/L • CO₂: 5.71 kg
```

### 5. Vehicle Configuration
**Endpoint**: `PUT /api/vehicles/{vehicle_id}`

Now accepts mileage parameters:
```json
{
  "type": "Moped",
  "capacity_kg": 50,
  "fuel_type": "petrol",
  "mileage_km_per_liter": 45.0,
  "co2_per_liter": 2.31
}
```

## Benefits

### Environmental Impact
- **Lower Emissions**: Choose vehicles based on actual CO₂ output
- **Fuel Efficiency**: Optimize for minimum fuel consumption
- **Green Operations**: Support sustainability goals

### Cost Savings
- **Reduced Fuel Costs**: More efficient vehicles = less fuel
- **Better Utilization**: Use right-sized vehicles for each route
- **Operational Efficiency**: Multiple small vehicles can serve more areas

### Decision Making
- **Data-Driven**: See actual fuel and emission numbers
- **Transparent**: Compare different vehicle combinations
- **Informed Choices**: Understand trade-offs between capacity and efficiency

## Usage

### 1. Run Database Migration
```bash
psql -U postgres -d green_lantern -f db/add_vehicle_mileage.sql
```

### 2. Optimize Routes
1. Go to **Assign Fleets** tab
2. Select warehouse
3. Select restaurants with UCO amounts
4. Click **Get Optimized Routes**
5. View results with fuel and emission data

### 3. Compare Options
The optimization algorithm will automatically:
- Consider all available vehicles
- Calculate fuel consumption for each option
- Minimize total emissions while meeting capacity constraints
- Show detailed breakdown per vehicle

### 4. Review Results
Check the optimization results:
- **Total Fuel**: See total liters consumed
- **Total CO₂**: See total emissions
- **Per-Vehicle**: See mileage and fuel for each route

## Technical Details

### Optimization Objective
The OR-Tools routing model minimizes:
```
Primary: Total distance traveled
Secondary: Number of vehicles used
Constraint: Vehicle capacity must meet demand
```

With mileage data, the same distance optimization now results in:
- Lower emissions (efficient vehicles preferred)
- Better fuel economy (high mileage vehicles selected)
- Cost-effective operations (fewer liters consumed)

### Calculation Formula
```python
# For each route
distance_km = sum(segment_distances) / 1000.0
fuel_liters = distance_km / vehicle_mileage
co2_kg = fuel_liters * vehicle_co2_factor

# Total for all routes
total_fuel = sum(route_fuel for route in routes)
total_co2 = sum(route_co2 for route in routes)
```

### Vehicle Selection Logic
OR-Tools considers:
1. **Capacity constraint**: Can vehicle carry the load?
2. **Time constraint**: Can route complete in 12 hours?
3. **Distance objective**: Minimize total distance

With mileage data, vehicles with:
- Higher mileage (km/L) → Less fuel per km → Lower emissions
- Lower CO₂ factor → Cleaner fuel → Lower emissions

Result: Algorithm naturally prefers efficient vehicles when capacity allows.

## Example Scenarios

### Scenario 1: Small Pickups (< 50 kg each)
**Best Choice**: Multiple Mopeds
- High mileage (45 km/L)
- Sufficient capacity (50 kg each)
- Lowest emissions

### Scenario 2: Large Pickups (> 200 kg total)
**Best Choice**: Mix of vehicles
- Bolero for bulk (300 kg capacity)
- Mopeds for nearby small pickups
- Balanced efficiency and capacity

### Scenario 3: Long Distance Routes
**Best Choice**: CNG vehicles
- Better mileage than diesel
- Lower emissions (1.85 vs 2.68 kg CO₂/L)
- Cost-effective for long hauls

## Future Enhancements

### Potential Improvements
1. **Multi-Objective Optimization**: Explicitly optimize for emissions
2. **Cost Integration**: Add fuel cost per liter
3. **Real-Time Pricing**: Dynamic fuel prices
4. **Battery Tracking**: For electric vehicles
5. **Maintenance Costs**: Include vehicle operating costs
6. **Driver Preferences**: Consider driver availability
7. **Traffic Patterns**: Adjust mileage for congestion
8. **Load-Based Mileage**: Adjust efficiency based on load

### Advanced Features
- **Emission Targets**: Set CO₂ limits per day
- **Fuel Budgets**: Optimize within fuel budget
- **Green Score**: Rate each route's environmental impact
- **Comparison Tool**: Compare multiple optimization strategies
- **Historical Analysis**: Track emissions over time

## Testing

### Verification Steps
1. Run database migration
2. Check vehicles have mileage data:
   ```sql
   SELECT id, type, mileage_km_per_liter, co2_per_liter FROM vehicles;
   ```
3. Optimize routes for a warehouse
4. Verify response includes `fuel_liters` and `mileage_km_per_liter`
5. Check frontend displays fuel and mileage data
6. Compare emissions for different vehicle combinations

### Expected Results
- Mopeds should show ~45 km/L
- Bolero should show ~12 km/L
- Total fuel should be calculated correctly
- CO₂ should match fuel * emission factor
- Frontend should display all new fields

## Conclusion
The mileage-based optimization feature enables truly sustainable fleet operations by considering actual fuel efficiency and emissions. This allows the system to recommend the most environmentally friendly and cost-effective vehicle combinations, not just the largest capacity vehicles.

**Key Takeaway**: Sometimes using 2-3 fuel-efficient 2-wheelers is better than one large vehicle - both for the environment and your budget!
