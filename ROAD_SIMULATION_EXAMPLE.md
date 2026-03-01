# Road-Following Simulation - Quick Start Example

## 🚀 Simple Example

Here's a complete example showing how to use the road-following simulation:

```javascript
import React, { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet'
import { fetchRoadRoute, simulateVehiclesOnRoads } from './roadFollowingSimulation'

function RoadFollowingDemo() {
    // Define route: Warehouse → Restaurant 1 → Restaurant 2 → Warehouse
    const waypoints = [
        [28.625, 77.0441],   // Uttam Nagar Warehouse
        [28.630, 77.080],    // Restaurant 1
        [28.635, 77.120],    // Restaurant 2
        [28.625, 77.0441]    // Back to warehouse
    ]
    
    const [roadPolyline, setRoadPolyline] = useState(null)
    const [vehiclePosition, setVehiclePosition] = useState(waypoints[0])
    const [vehicleHeading, setVehicleHeading] = useState(0)
    const [progress, setProgress] = useState(0)
    const [isRunning, setIsRunning] = useState(false)
    
    // Fetch road geometry on mount
    useEffect(() => {
        const loadRoute = async () => {
            console.log('Fetching road route from OSRM...')
            const route = await fetchRoadRoute(waypoints)
            
            if (route) {
                console.log(`✅ Loaded road with ${route.length} points`)
                setRoadPolyline(route)
            } else {
                console.error('❌ Failed to fetch route')
                // Fallback to waypoints
                setRoadPolyline(waypoints)
            }
        }
        
        loadRoute()
    }, [])
    
    // Animate vehicle along road
    useEffect(() => {
        if (!isRunning || !roadPolyline) return
        
        const interval = setInterval(() => {
            setProgress(prev => {
                const newProgress = prev + 0.001 // Move 0.1% per frame
                
                if (newProgress >= 1) {
                    setIsRunning(false)
                    return 1
                }
                
                // Calculate position along road
                const position = interpolateAlongRoad(roadPolyline, newProgress)
                
                if (position) {
                    setVehiclePosition([position.lat, position.lng])
                    setVehicleHeading(position.heading)
                }
                
                return newProgress
            })
        }, 50) // 20 FPS
        
        return () => clearInterval(interval)
    }, [isRunning, roadPolyline])
    
    // Helper function to interpolate along road
    const interpolateAlongRoad = (polyline, progress) => {
        if (!polyline || polyline.length < 2) return null
        
        // Calculate total distance
        let totalDistance = 0
        const segments = []
        
        for (let i = 0; i < polyline.length - 1; i++) {
            const dist = getDistance(
                polyline[i][0], polyline[i][1],
                polyline[i + 1][0], polyline[i + 1][1]
            )
            segments.push({
                start: polyline[i],
                end: polyline[i + 1],
                distance: dist
            })
            totalDistance += dist
        }
        
        // Find position
        const targetDistance = totalDistance * progress
        let accumulatedDistance = 0
        
        for (const segment of segments) {
            if (accumulatedDistance + segment.distance >= targetDistance) {
                const segmentProgress = (targetDistance - accumulatedDistance) / segment.distance
                const lat = segment.start[0] + (segment.end[0] - segment.start[0]) * segmentProgress
                const lng = segment.start[1] + (segment.end[1] - segment.start[1]) * segmentProgress
                
                // Calculate heading
                const heading = calculateHeading(segment.start, segment.end)
                
                return { lat, lng, heading }
            }
            accumulatedDistance += segment.distance
        }
        
        return null
    }
    
    const getDistance = (lat1, lng1, lat2, lng2) => {
        const R = 6371
        const dLat = (lat2 - lat1) * Math.PI / 180
        const dLng = (lng2 - lng1) * Math.PI / 180
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2)
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
        return R * c
    }
    
    const calculateHeading = (start, end) => {
        const lat1 = start[0] * Math.PI / 180
        const lat2 = end[0] * Math.PI / 180
        const dLng = (end[1] - start[1]) * Math.PI / 180
        
        const y = Math.sin(dLng) * Math.cos(lat2)
        const x = Math.cos(lat1) * Math.sin(lat2) -
                  Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
        
        const heading = Math.atan2(y, x) * 180 / Math.PI
        return (heading + 360) % 360
    }
    
    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Controls */}
            <div style={{ padding: '20px', background: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
                <h2>Road-Following Vehicle Simulation</h2>
                
                <div style={{ marginTop: '10px' }}>
                    <button
                        onClick={() => setIsRunning(!isRunning)}
                        style={{
                            padding: '10px 20px',
                            marginRight: '10px',
                            background: isRunning ? '#ef4444' : '#10b981',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        {isRunning ? '⏸ Pause' : '▶ Start'}
                    </button>
                    
                    <button
                        onClick={() => {
                            setProgress(0)
                            setVehiclePosition(waypoints[0])
                            setIsRunning(false)
                        }}
                        style={{
                            padding: '10px 20px',
                            background: '#6b7280',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        ↺ Reset
                    </button>
                </div>
                
                <div style={{ marginTop: '15px' }}>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                        Progress: {(progress * 100).toFixed(1)}%
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                        Heading: {vehicleHeading.toFixed(1)}°
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>
                        Road Points: {roadPolyline ? roadPolyline.length : 'Loading...'}
                    </div>
                </div>
            </div>
            
            {/* Map */}
            <MapContainer
                center={[28.630, 77.080]}
                zoom={13}
                style={{ flex: 1 }}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                />
                
                {/* Show road polyline */}
                {roadPolyline && (
                    <Polyline
                        positions={roadPolyline}
                        color="#3b82f6"
                        weight={3}
                        opacity={0.7}
                    />
                )}
                
                {/* Show waypoints */}
                {waypoints.map((point, idx) => (
                    <Marker
                        key={idx}
                        position={point}
                        icon={createWaypointIcon(idx)}
                    />
                ))}
                
                {/* Show vehicle */}
                <Marker
                    position={vehiclePosition}
                    icon={createVehicleIcon(vehicleHeading)}
                />
            </MapContainer>
        </div>
    )
}

// Create custom icons
const createWaypointIcon = (index) => {
    return L.divIcon({
        html: `<div style="
            background: ${index === 0 ? '#10b981' : '#f59e0b'};
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        ">${index === 0 ? '🏭' : index}</div>`,
        className: '',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    })
}

