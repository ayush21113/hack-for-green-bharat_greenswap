# Mileage-Based Optimization - Quick Guide

## What Changed? 🚀

Your route optimization now considers **fuel efficiency** and **emissions**, not just capacity!

## Why This Matters

### Before ❌
- Algorithm only looked at vehicle capacity
- Always selected largest vehicles (Bolero, trucks)
- Ignored fuel consumption and emissions

### After ✅
- Algorithm considers mileage (km/liter)
- Calculates actual fuel consumption
- Minimizes CO₂ emissions
- May recommend 2-3 Mopeds instead of 1 Bolero!

## Real Example

**Route**: 50 km, 150 kg UCO to collect

### Option A: 1 Bolero
- Capacity: 300 kg ✓
- Mileage: 12 km/L
- **Fuel**: 4.17 L
- **CO₂**: 11.18 kg

### Option B: 3 Mopeds
- Capacity: 3 × 50 kg = 150 kg ✓
- Mileage: 45 km/L each
- **Fuel**: 3.33 L
- **CO₂**: 8.92 kg

**Result**: 3 Mopeds save 20% emissions! 🌱

## Vehicle Mileage Reference

### Most Efficient ⭐⭐⭐
- **Moped**: 45 km/L
- **Electric**: 50 km/L equivalent

### Moderate Efficiency ⭐⭐
- **CNG vehicles**: 20 km/L
- **Intra**: 18 km/L
- **Maxima**: 15 km/L

### Lower Efficiency ⭐
- **Bolero**: 12 km/L
- **Van**: 12 km/L
- **Pickup**: 11 km/L
- **Truck**: 10 km/L

## How to Use

### 1. Setup (One-Time)
Run the database migration:
```bash
psql -U postgres -d green_lantern -f db/add_vehicle_mileage.sql
```

### 2. Optimize Routes
1. Go to **Assign Fleets** tab
2. Select warehouse
3. Select restaurants
4. Click **Get Optimized Routes**

### 3. View Results
You'll now see:
- **Total Fuel**: XX.XX liters
- **Fuel per Route**: XX.XX L
- **Mileage**: XX.X km/L per vehicle
- **CO₂ Emissions**: XX.XX kg

## What You'll See

### In Vehicle List
```
🚛 V001
Moped • 50kg • petrol
⛽ 45.0 km/L  ← NEW!
```

### In Optimization Results
```
Total Distance: 75.50 km
Fuel Consumption: 6.29 L  ← NEW!
Est. CO₂ Emissions: 16.86 kg
```

### In Route Details
```
V001
3 stops • 25.5 km
Load: 120.0 kg • Fuel: 2.13 L  ← NEW!
Mileage: 12.0 km/L • CO₂: 5.71 kg  ← NEW!
```

## Benefits

### 🌱 Environmental
- Lower CO₂ emissions
- Reduced fuel consumption
- Sustainable operations

### 💰 Cost Savings
- Less fuel = lower costs
- Right-sized vehicles
- Better resource utilization

### 📊 Better Decisions
- See actual fuel numbers
- Compare vehicle options
- Data-driven planning

## Tips

💡 **For Small Pickups**: Use Mopeds (45 km/L)
💡 **For Long Routes**: Consider CNG vehicles (20 km/L)
💡 **For Heavy Loads**: Mix efficient and capacity vehicles
💡 **Check Emissions**: Compare total CO₂ before finalizing

## Files Changed

### Database
- `db/add_vehicle_mileage.sql` - Adds mileage columns

### Backend
- `backend/main.py` - Enhanced optimization algorithm

### Frontend
- `frontend/src/components/AssignFleets.jsx` - Shows mileage data

## Quick Test

1. Open **Assign Fleets** tab
2. Select "Delhi Main Warehouse"
3. Select 3-4 nearby restaurants
4. Click **Get Optimized Routes**
5. Check if you see fuel consumption data ✓

## Troubleshooting

### No Mileage Showing?
- Run the database migration script
- Restart backend server
- Refresh frontend

### Wrong Mileage Values?
- Check vehicle type in database
- Update using Settings > Fleet Configuration
- Default values are realistic averages

## Next Steps

1. ✅ Run database migration
2. ✅ Test route optimization
3. ✅ Review fuel consumption data
4. ✅ Compare different vehicle combinations
5. ✅ Track emissions over time

---

**Remember**: The most efficient solution isn't always the biggest vehicle! 🚛 → 🛵🛵🛵
