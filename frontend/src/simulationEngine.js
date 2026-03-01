// Time-based vehicle simulation engine
// Simulates vehicle movement along routes based on clock time (8 AM - 8 PM)

const WORK_START = 480 // 8 AM in minutes
const WORK_END = 1200 // 8 PM in minutes
const WORK_DURATION = WORK_END - WORK_START // 720 minutes (12 hours)

// Calculate distance between two points (Haversine formula)
const getDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLng = (lng2 - lng1) * Math.PI / 180
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
}

// Interpolate position along a route based on progress (0-1)
const interpolatePosition = (route, progress) => {
    if (!route || route.length < 2) return null
    
    // Calculate total route distance
    let totalDistance = 0
    const segments = []
    for (let i = 0; i < route.length - 1; i++) {
        const dist = getDistance(route[i][0], route[i][1], route[i + 1][0], route[i + 1][1])
        segments.push({ start: route[i], end: route[i + 1], distance: dist })
        totalDistance += dist
    }
    
    // Find position along route based on progress
    const targetDistance = totalDistance * progress
    let accumulatedDistance = 0
    
    for (const segment of segments) {
        if (accumulatedDistance + segment.distance >= targetDistance) {
            // Interpolate within this segment
            const segmentProgress = (targetDistance - accumulatedDistance) / segment.distance
            const lat = segment.start[0] + (segment.end[0] - segment.start[0]) * segmentProgress
            const lng = segment.start[1] + (segment.end[1] - segment.start[1]) * segmentProgress
            return { lat, lng, segment }
        }
        accumulatedDistance += segment.distance
    }
    
    // Return last point if we've gone past the end
    return { 
        lat: route[route.length - 1][0], 
        lng: route[route.length - 1][1],
        segment: segments[segments.length - 1]
    }
}

// Calculate speed based on vehicle type and conditions
const calculateSpeed = (vehicleType, isAtStop, hasDisturbance) => {
    if (isAtStop) return 0
    
    // Base speeds by vehicle type (km/h)
    const baseSpeeds = {
        'truck': 45,
        'van': 50,
        'mini-truck': 40,
        'pickup': 48,
        'Moped': 35,
        'Intra': 42,
        'Bolero': 50,
        'Maxima': 48
    }
    
    const baseSpeed = baseSpeeds[vehicleType] || 45
    
    // Add random variation
    const variation = (Math.random() - 0.5) * 10
    let speed = baseSpeed + variation
    
    // Apply disturbance (overspeeding)
    if (hasDisturbance) {
        speed = speed * 1.4 // 40% overspeed
    }
    
    return Math.max(5, Math.min(85, speed))
}

// Determine if vehicle should be at a stop (loading/unloading)
const isAtStopPoint = (progress, numStops) => {
    if (numStops === 0) return false
    
    // Divide route into segments, spend 5% of time at each stop
    const stopDuration = 0.05
    const travelSegment = (1 - stopDuration * numStops) / numStops
    
    for (let i = 0; i < numStops; i++) {
        const stopStart = i * (travelSegment + stopDuration) + travelSegment
        const stopEnd = stopStart + stopDuration
        if (progress >= stopStart && progress <= stopEnd) {
            return true
        }
    }
    
    return false
}

// Generate virtual disturbances (overspeeding events)
const generateDisturbance = (vehicleId, currentTime, lastDisturbanceTime) => {
    // Only generate disturbances during work hours
    if (currentTime < WORK_START || currentTime > WORK_END) return null
    
    // Avoid generating disturbances too frequently (at least 30 minutes apart)
    if (lastDisturbanceTime && (currentTime - lastDisturbanceTime) < 30) return null
    
    // 2% chance per minute of generating a disturbance
    if (Math.random() > 0.98) {
        return {
            vehicleId,
            startTime: currentTime,
            duration: 5 + Math.random() * 10 // 5-15 minutes
        }
    }
    
    return null
}

