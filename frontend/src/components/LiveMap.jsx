import React, { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import VoronoiLayer from './VoronoiLayer'

// Professional blue dot for warehouses
function warehouseIcon() {
    return L.divIcon({
        className: 'warehouse-marker',
        html: `<div style="
      background: #2563eb;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.5);
      cursor: pointer;
    "></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
    })
}

// Professional red dot for restaurants
function restaurantIcon() {
    return L.divIcon({
        className: 'restaurant-marker',
        html: `<div style="
      background: #dc2626;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 2px 6px rgba(220, 38, 38, 0.5);
      cursor: pointer;
    "></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
    })
}

// Professional vehicle icon
function createVehicleIcon(vehicle) {
    const { speed } = vehicle
    let color = '#3b82f6' // normal blue

    if (speed === 0) {
        color = '#8b5cf6' // idle - purple
    } else if (speed > 80) {
        color = '#ef4444' // overspeed - red
    } else if (speed > 60) {
        color = '#f59e0b' // fast - orange
    }

    return L.divIcon({
        className: 'vehicle-marker',
        html: `<div style="
      background: ${color};
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.4);
      cursor: pointer;
      transition: transform 0.2s;
    "></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
    })
}

// Auto-fit map bounds
function FitBounds({ vehicles }) {
    const map = useMap()
    useEffect(() => {
        if (vehicles.length > 0) {
            const validVehicles = vehicles.filter(v => v.lat && v.lng && v.lat !== 0)
            if (validVehicles.length > 0) {
                const bounds = validVehicles.map(v => [v.lat, v.lng])
                map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 })
            }
        }
    }, []) // Only on mount
    return null
}

const ROUTE_COLORS = {
    V001: '#3b82f6',
    V002: '#10b981',
    V003: '#f59e0b',
}

function LiveMap({ vehicles, routes, warehouses, restaurants, selectedVehicle, onSelectVehicle, filters, showVoronoi }) {
    const center = [28.6139, 77.2190] // Delhi

    return (
        <div style={{ position: 'relative', height: '100%', width: '100%' }}>

            <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />
                <FitBounds vehicles={vehicles} />

                {/* Voronoi diagram for warehouse service areas */}
                {showVoronoi && <VoronoiLayer warehouses={warehouses} restaurants={restaurants} />}

                {/* Route polylines - Always visible */}
                {routes.map(route => (
                    <Polyline
                        key={route.vehicle_id}
                        positions={route.polyline.map(p => [p[0], p[1]])}
                        color={ROUTE_COLORS[route.vehicle_id] || '#3b82f6'}
                        weight={selectedVehicle === route.vehicle_id ? 5 : 3}
                        opacity={selectedVehicle && selectedVehicle !== route.vehicle_id ? 0.3 : 0.8}
                        dashArray={selectedVehicle === route.vehicle_id ? '' : '10 5'}
                    />
                ))}

                {/* Vehicle markers */}
                {filters.vehicles && vehicles.map(v => (
                    v.lat && v.lng && v.lat !== 0 ? (
                        <Marker
                            key={v.id}
                            position={[v.lat, v.lng]}
                            icon={createVehicleIcon(v)}
                            eventHandlers={{
                                click: () => onSelectVehicle && onSelectVehicle(v.id)
                            }}
                        >
                            <Popup>
                                <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '220px' }}>
                                    <div style={{
                                        fontSize: '15px',
                                        fontWeight: 700,
                                        color: '#1e293b',
                                        marginBottom: '8px',
                                        paddingBottom: '8px',
                                        borderBottom: '2px solid #e2e8f0'
                                    }}>
                                        🚛 {v.id}
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.8 }}>
                                        <div style={{ marginBottom: '4px' }}>
                                            <span style={{ color: '#64748b' }}>Type:</span> <strong>{v.type}</strong>
                                        </div>
                                        <div style={{ marginBottom: '4px' }}>
                                            <span style={{ color: '#64748b' }}>Speed:</span> <strong>{v.speed?.toFixed(1)} km/h</strong>
                                        </div>
                                        <div style={{ marginBottom: '4px' }}>
                                            <span style={{ color: '#64748b' }}>Load:</span> <strong>{v.load_kg?.toFixed(1)} / {v.capacity_kg} kg</strong>
                                        </div>
                                        <div style={{ marginBottom: '4px' }}>
                                            <span style={{ color: '#64748b' }}>Capacity:</span> <strong>{v.capacity_pct?.toFixed(1)}%</strong>
                                        </div>
                                        <div style={{ marginBottom: '8px' }}>
                                            <span style={{ color: '#64748b' }}>Fuel:</span> <strong>{v.fuel_type}</strong>
                                        </div>
                                        <a
                                            href={`https://www.google.com/maps?q=${v.lat},${v.lng}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                color: '#3b82f6',
                                                textDecoration: 'none',
                                                fontWeight: 600,
                                                fontSize: '11px'
                                            }}
                                        >
                                            📍 View on Google Maps →
                                        </a>
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    ) : null
                ))}

                {/* Warehouse markers - Blue dots */}
                {filters.warehouses && warehouses.map(w => (
                    <Marker key={w.id} position={[w.lat, w.lng]} icon={warehouseIcon()}>
                        <Popup>
                            <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '200px' }}>
                                <div style={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    color: '#1e293b',
                                    marginBottom: '8px',
                                    paddingBottom: '8px',
                                    borderBottom: '2px solid #e2e8f0'
                                }}>
                                    🏭 {w.name}
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.6 }}>
                                    <div style={{ marginBottom: '4px' }}>
                                        <span style={{ color: '#64748b' }}>ID:</span> <strong>{w.id}</strong>
                                    </div>
                                    <div style={{ marginBottom: '4px' }}>
                                        <span style={{ color: '#64748b' }}>State:</span> <strong>{w.state}</strong>
                                    </div>
                                    <div style={{ marginBottom: '8px', color: '#64748b', fontSize: '10px' }}>
                                        {w.address}
                                    </div>
                                    <a
                                        href={`https://www.google.com/maps?q=${w.lat},${w.lng}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            color: '#2563eb',
                                            textDecoration: 'none',
                                            fontWeight: 600,
                                            fontSize: '11px'
                                        }}
                                    >
                                        📍 View on Google Maps →
                                    </a>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}

                {/* Restaurant markers - Red dots */}
                {filters.restaurants && restaurants.map(r => (
                    <Marker key={r.id} position={[r.lat, r.lng]} icon={restaurantIcon()}>
                        <Popup>
                            <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '200px' }}>
                                <div style={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    color: '#1e293b',
                                    marginBottom: '8px',
                                    paddingBottom: '8px',
                                    borderBottom: '2px solid #e2e8f0'
                                }}>
                                    🍽️ {r.name}
                                </div>
                                <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.6 }}>
                                    <div style={{ marginBottom: '4px' }}>
                                        <span style={{ color: '#64748b' }}>ID:</span> <strong>{r.id}</strong>
                                    </div>
                                    <div style={{ marginBottom: '4px' }}>
                                        <span style={{ color: '#64748b' }}>Area:</span> <strong>{r.area || r.city}</strong>
                                    </div>
                                    <div style={{ marginBottom: '8px' }}>
                                        <span style={{ color: '#64748b' }}>City:</span> <strong>{r.city}</strong>
                                    </div>
                                    <a
                                        href={`https://www.google.com/maps?q=${r.lat},${r.lng}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            color: '#dc2626',
                                            textDecoration: 'none',
                                            fontWeight: 600,
                                            fontSize: '11px'
                                        }}
                                    >
                                        📍 View on Google Maps →
                                    </a>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Map Legend */}
            <div style={{
                position: 'absolute',
                bottom: '20px',
                left: '20px',
                background: 'white',
                padding: '12px 16px',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                fontFamily: 'Inter, sans-serif',
                fontSize: '12px',
                zIndex: 1000,
                minWidth: '180px'
            }}>
                <div style={{ fontWeight: 700, marginBottom: '8px', color: '#1e293b', fontSize: '13px' }}>
                    Map Legend
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            background: '#2563eb',
                            border: '3px solid white',
                            boxShadow: '0 1px 4px rgba(37, 99, 235, 0.5)'
                        }}></div>
                        <span style={{ color: '#475569' }}>Warehouse</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: '#dc2626',
                            border: '2px solid white',
                            boxShadow: '0 1px 4px rgba(220, 38, 38, 0.5)',
                            marginLeft: '2px'
                        }}></div>
                        <span style={{ color: '#475569', marginLeft: '2px' }}>Restaurant</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '50%',
                            background: '#3b82f6',
                            border: '3px solid white',
                            boxShadow: '0 1px 4px rgba(59, 130, 246, 0.5)',
                            marginLeft: '1px'
                        }}></div>
                        <span style={{ color: '#475569', marginLeft: '1px' }}>Vehicle (Moving)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '50%',
                            background: '#8b5cf6',
                            border: '3px solid white',
                            boxShadow: '0 1px 4px rgba(139, 92, 246, 0.5)',
                            marginLeft: '1px'
                        }}></div>
                        <span style={{ color: '#475569', marginLeft: '1px' }}>Vehicle (Idle)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
                        <div style={{
                            width: '24px',
                            height: '3px',
                            background: 'linear-gradient(90deg, rgba(59,130,246,0.3) 0%, rgba(59,130,246,0.8) 100%)',
                            borderRadius: '2px'
                        }}></div>
                        <span style={{ color: '#475569' }}>Route Path</span>
                    </div>
                </div>
                <div style={{
                    marginTop: '8px',
                    paddingTop: '8px',
                    borderTop: '1px solid #e5e7eb',
                    fontSize: '10px',
                    color: '#94a3b8',
                    fontStyle: 'italic'
                }}>
                    Click markers for details
                </div>
            </div>
        </div>
    )
}

export default LiveMap
