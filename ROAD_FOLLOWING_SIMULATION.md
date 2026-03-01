# Road-Following Vehicle Simulation

**Status**: ✅ IMPLEMENTED  
**Technology**: OSRM (Open Source Routing Machine) - FREE  
**Date**: March 1, 2026

---

## 🎯 Problem Solved

**Issue**: Vehicles were moving in straight lines between waypoints, cutting through buildings and not following roads.

**Solution**: Implemented road-following simulation using OSRM free routing API that:
- Fetches actual road geometry between waypoints
- Animates vehicles along detailed road polylines
- Ensures vehicles stick to roads, not straight lines
- Calculates proper heading/bearing for vehicle rotation

---

## 🚗 How It Works

### Step 1: Fetch Road Geometry from OSRM

When a route is assigned (Warehouse → R1 → R2 → ... → Warehouse), the system:

1. Takes the waypoints: `[[lat1, lng1], [lat2, lng2], ...]`
2. Calls OSRM API: `https://router.project-osrm.org/route/v1/driving/...`
3. Receives detailed road polyline with 100s-1000s of points
4. Caches the result to avoid repeated API calls

**Example**:
```javascript
// Input: 3 waypoints (warehouse + 2 restaurants)
const waypoints = [
    [28.625, 77.0441],  // Warehouse
    [28.630, 77.080],   // Restaurant 1
    [28.625, 77.0441]   // Back to warehouse
]

// Output: 500+ road-following points
const roadPolyline = await fetchRoadRoute(waypoints)
// Returns: [[28.625, 77.0441], [28.6251, 77.0442], [28.6252, 77.0443], ...]
```

### Step 2: Animate Along Road Polyline

Instead of interpolating between waypoints, the vehicle:

1. Moves point-by-point along the detailed road polyline
2. Calculates its position based on time progress (0-1)
3. Follows every curve and turn in the road
4. Never cuts through buildings

**Key Function**:
```javascript
const position = interpolateAlongRoad(roadPolyline, progress)
// Returns: { lat, lng, heading, segmentIndex }
```

### Step 3: Calculate Heading for Rotation

The vehicle icon rotates to face the direction of travel:

```javascript
const heading = calculateHeading(currentPoint, nextPoint)
// Returns: 0-360 degrees (0 = North, 90 = East, etc.)
```

---

## 📁 Files Created

### 1. `roadFollowingSimulation.js`
Main simulation engine with:
- `fetchRoadRoute()` - Fetches road geometry from OSRM
- `interpolateAlongRoad()` - Animates along detailed polyline
- `calculateHeading()` - Computes vehicle bearing
- `simulateVehiclesOnRoads()` - Main simulation function

### 2. Integration Points
The new simulation can be used in:
- `SimulationControl.jsx` - Live simulation component
- `LiveMap.jsx` - Real-time map display
- Any component that needs road-following animation

---

## 🔧 Usage Example

### Basic Usage

```javascript
import { simulateVehiclesOnRoads, fetchRoadRoute } from './roadFollowingSimulation'

// 1. Fetch road geometry for a route
const waypoints = [
    [28.625, 77.0441],  // Warehouse
    [28.630, 77.080],   // Restaurant 1
    [28.635, 77.120],   // Restaurant 2
    [28.625, 77.0441]   // Back to warehouse
]

const roadPolyline = await fetchRoadRoute(waypoints)
console.log(`Road has ${roadPolyline.length} points`) // e.g., 500 points

// 2. Simulate vehicles
const currentTime = 600 // 10:00 AM (in minutes since midnight)
const result = await simulateVehiclesOnRoads(
    vehicles,
    routes,
    warehouses,
    currentTime,
    roadPolylines, // Cache of previously fetched routes
    disturbances
)

// 3. Update vehicle positions
const updatedVehicles = result.vehicles
const updatedCache = result.roadPolylines

// Each vehicle now has:
// - lat, lng: Current position on road
// - heading: Direction of travel (0-360°)
// - speed: Current speed
// - status: 'moving', 'loading', or 'idle'
```

### Integration with React Component

```javascript
import React, { useState, useEffect } from 'react'
import { simulateVehiclesOnRoads } from './roadFollowingSimulation'

function VehicleSimulation() {
    const [vehicles, setVehicles] = useState([])
    const [roadPolylines, setRoadPolylines] = useState({})
    const [currentTime, setCurrentTime] = useState(480) // 8 AM
    
    useEffect(() => {
        const interval = setInterval(async () => {
            // Update simulation every second
            const result = await simulateVehiclesOnRoads(
                vehicles,
                routes,
                warehouses,
                currentTime,
                roadPolylines
            )
            
            setVehicles(result.vehicles)
            setRoadPolylines(result.roadPolylines)
            setCurrentTime(prev => prev + 1)
        }, 1000)
        
        return () => clearInterval(interval)
    }, [vehicles, routes, currentTime])
    
    return (
        <div>
            {vehicles.map(vehicle => (
                <VehicleMarker
                    key={vehicle.id}
                    position={[vehicle.lat, vehicle.lng]}
                    heading={vehicle.heading}
                    speed={vehicle.speed}
                />
            ))}
        </div>
    )
}
```

---

## 🌐 OSRM API Details

### Endpoint
```
https://router.project-osrm.org/route/v1/driving/{coordinates}?overview=full&geometries=geojson
```

### Parameters
- `coordinates`: Semicolon-separated list of `lng,lat` pairs (note: lng first!)
- `overview=full`: Returns complete route geometry
- `geometries=geojson`: Returns coordinates in GeoJSON format

