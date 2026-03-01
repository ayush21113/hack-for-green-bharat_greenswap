# How Route Optimization Works - Complete Flow

## 🎯 Overview

Your system uses a **two-stage optimization approach**:

1. **Stage 1**: OpenRouteService (ORS) - Gets real road distances
2. **Stage 2**: Google OR-Tools - Optimizes vehicle routing

---

## 📊 Complete Optimization Flow

### Step 1: User Input (Frontend)

User selects restaurants and UCO amounts in the "Assign Fleets" tab:

```javascript
{
    "warehouse_id": "WH001",
    "pickups": [
        {"restaurant_id": "R006", "uco_amount": 45.0},
        {"restaurant_id": "R009", "uco_amount": 55.0},
        {"restaurant_id": "R013", "uco_amount": 35.0}
    ]
}
```

### Step 2: Backend Receives Request

Endpoint: `POST /api/optimize-routes`

```python
@app.post("/api/optimize-routes")
async def optimize_routes(
    warehouse_id: str = Body(...),
    pickups: List[dict] = Body(...)
):
```

### Step 3: Assign Restaurants to Warehouse

**NEW**: Restaurants are now saved to database:

```python
# Update restaurants table
UPDATE restaurants 
SET warehouse_id = 'WH001', user_id = 1
WHERE id IN ('R006', 'R009', 'R013')
```

This ensures restaurants are permanently assigned to the warehouse.

### Step 4: Fetch Coordinates

Get warehouse and restaurant locations from database:

```python
# Warehouse: WH001 (Uttam Nagar)
warehouse = {
    "id": "WH001",
    "lat": 28.625,
    "lng": 77.0441
}

# Restaurants
restaurants = [
    {"id": "R006", "lat": 28.5257, "lng": 77.0985},
    {"id": "R009", "lat": 28.5258, "lng": 77.1841},
    {"id": "R013", "lat": 28.5256, "lng": 77.0984}
]
```

### Step 5: Build Coordinate List

Create array for distance matrix calculation:

```python
coords = [
    [77.0441, 28.625],   # 0: Warehouse (lng, lat)
    [77.0985, 28.5257],  # 1: R006
    [77.1841, 28.5258],  # 2: R009
    [77.0984, 28.5256]   # 3: R013
]
```

**Note**: OpenRouteService uses `[lng, lat]` format (not `[lat, lng]`)!

---

## 🗺️ Stage 1: OpenRouteService (Real Road Distances)

### API Call

```python
ors_url = "https://api.openrouteservice.org/v2/matrix/driving-hgv"

payload = {
    "locations": coords,
    "metrics": ["distance", "duration"]
}

response = requests.post(ors_url, headers=headers, json=payload)
```

### What ORS Returns

**Distance Matrix** (in meters):
```
       WH    R006  R009  R013
WH  [  0    8500  15200  8480 ]
R006[ 8500   0    6800   120  ]
R009[15200  6800   0    6900  ]
R013[ 8480   120  6900   0    ]
```

**Duration Matrix** (in seconds):
```
       WH    R006  R009  R013
WH  [  0     720  1200   710  ]
R006[ 720    0    540    15   ]
R009[1200   540   0     550   ]
R013[ 710    15   550    0    ]
```

**Key Point**: These are **real road distances**, not straight-line distances!

---

## 🚛 Stage 2: Google OR-Tools (Vehicle Routing)

### Problem Setup

**Vehicles Available**:
```python
fleet = [
    {
        "id": "V001",
        "capacity": 500,  # kg
        "mileage": 12.0,  # km/L
        "co2_factor": 2.68  # kg CO2 per liter
    },
    {
        "id": "V002",
        "capacity": 500,
        "mileage": 12.0,
        "co2_factor": 2.68
    }
]
```

**Demands** (UCO amounts):
```python
demands = [
    0,     # Warehouse (no demand)
    45.0,  # R006
    55.0,  # R009
    35.0   # R013
]
```

### OR-Tools Routing Model

```python
# Create routing manager
manager = pywrapcp.RoutingIndexManager(
    len(coords),      # 4 locations
    len(fleet),       # 2 vehicles
    [0, 0],          # all start at warehouse (index 0)
    [0, 0]           # all end at warehouse (index 0)
)

routing = pywrapcp.RoutingModel(manager)
```

### Objective: Minimize Total Distance

```python
def distance_callback(from_index, to_index):
    from_node = manager.IndexToNode(from_index)
    to_node = manager.IndexToNode(to_index)
    return distance_matrix[from_node][to_node]

routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)
```

### Constraints

**1. Capacity Constraint**:
```python
# Each vehicle can carry max 500 kg
routing.AddDimensionWithVehicleCapacity(
    demand_callback_index,
    0,  # no slack
    [500, 500],  # vehicle capacities
    True,
    "Capacity"
)
```

**2. Time Window Constraint**:
```python
# Work hours: 8 AM to 8 PM (720 minutes)
# Service time: 10 minutes per restaurant
routing.AddDimension(
    time_callback_index,
    720,  # max waiting time
    720,  # max route duration
    False,
    "Time"
)
```

### Solve

```python
search_parameters = pywrapcp.DefaultRoutingSearchParameters()
search_parameters.first_solution_strategy = PATH_CHEAPEST_ARC
search_parameters.local_search_metaheuristic = GUIDED_LOCAL_SEARCH
search_parameters.time_limit.seconds = 30

solution = routing.SolveWithParameters(search_parameters)
```

---

## 📈 Solution Extraction

### Vehicle 1 Route

OR-Tools returns:
```
Route nodes: [0, 1, 3, 0]
Translation: Warehouse → R006 → R013 → Warehouse
```

