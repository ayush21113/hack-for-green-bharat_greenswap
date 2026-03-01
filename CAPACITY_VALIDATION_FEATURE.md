# Capacity Validation Feature

## Overview
Added real-time capacity validation to prevent warehouses from assigning more UCO than their fleet can handle. The system now shows capacity usage and prevents saving over-capacity assignments.

## Key Features

### 1. Real-Time Capacity Tracking
- Shows total fleet capacity for each warehouse
- Displays current UCO assigned
- Calculates remaining capacity
- Updates in real-time as you add/remove restaurants

### 2. Visual Capacity Indicator
- **Progress Bar**: Shows capacity usage percentage
- **Color Coding**:
  - Green: 0-90% capacity (safe)
  - Orange: 90-100% capacity (warning)
  - Red: Over 100% capacity (error)

### 3. Capacity Information Display
```
Fleet: 6 vehicles • 300 kg capacity

CAPACITY
150.0 / 300 kg

[████████░░░░░░░░] 50% used
150.0 kg remaining
```

### 4. Over-Capacity Prevention
- **Cannot Save**: Save button disabled when over capacity
- **Visual Warning**: Red border and warning icon
- **Clear Message**: Shows exactly how much over capacity
- **Alert Dialog**: Explains the issue when trying to save

## Visual States

### Normal State (Under Capacity)
- Gray border
- Green progress bar
- Blue "Save Assignment" button
- Shows remaining capacity

### Warning State (90-100% Capacity)
- Gray border
- Orange progress bar
- Blue "Save Assignment" button (still enabled)
- Shows remaining capacity

### Error State (Over Capacity)
- **Red border** around card
- **Red progress bar**
- **Red disabled button** with "⚠️ Over Capacity - Cannot Save"
- **Warning icon** (⚠️) next to warehouse name
- Shows "OVER CAPACITY by X kg"

## Example Scenarios

### Scenario 1: Within Capacity ✅
```
Delhi Main Warehouse
Fleet: 6 vehicles • 300 kg capacity

CAPACITY: 180.0 / 300 kg
[████████████░░░░] 60% used
120.0 kg remaining

Restaurants:
☑ Spice Route (50 kg)
☑ Delhi Darbar (60 kg)
☑ Tandoori Nights (70 kg)

[💾 Save Assignment] ← Enabled
```

### Scenario 2: Near Capacity ⚠️
```
Delhi Main Warehouse
Fleet: 6 vehicles • 300 kg capacity

CAPACITY: 285.0 / 300 kg
[██████████████░░] 95% used
15.0 kg remaining

Restaurants:
☑ Spice Route (75 kg)
☑ Delhi Darbar (80 kg)
☑ Tandoori Nights (70 kg)
☑ Green Leaf (60 kg)

[💾 Save Assignment] ← Still enabled (warning color)
```

### Scenario 3: Over Capacity ❌
```
Delhi Main Warehouse ⚠️
Fleet: 6 vehicles • 300 kg capacity

CAPACITY: 350.0 / 300 kg
[████████████████] 116.7% used
⚠️ OVER CAPACITY by 50.0 kg

Restaurants:
☑ Spice Route (75 kg)
☑ Delhi Darbar (80 kg)
☑ Tandoori Nights (70 kg)
☑ Green Leaf (60 kg)
☑ Royal Kitchen (65 kg)

[⚠️ Over Capacity - Cannot Save] ← Disabled
```

## How It Works

### Capacity Calculation
```javascript
// Get all vehicles at this warehouse
warehouseVehicles = vehicles.filter(v => 
    Math.abs(v.lat - warehouse.lat) < 0.01 && 
    Math.abs(v.lng - warehouse.lng) < 0.01
)

// Calculate total capacity
totalCapacity = sum(vehicle.capacity_kg for each vehicle)

// Calculate used capacity
capacityUsed = sum(uco_amount for each assigned restaurant)

// Calculate remaining
capacityRemaining = totalCapacity - capacityUsed

// Calculate percentage
capacityPercent = (capacityUsed / totalCapacity) * 100

// Check if over capacity
isOverCapacity = capacityUsed > totalCapacity
```

### Validation Rules
1. ✅ Can assign restaurants if total UCO ≤ capacity
2. ⚠️ Warning shown when 90-100% capacity
3. ❌ Cannot save when total UCO > capacity
4. ❌ Save button disabled when over capacity
5. ❌ Alert shown if trying to save over capacity

## User Actions

### To Stay Within Capacity
1. **Check capacity bar** before adding restaurants
2. **Monitor remaining capacity** as you add
3. **Adjust UCO amounts** if getting close
4. **Remove restaurants** if over capacity

### If Over Capacity
You have 3 options:
1. **Reduce UCO amounts** for some restaurants
2. **Remove some restaurants** from assignment
3. **Add more vehicles** to warehouse (in Settings)