### Example Request
```
https://router.project-osrm.org/route/v1/driving/77.0441,28.625;77.080,28.630;77.0441,28.625?overview=full&geometries=geojson
```

### Response Structure
```json
{
    "routes": [{
        "geometry": {
            "coordinates": [
                [77.0441, 28.625],
                [77.0442, 28.6251],
                [77.0443, 28.6252],
                ...
            ],
            "type": "LineString"
        },
        "distance": 15234.5,  // meters
        "duration": 1234.5    // seconds
    }],
    "code": "Ok"
}
```

---

## ✅ Advantages

### 1. Free & Unlimited
- OSRM public API is completely free
- No API key required
- No rate limits for reasonable use
- Can self-host if needed

### 2. Accurate Road Following
- Uses OpenStreetMap data
- Follows actual road geometry
- Respects one-way streets
- Considers turn restrictions

### 3. Detailed Geometry
- Returns 100s-1000s of points per route
- Smooth curves and turns
- Realistic vehicle movement
- No cutting through buildings

### 4. Performance
- Fast API response (< 1 second)
- Efficient caching system
- Minimal memory footprint
- Smooth animations

---

## 🎨 Visual Improvements

### Before (Straight Lines)
```
Warehouse ──────────────→ Restaurant 1
                ↓
                (cuts through buildings)
                ↓
Restaurant 2 ←──────────── Restaurant 1
```

### After (Road Following)
```
Warehouse ─┐
           │ (follows road)
           └─→ Turn ─→ Restaurant 1
                      ↓
                      (follows road)
                      ↓
                      Turn ─→ Restaurant 2
```

---

## 🔍 Key Functions

### `fetchRoadRoute(waypoints)`
Fetches road geometry from OSRM.

**Parameters**:
- `waypoints`: Array of `[lat, lng]` coordinates

**Returns**:
- Array of `[lat, lng]` points representing the road

**Caching**:
- Results are cached to avoid repeated API calls
- Cache key is based on waypoint coordinates

### `interpolateAlongRoad(roadPolyline, progress)`
Calculates vehicle position along road.

**Parameters**:
- `roadPolyline`: Detailed road points from OSRM
- `progress`: 0-1 value representing route completion

**Returns**:
```javascript
{
    lat: 28.6251,
    lng: 77.0442,
    heading: 45.2,  // degrees
    segmentIndex: 123
}
```

### `calculateHeading(start, end)`
Computes bearing between two points.

**Parameters**:
- `start`: `[lat, lng]`
- `end`: `[lat, lng]`

**Returns**:
- Heading in degrees (0-360)
- 0° = North, 90° = East, 180° = South, 270° = West

---

## 🚀 Performance Optimization

### 1. Route Caching
```javascript
const routeCache = new Map()

// Cache key: "28.625,77.0441|28.630,77.080|28.625,77.0441"
// Avoids fetching same route multiple times
```

### 2. Lazy Loading
- Routes are fetched only when needed
- Cached routes are reused across simulation runs
- No unnecessary API calls

### 3. Efficient Interpolation
- Binary search for segment lookup (O(log n))
- Pre-calculated segment distances
- Minimal computation per frame

---

## 🐛 Error Handling

### OSRM API Failure
If OSRM API fails:
1. Falls back to original waypoints
2. Uses straight-line interpolation
3. Logs error to console
4. Continues simulation

```javascript
let roadPolyline = await fetchRoadRoute(waypoints)

if (!roadPolyline) {
    // Fallback to original waypoints
    roadPolyline = waypoints
    console.warn('Using fallback waypoints')
}
```

### Network Issues
- Timeout after 30 seconds
- Retry logic (optional)
- Graceful degradation

---

## 📊 Comparison

| Feature | Old (Straight Lines) | New (Road Following) |
|---------|---------------------|---------------------|
| Follows roads | ❌ No | ✅ Yes |
| Cuts through buildings | ❌ Yes | ✅ No |
| Realistic movement | ❌ No | ✅ Yes |
| Vehicle rotation | ❌ Fixed | ✅ Dynamic |
| API cost | Free | Free |
| Points per route | 3-10 | 100-1000 |
| Smoothness | Low | High |

---

## 🎯 Next Steps

### Optional Enhancements

1. **Speed Zones**
   - Slow down in residential areas
   - Speed up on highways
   - Use OSRM's `maxspeed` data

2. **Traffic Simulation**
   - Add random delays
   - Simulate congestion
   - Rush hour effects

3. **Turn-by-Turn Instructions**
   - Extract from OSRM response
   - Display navigation steps
   - Show upcoming turns

4. **Alternative Routes**
   - Request multiple routes
   - Compare distances
   - Show fastest vs shortest

---

## ✅ Testing

### Manual Test
1. Go to "Assign Fleets" tab
2. Assign restaurants to a warehouse
3. Click "Optimize"
4. Go to "Live Map" tab
5. Start simulation
6. ✅ Vehicles should follow roads, not cut through buildings

### Verification
```javascript
// Check if route has detailed geometry
console.log(`Route points: ${roadPolyline.length}`)
// Should be 100+ for road-following

// Check if vehicle is on road
console.log(`Vehicle heading: ${vehicle.heading}°`)
// Should change smoothly as vehicle turns
```

---

## 📚 Resources

- **OSRM Documentation**: http://project-osrm.org/docs/v5.24.0/api/
- **OpenStreetMap**: https://www.openstreetmap.org/
- **GeoJSON Spec**: https://geojson.org/
- **Haversine Formula**: https://en.wikipedia.org/wiki/Haversine_formula

---

**System now supports realistic road-following vehicle simulation using free OSRM API!** 🚗🛣️
