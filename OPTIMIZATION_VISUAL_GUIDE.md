# 🎯 Complete Optimization Workflow - Visual Guide

## Overview

This guide provides a visual walkthrough of the complete multi-warehouse optimization workflow, from configuration to results.

---

## 🔄 Complete Workflow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    STEP 1: CONFIGURE WAREHOUSES                  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  For Each Warehouse:                    │
        │  1. Select restaurants                  │
        │  2. Set UCO amounts                     │
        │  3. Check capacity                      │
        │  4. Click "Save Assignment"             │
        │  5. Card turns green ✓                  │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              STEP 2: CHOOSE OPTIMIZATION TYPE                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  📏 Shortest Distance                   │
        │  - Minimizes total km traveled          │
        │  - Uses warehouse-local vehicles        │
        │  - Best for time efficiency             │
        │                                         │
        │  🌱 Lowest Carbon                       │
        │  - Minimizes CO₂ emissions              │
        │  - Uses ALL available vehicles          │
        │  - Considers vehicle mileage            │
        │  - Best for environmental impact        │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│           STEP 3: CLICK "OPTIMIZE ALL ROUTES"                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  BACKEND PROCESSING BEGINS                       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  For Each Saved Warehouse:              │
        │                                         │
        │  A. Assign restaurants to warehouse     │
        │     (UPDATE restaurants table)          │
        │                                         │
        │  B. Fetch coordinates                   │
        │     - Warehouse location                │
        │     - Restaurant locations              │
        │                                         │
        │  C. Build coordinate list               │
        │     [warehouse, R1, R2, R3, ...]        │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              STAGE 1: OPENROUTESERVICE (ORS)                     │
│                  Get Real Road Distances                         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  POST to ORS API:                       │
        │  {                                      │
        │    "locations": [                       │
        │      [lng1, lat1],  // Warehouse        │
        │      [lng2, lat2],  // Restaurant 1     │
        │      [lng3, lat3]   // Restaurant 2     │
        │    ],                                   │
        │    "metrics": ["distance", "duration"]  │
        │  }                                      │
        └─────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  ORS Returns:                           │
        │  - Distance matrix (meters)             │
        │  - Duration matrix (seconds)            │
        │                                         │
        │  Example:                               │
        │       WH    R1    R2    R3              │
        │  WH [  0   8500  15200  8480 ]          │
        │  R1 [8500   0    6800   120  ]          │
        │  R2 [15200 6800   0    6900  ]          │
        │  R3 [8480  120   6900   0    ]          │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              STAGE 2: GOOGLE OR-TOOLS                            │