const createVehicleIcon = (heading) => {
    return L.divIcon({
        html: `<div style="
            transform: rotate(${heading}deg);
            font-size: 24px;
        ">🚚</div>`,
        className: '',
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    })
}

export default RoadFollowingDemo
```

---

## 🎯 Key Points

### 1. Fetch Road Geometry First
```javascript
const route = await fetchRoadRoute(waypoints)
// Returns 100s-1000s of road points
```

### 2. Animate Along Detailed Polyline
```javascript
const position = interpolateAlongRoad(roadPolyline, progress)
// progress: 0-1 (0% to 100%)
```

### 3. Update Vehicle Icon Rotation
```javascript
<Marker
    position={[lat, lng]}
    icon={createVehicleIcon(heading)}
/>
```

---

## ✅ Result

- ✅ Vehicle follows actual roads
- ✅ No cutting through buildings
- ✅ Smooth curves and turns
- ✅ Realistic heading/rotation
- ✅ Free OSRM API

---

## 🔧 Integration with Your App

To integrate into your existing app:

1. **Import the simulation**:
```javascript
import { fetchRoadRoute, simulateVehiclesOnRoads } from './roadFollowingSimulation'
```

2. **Fetch routes on assignment**:
```javascript
// When user clicks "Optimize"
const roadPolyline = await fetchRoadRoute(route.polyline)
```

3. **Use in simulation loop**:
```javascript
const result = await simulateVehiclesOnRoads(
    vehicles,
    routes,
    warehouses,
    currentTime,
    roadPolylines
)
```

4. **Display on map**:
```javascript
<Marker
    position={[vehicle.lat, vehicle.lng]}
    icon={createVehicleIcon(vehicle.heading)}
/>
```

---

**Your vehicles will now follow roads realistically!** 🚗🛣️
