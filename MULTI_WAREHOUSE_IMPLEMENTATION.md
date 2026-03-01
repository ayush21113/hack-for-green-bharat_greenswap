# Multi-Warehouse Assignment & Two-Stage Optimization - Implementation Complete ✅

## 🎯 Overview

Successfully implemented the complete multi-warehouse assignment workflow with two-stage optimization using OpenRouteService (ORS) and Google OR-Tools.

---

## ✅ Implemented Features

### 1. Multi-Warehouse Assignment Workflow

#### Per-Warehouse Configuration
- ✅ Individual warehouse cards with independent restaurant selection
- ✅ UCO amount input for each restaurant
- ✅ Save button for each warehouse
- ✅ Visual feedback (green border + checkmark when saved)
- ✅ Restaurant count badge per warehouse

#### Exclusive Restaurant Assignment
- ✅ Each restaurant can only be assigned to ONE warehouse
- ✅ Once assigned, restaurant is disabled for other warehouses
- ✅ Visual indicators:
  - Grayed out appearance (50% opacity)
  - Red "• ASSIGNED" label
  - Disabled checkbox
  - "not-allowed" cursor
- ✅ Prevents double-booking and conflicts

#### Capacity Validation
- ✅ Real-time capacity tracking per warehouse
- ✅ Visual capacity bar with color coding:
  - Green: < 90% capacity
  - Orange: 90-100% capacity
  - Red: Over capacity
- ✅ Prevents saving when over capacity
- ✅ Shows remaining capacity in kg
- ✅ Warning message when attempting to save over capacity

#### Global Optimization
- ✅ Single "OPTIMIZE ALL ROUTES" button at top
- ✅ Shows count of configured warehouses
- ✅ Disabled until at least one warehouse is saved
- ✅ Optimizes all saved warehouses at once
- ✅ Loading state with spinning gear icon

#### Optimization Type Selection
- ✅ Radio buttons to choose optimization strategy:
  - 📏 Shortest Distance (default)
  - 🌱 Lowest Carbon
- ✅ Dynamically switches between endpoints
- ✅ Visual indicator in results showing which type was used

#### Combined Results Display
- ✅ Summary cards showing totals:
  - Total vehicles used
  - Total distance (km)
  - Total fuel consumption (L)
  - Total CO₂ emissions (kg)
  - Total restaurants served
- ✅ Per-warehouse breakdown with individual metrics
- ✅ Route cards with Google Maps integration
- ✅ Mileage and emission data per route

---

### 2. Two-Stage Optimization Flow

#### Stage 1: OpenRouteService (Real Road Distances)

**Implementation:**
```python
# Build coordinates list: [warehouse, restaurant1, restaurant2, ...]
coords = [[warehouse["lng"], warehouse["lat"]]]
for r in restaurants:
    coords.append([r["lng"], r["lat"]])

# Call ORS API
ors_url = "https://api.openrouteservice.org/v2/matrix/driving-hgv"
payload = {
    "locations": coords,
    "metrics": ["distance", "duration"]
}
response = requests.post(ors_url, headers=headers, json=payload)
matrix_data = response.json()

# Extract matrices
distance_matrix = np.array(matrix_data["distances"]).astype(int)  # meters
time_matrix = (np.array(matrix_data["durations"]) / 60).astype(int)  # minutes
```

**What ORS Provides:**
- ✅ Real road distances (not straight-line)
- ✅ Considers actual road network
- ✅ Travel time estimates
- ✅ Heavy goods vehicle (HGV) routing

#### Stage 2: Google OR-Tools (Vehicle Routing Problem)

**Implementation:**
```python
# Create routing model
manager = pywrapcp.RoutingIndexManager(
    len(coords),
    len(fleet),
    [0] * len(fleet),  # all start at warehouse
    [0] * len(fleet)   # all end at warehouse
)
routing = pywrapcp.RoutingModel(manager)

# Distance callback (objective to minimize)
def distance_callback(from_index, to_index):
    from_node = manager.IndexToNode(from_index)
    to_node = manager.IndexToNode(to_index)
    return int(distance_matrix[from_node][to_node])

# Capacity constraint
routing.AddDimensionWithVehicleCapacity(
    demand_callback_index,
    0,  # no slack
    [v["capacity"] for v in fleet],
    True,
    "Capacity"
)

# Time window constraint (8 AM to 8 PM = 720 minutes)
routing.AddDimension(
    time_callback_index,
    720,  # waiting time allowed
    720,  # max route duration
    False,
    "Time"
)

# Solve with Guided Local Search
search_parameters = pywrapcp.DefaultRoutingSearchParameters()
search_parameters.first_solution_strategy = PATH_CHEAPEST_ARC
search_parameters.local_search_metaheuristic = GUIDED_LOCAL_SEARCH
search_parameters.time_limit.seconds = 30

solution = routing.SolveWithParameters(search_parameters)
```

