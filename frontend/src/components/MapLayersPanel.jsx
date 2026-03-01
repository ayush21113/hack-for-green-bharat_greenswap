import React from 'react'

const Icon = {
    Layers: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
        </svg>
    ),
    Eye: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    ),
    EyeOff: () => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    )
}

function MapLayersPanel({ filters, onToggleFilter, showVoronoi, onToggleVoronoi, counts }) {
    return (
        <div className="card" style={{ height: 'fit-content' }}>
            <div className="card-header">
                <h3>
                    <Icon.Layers />
                    Map Layers
                </h3>
                <span className="card-badge">Controls</span>
            </div>
            <div className="card-body" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {/* Vehicles Toggle */}
                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: filters.vehicles ? '#eff6ff' : '#f9fafb',
                        border: `2px solid ${filters.vehicles ? '#3b82f6' : '#e5e7eb'}`,
                        transition: 'all 0.2s ease'
                    }}>
                        <input
                            type="checkbox"
                            checked={filters.vehicles}
                            onChange={() => onToggleFilter('vehicles')}
                            style={{
                                width: '18px',
                                height: '18px',
                                cursor: 'pointer',
                                accentColor: '#3b82f6'
                            }}
                        />
                        <span style={{
                            fontSize: '20px',
                            lineHeight: 1
                        }}>🚛</span>
                        <div style={{ flex: 1 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 600,
                                color: '#1e293b'
                            }}>
                                Vehicles
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: '#64748b'
                            }}>
                                {counts.vehicles} fleet vehicles
                            </div>
                        </div>
                    </label>

                    {/* Warehouses Toggle */}
                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: filters.warehouses ? '#ecfdf5' : '#f9fafb',
                        border: `2px solid ${filters.warehouses ? '#10b981' : '#e5e7eb'}`,
                        transition: 'all 0.2s ease'
                    }}>
                        <input
                            type="checkbox"
                            checked={filters.warehouses}
                            onChange={() => onToggleFilter('warehouses')}
                            style={{
                                width: '18px',
                                height: '18px',
                                cursor: 'pointer',
                                accentColor: '#10b981'
                            }}
                        />
                        <span style={{
                            fontSize: '20px',
                            lineHeight: 1
                        }}>🏭</span>
                        <div style={{ flex: 1 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 600,
                                color: '#1e293b'
                            }}>
                                Warehouses
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: '#64748b'
                            }}>
                                {counts.warehouses} locations
                            </div>
                        </div>
                    </label>

                    {/* Restaurants Toggle */}
                    <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        cursor: 'pointer',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: filters.restaurants ? '#fff7ed' : '#f9fafb',
                        border: `2px solid ${filters.restaurants ? '#f59e0b' : '#e5e7eb'}`,
                        transition: 'all 0.2s ease'
                    }}>
                        <input
                            type="checkbox"
                            checked={filters.restaurants}
                            onChange={() => onToggleFilter('restaurants')}
                            style={{
                                width: '18px',
                                height: '18px',
                                cursor: 'pointer',
                                accentColor: '#f59e0b'
                            }}
                        />
                        <span style={{
                            fontSize: '20px',
                            lineHeight: 1
                        }}>🍽️</span>
                        <div style={{ flex: 1 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 600,
                                color: '#1e293b'
                            }}>
                                Restaurants
                            </div>
                            <div style={{
                                fontSize: '11px',
                                color: '#64748b'
                            }}>
                                {counts.restaurants} pickup points
                            </div>
                        </div>
                    </label>

                    {/* Routes Toggle - REMOVED, now in separate tab */}

                    {/* Service Areas Toggle - Compact */}
                    <div style={{
                        borderTop: '1px solid #e5e7eb',
                        paddingTop: '8px',
                        marginTop: '4px'
                    }}>
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            cursor: 'pointer',
                            padding: '6px 8px',
                            borderRadius: '6px',
                            background: '#f9fafb',
                            transition: 'all 0.2s ease'
                        }}>
                            <input
                                type="checkbox"
                                checked={showVoronoi}
                                onChange={onToggleVoronoi}
                                style={{
                                    width: '16px',
                                    height: '16px',
                                    cursor: 'pointer',
                                    accentColor: '#22c55e'
                                }}
                            />
                            <div style={{ flex: 1 }}>
                                <div style={{
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    color: '#1e293b'
                                }}>
                                    Service Areas
                                </div>
                            </div>
                        </label>
                    </div>

                    {/* Quick Actions */}
                    <div style={{
                        display: 'flex',
                        gap: '8px',
                        marginTop: '8px'
                    }}>
                        <button
                            onClick={() => {
                                onToggleFilter('vehicles', true)
                                onToggleFilter('warehouses', true)
                                onToggleFilter('restaurants', true)
                            }}
                            style={{
                                flex: 1,
                                padding: '8px',
                                background: '#fff',
                                color: '#3b82f6',
                                border: '1px solid #3b82f6',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            Show All
                        </button>
                        <button
                            onClick={() => {
                                onToggleFilter('vehicles', false)
                                onToggleFilter('warehouses', false)
                                onToggleFilter('restaurants', false)
                            }}
                            style={{
                                flex: 1,
                                padding: '8px',
                                background: '#fff',
                                color: '#64748b',
                                border: '1px solid #e5e7eb',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            Hide All
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MapLayersPanel