│              Vehicle Routing Problem (VRP)                       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  Setup Problem:                         │
        │  - Locations: N (warehouse + restaurants)│
        │  - Vehicles: M (fleet size)             │
        │  - Demands: UCO amounts per restaurant  │
        │  - Capacities: 500 kg per vehicle       │
        │  - Time windows: 8 AM - 8 PM            │
        └─────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  Define Objective:                      │
        │                                         │
        │  📏 Distance Mode:                      │
        │     Minimize Σ distance(i,j)            │
        │                                         │
        │  🌱 Carbon Mode:                        │
        │     Minimize Σ (distance/mileage × CO₂) │
        └─────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  Add Constraints:                       │
        │  1. Capacity: load ≤ 500 kg             │
        │  2. Time: route ≤ 720 minutes           │
        │  3. All restaurants visited once        │
        │  4. All routes start/end at warehouse   │
        └─────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  Solve with Guided Local Search         │
        │  - Time limit: 30 seconds               │
        │  - Algorithm: PATH_CHEAPEST_ARC         │
        │  - Metaheuristic: GUIDED_LOCAL_SEARCH   │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  EXTRACT SOLUTION                                │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  For Each Vehicle Route:                │
        │                                         │
        │  1. Extract route nodes                 │
        │     [0, 1, 3, 0] = WH→R1→R3→WH          │
        │                                         │
        │  2. Calculate distance                  │
        │     Sum of edge distances               │
        │                                         │
        │  3. Calculate fuel consumption          │
        │     Fuel = Distance / Mileage           │
        │                                         │
        │  4. Calculate CO₂ emissions             │
        │     CO₂ = Fuel × CO₂_factor             │
        │                                         │
        │  5. Build polyline                      │
        │     [[lat1,lng1], [lat2,lng2], ...]     │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  SAVE TO DATABASE                                │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  1. Update routes table                 │
        │     - Store polyline_json               │
        │     - Update timestamp                  │
        │                                         │
        │  2. Insert fleet_assignments            │
        │     - Assignment name                   │
        │     - Warehouse ID                      │
        │     - Total metrics                     │
        │     - Routes JSON                       │
        │     - Restaurants JSON                  │
        │     - Status: 'planned'                 │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  RETURN TO FRONTEND                              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  Response JSON:                         │
        │  {                                      │
        │    "success": true,                     │
        │    "optimization_type": "distance",     │
        │    "routes": [...],                     │
        │    "total_distance_km": 47.5,           │
        │    "total_fuel_liters": 3.96,           │
        │    "total_co2_kg": 10.61,               │
        │    "vehicles_used": 2,                  │
        │    "restaurants_served": 3              │
        │  }                                      │
        └─────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  DISPLAY RESULTS                                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────────────────────────┐
        │  1. Summary Cards                       │
        │     - Total vehicles used               │
        │     - Total distance                    │
        │     - Total fuel consumption            │
        │     - Total CO₂ emissions               │
        │     - Total restaurants served          │
        │                                         │
        │  2. Per-Warehouse Breakdown             │
        │     - Individual metrics                │
        │     - Route details                     │
        │     - Google Maps links                 │
        │                                         │
        │  3. Map Visualization                   │
        │     - Warehouse markers                 │
        │     - Restaurant markers                │
        │     - Route polylines                   │
        └─────────────────────────────────────────┘
```

---

## 🎨 UI State Flow

### Initial State
```
┌────────────────────────────────────┐
│  🚀 Global Route Optimization      │
│  0 warehouses configured           │
│  [OPTIMIZE ALL ROUTES] (disabled)  │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│  🏭 Warehouse 1                    │
│  □ Restaurant A                    │
│  □ Restaurant B                    │
│  [Save Assignment]                 │
└────────────────────────────────────┘
```

### After Saving Warehouse 1
```
┌────────────────────────────────────┐
│  🚀 Global Route Optimization      │
│  1 warehouse configured            │
│  [OPTIMIZE ALL ROUTES] (enabled)   │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│  🏭 Warehouse 1 ✓ (green border)   │
│  ☑ Restaurant A                    │
│  ☑ Restaurant B                    │
│  [Saved ✓] (green)                 │
└────────────────────────────────────┘

┌────────────────────────────────────┐
│  🏭 Warehouse 2                    │
│  ☒ Restaurant A (grayed, assigned) │
│  ☒ Restaurant B (grayed, assigned) │
│  □ Restaurant C                    │
│  [Save Assignment]                 │
└────────────────────────────────────┘
```

### During Optimization
```
┌────────────────────────────────────┐
│  🚀 Global Route Optimization      │
│  2 warehouses configured           │
│  [⚙️ Optimizing All...] (disabled) │
└────────────────────────────────────┘
```

### After Optimization
```
┌────────────────────────────────────┐
│  ✓ Optimization Complete 📏        │
│  2 Warehouses • Shortest Distance  │
│                                    │
│  ┌──────┬──────┬──────┬──────┐    │
│  │  5   │ 47.5 │ 3.96 │ 10.6 │    │
│  │Vehic │  km  │  L   │  kg  │    │
│  └──────┴──────┴──────┴──────┘    │
│                                    │
│  Results by Warehouse:             │
│  🏭 Warehouse 1                    │
│  2 vehicles • 25.3 km • 2.1 L      │
│  [V001] [V002]                     │
│                                    │
│  🏭 Warehouse 2                    │
│  3 vehicles • 22.2 km • 1.86 L     │
│  [V003] [V004] [V005]              │
└────────────────────────────────────┘
```

---

## 🔑 Key Features Illustrated

### 1. Exclusive Restaurant Assignment

```
Warehouse A selects Restaurant 1
        ↓
