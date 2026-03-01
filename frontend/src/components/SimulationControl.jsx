import React, { useState, useEffect, useRef } from 'react'

function SimulationControl({ 
    assignment, 
    onSimulationUpdate, 
    onSimulationComplete 
}) {
    const [isRunning, setIsRunning] = useState(false)
    const [isPaused, setIsPaused] = useState(false)
    const [currentTime, setCurrentTime] = useState(8 * 60) // 8:00 AM in minutes
    const [speed, setSpeed] = useState(1440) // 24 hours * 60 minutes = 1440x speed (1 hour in 2.5 seconds)
    const [vehicleStates, setVehicleStates] = useState({})
    const intervalRef = useRef(null)
    const startTimeRef = useRef(null)

    const START_TIME = 8 * 60 // 8:00 AM
    const END_TIME = 20 * 60 // 8:00 PM
    const TOTAL_MINUTES = END_TIME - START_TIME // 12 hours = 720 minutes

    // Format time as HH:MM AM/PM
    const formatTime = (minutes) => {
        const hours = Math.floor(minutes / 60)
        const mins = Math.floor(minutes % 60)
        const period = hours >= 12 ? 'PM' : 'AM'
        const displayHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours)
        return `${displayHours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')} ${period}`
    }

    // Calculate progress percentage
    const progress = ((currentTime - START_TIME) / TOTAL_MINUTES) * 100

    // Initialize vehicle states from assignment
    useEffect(() => {
        if (assignment && assignment.routes) {
            const initialStates = {}
            assignment.routes.forEach(route => {
                initialStates[route.vehicle_id] = {
                    currentSegment: 0,
                    position: route.polyline[0], // Start at warehouse
                    totalSegments: route.polyline.length - 1,
                    completed: false,
                    speed: 30, // Average speed in km/h
                    load: 0,
                    stops: route.stops || 0,
                    stopsCompleted: 0
                }
            })
            setVehicleStates(initialStates)
        }
    }, [assignment])

    // Simulation loop
    useEffect(() => {
        if (isRunning && !isPaused) {
            startTimeRef.current = Date.now()
            
            intervalRef.current = setInterval(() => {
                setCurrentTime(prev => {
                    const newTime = prev + 1 // Increment by 1 minute
                    
                    // Check if simulation should end
                    if (newTime >= END_TIME) {
                        handleStop()
                        if (onSimulationComplete) {
                            onSimulationComplete()
                        }
                        return END_TIME
                    }
                    
                    // Update vehicle positions
                    updateVehiclePositions(newTime)
                    
                    return newTime
                })
            }, 1000 / speed) // Adjust interval based on speed
            
            return () => {
                if (intervalRef.current) {
                    clearInterval(intervalRef.current)
                }
            }
        }
    }, [isRunning, isPaused, speed])

    const updateVehiclePositions = (time) => {
        if (!assignment || !assignment.routes) return

        setVehicleStates(prevStates => {
            const newStates = { ...prevStates }
            
            assignment.routes.forEach(route => {
                const vehicleId = route.vehicle_id
                const state = newStates[vehicleId]
                
                if (!state || state.completed) return

                // Calculate how far along the route the vehicle should be
                const elapsedMinutes = time - START_TIME
                const totalMinutes = TOTAL_MINUTES
                const progressRatio = elapsedMinutes / totalMinutes
                
                // Calculate target segment based on progress
                const targetSegment = Math.floor(progressRatio * state.totalSegments)
                
                if (targetSegment >= state.totalSegments) {
                    // Vehicle has completed route
                    newStates[vehicleId] = {
                        ...state,
                        currentSegment: state.totalSegments,
                        position: route.polyline[route.polyline.length - 1],
                        completed: true,
                        speed: 0,
                        stopsCompleted: state.stops
                    }
                } else {
                    // Interpolate position between current and next point
                    const currentPoint = route.polyline[targetSegment]
                    const nextPoint = route.polyline[targetSegment + 1]
                    
                    // Simple linear interpolation
                    const segmentProgress = (progressRatio * state.totalSegments) - targetSegment
                    const lat = currentPoint[0] + (nextPoint[0] - currentPoint[0]) * segmentProgress
                    const lng = currentPoint[1] + (nextPoint[1] - currentPoint[1]) * segmentProgress
                    
                    // Simulate speed variations
                    const baseSpeed = 30
                    const speedVariation = Math.sin(time / 10) * 10
                    const currentSpeed = Math.max(0, baseSpeed + speedVariation)
                    
                    // Simulate load changes (picking up UCO)
                    const loadProgress = targetSegment / state.totalSegments
                    const maxLoad = route.total_load_kg || 100
                    const currentLoad = maxLoad * loadProgress
                    
                    newStates[vehicleId] = {
                        ...state,
                        currentSegment: targetSegment,
                        position: [lat, lng],
                        speed: currentSpeed,
                        load: currentLoad,
                        stopsCompleted: Math.floor(loadProgress * state.stops)
                    }
                }
            })
            
            // Notify parent component of updates
            if (onSimulationUpdate) {
                onSimulationUpdate(newStates, time)
            }
            
            return newStates
        })
    }

    const handleStart = () => {
        setIsRunning(true)
        setIsPaused(false)
        setCurrentTime(START_TIME)
    }

    const handlePause = () => {
        setIsPaused(!isPaused)
    }

    const handleStop = () => {
        setIsRunning(false)
        setIsPaused(false)
        setCurrentTime(START_TIME)
        if (intervalRef.current) {
            clearInterval(intervalRef.current)
        }
    }

    const handleSpeedChange = (newSpeed) => {
        setSpeed(newSpeed)
    }

    if (!assignment) {
        return (
            <div style={{
                padding: '20px',
                textAlign: 'center',
                background: '#f8fafc',
                borderRadius: '8px',
                color: '#64748b'
            }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>⏱️</div>
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                    Select an assignment to run simulation
                </div>
            </div>
        )
    }

    return (
        <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
            {/* Digital Clock */}
            <div style={{
                textAlign: 'center',
                marginBottom: '20px',
                padding: '20px',
                background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
            }}>
                <div style={{
                    fontSize: '48px',
                    fontWeight: 700,
                    color: '#10b981',
                    fontFamily: 'monospace',
                    letterSpacing: '4px',
                    textShadow: '0 0 20px rgba(16, 185, 129, 0.5)'
                }}>
                    {formatTime(currentTime)}
                </div>
                <div style={{
                    fontSize: '12px',
                    color: '#94a3b8',
                    marginTop: '8px',
                    fontWeight: 600
                }}>
                    {isRunning ? (isPaused ? 'PAUSED' : 'RUNNING') : 'READY'}
                </div>
            </div>

            {/* Progress Bar */}
            <div style={{ marginBottom: '20px' }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    fontSize: '11px',
                    color: '#64748b',
                    fontWeight: 600
                }}>
                    <span>8:00 AM</span>
                    <span>{progress.toFixed(1)}%</span>
                    <span>8:00 PM</span>
                </div>
                <div style={{
                    width: '100%',
                    height: '8px',
                    background: '#e5e7eb',
                    borderRadius: '4px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        width: `${progress}%`,
                        height: '100%',
                        background: 'linear-gradient(90deg, #3b82f6 0%, #10b981 100%)',
                        transition: 'width 0.3s ease',
                        boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)'
                    }} />
                </div>
            </div>

            {/* Vehicle Status */}
            <div style={{ marginBottom: '20px' }}>
                <div style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#64748b',
                    marginBottom: '12px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                }}>
                    Vehicle Status
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {Object.entries(vehicleStates).map(([vehicleId, state]) => (
                        <div key={vehicleId} style={{
                            padding: '10px',
                            background: state.completed ? '#f0fdf4' : '#f8fafc',
                            borderRadius: '6px',
                            border: `1px solid ${state.completed ? '#86efac' : '#e5e7eb'}`
                        }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: '6px'
                            }}>
                                <span style={{
                                    fontSize: '13px',
                                    fontWeight: 700,
                                    fontFamily: 'monospace',
                                    color: '#1e293b'
                                }}>
                                    {vehicleId}
                                </span>
                                <span style={{
                                    fontSize: '10px',
                                    padding: '2px 8px',
                                    background: state.completed ? '#10b981' : '#3b82f6',
                                    color: 'white',
                                    borderRadius: '4px',
                                    fontWeight: 600
                                }}>
                                    {state.completed ? 'COMPLETED' : 'IN TRANSIT'}
                                </span>
                            </div>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr 1fr',
                                gap: '8px',
                                fontSize: '10px',
                                color: '#64748b'
                            }}>
                                <div>
                                    <span>Speed:</span> <strong>{state.speed.toFixed(0)} km/h</strong>
                                </div>
                                <div>
                                    <span>Load:</span> <strong>{state.load.toFixed(0)} kg</strong>
                                </div>
                                <div>
                                    <span>Stops:</span> <strong>{state.stopsCompleted}/{state.stops}</strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Control Buttons */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                {!isRunning ? (
                    <button
                        onClick={handleStart}
                        style={{
                            flex: 1,
                            padding: '12px',
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px'
                        }}
                    >
                        ▶️ Start Simulation
                    </button>
                ) : (
                    <>
                        <button
                            onClick={handlePause}
                            style={{
                                flex: 1,
                                padding: '12px',
                                background: isPaused ? '#3b82f6' : '#f59e0b',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: 700,
                                cursor: 'pointer'
                            }}
                        >
                            {isPaused ? '▶️ Resume' : '⏸️ Pause'}
                        </button>
                        <button
                            onClick={handleStop}
                            style={{
                                flex: 1,
                                padding: '12px',
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: 700,
                                cursor: 'pointer'
                            }}
                        >
                            ⏹️ Stop
                        </button>
                    </>
                )}
            </div>

            {/* Speed Control */}
            <div>
                <div style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#64748b',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                }}>
                    Simulation Speed: {speed}x
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                    {[360, 720, 1440, 2880].map(s => (
                        <button
                            key={s}
                            onClick={() => handleSpeedChange(s)}
                            style={{
                                flex: 1,
                                padding: '8px',
                                background: speed === s ? '#3b82f6' : '#f1f5f9',
                                color: speed === s ? 'white' : '#64748b',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            {s}x
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default SimulationControl