### Example Fix
```
Problem: 350 kg assigned, 300 kg capacity (50 kg over)

Solution 1: Reduce amounts
- Spice Route: 75 kg → 60 kg (-15 kg)
- Delhi Darbar: 80 kg → 70 kg (-10 kg)
- Royal Kitchen: 65 kg → 40 kg (-25 kg)
Total reduction: 50 kg ✓

Solution 2: Remove restaurant
- Remove Royal Kitchen (65 kg)
- Add 15 kg to other restaurants if needed
Total: 285 kg ✓

Solution 3: Add vehicles
- Go to Settings → Fleet Configuration
- Add 1 more vehicle (50 kg capacity)
- New total: 350 kg capacity ✓
```

## Benefits

### Prevents Operational Errors
- ✅ No over-assignment of UCO
- ✅ Ensures fleet can handle the load
- ✅ Realistic planning

### Better Planning
- ✅ See capacity limits upfront
- ✅ Know when to add vehicles
- ✅ Optimize resource allocation

### Clear Feedback
- ✅ Real-time capacity updates
- ✅ Visual progress bar
- ✅ Exact numbers shown
- ✅ Clear error messages

## Technical Details

### Fleet Capacity by Vehicle Type
Based on `complete_fleet_data.sql`:
- **Moped**: 50 kg
- **Intra**: 200 kg
- **Bolero**: 300 kg
- **Maxima**: 250 kg

### Example Warehouse Capacities
```
Delhi Main Warehouse:
- 4 Mopeds: 4 × 50 = 200 kg
- 1 Intra: 1 × 200 = 200 kg
- 1 Bolero: 1 × 300 = 300 kg
Total: 700 kg

Devli Warehouse:
- 6 Mopeds: 6 × 50 = 300 kg
Total: 300 kg

Azadpur Warehouse:
- 6 Mopeds: 6 × 50 = 300 kg
Total: 300 kg
```

### Color Thresholds
```javascript
if (capacityPercent > 100) {
    color = 'red'    // Over capacity
    status = 'error'
} else if (capacityPercent > 90) {
    color = 'orange' // Warning
    status = 'warning'
} else {
    color = 'green'  // Safe
    status = 'ok'
}
```

## UI Components

### Capacity Info Box
```
Fleet: X vehicles • Y kg capacity
```
Shows total vehicles and capacity at warehouse

### Capacity Bar
```
CAPACITY
150.0 / 300 kg

[████████░░░░░░░░] 50% used
150.0 kg remaining
```
Visual progress bar with percentage and remaining

### Save Button States
```
Normal:    [💾 Save Assignment]
Saved:     [✓ Saved]
Over Cap:  [⚠️ Over Capacity - Cannot Save]
```

## Error Messages

### When Trying to Save Over Capacity
```
⚠️ Cannot save: Total UCO (350.0 kg) exceeds 
warehouse capacity (300.0 kg).

Please reduce UCO amounts or remove some restaurants.
```

### Visual Indicators
- Red border around warehouse card
- Red progress bar (100% filled)
- Warning icon (⚠️) next to warehouse name
- Red disabled save button
- "OVER CAPACITY by X kg" message

## Integration with Other Features

### Works With
- ✅ **Exclusive Assignment**: Capacity checked per warehouse
- ✅ **Multi-Warehouse**: Each warehouse has own capacity
- ✅ **Mileage Optimization**: Capacity is hard limit, mileage is soft optimization
- ✅ **Fleet History**: Saved assignments respect capacity

### Optimization Behavior
- Capacity is a **hard constraint** (must satisfy)
- Mileage is a **soft optimization** (try to minimize)
- System will use multiple efficient vehicles if needed to stay within capacity

## Testing

### Test Scenario 1: Normal Assignment
1. Select warehouse with 300 kg capacity
2. Assign 3 restaurants with 50 kg each (150 kg total)
3. Check: Green bar, 50% used, 150 kg remaining
4. Save: Should succeed ✓

### Test Scenario 2: Near Capacity
1. Select warehouse with 300 kg capacity
2. Assign restaurants totaling 285 kg
3. Check: Orange bar, 95% used, 15 kg remaining
4. Save: Should succeed with warning color ✓

### Test Scenario 3: Over Capacity
1. Select warehouse with 300 kg capacity
2. Assign restaurants totaling 350 kg
3. Check: Red bar, red border, warning icon
4. Try to save: Button disabled, alert shown ❌

### Test Scenario 4: Capacity Adjustment
1. Start with over-capacity assignment (350 kg)
2. Reduce one restaurant from 65 kg to 40 kg
3. Check: Bar turns green, save button enabled
4. Save: Should succeed ✓

## Future Enhancements

### Potential Improvements
1. **Smart Suggestions**: Suggest which restaurants to remove
2. **Auto-Adjust**: Automatically reduce UCO amounts to fit
3. **Capacity Forecast**: Show capacity for next week
4. **Vehicle Recommendations**: Suggest adding specific vehicles
5. **Load Balancing**: Distribute load evenly across warehouses
6. **Historical Capacity**: Track capacity usage over time

## Conclusion

The capacity validation feature ensures realistic fleet planning by preventing over-assignment of UCO. With real-time visual feedback and clear error messages, users can easily stay within capacity limits and make informed decisions about resource allocation.

**Key Takeaway**: You can only assign as much UCO as your fleet can carry! 🚛
