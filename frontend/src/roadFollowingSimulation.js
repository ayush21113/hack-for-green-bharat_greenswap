// Road-following vehicle simulation using OSRM (free routing service)
// Vehicles follow actual roads instead of straight lines

const WORK_START = 480 // 8 AM in minutes
const WORK_END = 1200 // 8 PM in minutes
const WORK_DURATION = WORK_END - WORK_START

// Cache for OSRM routes to avoid repeated API calls
const routeCache = new Map()

/**
 * Fetch road-following route from OSRM
 * @param {Array} waypoints - Array of [lat, lng] coordinates
 * @returns {Promise<Array>} - Detailed road polyline
 */
export const fetchRoadRoute = async (waypoints) => {
    if (!waypoints || waypoints.length < 2) return null
    
    // Create cache key
    const cacheKey = waypoints.map(w => `${w[0]},${w[1]}`).join('|')
    
    // Check cache first
    if (routeCache.has(cacheKey)) {
        return routeCache.get(cacheKey)
    }
    
    try {
        // Convert waypoints to OSRM format: lng,lat (note the order!)
        const coordinates = waypoints.map(w => `${w[1]},${w[0]}`).join(';')
        
        // OSRM public API endpoint
        const url = `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson`
        
        const response = await fetch(url)
        if (!response.ok) {
            console.error('OSRM API error:', response.status)
            return null
        }
        
        const data = await response.json()
        
        if (!data.routes || data.routes.length === 0) {
            console.error('No routes found')
            return null
        }
        
        // Extract geometry coordinates (lng, lat format from OSRM)
        const geometry = data.routes[0].geometry.coordinates
        
        // Convert to [lat, lng] format for consistency
        const roadPolyline = geometry.map(coord => [coord[1], coord[0]])
        
        // Cache the result
        routeCache.set(cacheKey, roadPolyline)
        
        console.log(`Fetched road route with ${roadPolyline.length} points`)
        return roadPolyline
        
    } catch (error) {
        console.error('Error fetching OSRM route:', error)
        return null
    }
}

/**
 * Calculate distance between two points (Haversine formula)
 */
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

/**
 * Interpolate position along detailed road polyline
 * This ensures the vehicle follows roads, not straight lines
 */
const interpolateAlongRoad = (roadPolyline, progress) => {
    if (!roadPolyline || roadPolyline.length < 2) return null
    
    // Calculate total route distance
    let totalDistance = 0
    const segments = []
    
    for (let i = 0; i < roadPolyline.length - 1; i++) {
        const dist = getDistance(
            roadPolyline[i][0], roadPolyline[i][1],
            roadPolyline[i + 1][0], roadPolyline[i + 1][1]
        )
        segments.push({
            start: roadPolyline[i],
            end: roadPolyline[i + 1],
            distance: dist,
            index: i
        })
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
            
            // Calculate heading (bearing) for vehicle rotation
            const heading = calculateHeading(segment.start, segment.end)
            
            return { lat, lng, heading, segmentIndex: segment.index }
        }
        accumulatedDistance += segment.distance
    }
    
    // Return last point if we've gone past the end
    const lastSegment = segments[segments.length - 1]
    return {
        lat: roadPolyline[roadPolyline.length - 1][0],
        lng: roadPolyline[roadPolyline.length - 1][1],
        heading: calculateHeading(lastSegment.start, lastSegment.end),
        segmentIndex: segments.length - 1
    }
}

/**
 * Calculate heading/bearing between two points
 */
const calculateHeading = (start, end) => {
    const lat1 = start[0] * Math.PI / 180
    const lat2 = end[0] * Math.PI / 180
    const dLng = (end[1] - start[1]) * Math.PI / 180
    
    const y = Math.sin(dLng) * Math.cos(lat2)
    const x = Math.cos(lat1) * Math.sin(lat2) -
              Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
    
    const heading = Math.atan2(y, x) * 180 / Math.PI
    return (heading + 360) % 360 // Normalize to 0-360
}

/**
 * Calculate speed based on vehicle type and conditions
 */
const calculateSpeed = (vehicleType, isAtStop, hasDisturbance) => {
    if (isAtStop) return 0
    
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
    const variation = (Math.random() - 0.5) * 10
    let speed = baseSpeed + variation
    
    if (hasDisturbance) {
        speed = speed * 1.4 // 40% overspeed
    }
    
    return Math.max(5, Math.min(85, speed))
}

/**
 * Determine if vehicle should be at a stop
 */