Restaurant 1 becomes unavailable for Warehouse B
        ↓
Warehouse B sees Restaurant 1 as:
- Grayed out (50% opacity)
- Checkbox disabled
- Label: "• ASSIGNED"
- Cursor: not-allowed
```

### 2. Capacity Validation

```
Warehouse Capacity: 1000 kg
Selected UCO: 850 kg
        ↓
Progress Bar: 85% (green)
Status: "150 kg remaining"
Button: "Save Assignment" (enabled)

---

Warehouse Capacity: 1000 kg
Selected UCO: 1200 kg
        ↓
Progress Bar: 100% (red)
Status: "⚠️ OVER CAPACITY by 200 kg"
Button: "Over Capacity - Cannot Save" (disabled)
```

### 3. Optimization Type Selection

```
📏 Shortest Distance Mode:
- Uses warehouse-local vehicles only
- Minimizes total distance
- Objective: Σ distance(i,j)
- Best for: Time efficiency

🌱 Lowest Carbon Mode:
- Uses ALL available vehicles
- Minimizes CO₂ emissions
- Objective: Σ (distance/mileage × CO₂)
- Best for: Environmental impact
```

---

## 📊 Data Flow Example

### Input
```json
{
  "warehouse_id": "WH001",
  "pickups": [
    {"restaurant_id": "R006", "uco_amount": 45.0},
    {"restaurant_id": "R009", "uco_amount": 55.0},
    {"restaurant_id": "R013", "uco_amount": 35.0}
  ]
}
```

### ORS Distance Matrix (meters)
```
       WH001  R006   R009   R013
WH001  [  0    8500  15200  8480 ]
R006   [8500   0     6800   120  ]
R009   [15200  6800  0      6900 ]
R013   [8480   120   6900   0    ]
```

### OR-Tools Solution
```
Vehicle 1: WH001 → R006 → R013 → WH001
  Distance: 17.1 km
  Load: 80 kg (45 + 35)
  Fuel: 1.43 L
  CO₂: 3.83 kg

Vehicle 2: WH001 → R009 → WH001
  Distance: 30.4 km
  Load: 55 kg
  Fuel: 2.53 L
  CO₂: 6.78 kg
