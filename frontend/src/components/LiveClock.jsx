import React, { useState, useEffect } from 'react'

function LiveClock({ onTimeUpdate }) {
    const [currentTime, setCurrentTime] = useState(0) // Minutes since midnight
    const SPEED = 360 // 360x speed: 1 hour (60 min) in 10 seconds
    const MINUTES_IN_DAY = 24 * 60 // 1440 minutes

    useEffect(() => {
        // Start from 8 AM (480 minutes) for operational hours
        setCurrentTime(480)

        // Update every ~167ms to simulate 360x speed smoothly
        const interval = setInterval(() => {
            setCurrentTime(prev => {
                const next = prev + 1
                // Loop back to 8 AM after reaching midnight
                const newTime = next >= MINUTES_IN_DAY ? 480 : next
                
                // Notify parent component of time change
                if (onTimeUpdate) {
                    onTimeUpdate(newTime)
                }
                
                return newTime
            })
        }, 1000 / 6) // 6 updates per second for smooth animation

        return () => clearInterval(interval)
    }, [onTimeUpdate])

    // Format time as HH:MM AM/PM
    const formatTime = (minutes) => {
        const hours = Math.floor(minutes / 60)
        const mins = Math.floor(minutes % 60)
        const period = hours >= 12 ? 'PM' : 'AM'
        const displayHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours)
        return {
            time: `${displayHours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`,
            period
        }
    }

    // Get day period for styling
    const getDayPeriod = (minutes) => {
        const hours = Math.floor(minutes / 60)
        if (hours >= 6 && hours < 12) return 'morning'
        if (hours >= 12 && hours < 18) return 'afternoon'
        if (hours >= 18 && hours < 22) return 'evening'
        return 'night'
    }

    const { time, period } = formatTime(currentTime)
    const dayPeriod = getDayPeriod(currentTime)

    // Color scheme based on time of day
    const getColors = () => {
        switch (dayPeriod) {
            case 'morning':
                return { bg: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)', text: '#fbbf24' }
            case 'afternoon':
                return { bg: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', text: '#3b82f6' }
            case 'evening':
                return { bg: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', text: '#f97316' }
            case 'night':
                return { bg: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', text: '#6366f1' }
        }
    }

    const colors = getColors()

    return (
        <div style={{
            background: colors.bg,
            borderRadius: '8px',
            padding: '16px 24px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            minWidth: '280px'
        }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <div style={{
                    fontSize: '36px',
                    fontWeight: 700,
                    color: 'white',
                    fontFamily: 'monospace',
                    letterSpacing: '2px',
                    textShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }}>
                    {time}
                </div>
                <div style={{
                    fontSize: '18px',
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.9)',
                    fontFamily: 'monospace'
                }}>
                    {period}
                </div>
            </div>
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '2px'
            }}>
                <div style={{
                    fontSize: '10px',
                    color: 'rgba(255,255,255,0.8)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                }}>
                    LIVE
                </div>
                <div style={{
                    fontSize: '9px',
                    color: 'rgba(255,255,255,0.7)',
                    fontWeight: 500
                }}>
                    360x Speed
                </div>
            </div>
        </div>
    )
}

export default LiveClock