// Main simulation function - updates vehicle positions based on current time
export const simulateVehiclesByTime = (vehicles, routes, warehouses, currentTime, disturbances = {}) => {
    // Outside work hours, all vehicles at warehouse
    if (currentTime < WORK_START || currentTime > WORK_END) {
        return vehicles.map(vehicle => {
            // Find vehicle's home warehouse (use first warehouse as default)
            const warehouse = warehouses[0] || { lat: 28.6315, lng: 77.2167 }
            
            return {
                ...vehicle,
                lat: warehouse.lat,
                lng: warehouse.lng,
                speed: 0,
                load_kg: 0,
                capacity_pct: 0,
                status: 'idle',
                updated_at: new Date().toISOString()
            }
        })
    }
    
    // Calculate progress through work day (0 to 1)
    const workProgress = (currentTime - WORK_START) / WORK_DURATION
    
    return vehicles.map(vehicle => {
        // Find route for this vehicle
        const vehicleRoute = routes.find(r => r.vehicle_id === vehicle.id)
        
        if (!vehicleRoute || !vehicleRoute.polyline || vehicleRoute.polyline.length < 2) {
            // No route assigned, stay at warehouse
            const warehouse = warehouses[0] || { lat: 28.6315, lng: 77.2167 }
            return {
                ...vehicle,
                lat: warehouse.lat,
                lng: warehouse.lng,
                speed: 0,
                load_kg: 0,
                capacity_pct: 0,
                status: 'idle',
                updated_at: new Date().toISOString()
            }
        }
        
        // Calculate position along route
        const position = interpolatePosition(vehicleRoute.polyline, workProgress)
        
        if (!position) {
            return vehicle // Keep current position if interpolation fails
        }
        
        // Determine if at stop point
        const numStops = vehicleRoute.polyline.length - 2 // Exclude start and end warehouse
        const atStop = isAtStopPoint(workProgress, numStops)
        
        // Check for active disturbance
        const activeDisturbance = disturbances[vehicle.id]
        const hasDisturbance = activeDisturbance && 
                               currentTime >= activeDisturbance.startTime && 
                               currentTime < (activeDisturbance.startTime + activeDisturbance.duration)
        
        // Calculate speed
        const speed = calculateSpeed(vehicle.type, atStop, hasDisturbance)
        
        // Calculate load (increases as vehicle visits restaurants, decreases when returning to warehouse)
        let load_kg = 0
        if (workProgress < 0.9) { // Before returning to warehouse
            // Load increases with progress through route
            const maxLoad = vehicle.capacity_kg * 0.8 // Use 80% of capacity
            load_kg = maxLoad * Math.min(workProgress * 1.5, 1)
        }
        
        const capacity_pct = (load_kg / vehicle.capacity_kg) * 100
        
        return {
            ...vehicle,
            lat: position.lat,
            lng: position.lng,
            speed: parseFloat(speed.toFixed(1)),
            load_kg: parseFloat(load_kg.toFixed(1)),
            capacity_pct: parseFloat(capacity_pct.toFixed(1)),
            status: atStop ? 'loading' : (speed > 0 ? 'moving' : 'idle'),
            updated_at: new Date().toISOString()
        }
    })
}

// Generate emission data based on vehicle state
export const generateEmissionsFromVehicles = (vehicles) => {
    return vehicles.map(vehicle => {
        // CO2 and fuel consumption based on speed and load
        const speedFactor = vehicle.speed / 50 // Normalize to 0-1.7 range
        const loadFactor = vehicle.load_kg / vehicle.capacity_kg // 0-1 range
        
        // Base emissions
        let co2_est = speedFactor * 0.8 + loadFactor * 0.4
        let fuel_est = speedFactor * 0.4 + loadFactor * 0.2
        
        // Adjust by fuel type
        if (vehicle.fuel_type === 'electric') {
            co2_est *= 0.3 // Electric vehicles have lower emissions
            fuel_est *= 0.5
        } else if (vehicle.fuel_type === 'cng') {
            co2_est *= 0.7
            fuel_est *= 0.8
        }
        
        // Add some randomness
        co2_est += Math.random() * 0.3
        fuel_est += Math.random() * 0.15
        
        return {
            id: Date.now() + Math.random(),
            vehicle_id: vehicle.id,
            co2_est: parseFloat(co2_est.toFixed(3)),
            fuel_est: parseFloat(fuel_est.toFixed(3)),
            load_kg: vehicle.load_kg,
            speed: vehicle.speed,
            created_at: new Date().toISOString()
        }
    })
}

// Generate alerts based on vehicle behavior
export const generateAlertsFromVehicles = (vehicles, currentTime) => {
    const alerts = []
    
    vehicles.forEach(vehicle => {
        // Overspeeding alert
        if (vehicle.speed > 70) {
            alerts.push({
                id: Date.now() + Math.random(),
                vehicle_id: vehicle.id,
                type: 'overspeed',
                payload: { speed: vehicle.speed, limit: 70, time: currentTime },
                created_at: new Date().toISOString()
            })
        }
        
        // Overload alert
        if (vehicle.capacity_pct > 95) {
            alerts.push({
                id: Date.now() + Math.random(),
                vehicle_id: vehicle.id,
                type: 'overload',
                payload: { capacity_pct: vehicle.capacity_pct, limit: 95, time: currentTime },
                created_at: new Date().toISOString()
            })
        }
    })
    
    return alerts
}

// Disturbance manager
export const updateDisturbances = (disturbances, vehicles, currentTime) => {
    const newDisturbances = { ...disturbances }
    
    // Remove expired disturbances
    Object.keys(newDisturbances).forEach(vehicleId => {
        const disturbance = newDisturbances[vehicleId]
        if (currentTime >= disturbance.startTime + disturbance.duration) {
            delete newDisturbances[vehicleId]
        }
    })
    
    // Generate new disturbances
    vehicles.forEach(vehicle => {
        if (!newDisturbances[vehicle.id]) {
            const lastTime = disturbances[vehicle.id]?.startTime || 0
            const newDisturbance = generateDisturbance(vehicle.id, currentTime, lastTime)
            if (newDisturbance) {
                newDisturbances[vehicle.id] = newDisturbance
            }
        }
    })
    
    return newDisturbances
}
