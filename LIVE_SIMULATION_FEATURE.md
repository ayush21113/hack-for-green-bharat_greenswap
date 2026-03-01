# Live Time-Based Fleet Simulation

## Overview
Implemented a comprehensive time-based vehicle simulation system that runs continuously at 360x speed (1 hour = 10 seconds, full 24 hours = 4 minutes). The simulation accurately models vehicle movement along assigned routes during operational hours (8 AM - 8 PM).

## Features Implemented

### 1. Live Clock (Always Running)
- **Location**: Header, top-right corner
- **Speed**: 360x real-time (1 hour in 10 seconds)
- **Display**: Digital format with AM/PM
- **Color Coding**: Changes based on time of day
  - Morning (6 AM - 12 PM): Yellow/Orange gradient
  - Afternoon (12 PM - 6 PM): Blue gradient
  - Evening (6 PM - 10 PM): Orange gradient
  - Night (10 PM - 6 AM): Purple gradient
- **Loop**: Automatically loops back to 8 AM after midnight
- **No Controls**: Runs continuously without start/stop buttons

### 2. Time-Based Vehicle Movement
- **Operational Hours**: 8 AM (480 min) to 8 PM (1200 min)
- **Route Following**: Vehicles move along their assigned routes based on current time
- **Progress Calculation**: Linear interpolation along route polylines
- **Stop Points**: Vehicles pause at restaurants for loading (5% of route time per stop)
- **Return to Warehouse**: All vehicles automatically return by 8 PM
- **Off-Hours Behavior**: Outside 8 AM - 8 PM, all vehicles stay at warehouse

### 3. Dynamic Metrics
All metrics update in real-time based on vehicle position and activity:

#### Speed Calculation
- **Base Speed by Vehicle Type**:
  - Truck: 45 km/h
  - Van: 50 km/h
  - Mini-truck: 40 km/h
  - Pickup: 48 km/h
  - Moped: 35 km/h
  - Intra: 42 km/h
  - Bolero: 50 km/h
  - Maxima: 48 km/h
- **Variations**: ±10 km/h random variation
- **At Stops**: 0 km/h when loading/unloading
- **Overspeeding**: 40% increase during disturbance events

#### Load Calculation
- **Progressive Loading**: Load increases as vehicle visits restaurants
- **Maximum Load**: 80% of vehicle capacity
- **Unloading**: Load drops to 0 when returning to warehouse
- **Capacity Percentage**: Automatically calculated from load/capacity

#### Emissions Calculation
- **CO2 Estimation**: Based on speed and load factors
- **Fuel Consumption**: Proportional to speed and load
- **Fuel Type Adjustments**:
  - Electric: 30% of normal CO2, 50% of fuel
  - CNG: 70% of normal CO2, 80% of fuel
  - Diesel/Petrol: 100% baseline

### 4. Virtual Disturbances
- **Overspeeding Events**: Randomly generated during operational hours
- **Frequency**: 2% chance per minute per vehicle
- **Duration**: 5-15 minutes per event
- **Cooldown**: Minimum 30 minutes between disturbances for same vehicle
- **Effect**: 40% speed increase, triggers overspeed alerts
- **Visual Indicator**: Shows count of overspeeding vehicles in info banner

### 5. Real-Time Alerts
Automatically generated based on vehicle behavior:
- **Overspeed Alert**: Triggered when speed > 70 km/h
- **Overload Alert**: Triggered when capacity > 95%
- **Alert Details**: Includes vehicle ID, type, payload, and timestamp
- **Alert History**: Maintains last 100 alerts

### 6. Simulation Status Display
- **Stats Card**: Shows simulation status (ACTIVE/OFF-HOURS)
- **Elapsed Time**: Displays hours and minutes since 8 AM
- **Info Banner**: Appears during operational hours with:
  - Simulation speed indicator
  - Operational hours information
  - Real-time disturbance count
  - Visual feedback with gradient background

## Technical Implementation

### Files Modified
1. **LiveClock.jsx**
   - Added `onTimeUpdate` callback prop
   - Changed start time to 8 AM (480 minutes)
   - Loops back to 8 AM after midnight

2. **App.jsx**
   - Imported simulation engine functions
   - Added `currentTime` and `disturbances` state
   - Updated simulation effect to use time-based engine
   - Added simulation status card to stats bar
   - Added info banner for active simulation