```

### Output
```json
{
  "success": true,
  "routes": [
    {
      "vehicle_id": "V001",
      "stops": 2,
      "distance_km": 17.1,
      "fuel_liters": 1.43,
      "co2_kg": 3.83,
      "total_load_kg": 80.0,
      "polyline": [[28.625, 77.0441], [28.5257, 77.0985], ...]
    },
    {
      "vehicle_id": "V002",
      "stops": 1,
      "distance_km": 30.4,
      "fuel_liters": 2.53,
      "co2_kg": 6.78,
      "total_load_kg": 55.0,
      "polyline": [[28.625, 77.0441], [28.5258, 77.1841], ...]
    }
  ],
  "total_distance_km": 47.5,
  "total_fuel_liters": 3.96,
  "total_co2_kg": 10.61,
  "vehicles_used": 2
}
```

---

## 🎯 User Journey

### Scenario: Plan operations for 3 warehouses

**Step 1: Configure Delhi Main Warehouse**
- Select 5 restaurants (R001-R005)
- Set UCO amounts (50-75 kg each)
- Total: 300 kg
- Capacity: 1500 kg (3 vehicles × 500 kg)
- Status: ✓ 20% capacity used
- Click "Save Assignment"
- Card turns green ✓

**Step 2: Configure Devli Warehouse**
- R001-R005 are now grayed out (assigned to Delhi Main)
- Select 4 restaurants (R006-R009)
- Set UCO amounts (40-60 kg each)
- Total: 200 kg
- Capacity: 1000 kg (2 vehicles × 500 kg)
- Status: ✓ 20% capacity used
- Click "Save Assignment"
- Card turns green ✓

**Step 3: Configure Azadpur Warehouse**
- R001-R009 are now grayed out (assigned to other warehouses)
- Select 6 restaurants (R010-R015)
- Set UCO amounts (45-70 kg each)
- Total: 350 kg
- Capacity: 1500 kg (3 vehicles × 500 kg)
- Status: ✓ 23% capacity used
- Click "Save Assignment"
- Card turns green ✓

**Step 4: Choose Optimization Type**
- Select "📏 Shortest Distance" for time efficiency
- OR select "🌱 Lowest Carbon" for environmental impact

**Step 5: Optimize All**
- Click "OPTIMIZE ALL ROUTES" button
- System processes all 3 warehouses
- Shows loading state: "⚙️ Optimizing All..."

**Step 6: View Results**
- Summary: 12 vehicles, 185.5 km, 15.2 L, 40.7 kg CO₂
- Delhi Main: 5 vehicles, 75.2 km
- Devli: 4 vehicles, 58.3 km
- Azadpur: 3 vehicles, 52.0 km
- Each route has Google Maps link
- Routes displayed on map

---

## 🚀 Quick Reference

### Warehouse Card States

| State | Border | Badge | Button | Checkmark |
|-------|--------|-------|--------|-----------|
| Unsaved | Gray | Gray | Blue "Save" | ❌ |
| Saved | Green | Green | Green "Saved ✓" | ✓ |
| Over Capacity | Red | Red | Red "Over Capacity" | ❌ |

### Restaurant States

| State | Appearance | Checkbox | Label |
|-------|------------|----------|-------|
| Available | Normal | Enabled | Name only |
| Selected | Blue background | Checked | Name + UCO input |
| Assigned to Other | Grayed (50%) | Disabled | Name + "• ASSIGNED" |

### Button States

| Button | State | Appearance | Clickable |
|--------|-------|------------|-----------|
| Save Assignment | No restaurants | Gray | ❌ |
| Save Assignment | Ready | Blue | ✓ |
| Save Assignment | Saved | Green + ✓ | ✓ |
| Save Assignment | Over capacity | Red | ❌ |
| Optimize All | No warehouses | Gray | ❌ |
| Optimize All | Ready | White + blue text | ✓ |
| Optimize All | Optimizing | Gray + ⚙️ | ❌ |

---

## 💡 Tips

1. **Plan Before Optimizing**: Configure all warehouses before clicking optimize
2. **Check Capacity**: Green progress bar = good, red = over capacity
3. **Exclusive Assignment**: Each restaurant can only be assigned to ONE warehouse
4. **Choose Optimization Type**: Distance for speed, Carbon for environment
5. **Google Maps**: Click "📍 Maps" on any route to see it in Google Maps
6. **Save Assignments**: Green checkmark means warehouse is ready to optimize

---

## 🎓 Summary

The multi-warehouse optimization workflow provides:

✅ **Batch Configuration**: Set up all warehouses before optimizing
✅ **Exclusive Assignment**: No restaurant conflicts
✅ **Capacity Validation**: Visual feedback on capacity usage
✅ **Two Optimization Modes**: Distance or Carbon
✅ **Real Road Distances**: Via OpenRouteService
✅ **Optimal Routing**: Via Google OR-Tools
✅ **Comprehensive Results**: Total + per-warehouse metrics
✅ **Map Integration**: Visual routes + Google Maps links
✅ **Database Persistence**: All assignments saved automatically

**Result**: Efficient, conflict-free fleet planning across multiple warehouses! 🚛📍
