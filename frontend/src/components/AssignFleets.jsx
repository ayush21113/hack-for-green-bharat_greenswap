import { useState } from 'react'

function AssignFleets({ warehouses, restaurants, vehicles, onOptimize }) {
    const [warehouseAssignments, setWarehouseAssignments] = useState({})
    const [isOptimizing, setIsOptimizing] = useState(false)
    const [optimizationResult, setOptimizationResult] = useState(null)
    const [optimizationType, setOptimizationType] = useState('distance') // 'distance' or 'carbon'

    const handleRestaurantToggle = (warehouseId, restaurantId) => {
        setWarehouseAssignments(prev => {
            const warehouseData = prev[warehouseId] || { restaurants: {} }
            const newRestaurants = { ...warehouseData.restaurants }

            if (newRestaurants[restaurantId]) {
                delete newRestaurants[restaurantId]
            } else {
                newRestaurants[restaurantId] = 50 // Default UCO amount
            }

            return {
                ...prev,
                [warehouseId]: {
                    ...warehouseData,
                    restaurants: newRestaurants
                }
            }
        })
    }

    const handleUcoAmountChange = (warehouseId, restaurantId, amount) => {
        setWarehouseAssignments(prev => {
            const warehouseData = prev[warehouseId] || { restaurants: {} }
            return {
                ...prev,
                [warehouseId]: {
                    ...warehouseData,
                    restaurants: {
                        ...warehouseData.restaurants,
                        [restaurantId]: parseFloat(amount) || 0
                    }
                }
            }
        })
    }

    const handleSaveWarehouseAssignment = (warehouseId) => {
        const assignment = warehouseAssignments[warehouseId]
        if (!assignment || Object.keys(assignment.restaurants).length === 0) {
            alert('Please select at least one restaurant')
            return
        }

        // Check capacity
        const warehouse = warehouses.find(w => w.id === warehouseId)
        const warehouseVehicles = vehicles.filter(v => {
            return Math.abs(v.lat - warehouse.lat) < 0.01 &&
                Math.abs(v.lng - warehouse.lng) < 0.01
        })
        const totalCapacity = warehouseVehicles.reduce((sum, v) => sum + (v.capacity_kg || 0), 0)
        const totalUco = Object.values(assignment.restaurants).reduce((sum, amount) => sum + amount, 0)

        if (totalUco > totalCapacity) {
            alert(`⚠️ Cannot save: Total UCO (${totalUco.toFixed(1)} kg) exceeds warehouse capacity (${totalCapacity.toFixed(0)} kg).\n\nPlease reduce UCO amounts or remove some restaurants.`)
            return
        }

        // Mark as saved
        setWarehouseAssignments(prev => ({
            ...prev,
            [warehouseId]: {
                ...prev[warehouseId],
                saved: true,
                savedAt: new Date().toISOString()
            }
        }))

        alert(`✓ Assignment saved for ${warehouses.find(w => w.id === warehouseId)?.name}`)
    }

    const handleOptimizeAll = async () => {
        const savedWarehouses = Object.entries(warehouseAssignments).filter(([_, data]) => data.saved)

        if (savedWarehouses.length === 0) {
            alert('Please save at least one warehouse assignment before optimizing')
            return
        }

        setIsOptimizing(true)
        setOptimizationResult(null)

        try {
            const allResults = []

            // Choose endpoint based on optimization type
            const endpoint = optimizationType === 'carbon'
                ? '/api/optimize-routes-carbon'
                : '/api/optimize-routes'

            // Optimize each warehouse sequentially
            for (const [warehouseId, assignment] of savedWarehouses) {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        warehouse_id: warehouseId,
                        pickups: Object.entries(assignment.restaurants).map(([restaurantId, amount]) => ({
                            restaurant_id: restaurantId,
                            uco_amount: amount
                        }))
                    })
                })

                const result = await response.json()
                allResults.push({
                    warehouse_id: warehouseId,
                    warehouse_name: warehouses.find(w => w.id === warehouseId)?.name,
                    ...result
                })
            }

            // Combine results
            const combinedResult = {
                success: true,
                optimization_type: optimizationType,
                warehouses: allResults,
                total_distance_km: allResults.reduce((sum, r) => sum + (r.total_distance_km || 0), 0),
                total_fuel_liters: allResults.reduce((sum, r) => sum + (r.total_fuel_liters || 0), 0),
                total_co2_kg: allResults.reduce((sum, r) => sum + (r.total_co2_kg || 0), 0),
                total_vehicles_used: allResults.reduce((sum, r) => sum + (r.vehicles_used || 0), 0),
                total_restaurants_served: allResults.reduce((sum, r) => sum + (r.restaurants_served || 0), 0)
            }

            setOptimizationResult(combinedResult)

            if (onOptimize) {
                onOptimize(combinedResult)
            }
        } catch (error) {
            console.error('Optimization error:', error)
            alert('Failed to optimize routes. Please try again.')
        } finally {
            setIsOptimizing(false)
        }
    }

    const savedWarehouseCount = Object.values(warehouseAssignments).filter(a => a.saved).length

    // Get all restaurants that are already assigned to other warehouses
    const getAssignedRestaurants = (currentWarehouseId) => {
        const assigned = new Set()
        Object.entries(warehouseAssignments).forEach(([warehouseId, assignment]) => {
            if (warehouseId !== currentWarehouseId) {
                Object.keys(assignment.restaurants || {}).forEach(restaurantId => {
                    assigned.add(restaurantId)
                })
            }
        })
        return assigned
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Global Optimize Button */}
            <div className="card" style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: 'white',
                padding: '20px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ flex: 1 }}>
                        <h3 style={{ margin: 0, marginBottom: '8px', fontSize: '18px' }}>
                            🚀 Global Route Optimization
                        </h3>
                        <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: '12px' }}>
                            {savedWarehouseCount} warehouse{savedWarehouseCount !== 1 ? 's' : ''} configured and ready to optimize
                        </div>
                        
                        {/* Optimization Type Selector */}
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontSize: '12px', fontWeight: 600, opacity: 0.9 }}>
                                Optimize for:
                            </span>
                            <label style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '6px',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 500
                            }}>
                                <input
                                    type="radio"
                                    name="optimizationType"
                                    value="distance"
                                    checked={optimizationType === 'distance'}
                                    onChange={(e) => setOptimizationType(e.target.value)}
                                    style={{ cursor: 'pointer' }}
                                />
                                📏 Shortest Distance
                            </label>
                            <label style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '6px',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 500
                            }}>
                                <input
                                    type="radio"
                                    name="optimizationType"
                                    value="carbon"
                                    checked={optimizationType === 'carbon'}
                                    onChange={(e) => setOptimizationType(e.target.value)}
                                    style={{ cursor: 'pointer' }}
                                />
                                🌱 Lowest Carbon
                            </label>
                        </div>
                    </div>
                    <button
                        onClick={handleOptimizeAll}
                        disabled={savedWarehouseCount === 0 || isOptimizing}
                        style={{
                            padding: '14px 28px',
                            background: isOptimizing ? '#94a3b8' : 'white',
                            color: isOptimizing ? 'white' : '#2563eb',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '15px',
                            fontWeight: 700,
                            cursor: savedWarehouseCount === 0 || isOptimizing ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {isOptimizing ? (
                            <>
                                <span style={{ animation: 'spin 1s linear infinite' }}>⚙️</span>
                                Optimizing All...
                            </>
                        ) : (
                            <>
                                <span>⚡</span>
                                OPTIMIZE ALL ROUTES
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Optimization Results */}
            {optimizationResult && (
                <div className="card">
                    <div className="card-header">
                        <h3>
                            ✓ Optimization Complete 
                            {optimizationResult.optimization_type === 'carbon' ? ' 🌱' : ' 📏'}
                        </h3>
                        <span className="card-badge" style={{ background: '#10b981' }}>
                            {optimizationResult.warehouses?.length} Warehouses • 
                            {optimizationResult.optimization_type === 'carbon' ? ' Lowest Carbon' : ' Shortest Distance'}
                        </span>
                    </div>
                    <div className="card-body" style={{ padding: '20px' }}>
                        {/* Summary Cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px', marginBottom: '20px' }}>
                            <div style={{
                                background: '#f0fdf4',
                                border: '1px solid #86efac',
                                borderRadius: '8px',
                                padding: '12px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '11px', color: '#166534', marginBottom: '4px' }}>
                                    Vehicles Used
                                </div>
                                <div style={{ fontSize: '24px', fontWeight: 800, color: '#166534' }}>
                                    {optimizationResult.total_vehicles_used}
                                </div>
                            </div>
                            <div style={{
                                background: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                borderRadius: '8px',
                                padding: '12px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '11px', color: '#1e40af', marginBottom: '4px' }}>
                                    Total Distance
                                </div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#1e40af' }}>
                                    {optimizationResult.total_distance_km.toFixed(1)} km
                                </div>
                            </div>
                            <div style={{
                                background: '#fef3c7',
                                border: '1px solid #fde047',
                                borderRadius: '8px',
                                padding: '12px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '11px', color: '#92400e', marginBottom: '4px' }}>
                                    Fuel Consumption
                                </div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#92400e' }}>
                                    {optimizationResult.total_fuel_liters.toFixed(1)} L
                                </div>
                            </div>
                            <div style={{
                                background: '#fef2f2',
                                border: '1px solid #fecaca',
                                borderRadius: '8px',
                                padding: '12px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '11px', color: '#991b1b', marginBottom: '4px' }}>
                                    CO₂ Emissions
                                </div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#991b1b' }}>
                                    {optimizationResult.total_co2_kg.toFixed(1)} kg
                                </div>
                            </div>
                            <div style={{
                                background: '#f5f3ff',
                                border: '1px solid #c4b5fd',
                                borderRadius: '8px',
                                padding: '12px',
                                textAlign: 'center'
                            }}>
                                <div style={{ fontSize: '11px', color: '#5b21b6', marginBottom: '4px' }}>
                                    Restaurants
                                </div>
                                <div style={{ fontSize: '20px', fontWeight: 800, color: '#5b21b6' }}>
                                    {optimizationResult.total_restaurants_served}
                                </div>
                            </div>
                        </div>

                        {/* Per-Warehouse Results */}
                        <div style={{
                            fontSize: '12px',
                            fontWeight: 700,
                            color: '#64748b',
                            textTransform: 'uppercase',
                            letterSpacing: '1px',
                            marginBottom: '12px'
                        }}>
                            Results by Warehouse
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {optimizationResult.warehouses?.map((warehouseResult, idx) => (
                                <div key={idx} style={{
                                    background: '#f8fafc',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    padding: '16px'
                                }}>
                                    <div style={{
                                        fontSize: '14px',
                                        fontWeight: 700,
                                        color: '#1e293b',
                                        marginBottom: '12px'
                                    }}>
                                        🏭 {warehouseResult.warehouse_name}
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '12px' }}>
                                        <div>
                                            <div style={{ fontSize: '10px', color: '#64748b' }}>Vehicles</div>
                                            <div style={{ fontSize: '16px', fontWeight: 700 }}>{warehouseResult.vehicles_used}</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '10px', color: '#64748b' }}>Distance</div>
                                            <div style={{ fontSize: '16px', fontWeight: 700 }}>{warehouseResult.total_distance_km?.toFixed(1)} km</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '10px', color: '#64748b' }}>Fuel</div>
                                            <div style={{ fontSize: '16px', fontWeight: 700 }}>{warehouseResult.total_fuel_liters?.toFixed(1)} L</div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '10px', color: '#64748b' }}>CO₂</div>
                                            <div style={{ fontSize: '16px', fontWeight: 700 }}>{warehouseResult.total_co2_kg?.toFixed(1)} kg</div>
                                        </div>
                                    </div>

                                    {/* Routes for this warehouse */}
                                    {warehouseResult.routes && warehouseResult.routes.length > 0 && (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {warehouseResult.routes.map((route, routeIdx) => {
                                                // Generate Google Maps URL
                                                const generateGoogleMapsUrl = (polyline) => {
                                                    if (!polyline || polyline.length < 2) return null
                                                    const origin = `${polyline[0][0]},${polyline[0][1]}`
                                                    const destination = `${polyline[polyline.length - 1][0]},${polyline[polyline.length - 1][1]}`
                                                    const waypoints = polyline.slice(1, -1).map(p => `${p[0]},${p[1]}`).join('|')
                                                    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`
                                                    if (waypoints) url += `&waypoints=${waypoints}`
                                                    url += '&travelmode=driving'
                                                    return url
                                                }

                                                const mapsUrl = generateGoogleMapsUrl(route.polyline)

                                                return (
                                                    <div key={routeIdx} style={{
                                                        background: 'white',
                                                        border: '1px solid #e5e7eb',
                                                        borderRadius: '6px',
                                                        padding: '10px',
                                                        flex: '1 1 calc(50% - 4px)',
                                                        minWidth: '200px'
                                                    }}>
                                                        <div style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                            marginBottom: '6px'
                                                        }}>
                                                            <div style={{
                                                                fontSize: '12px',
                                                                fontWeight: 700,
                                                                fontFamily: 'monospace'
                                                            }}>
                                                                {route.vehicle_id}
                                                            </div>
                                                            {mapsUrl && (
                                                                <a
                                                                    href={mapsUrl}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    style={{
                                                                        padding: '4px 8px',
                                                                        background: '#3b82f6',
                                                                        color: 'white',
                                                                        borderRadius: '4px',
                                                                        fontSize: '10px',
                                                                        fontWeight: 600,
                                                                        textDecoration: 'none'
                                                                    }}
                                                                >
                                                                    📍 Maps
                                                                </a>
                                                            )}
                                                        </div>
                                                        <div style={{ fontSize: '10px', color: '#64748b', lineHeight: 1.6 }}>
                                                            <div>{route.stops} stops • {route.distance_km?.toFixed(1)} km</div>
                                                            <div>Load: {route.total_load_kg?.toFixed(1)} kg • Fuel: {route.fuel_liters?.toFixed(2)} L</div>
                                                            <div>Mileage: {route.mileage_km_per_liter?.toFixed(1)} km/L • CO₂: {route.co2_kg?.toFixed(2)} kg</div>
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Warehouse Assignment Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
                {warehouses.map(warehouse => {
                    const assignment = warehouseAssignments[warehouse.id] || { restaurants: {}, saved: false }
                    const isSaved = assignment.saved
                    const restaurantCount = Object.keys(assignment.restaurants).length
                    const totalUcoForWarehouse = Object.values(assignment.restaurants).reduce((sum, amount) => sum + amount, 0)

                    // Calculate warehouse fleet capacity
                    const warehouseVehicles = vehicles.filter(v => {
                        return Math.abs(v.lat - warehouse.lat) < 0.01 &&
                            Math.abs(v.lng - warehouse.lng) < 0.01
                    })
                    const totalCapacity = warehouseVehicles.reduce((sum, v) => sum + (v.capacity_kg || 0), 0)
                    const capacityUsed = totalUcoForWarehouse
                    const capacityRemaining = totalCapacity - capacityUsed
                    const capacityPercent = totalCapacity > 0 ? (capacityUsed / totalCapacity) * 100 : 0
                    const isOverCapacity = capacityUsed > totalCapacity

                    return (
                        <div key={warehouse.id} className="card" style={{
                            border: isSaved ? '2px solid #10b981' : (isOverCapacity ? '2px solid #ef4444' : '1px solid #e5e7eb')
                        }}>
                            <div className="card-header" style={{
                                background: isSaved ? '#f0fdf4' : (isOverCapacity ? '#fef2f2' : 'white'),
                                borderBottom: isSaved ? '1px solid #86efac' : (isOverCapacity ? '1px solid #fecaca' : '1px solid #e5e7eb')
                            }}>
                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    🏭 {warehouse.name}
                                    {isSaved && <span style={{ fontSize: '16px' }}>✓</span>}
                                    {isOverCapacity && <span style={{ fontSize: '16px' }}>⚠️</span>}
                                </h3>
                                <span className="card-badge" style={{
                                    background: isSaved ? '#10b981' : (isOverCapacity ? '#ef4444' : '#94a3b8')
                                }}>
                                    {restaurantCount} restaurants
                                </span>
                            </div>
                            <div className="card-body" style={{ padding: '16px' }}>
                                {/* Warehouse Info */}
                                <div style={{
                                    background: '#f8fafc',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    marginBottom: '16px'
                                }}>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
                                        Location
                                    </div>
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
                                        {warehouse.address || warehouse.state}
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>
                                        Fleet: {warehouseVehicles.length} vehicles • {totalCapacity.toFixed(0)} kg capacity
                                    </div>
                                </div>

                                {/* Capacity Bar */}
                                <div style={{
                                    background: '#f8fafc',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    marginBottom: '16px',
                                    border: isOverCapacity ? '2px solid #ef4444' : '1px solid #e5e7eb'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '8px'
                                    }}>
                                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b' }}>
                                            CAPACITY
                                        </div>
                                        <div style={{
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            color: isOverCapacity ? '#ef4444' : (capacityPercent > 90 ? '#f59e0b' : '#10b981')
                                        }}>
                                            {capacityUsed.toFixed(1)} / {totalCapacity.toFixed(0)} kg
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div style={{
                                        width: '100%',
                                        height: '8px',
                                        background: '#e5e7eb',
                                        borderRadius: '4px',
                                        overflow: 'hidden',
                                        marginBottom: '8px'
                                    }}>
                                        <div style={{
                                            width: `${Math.min(capacityPercent, 100)}%`,
                                            height: '100%',
                                            background: isOverCapacity ? '#ef4444' : (capacityPercent > 90 ? '#f59e0b' : '#10b981'),
                                            transition: 'width 0.3s ease'
                                        }}></div>
                                    </div>

                                    <div style={{
                                        fontSize: '10px',
                                        color: isOverCapacity ? '#ef4444' : '#64748b',
                                        display: 'flex',
                                        justifyContent: 'space-between'
                                    }}>
                                        <span>{capacityPercent.toFixed(1)}% used</span>
                                        <span>
                                            {isOverCapacity ? (
                                                <strong>⚠️ OVER CAPACITY by {Math.abs(capacityRemaining).toFixed(1)} kg</strong>
                                            ) : (
                                                `${capacityRemaining.toFixed(1)} kg remaining`
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Restaurant Selection */}
                                <div style={{
                                    maxHeight: '300px',
                                    overflowY: 'auto',
                                    marginBottom: '16px'
                                }}>
                                    {restaurants.map(restaurant => {
                                        const isSelected = !!assignment.restaurants[restaurant.id]
                                        const assignedRestaurants = getAssignedRestaurants(warehouse.id)
                                        const isAssignedToOther = assignedRestaurants.has(restaurant.id)
                                        const isDisabled = isAssignedToOther && !isSelected

                                        return (
                                            <div key={restaurant.id} style={{
                                                marginBottom: '8px',
                                                border: '1px solid #e5e7eb',
                                                borderRadius: '6px',
                                                overflow: 'hidden',
                                                opacity: isDisabled ? 0.5 : 1
                                            }}>
                                                <div
                                                    onClick={() => !isDisabled && handleRestaurantToggle(warehouse.id, restaurant.id)}
                                                    style={{
                                                        padding: '10px',
                                                        background: isSelected ? '#eff6ff' : (isDisabled ? '#f9fafb' : 'white'),
                                                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px'
                                                    }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        disabled={isDisabled}
                                                        onChange={() => { }}
                                                        style={{ cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                                                    />
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{
                                                            fontSize: '13px',
                                                            fontWeight: 600,
                                                            color: isDisabled ? '#9ca3af' : '#1e293b'
                                                        }}>
                                                            {restaurant.name}
                                                            {isDisabled && (
                                                                <span style={{
                                                                    marginLeft: '8px',
                                                                    fontSize: '10px',
                                                                    color: '#ef4444',
                                                                    fontWeight: 700,
                                                                    textTransform: 'uppercase',
                                                                    letterSpacing: '0.5px'
                                                                }}>
                                                                    • Assigned
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                                                            {restaurant.area || restaurant.city}
                                                        </div>
                                                    </div>
                                                </div>
                                                {isSelected && (
                                                    <div style={{
                                                        padding: '10px',
                                                        background: '#f8fafc',
                                                        borderTop: '1px solid #e5e7eb'
                                                    }}>
                                                        <label style={{
                                                            display: 'block',
                                                            fontSize: '10px',
                                                            fontWeight: 600,
                                                            color: '#64748b',
                                                            marginBottom: '4px',
                                                            textTransform: 'uppercase'
                                                        }}>
                                                            UCO Amount (kg)
                                                        </label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.1"
                                                            value={assignment.restaurants[restaurant.id]}
                                                            onChange={(e) => handleUcoAmountChange(warehouse.id, restaurant.id, e.target.value)}
                                                            style={{
                                                                width: '120px',
                                                                padding: '6px 8px',
                                                                border: '1px solid #cbd5e1',
                                                                borderRadius: '4px',
                                                                fontSize: '13px',
                                                                fontWeight: 600
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>

                                {/* Save Button */}
                                <button
                                    onClick={() => handleSaveWarehouseAssignment(warehouse.id)}
                                    disabled={restaurantCount === 0 || isOverCapacity}
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        background: isSaved ? '#10b981' : (isOverCapacity ? '#ef4444' : (restaurantCount === 0 ? '#94a3b8' : '#3b82f6')),
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        fontWeight: 700,
                                        cursor: (restaurantCount === 0 || isOverCapacity) ? 'not-allowed' : 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        opacity: isOverCapacity ? 0.7 : 1
                                    }}
                                >
                                    {isOverCapacity ? (
                                        <>
                                            <span>⚠️</span>
                                            Over Capacity - Cannot Save
                                        </>
                                    ) : isSaved ? (
                                        <>
                                            <span>✓</span>
                                            Saved
                                        </>
                                    ) : (
                                        <>
                                            <span>💾</span>
                                            Save Assignment
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default AssignFleets