3. **simulationEngine.js** (NEW)
   - `simulateVehiclesByTime()`: Main simulation function
   - `interpolatePosition()`: Calculates position along route
   - `calculateSpeed()`: Determines vehicle speed
   - `isAtStopPoint()`: Checks if vehicle is loading/unloading
   - `generateDisturbance()`: Creates overspeeding events
   - `generateEmissionsFromVehicles()`: Calculates emissions
   - `generateAlertsFromVehicles()`: Creates behavior alerts
   - `updateDisturbances()`: Manages disturbance lifecycle

### Algorithm Details

#### Position Interpolation
```
1. Calculate total route distance (sum of all segments)
2. Determine target distance based on work progress (0-1)
3. Find segment containing target distance
4. Interpolate lat/lng within that segment
5. Return position and current segment
```

#### Stop Detection
```
1. Divide route into segments (one per restaurant)
2. Allocate 5% of time for each stop
3. Check if current progress falls within stop window
4. Return true if at stop, false if traveling
```

#### Disturbance Generation
```
1. Check if during operational hours
2. Verify cooldown period (30 min minimum)
3. 2% random chance per minute
4. Generate duration (5-15 minutes)
5. Track in disturbances state object
```

## User Experience

### Visual Feedback
- **Live Clock**: Always visible in header, color-coded by time
- **Vehicle Markers**: Move smoothly along routes on map
- **Stats Bar**: Real-time updates every second
- **Info Banner**: Shows simulation status and disturbances
- **Alerts Panel**: New alerts appear as they're generated

### Operational Flow
1. **8 AM**: Vehicles leave warehouses, start following routes
2. **8 AM - 8 PM**: Vehicles visit restaurants, load UCO, metrics update
3. **Random Events**: Overspeeding disturbances occur occasionally
4. **8 PM**: All vehicles return to warehouses
5. **8 PM - 8 AM**: Vehicles idle at warehouses, no movement
6. **Midnight**: Clock loops back to 8 AM, cycle repeats

### Performance
- **Update Frequency**: 1 second (1000ms)
- **Clock Update**: ~167ms (6 times per second for smooth animation)
- **Data Retention**: 
  - Emissions: Last 200 records
  - Alerts: Last 100 records
- **Smooth Animation**: Position interpolation prevents jumpy movement

## Integration with Existing Features

### Compatible With
- ✅ Fleet Assignment (Assign Fleets tab)
- ✅ Route Optimization (OpenRouteService API)
- ✅ Fleet History (saves assignments to database)
- ✅ Map Layers (Voronoi diagrams, filters)
- ✅ Alerts Panel (displays generated alerts)
- ✅ Emissions Tracking (real-time calculations)
- ✅ Vehicle Details (click markers for info)

### Backend Integration
- **Vercel Mode**: Uses simulation engine (no backend)
- **Backend Mode**: Can be extended to use WebSocket for real-time updates
- **API Endpoints**: Compatible with existing REST API structure

## Future Enhancements

### Potential Improvements
1. **Route Replay**: Ability to replay specific time periods
2. **Speed Control**: User-adjustable simulation speed
3. **Traffic Simulation**: Add traffic congestion effects
4. **Weather Effects**: Simulate weather impact on speed/emissions
5. **Battery Tracking**: For electric vehicles
6. **Driver Behavior**: More sophisticated behavior patterns
7. **Predictive Alerts**: ML-based alert prediction
8. **Historical Playback**: View past simulation runs

### Pathway Integration (Future)
The simulation is designed to be compatible with Pathway for real-time data streaming:
- Stream vehicle positions to Pathway pipeline
- Process emissions data in real-time
- Generate predictive alerts using Pathway's ML capabilities
- Maintain live vector index for route optimization
- Enable real-time anomaly detection

## Testing

### Verification Steps
1. Open application in browser
2. Observe live clock running in header
3. Check stats bar shows "ACTIVE" during 8 AM - 8 PM
4. Watch vehicles move on map along routes
5. Verify metrics update (speed, load, emissions)
6. Wait for alerts to appear (overspeeding, overload)
7. Check info banner shows disturbance count
8. Observe vehicles return to warehouse at 8 PM
9. Verify "OFF-HOURS" status after 8 PM

### Expected Behavior
- Clock runs continuously without stopping
- Vehicles move smoothly along routes
- Speed varies based on vehicle type and conditions
- Load increases as vehicles visit restaurants
- Emissions correlate with speed and load
- Alerts appear when thresholds exceeded
- All vehicles at warehouse outside 8 AM - 8 PM

## Conclusion
The live simulation system provides a realistic, time-based fleet operation model that runs continuously at 360x speed. It accurately simulates vehicle movement, metrics, and events while maintaining smooth performance and visual feedback. The system is fully integrated with existing features and ready for production use.
