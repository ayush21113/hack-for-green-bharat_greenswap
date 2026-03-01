# Live Fleet Simulation - Quick Start Guide

## What's New? 🚀

Your fleet management system now has a **fully automated live simulation** that runs continuously at 360x speed!

## Key Features

### 1. Always-Running Live Clock ⏰
- Located in the header (top-right)
- Runs at 360x speed: **1 hour = 10 seconds**
- Full 24-hour cycle = **4 minutes**
- Color-coded by time of day
- No start/stop buttons - always live!

### 2. Realistic Vehicle Movement 🚛
- Vehicles operate **8 AM to 8 PM** (operational hours)
- Follow assigned routes from warehouses to restaurants
- Stop at each restaurant to load UCO
- Return to warehouse by 8 PM
- Stay idle at warehouse outside operational hours

### 3. Real-Time Metrics 📊
Everything updates live based on vehicle activity:
- **Speed**: Varies by vehicle type (35-50 km/h base)
- **Load**: Increases as vehicles visit restaurants
- **Emissions**: Calculated from speed + load
- **Capacity**: Shows % of vehicle capacity used

### 4. Virtual Disturbances ⚠️
- Random overspeeding events (2% chance per minute)
- Lasts 5-15 minutes
- Triggers overspeed alerts
- Shows count in info banner

### 5. Automatic Alerts 🔔
Generated when:
- Vehicle speed > 70 km/h (overspeed)
- Vehicle capacity > 95% (overload)

## How to Use

### Just Open the App!
1. Navigate to the Dashboard tab
2. Watch the live clock in the header
3. Observe vehicles moving on the map
4. Check the stats bar for real-time metrics
5. View alerts as they appear

### What to Watch For

#### During Operational Hours (8 AM - 8 PM)
- ✅ Vehicles moving along routes
- ✅ Blue info banner showing "Live Simulation Active"
- ✅ Stats card showing "ACTIVE" with elapsed time
- ✅ Speed, load, and emissions updating
- ✅ Occasional overspeeding alerts

#### Outside Operational Hours (8 PM - 8 AM)
- ✅ All vehicles at warehouse (speed = 0)
- ✅ Stats card showing "OFF-HOURS"
- ✅ No movement on map
- ✅ Clock continues running

## Simulation Stats Card

Located in the stats bar (rightmost card):
- **ACTIVE**: During 8 AM - 8 PM
  - Shows elapsed time since 8 AM
  - Green gradient background
- **OFF-HOURS**: Outside operational hours
  - Shows "Vehicles at warehouse"
  - Gray gradient background

## Info Banner

Appears during operational hours with:
- ⚡ Simulation speed indicator (360x)
- 📝 Operational hours info
- ⚠️ Count of overspeeding vehicles (if any)
- 🎨 Blue gradient background

## Technical Details

### Speed by Vehicle Type
- **Moped**: 35 km/h (±10 km/h variation)
- **Intra**: 42 km/h
- **Truck**: 45 km/h
- **Pickup**: 48 km/h
- **Maxima**: 48 km/h
- **Van**: 50 km/h
- **Bolero**: 50 km/h

### Emissions Factors
- **Electric**: 30% CO2, 50% fuel vs baseline
- **CNG**: 70% CO2, 80% fuel vs baseline
- **Diesel/Petrol**: 100% baseline

### Update Frequency
- **Clock**: Updates 6 times/second (smooth animation)
- **Vehicles**: Update every 1 second
- **Metrics**: Real-time with each vehicle update

## Integration with Other Features

### Works With
- ✅ **Assign Fleets**: Optimize routes, vehicles follow them
- ✅ **Fleet History**: View past assignments
- ✅ **Map Layers**: Toggle vehicles, warehouses, restaurants
- ✅ **Voronoi Diagrams**: See service areas
- ✅ **Alerts Panel**: View all generated alerts
- ✅ **Emissions Tab**: Track environmental impact
- ✅ **Routes Tab**: See vehicle assignments

### Workflow
1. Go to **Assign Fleets** tab
2. Select warehouse and restaurants
3. Click **Optimize Routes**
4. Routes are assigned to vehicles
5. Return to **Dashboard** tab
6. Watch vehicles follow the optimized routes!

## Troubleshooting

### Vehicles Not Moving?
- Check the clock time - are you in operational hours (8 AM - 8 PM)?
- Verify routes are assigned (use Assign Fleets tab)
- Check if vehicles layer is enabled in Map Layers panel

### Clock Not Running?
- Refresh the page - clock starts automatically
- Check browser console for errors

### No Alerts Appearing?
- Alerts are random - wait for overspeeding events
- Check Alerts tab to see all alerts
- Disturbances have 2% chance per minute

## Performance

### Optimized For
- ✅ Smooth 60 FPS animation
- ✅ Efficient position calculations
- ✅ Minimal memory usage
- ✅ No lag with multiple vehicles

### Data Retention
- **Emissions**: Last 200 records
- **Alerts**: Last 100 records
- **Routes**: Current assignments only

## Next Steps

### Explore Features
1. **Dashboard**: Watch live simulation
2. **Fleet Details**: See individual vehicle stats
3. **Alerts**: Monitor all events
4. **Routes**: View vehicle assignments
5. **Assign Fleets**: Optimize new routes
6. **History**: Review past assignments
7. **Emissions**: Track environmental impact

### Customize
- Toggle map layers (vehicles, warehouses, restaurants)
- Show/hide Voronoi service areas
- Click vehicle markers for details
- Filter alerts by type

## Tips & Tricks

💡 **Watch the Full Cycle**: Let the simulation run for 4 minutes to see a complete 24-hour cycle

💡 **Spot Disturbances**: Look for the overspeeding count in the info banner

💡 **Track Progress**: Use the elapsed time in the stats card to see how far into the workday you are

💡 **Compare Vehicles**: Click different vehicle markers to see their individual stats

💡 **Monitor Emissions**: Switch to Emissions tab to see real-time environmental impact

## Support

For issues or questions:
1. Check this guide first
2. Review LIVE_SIMULATION_FEATURE.md for technical details
3. Check browser console for error messages
4. Verify all files are properly deployed

---

**Enjoy your live fleet simulation!** 🎉
