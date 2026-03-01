import React, { useState, useEffect } from 'react'

function FleetHistory({ warehouses }) {
    const [assignments, setAssignments] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedAssignment, setSelectedAssignment] = useState(null)
    const [filterWarehouse, setFilterWarehouse] = useState('')
    const [filterStatus, setFilterStatus] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [editForm, setEditForm] = useState({})

    const API_URL = window.location.hostname === 'localhost'
        ? 'http://localhost:8000'
        : `http://${window.location.hostname}:8000`

    const fetchAssignments = async () => {
        setLoading(true)
        try {
            let url = `${API_URL}/api/fleet-assignments?limit=100`
            if (filterWarehouse) url += `&warehouse_id=${filterWarehouse}`
            if (filterStatus) url += `&status=${filterStatus}`
            
            const response = await fetch(url)
            const data = await response.json()
            setAssignments(data.assignments || [])
        } catch (error) {
            console.error('Failed to fetch assignments:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAssignments()
    }, [filterWarehouse, filterStatus])

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this assignment?')) return
        
        try {
            const response = await fetch(`${API_URL}/api/fleet-assignments/${id}`, {
                method: 'DELETE'
            })
            
            if (response.ok) {
                alert('Assignment deleted successfully')
                fetchAssignments()
                if (selectedAssignment?.id === id) {
                    setSelectedAssignment(null)
                }
            }
        } catch (error) {
            console.error('Failed to delete assignment:', error)
            alert('Failed to delete assignment')
        }
    }

    const handleEdit = (assignment) => {
        setEditingId(assignment.id)
        setEditForm({
            assignment_name: assignment.assignment_name,
            status: assignment.status,
            notes: assignment.notes || '',
            restaurants: assignment.restaurants.map(r => ({...r})) // Deep copy
        })
    }

    const handleSaveEdit = async (id) => {
        try {
            // Recalculate total UCO from edited restaurants
            const total_uco_kg = editForm.restaurants.reduce((sum, r) => sum + (parseFloat(r.uco_kg) || 0), 0)
            
            const response = await fetch(`${API_URL}/api/fleet-assignments/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...editForm,
                    total_uco_kg // Update total UCO
                })
            })
            
            if (response.ok) {
                alert('Assignment updated successfully')
                setEditingId(null)
                fetchAssignments()
                // Update selected assignment if it's the one being edited
                if (selectedAssignment?.id === id) {
                    const updatedAssignment = await fetch(`${API_URL}/api/fleet-assignments/${id}`).then(r => r.json())
                    setSelectedAssignment(updatedAssignment)
                }
            }
        } catch (error) {
            console.error('Failed to update assignment:', error)
            alert('Failed to update assignment')
        }
    }

    const handleRestaurantUcoChange = (restaurantId, newUco) => {
        setEditForm(prev => ({
            ...prev,
            restaurants: prev.restaurants.map(r => 
                r.id === restaurantId ? {...r, uco_kg: parseFloat(newUco) || 0} : r
            )
        }))
    }

    const getWarehouseName = (warehouseId) => {
        const warehouse = warehouses.find(w => w.id === warehouseId)
        return warehouse ? warehouse.name : warehouseId
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'planned': return '#3b82f6'
            case 'in_progress': return '#f59e0b'
            case 'completed': return '#10b981'
            case 'cancelled': return '#ef4444'
            default: return '#64748b'
        }
    }

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '20px', minHeight: '600px' }}>
            {/* Left Panel - Assignments List */}
            <div className="card">
                <div className="card-header">
                    <h3>📋 Fleet Assignment History</h3>
                    <span className="card-badge">{assignments.length} records</span>
                </div>
                
                {/* Filters */}
                <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb', display: 'flex', gap: '12px' }}>
                    <select
                        value={filterWarehouse}
                        onChange={(e) => setFilterWarehouse(e.target.value)}
                        style={{
                            flex: 1,
                            padding: '8px 12px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '6px',
                            fontSize: '13px'
                        }}
                    >
                        <option value="">All Warehouses</option>
                        {warehouses.map(w => (
                            <option key={w.id} value={w.id}>{w.name}</option>
                        ))}
                    </select>
                    
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        style={{
                            flex: 1,
                            padding: '8px 12px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '6px',
                            fontSize: '13px'
                        }}
                    >
                        <option value="">All Status</option>
                        <option value="planned">Planned</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                <div className="card-body" style={{ padding: '16px', maxHeight: '600px', overflowY: 'auto' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            Loading...
                        </div>
                    ) : assignments.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                            <div style={{ fontSize: '14px', fontWeight: 500 }}>
                                No assignments found
                            </div>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {assignments.map(assignment => (
                                <div
                                    key={assignment.id}
                                    onClick={() => setSelectedAssignment(assignment)}
                                    style={{
                                        border: `2px solid ${selectedAssignment?.id === assignment.id ? '#3b82f6' : '#e5e7eb'}`,
                                        borderRadius: '8px',
                                        padding: '12px',
                                        cursor: 'pointer',
                                        background: selectedAssignment?.id === assignment.id ? '#eff6ff' : 'white',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {editingId === assignment.id ? (
                                        <div onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="text"
                                                value={editForm.assignment_name}
                                                onChange={(e) => setEditForm({...editForm, assignment_name: e.target.value})}
                                                style={{
                                                    width: '100%',
                                                    padding: '6px',
                                                    marginBottom: '8px',
                                                    border: '1px solid #cbd5e1',
                                                    borderRadius: '4px',
                                                    fontSize: '13px'
                                                }}
                                            />
                                            <select
                                                value={editForm.status}
                                                onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                                                style={{
                                                    width: '100%',
                                                    padding: '6px',
                                                    marginBottom: '8px',
                                                    border: '1px solid #cbd5e1',
                                                    borderRadius: '4px',
                                                    fontSize: '13px'
                                                }}
                                            >
                                                <option value="planned">Planned</option>
                                                <option value="in_progress">In Progress</option>
                                                <option value="completed">Completed</option>
                                                <option value="cancelled">Cancelled</option>
                                            </select>
                                            <textarea
                                                value={editForm.notes}
                                                onChange={(e) => setEditForm({...editForm, notes: e.target.value})}
                                                placeholder="Notes..."
                                                style={{
                                                    width: '100%',
                                                    padding: '6px',
                                                    marginBottom: '8px',
                                                    border: '1px solid #cbd5e1',
                                                    borderRadius: '4px',
                                                    fontSize: '12px',
                                                    minHeight: '60px'
                                                }}
                                            />
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    onClick={() => handleSaveEdit(assignment.id)}
                                                    style={{
                                                        flex: 1,
                                                        padding: '6px',
                                                        background: '#10b981',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    onClick={() => setEditingId(null)}
                                                    style={{
                                                        flex: 1,
                                                        padding: '6px',
                                                        background: '#94a3b8',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
                                                        {assignment.assignment_name}
                                                    </div>
                                                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                                                        {getWarehouseName(assignment.warehouse_id)} • {new Date(assignment.assignment_date).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div style={{
                                                    padding: '4px 8px',
                                                    background: getStatusColor(assignment.status),
                                                    color: 'white',
                                                    borderRadius: '4px',
                                                    fontSize: '10px',
                                                    fontWeight: 600,
                                                    textTransform: 'uppercase'
                                                }}>
                                                    {assignment.status}
                                                </div>
                                            </div>
                                            
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '11px', color: '#64748b' }}>
                                                <div>🍽️ {assignment.total_restaurants} restaurants</div>
                                                <div>📦 {assignment.total_uco_kg.toFixed(1)} kg</div>
                                                <div>🚛 {assignment.vehicles_used} vehicles</div>
                                            </div>
                                            
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                                                <div>📍 {assignment.total_distance_km.toFixed(1)} km</div>
                                                <div>💨 {assignment.total_co2_kg.toFixed(1)} kg CO₂</div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Right Panel - Assignment Details */}
            <div className="card">
                <div className="card-header">
                    <h3>📄 Details</h3>
                </div>
                <div className="card-body" style={{ padding: '16px' }}>
                    {!selectedAssignment ? (
                        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                            <div style={{ fontSize: '14px', fontWeight: 500 }}>
                                Select an assignment to view details
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
                                    Assignment Name
                                </div>
                                <div style={{ fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
                                    {selectedAssignment.assignment_name}
                                </div>
                            </div>

                            {selectedAssignment.notes && (
                                <div style={{ marginBottom: '16px', padding: '12px', background: '#f8fafc', borderRadius: '6px' }}>
                                    <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '4px' }}>
                                        Notes
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#475569' }}>
                                        {selectedAssignment.notes}
                                    </div>
                                </div>
                            )}

                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '8px', fontWeight: 600 }}>
                                    Routes ({selectedAssignment.routes.length})
                                </div>
                                {selectedAssignment.routes.map((route, idx) => (
                                    <div key={idx} style={{
                                        padding: '8px',
                                        background: '#f9fafb',
                                        borderRadius: '6px',
                                        marginBottom: '6px',
                                        fontSize: '12px'
                                    }}>
                                        <div style={{ fontWeight: 700, fontFamily: 'monospace' }}>
                                            {route.vehicle_id}
                                        </div>
                                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                                            {route.stops} stops • {route.distance_km?.toFixed(1)} km • {route.total_load_kg?.toFixed(1)} kg
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '8px', fontWeight: 600 }}>
                                    Restaurants ({editingId === selectedAssignment.id ? editForm.restaurants.length : selectedAssignment.restaurants.length})
                                    {editingId === selectedAssignment.id && (
                                        <span style={{ marginLeft: '8px', color: '#3b82f6', fontSize: '10px' }}>
                                            (Total: {editForm.restaurants.reduce((sum, r) => sum + (parseFloat(r.uco_kg) || 0), 0).toFixed(1)} kg)
                                        </span>
                                    )}
                                </div>
                                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                    {editingId === selectedAssignment.id ? (
                                        // Edit mode - editable UCO amounts
                                        editForm.restaurants.map((restaurant, idx) => (
                                            <div key={idx} style={{
                                                padding: '8px',
                                                background: '#f9fafb',
                                                borderRadius: '4px',
                                                marginBottom: '6px',
                                                fontSize: '11px',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}>
                                                <span style={{ flex: 1 }}>{restaurant.name}</span>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <input
                                                        type="number"
                                                        step="0.1"
                                                        min="0"
                                                        value={restaurant.uco_kg}
                                                        onChange={(e) => handleRestaurantUcoChange(restaurant.id, e.target.value)}
                                                        style={{
                                                            width: '70px',
                                                            padding: '4px 6px',
                                                            border: '1px solid #cbd5e1',
                                                            borderRadius: '4px',
                                                            fontSize: '11px',
                                                            fontWeight: 600,
                                                            textAlign: 'right'
                                                        }}
                                                    />
                                                    <span style={{ fontSize: '10px', color: '#64748b' }}>kg</span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        // View mode - read-only
                                        selectedAssignment.restaurants.map((restaurant, idx) => (
                                            <div key={idx} style={{
                                                padding: '6px 8px',
                                                background: '#f9fafb',
                                                borderRadius: '4px',
                                                marginBottom: '4px',
                                                fontSize: '11px',
                                                display: 'flex',
                                                justifyContent: 'space-between'
                                            }}>
                                                <span>{restaurant.name}</span>
                                                <span style={{ fontWeight: 600 }}>{restaurant.uco_kg?.toFixed(1)} kg</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
                                <button
                                    onClick={() => handleEdit(selectedAssignment)}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        background: '#3b82f6',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    ✏️ Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(selectedAssignment.id)}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        background: '#ef4444',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '6px',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default FleetHistory