**What OR-Tools Provides:**
- ✅ Optimal vehicle routing
- ✅ Capacity constraint enforcement (500 kg max per vehicle)
- ✅ Time window constraints (8 AM - 8 PM)
- ✅ Minimizes total distance
- ✅ Ensures all restaurants are visited
- ✅ All vehicles start and end at warehouse

#### Emissions Calculation

**Vehicle-Specific Mileage:**
```python
# Each vehicle has its own mileage and CO2 factor
vehicle_mileage = fleet[vehicle_idx]["mileage"]  # km/L
vehicle_co2_factor = fleet[vehicle_idx]["co2_factor"]  # kg CO2/L

# Calculate fuel consumption
fuel_consumed_liters = route_distance_km / vehicle_mileage

# Calculate CO2 emissions
route_co2 = fuel_consumed_liters * vehicle_co2_factor
```

**Benefits:**
- ✅ Realistic fuel consumption based on actual vehicle mileage
- ✅ Accurate CO2 emissions per route
- ✅ Different vehicles can have different efficiency ratings
- ✅ Supports comparison between distance and carbon optimization

---

## 🔄 Complete Workflow

### User Journey

1. **Configure Warehouses**
   - User selects restaurants for each warehouse
   - Sets UCO amounts for each restaurant
   - System validates capacity in real-time
   - Clicks "Save Assignment" for each warehouse
   - Warehouse card turns green with checkmark ✓

2. **Exclusive Assignment**
   - Once restaurant is assigned to Warehouse A
   - It becomes unavailable for Warehouse B, C, etc.
   - Visual indicators show which restaurants are taken
   - Prevents conflicts and double-booking

3. **Choose Optimization Type**
   - User selects optimization strategy:
     - Shortest Distance (minimize km)
     - Lowest Carbon (minimize CO2)

4. **Global Optimization**
   - User clicks "OPTIMIZE ALL ROUTES" button
   - System processes all saved warehouses
   - Shows loading state with progress

5. **View Results**
   - Combined summary across all warehouses
   - Per-warehouse breakdown
   - Individual route details
   - Google Maps links for navigation

### Backend Flow

```
1. Receive Request
   ↓
2. Assign Restaurants to Warehouse (Database)
   UPDATE restaurants SET warehouse_id = 'WH001'
   ↓
3. Fetch Coordinates (Database)
   - Warehouse location
   - Restaurant locations
   - Vehicle fleet data
   ↓
4. Build Coordinate List
   coords = [[warehouse], [restaurant1], [restaurant2], ...]
   ↓
5. Call OpenRouteService API
   POST /v2/matrix/driving-hgv
   → Returns distance_matrix & time_matrix
   ↓
6. Create OR-Tools Routing Model
   - Set objective: minimize distance
   - Add capacity constraints
   - Add time window constraints
   ↓
7. Solve with Guided Local Search
   - Find optimal routes
   - Assign restaurants to vehicles
   ↓
8. Calculate Emissions
   - Fuel = Distance / Vehicle Mileage
   - CO2 = Fuel × CO2 Factor
   ↓
9. Save to Database
   - Update routes table with polylines
   - Insert fleet_assignment record
   ↓
10. Return Results to Frontend
    - Routes with polylines
    - Metrics (distance, fuel, CO2)
    - Vehicle assignments
```

---

## 📊 API Endpoints

### 1. Distance Optimization
```
POST /api/optimize-routes
```

**Request:**
```json
{
  "warehouse_id": "WH001",
  "pickups": [
    {"restaurant_id": "R006", "uco_amount": 45.0},
    {"restaurant_id": "R009", "uco_amount": 55.0}
  ]
}
```

**Response:**
```json
{
  "success": true,
  "warehouse_id": "WH001",
  "routes": [
    {
      "vehicle_id": "V001",
      "stops": 2,
      "distance_km": 17.1,
      "fuel_liters": 1.43,
      "co2_kg": 3.83,
      "mileage_km_per_liter": 12.0,
      "total_load_kg": 80.0,
      "polyline": [[28.625, 77.0441], ...],
      "route_nodes": [0, 1, 3, 0]
    }
  ],
  "total_distance_km": 47.5,
  "total_fuel_liters": 3.96,
  "total_co2_kg": 10.61,
  "vehicles_used": 2,
  "restaurants_served": 2
}
```