**Distance Calculation**:
```
WH → R006: 8500m
R006 → R013: 120m
R013 → WH: 8480m
Total: 17,100m = 17.1 km
```

**Load Calculation**:
```
R006: 45 kg
R013: 35 kg
Total: 80 kg (within 500 kg capacity ✓)
```

**Fuel & Emissions**:
```
Fuel = Distance / Mileage
     = 17.1 km / 12.0 km/L
     = 1.43 liters

CO2 = Fuel × CO2 Factor
    = 1.43 L × 2.68 kg/L
    = 3.83 kg CO2
```

### Vehicle 2 Route

```
Route nodes: [0, 2, 0]
Translation: Warehouse → R009 → Warehouse

Distance: 15.2 + 15.2 = 30.4 km
Load: 55 kg
Fuel: 2.53 liters
CO2: 6.78 kg
```

---

## 💾 Save to Database

### 1. Update Routes Table

```sql
UPDATE routes 
SET polyline_json = '[[28.625, 77.0441], [28.5257, 77.0985], [28.5256, 77.0984], [28.625, 77.0441]]',
    updated_at = NOW()
WHERE vehicle_id = 'V001';
```

**Polyline Format**: `[[lat, lng], [lat, lng], ...]`

### 2. Save Fleet Assignment

```sql
INSERT INTO fleet_assignments (
    assignment_name,
    warehouse_id,
    total_restaurants,
    total_uco_kg,
    total_distance_km,
    total_co2_kg,
    vehicles_used,
    routes_json,
    restaurants_json,
    status
) VALUES (
    'Auto-saved Uttam Nagar WH - 3 restaurants',
    'WH001',
    3,
    135.0,  -- 45 + 55 + 35
    47.5,   -- 17.1 + 30.4
    10.61,  -- 3.83 + 6.78
    2,
    '[{...route1...}, {...route2...}]',
    '[{...restaurants...}]',
    'planned'
);
```

---

## 📤 Return to Frontend

```json
{
    "routes": [
        {
            "vehicle_id": "V001",
            "stops": 2,
            "distance_km": 17.1,
            "fuel_liters": 1.43,
            "co2_kg": 3.83,
            "mileage_km_per_liter": 12.0,
            "total_load_kg": 80.0,
            "polyline": [
                [28.625, 77.0441],
                [28.5257, 77.0985],
                [28.5256, 77.0984],
                [28.625, 77.0441]
            ],
            "route_nodes": [0, 1, 3, 0]
        },
        {
            "vehicle_id": "V002",
            "stops": 1,
            "distance_km": 30.4,
            "fuel_liters": 2.53,
            "co2_kg": 6.78,
            "mileage_km_per_liter": 12.0,
            "total_load_kg": 55.0,
            "polyline": [
                [28.625, 77.0441],
                [28.5258, 77.1841],
                [28.625, 77.0441]
            ],
            "route_nodes": [0, 2, 0]
        }
    ],
    "summary": {
        "total_distance_km": 47.5,
        "total_fuel_liters": 3.96,
        "total_co2_kg": 10.61,
        "vehicles_used": 2
    }
}
```

---

## 🎨 Frontend Display

### Routes Tab

Shows each route with:
- Vehicle ID
- Number of stops
- Distance (km)
- Fuel consumption (liters)
- CO2 emissions (kg)
- Polyline on map

### Live Map

Displays:
- Warehouse marker (green)
- Restaurant markers (orange)
- Route polylines (blue lines)
- Vehicle markers (if simulation running)

---

## 🔑 Key Technologies

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Distance Matrix | OpenRouteService | Real road distances |
| Route Optimization | Google OR-Tools | Vehicle routing problem |
| Constraints | OR-Tools Dimensions | Capacity, time windows |
| Search Algorithm | Guided Local Search | Find optimal solution |
| Database | PostgreSQL | Store routes & assignments |

---

## 🚀 Why This Approach?

### OpenRouteService (ORS)
- ✅ Free API (with API key)
- ✅ Real road distances (not straight-line)
- ✅ Considers road network
- ✅ Fast matrix calculation

### Google OR-Tools
- ✅ Industry-standard VRP solver
- ✅ Handles complex constraints
- ✅ Optimizes for multiple objectives
- ✅ Fast convergence (< 30 seconds)

### Combined Benefits
- ✅ Realistic distances from ORS
- ✅ Optimal routing from OR-Tools
- ✅ Considers capacity, time, fuel
- ✅ Minimizes total distance/cost

---

## 📊 Optimization Metrics

### What Gets Optimized

**Primary Objective**: Minimize total distance

**Subject to**:
- Vehicle capacity constraints (500 kg max)
- Time window constraints (8 AM - 8 PM)
- All restaurants must be visited
- All vehicles start and end at warehouse

### What Gets Calculated

- Total distance (km)
- Fuel consumption (liters) = Distance / Mileage
- CO2 emissions (kg) = Fuel × CO2 Factor
- Route duration (minutes)
- Load per vehicle (kg)

---

## ✅ Summary

**Your optimization flow**:

1. User selects restaurants → Frontend
2. POST to `/api/optimize-routes` → Backend
3. Assign restaurants to warehouse → Database
4. Fetch coordinates → Database
5. Get distance matrix → OpenRouteService API
6. Solve VRP → Google OR-Tools
7. Calculate fuel & CO2 → Backend
8. Save routes → Database
9. Return results → Frontend
10. Display on map → React + Leaflet

**Result**: Optimized routes that minimize distance while respecting capacity and time constraints, using real road distances! 🚛📍
