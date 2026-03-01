# Exclusive Restaurant Assignment Guide

## Overview
Each restaurant can only be assigned to ONE warehouse at a time. This prevents conflicts and ensures clear operational planning.

## How It Works

### Visual States

#### Available Restaurant
```
☐ Spice Route Restaurant
   Connaught Place
```
- White background
- Black text
- Clickable checkbox
- Normal cursor

#### Assigned Restaurant (to current warehouse)
```
☑ Spice Route Restaurant
   Connaught Place
   
   UCO Amount (kg)
   [50.0]
```
- Blue background
- Checked checkbox
- UCO input field visible
- Can be unchecked

#### Assigned Restaurant (to another warehouse)
```
☐ Spice Route Restaurant • ASSIGNED
   Connaught Place
```
- Gray background (50% opacity)
- Red "• ASSIGNED" label
- Disabled checkbox
- Not clickable
- "Not-allowed" cursor

## Example Scenario

### Step 1: Assign to Delhi Main Warehouse
```
Delhi Main Warehouse
├─ ☑ Spice Route (50 kg)
├─ ☑ Delhi Darbar (60 kg)
└─ ☑ Tandoori Nights (45 kg)
```

### Step 2: View from Devli Warehouse
```
Devli Warehouse
├─ ☐ Spice Route • ASSIGNED        (grayed out)
├─ ☐ Delhi Darbar • ASSIGNED       (grayed out)
├─ ☐ Tandoori Nights • ASSIGNED    (grayed out)
├─ ☐ Green Leaf Cafe               (available)
└─ ☐ Royal Kitchen                 (available)
```

### Step 3: Assign to Devli Warehouse
```
Devli Warehouse
├─ ☐ Spice Route • ASSIGNED        (grayed out)
├─ ☐ Delhi Darbar • ASSIGNED       (grayed out)
├─ ☐ Tandoori Nights • ASSIGNED    (grayed out)
├─ ☑ Green Leaf Cafe (40 kg)
└─ ☑ Royal Kitchen (55 kg)
```

### Step 4: View from Azadpur Warehouse
```
Azadpur Warehouse
├─ ☐ Spice Route • ASSIGNED        (grayed out - Delhi Main)
├─ ☐ Delhi Darbar • ASSIGNED       (grayed out - Delhi Main)
├─ ☐ Tandoori Nights • ASSIGNED    (grayed out - Delhi Main)
├─ ☐ Green Leaf Cafe • ASSIGNED    (grayed out - Devli)
├─ ☐ Royal Kitchen • ASSIGNED      (grayed out - Devli)
├─ ☐ Punjabi Dhaba                 (available)
└─ ☐ Mughlai Express               (available)
```

## Rules

### Assignment Rules
1. ✅ One restaurant = One warehouse
2. ✅ Can assign multiple restaurants to same warehouse
3. ✅ Can unassign from current warehouse (becomes available again)
4. ❌ Cannot assign to multiple warehouses simultaneously
5. ❌ Cannot select already-assigned restaurants

### Modification Rules
1. ✅ Can change UCO amount for assigned restaurants
2. ✅ Can uncheck to unassign (makes available for others)
3. ✅ Can reassign after unassigning
4. ❌ Cannot modify restaurants assigned to other warehouses

## User Actions

### To Assign a Restaurant
1. Find available restaurant (white background)
2. Click checkbox or restaurant row
3. Set UCO amount
4. Click "Save Assignment" for warehouse

### To Unassign a Restaurant
1. Find assigned restaurant (blue background)
2. Click checkbox to uncheck
3. Restaurant becomes available for other warehouses
4. Click "Save Assignment" to confirm

### To View Assignments
- Green border = Warehouse has saved assignments
- Gray border = Warehouse not yet saved
- "• ASSIGNED" label = Restaurant taken by another warehouse

## Benefits

### Prevents Conflicts
- No double-booking
- Clear ownership
- No operational confusion

### Better Planning
- See what's available at a glance
- Know which warehouses serve which restaurants
- Avoid assignment errors

### Operational Clarity
- Each restaurant has one pickup point
- No vehicle conflicts
- Clear responsibility

## Common Scenarios

### Scenario 1: Reassigning a Restaurant
**Problem**: Restaurant R001 assigned to Warehouse A, but should be Warehouse B

**Solution**:
1. Go to Warehouse A card
2. Uncheck R001
3. Click "Save Assignment"
4. Go to Warehouse B card
5. Check R001 (now available)
6. Set UCO amount
7. Click "Save Assignment"

### Scenario 2: Checking Availability
**Problem**: Want to know which restaurants are still available

**Solution**:
- Scroll through any warehouse card
- Available restaurants: White background, no label
- Assigned restaurants: Gray background, "• ASSIGNED" label

### Scenario 3: Balancing Load
**Problem**: One warehouse has too many restaurants

**Solution**:
1. Unassign some restaurants from overloaded warehouse
2. Save changes
3. Assign those restaurants to other warehouses
4. Save all changes
5. Optimize all routes

## Visual Guide

### Color Coding
- **White**: Available for assignment
- **Blue**: Assigned to current warehouse
- **Gray**: Assigned to another warehouse
- **Green**: Warehouse has saved assignments

### Labels
- **No label**: Available
- **• ASSIGNED**: Taken by another warehouse
- **✓**: Warehouse saved

### Borders
- **Gray border**: Warehouse not saved
- **Green border**: Warehouse saved
- **Thin border**: Restaurant card

## Tips

💡 **Tip 1**: Assign restaurants to nearest warehouse first
💡 **Tip 2**: Check "• ASSIGNED" labels to see what's taken
💡 **Tip 3**: Unassign and reassign to rebalance load
💡 **Tip 4**: Save each warehouse before optimizing
💡 **Tip 5**: Use green borders to track progress

## Troubleshooting

### Can't Select Restaurant
**Symptom**: Restaurant is grayed out with "• ASSIGNED" label

**Cause**: Restaurant already assigned to another warehouse

**Solution**: 
1. Find which warehouse has it (check all cards)
2. Unassign from that warehouse
3. Save changes
4. Now you can assign it

### Restaurant Disappeared
**Symptom**: Restaurant was available, now it's grayed out

**Cause**: Another user/warehouse assigned it

**Solution**: Choose a different restaurant or unassign it from the other warehouse

### Can't Unassign
**Symptom**: Checkbox won't uncheck

**Cause**: Trying to uncheck from wrong warehouse

**Solution**: Only the warehouse that assigned it can unassign it

## Summary

The exclusive assignment feature ensures:
- ✅ No conflicts between warehouses
- ✅ Clear visibility of assignments
- ✅ Easy to see what's available
- ✅ Prevents operational errors
- ✅ Better planning and coordination

**Remember**: One restaurant, one warehouse, one pickup! 🎯