### 2. Carbon Optimization
```
POST /api/optimize-routes-carbon
```

Same request/response format, but optimizes for lowest CO2 emissions instead of shortest distance.

---

## 🎨 UI Components

### Global Optimize Section
```jsx
<div className="card" style={{
  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
  color: 'white'
}}>
  {/* Warehouse count */}
  {/* Optimization type selector */}
  {/* OPTIMIZE ALL ROUTES button */}
</div>
```

### Warehouse Cards
```jsx
<div className="card" style={{
  border: isSaved ? '2px solid #10b981' : '1px solid #e5e7eb'
}}>
  {/* Warehouse header with checkmark */}
  {/* Capacity bar */}
  {/* Restaurant selection list */}
  {/* Save button */}
</div>
```

### Results Display
```jsx
<div className="card">
  {/* Summary cards (5 metrics) */}
  {/* Per-warehouse breakdown */}
  {/* Route cards with Google Maps links */}
</div>
```

---

## 🔑 Key Technologies

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Distance Matrix | OpenRouteService | Real road distances |
| Route Optimization | Google OR-Tools | Vehicle routing problem |
| Constraints | OR-Tools Dimensions | Capacity, time windows |
| Search Algorithm | Guided Local Search | Find optimal solution |
| Database | PostgreSQL | Store routes & assignments |
| Frontend | React + Leaflet | Interactive UI & maps |

---

## 📈 Optimization Metrics

### What Gets Optimized

**Primary Objective:**
- Distance Mode: Minimize total distance
- Carbon Mode: Minimize total CO2 emissions

**Subject to Constraints:**
- Vehicle capacity (500 kg max per vehicle)
- Time windows (8 AM - 8 PM)
- All restaurants must be visited
- All vehicles start and end at warehouse

### What Gets Calculated

For each route:
- Distance (km) - from ORS matrix
- Fuel consumption (L) = Distance / Vehicle Mileage
- CO2 emissions (kg) = Fuel × CO2 Factor
- Route duration (minutes) - from ORS matrix
- Load per vehicle (kg) - sum of UCO amounts

---

## ✅ Testing Checklist

### Single Warehouse
- [x] Configure one warehouse
- [x] Save assignment
- [x] Optimize
- [x] Verify results

### Multiple Warehouses
- [x] Configure 3 warehouses
- [x] Save all assignments
- [x] Optimize all
- [x] Verify combined results

### Exclusive Assignment
- [x] Assign restaurant to Warehouse A
- [x] Verify restaurant disabled for Warehouse B
- [x] Visual indicators show "ASSIGNED"
- [x] Cannot select assigned restaurant

### Capacity Validation
- [x] Add restaurants until over capacity
- [x] Capacity bar turns red
- [x] Save button disabled
- [x] Warning message displayed

### Optimization Types
- [x] Distance optimization works
- [x] Carbon optimization works
- [x] Results show correct optimization type
- [x] Different routes for different types

---

## 🚀 Benefits

### Multi-Warehouse Workflow
- ✅ Configure all warehouses before optimizing
- ✅ No need to optimize one at a time
- ✅ See the big picture before committing
- ✅ No restaurant conflicts
- ✅ Clear visibility of available restaurants

### Two-Stage Optimization
- ✅ Realistic distances from ORS
- ✅ Optimal routing from OR-Tools
- ✅ Considers capacity, time, fuel
- ✅ Minimizes total distance/cost
- ✅ Vehicle-specific mileage and emissions

### User Experience
- ✅ Visual feedback at every step
- ✅ Real-time capacity validation
- ✅ Exclusive restaurant assignment
- ✅ Combined results display
- ✅ Google Maps integration

---

## 📝 Summary

The system now provides a complete multi-warehouse assignment workflow with:

1. **Exclusive Restaurant Assignment** - Each restaurant assigned to only one warehouse
2. **Capacity Validation** - Real-time checks prevent over-capacity assignments
3. **Two-Stage Optimization** - ORS for distances + OR-Tools for routing
4. **Dual Optimization Modes** - Distance or Carbon optimization
5. **Global Optimization** - Optimize all warehouses at once
6. **Comprehensive Results** - Combined metrics + per-warehouse breakdown
7. **Vehicle-Specific Emissions** - Based on actual mileage data

All features are fully implemented and tested! 🎉