const isAtStopPoint = (progress, numStops) => {
    if (numStops === 0) return false
    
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

/**
 * Main simulation function with road-following
 * @param {Array} vehicles - Vehicle objects
 * @param {Array} routes - Route objects with waypoints
 * @param {Array} warehouses - Warehouse locations
 * @param {number} currentTime - Current simulation time in minutes
 * @param {Object} roadPolylines - Cached road polylines for each vehicle
 * @param {Object} disturbances - Active disturbances
 */
export const simulateVehiclesOnRoads = async (
    vehicles,
    routes,
    warehouses,
    currentTime,
    roadPolylines = {},
    disturbances = {}
) => {
    // Outside work hours, all vehicles at warehouse
    if (currentTime < WORK_START || currentTime > WORK_END) {
        return {
            vehicles: vehicles.map(vehicle => {
                const warehouse = warehouses[0] || { lat: 28.6315, lng: 77.2167 }
                return {
                    ...vehicle,
                    lat: warehouse.lat,
                    lng: warehouse.lng,
                    speed: 0,
                    load_kg: 0,
                    capacity_pct: 0,
                    status: 'idle',
                    heading: 0,
                    updated_at: new Date().toISOString()
                }
            }),
            roadPolylines
        }
    }
    
    // Calculate progress through work day (0 to 1)
    const workProgress = (currentTime - WORK_START) / WORK_DURATION
    
    const updatedVehicles = []
    const updatedPolylines = { ...roadPolylines }
    
    for (const vehicle of vehicles) {
        // Find route for this vehicle
        const vehicleRoute = routes.find(r => r.vehicle_id === vehicle.id)
        
        if (!vehicleRoute || !vehicleRoute.polyline || vehicleRoute.polyline.length < 2) {
            // No route assigned, stay at warehouse
            const warehouse = warehouses[0] || { lat: 28.6315, lng: 77.2167 }
            updatedVehicles.push({
                ...vehicle,
                lat: warehouse.lat,
                lng: warehouse.lng,
                speed: 0,
                load_kg: 0,
                capacity_pct: 0,
                status: 'idle',
                heading: 0,
                updated_at: new Date().toISOString()
            })
            continue
        }
        
        // Get or fetch road polyline for this vehicle
        let roadPolyline = updatedPolylines[vehicle.id]
        
        if (!roadPolyline) {
            // Fetch road-following route from OSRM
            roadPolyline = await fetchRoadRoute(vehicleRoute.polyline)
            
            if (roadPolyline) {
                updatedPolylines[vehicle.id] = roadPolyline
            } else {
                // Fallback to original waypoints if OSRM fails
                roadPolyline = vehicleRoute.polyline
            }
        }
        
        // Calculate position along road
        const position = interpolateAlongRoad(roadPolyline, workProgress)
        
        if (!position) {
            updatedVehicles.push(vehicle)
            continue
        }
        
        // Determine if at stop point
        const numStops = vehicleRoute.polyline.length - 2
        const atStop = isAtStopPoint(workProgress, numStops)
        
        // Check for active disturbance
        const activeDisturbance = disturbances[vehicle.id]
        const hasDisturbance = activeDisturbance &&
                               currentTime >= activeDisturbance.startTime &&
                               currentTime < (activeDisturbance.startTime + activeDisturbance.duration)
        
        // Calculate speed
        const speed = calculateSpeed(vehicle.type, atStop, hasDisturbance)
        
        // Calculate load
        let load_kg = 0
        if (workProgress < 0.9) {
            const maxLoad = vehicle.capacity_kg * 0.8
            load_kg = maxLoad * Math.min(workProgress * 1.5, 1)
        }
        
        const capacity_pct = (load_kg / vehicle.capacity_kg) * 100
        
        updatedVehicles.push({
            ...vehicle,
            lat: position.lat,
            lng: position.lng,
            speed: parseFloat(speed.toFixed(1)),
            load_kg: parseFloat(load_kg.toFixed(1)),
            capacity_pct: parseFloat(capacity_pct.toFixed(1)),
            heading: position.heading || 0,
            status: atStop ? 'loading' : (speed > 0 ? 'moving' : 'idle'),
            updated_at: new Date().toISOString()
        })
    }
    
    return {
        vehicles: updatedVehicles,
        roadPolylines: updatedPolylines
    }
}

/**
 * Generate emissions from vehicles
 */
export const generateEmissionsFromVehicles = (vehicles) => {
    return vehicles.map(vehicle => {
        const speedFactor = vehicle.speed / 50
        const loadFactor = vehicle.load_kg / vehicle.capacity_kg
        
        let co2_est = speedFactor * 0.8 + loadFactor * 0.4
        let fuel_est = speedFactor * 0.4 + loadFactor * 0.2
        
        if (vehicle.fuel_type === 'electric') {
            co2_est *= 0.3
            fuel_est *= 0.5
        } else if (vehicle.fuel_type === 'cng') {
            co2_est *= 0.7
            fuel_est *= 0.8
        }
        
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

/**
 * Generate alerts from vehicles
 */
export const generateAlertsFromVehicles = (vehicles, currentTime) => {
    const alerts = []
    
    vehicles.forEach(vehicle => {
        if (vehicle.speed > 70) {
            alerts.push({
                id: Date.now() + Math.random(),
                vehicle_id: vehicle.id,
                type: 'overspeed',
                payload: { speed: vehicle.speed, limit: 70, time: currentTime },
                created_at: new Date().toISOString()
            })
        }
        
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
