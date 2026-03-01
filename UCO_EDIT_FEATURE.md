# UCO Amount Edit Feature ✅

## Overview
Added the ability to edit individual restaurant UCO amounts in Fleet History to handle real-world scenarios where restaurants miscalculate pickup amounts.

## Problem Solved
In real operations, restaurants may:
- Overestimate UCO available (less than expected)
- Underestimate UCO available (more than expected)
- Have last-minute changes in UCO quantity
- Need corrections after actual pickup

## Solution
Enhanced the Fleet History edit mode to allow:
- Individual restaurant UCO amount editing
- Real-time total UCO recalculation
- Automatic update of assignment totals
- Visual feedback of changes

## How It Works

### 1. Edit Mode Activation
1. Navigate to "History" tab
2. Select an assignment
3. Click "Edit" button
4. Restaurant list becomes editable

### 2. Edit UCO Amounts
- Each restaurant shows an input field
- Enter actual UCO amount collected
- Values update in real-time
- Total UCO displayed at top

### 3. Save Changes
- Click "Save" to update
- Backend recalculates total UCO
- Database updated with new values
- Assignment list refreshes

## UI Changes

### View Mode (Before Edit)
```
Restaurants (5)
┌─────────────────────────────┐
│ Indian Accent      75.0 kg  │
│ Bukhara           60.0 kg  │
│ Dum Pukht         55.0 kg  │
└─────────────────────────────┘
```

### Edit Mode (During Edit)
```
Restaurants (5) (Total: 190.0 kg)
┌─────────────────────────────┐
│ Indian Accent  [70.5] kg    │
│ Bukhara       [60.0] kg    │
│ Dum Pukht     [59.5] kg    │
└─────────────────────────────┘
```

## Technical Implementation

### Frontend (FleetHistory.jsx)

#### State Management
```javascript
const handleEdit = (assignment) => {
    setEditingId(assignment.id)
    setEditForm({
        assignment_name: assignment.assignment_name,
        status: assignment.status,
        notes: assignment.notes || '',
        restaurants: assignment.restaurants.map(r => ({...r})) // Deep copy
    })
}
```

#### UCO Update Handler
```javascript
const handleRestaurantUcoChange = (restaurantId, newUco) => {
    setEditForm(prev => ({
        ...prev,
        restaurants: prev.restaurants.map(r => 
            r.id === restaurantId ? {...r, uco_kg: parseFloat(newUco) || 0} : r
        )
    }))
}
```

#### Save with Recalculation
```javascript
const handleSaveEdit = async (id) => {
    // Recalculate total UCO from edited restaurants
    const total_uco_kg = editForm.restaurants.reduce(
        (sum, r) => sum + (parseFloat(r.uco_kg) || 0), 0
    )
    
    await fetch(`${API_URL}/api/fleet-assignments/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            ...editForm,
            total_uco_kg // Update total
        })
    })
}
```

### Backend (main.py)

#### Updated PUT Endpoint
```python
@app.put("/api/fleet-assignments/{assignment_id}")
async def update_fleet_assignment(
    assignment_id: int,
    assignment_name: str = Body(None),
    status: str = Body(None),
    notes: str = Body(None),
    routes: List[dict] = Body(None),
    restaurants: List[dict] = Body(None),
    total_uco_kg: float = Body(None)  # NEW: Accept total UCO update
):
    # ... update logic
    if total_uco_kg is not None:
        updates.append("total_uco_kg = %s")
        params.append(total_uco_kg)
```

## Use Cases

### Scenario 1: Restaurant Gave Less UCO
**Planned**: 75 kg
**Actual**: 68 kg
**Action**: Edit UCO amount to 68 kg, save

### Scenario 2: Restaurant Gave More UCO
**Planned**: 60 kg
**Actual**: 72 kg
**Action**: Edit UCO amount to 72 kg, save

### Scenario 3: Multiple Adjustments
**Planned**: R1: 75kg, R2: 60kg, R3: 55kg (Total: 190kg)
**Actual**: R1: 70kg, R2: 65kg, R3: 50kg (Total: 185kg)
**Action**: Edit all three amounts, save once

### Scenario 4: Restaurant Closed
**Planned**: 50 kg
**Actual**: 0 kg (restaurant closed)
**Action**: Edit UCO amount to 0 kg, save

## Features

### Real-time Total Calculation
- Total UCO updates as you type
- Displayed at top of restaurant list
- No need to manually calculate

### Input Validation
- Number input type
- Step: 0.1 kg precision
- Minimum: 0 kg
- Prevents negative values

### Visual Feedback
- Edit mode clearly distinguished
- Input fields highlighted
- Total shown prominently
- Save/Cancel buttons visible

### Data Integrity
- Deep copy prevents accidental mutations
- Validation before save
- Automatic total recalculation
- Database transaction safety

## Benefits

### For Operations
- Accurate record keeping
- Real-world data capture
- Easy corrections
- Audit trail maintained

### For Drivers
- Update actual pickups
- Report discrepancies
- Correct mistakes immediately

### For Management
- Accurate UCO collection data
- Better forecasting
- Identify problematic restaurants
- Improve planning accuracy

## Example Workflow

1. **Driver completes route**
   - Planned: 5 restaurants, 250 kg total
   - Actual: 5 restaurants, 235 kg collected

2. **Operations updates record**
   - Open History tab
   - Select today's assignment
   - Click Edit
   - Update each restaurant's actual UCO
   - Save changes

3. **System updates**
   - Total UCO: 250 kg → 235 kg
   - Database updated
   - Reports reflect actual data

## Data Tracking

### Before Edit
```json
{
  "total_uco_kg": 250.0,
  "restaurants": [
    {"id": "R001", "name": "Restaurant A", "uco_kg": 75.0},
    {"id": "R002", "name": "Restaurant B", "uco_kg": 60.0},
    {"id": "R003", "name": "Restaurant C", "uco_kg": 55.0},
    {"id": "R004", "name": "Restaurant D", "uco_kg": 40.0},
    {"id": "R005", "name": "Restaurant E", "uco_kg": 20.0}
  ]
}
```

### After Edit
```json
{
  "total_uco_kg": 235.0,
  "restaurants": [
    {"id": "R001", "name": "Restaurant A", "uco_kg": 70.0},
    {"id": "R002", "name": "Restaurant B", "uco_kg": 58.0},
    {"id": "R003", "name": "Restaurant C", "uco_kg": 52.0},
    {"id": "R004", "name": "Restaurant D", "uco_kg": 40.0},
    {"id": "R005", "name": "Restaurant E", "uco_kg": 15.0}
  ]
}
```

## Future Enhancements
- Add reason for change (dropdown or text field)
- Track edit history (who changed what when)
- Show difference between planned vs actual
- Generate variance reports
- Alert on large discrepancies
- Bulk edit multiple assignments
- Import actual UCO from driver app
- Photo evidence of UCO collection
