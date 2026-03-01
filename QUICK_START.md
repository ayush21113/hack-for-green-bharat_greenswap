# Quick Start Guide - GREEN LANTERN

## Prerequisites
- Docker and Docker Compose installed
- Ports available: 3000, 5432, 6379, 8000, 9092

## Start the System

### 1. Clone and Navigate
```bash
cd hack-for-green-bharat
```

### 2. Start All Services
```bash
docker-compose up -d
```

This will start:
- PostgreSQL (database)
- Redis (cache)
- Kafka (message broker)
- Backend API (FastAPI)
- Frontend (React)
- Pathway Pipeline (stream processing)
- Optimizer (route optimization)
- Simulators (data generation)

### 3. Wait for Services to Initialize
```bash
# Check service status
docker-compose ps

# Watch logs
docker-compose logs -f
```

Wait until you see:
- `[API] Kafka WS consumer thread started`
- `[PATHWAY] Pipeline configured. Starting pw.run()...`
- `[OPTIMIZER] Starting Optimizer Service...`

### 4. Access the Application

**Frontend Dashboard:**
```
http://localhost:3000
```

**Backend API:**
```
http://localhost:8000
```

**API Documentation:**
```
http://localhost:8000/docs
```

## Test the Backend

### Option 1: Use the Test Script
```bash
cd backend
python test_endpoints.py
```

### Option 2: Manual Testing with curl

**Health Check:**
```bash
curl http://localhost:8000/health
```

**Get Vehicles:**
```bash
curl http://localhost:8000/api/vehicles
```

**Get Analytics:**
```bash
curl http://localhost:8000/api/analytics/summary
```

**Trigger Optimization:**
```bash
curl -X POST http://localhost:8000/api/optimize
```

**Create Restaurant:**
```bash
curl -X POST http://localhost:8000/api/restaurants \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Restaurant", "lat": 28.65, "lng": 77.25}'
```

## Test the Frontend

### 1. Open Dashboard
Navigate to `http://localhost:3000`

### 2. View Live Map
- See vehicles moving in real-time
- Watch routes update
- Monitor alerts

### 3. Test Configuration (Settings Tab)
1. Click "Settings" in sidebar
2. Modify a restaurant location
3. Click "Save Configuration"
4. Verify success notification
5. Refresh page to confirm changes

### 4. Test Fleet Management
1. Go to Settings → Fleet Configuration
2. Change a vehicle's capacity
3. Click "Save Fleet Configuration"
4. Verify changes persist

### 5. Test Route Optimization
1. Click "Optimize Routes" button in header
2. Check browser console for result
3. Watch routes update on map

## Verify Data Flow

### 1. Check Simulators
```bash
docker-compose logs simulators
```
Should see GPS, load, and pickup events being generated.

### 2. Check Pathway Pipeline
```bash
docker-compose logs pathway-pipeline
```
Should see events being processed and metrics computed.

### 3. Check Optimizer
```bash
docker-compose logs optimizer
```
Should see pickup assignments and route generation.

### 4. Check Backend
```bash
docker-compose logs backend
```
Should see API requests and WebSocket connections.

## Common Issues

### Port Already in Use
```bash
# Find process using port
netstat -ano | findstr :8000

# Stop conflicting service or change port in docker-compose.yml
```

### Services Not Starting
```bash
# Check logs for specific service
docker-compose logs <service-name>

# Restart specific service
docker-compose restart <service-name>

# Rebuild if needed
docker-compose up -d --build
```

### Database Connection Issues
```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Connect to database
docker-compose exec postgres psql -U greenlantern

# Check tables
\dt
```

### Frontend Not Loading
```bash
# Check frontend logs
docker-compose logs frontend

# Rebuild frontend
docker-compose up -d --build frontend
```

## Stop the System

### Stop All Services
```bash
docker-compose down
```

### Stop and Remove Volumes (Clean Slate)
```bash
docker-compose down -v
```

## Development Mode

### Run Backend Locally
```bash
cd backend
pip install -r requirements.txt
python main.py
```

### Run Frontend Locally
```bash
cd frontend
npm install
npm run dev
```

## Monitoring

### View All Logs
```bash
docker-compose logs -f
```

### View Specific Service
```bash
docker-compose logs -f backend
docker-compose logs -f pathway-pipeline
docker-compose logs -f optimizer
```

### Check Resource Usage
```bash
docker stats
```

## Database Access

### Connect to PostgreSQL
```bash
docker-compose exec postgres psql -U greenlantern
```

### Useful SQL Queries
```sql
-- Check vehicles
SELECT * FROM vehicles;

-- Check latest vehicle states
SELECT * FROM vehicle_state ORDER BY updated_at DESC LIMIT 10;

-- Check recent alerts
SELECT * FROM alerts ORDER BY created_at DESC LIMIT 10;

-- Check emissions
SELECT * FROM emissions ORDER BY created_at DESC LIMIT 10;

-- Check routes
SELECT vehicle_id, updated_at FROM routes;

-- Check pickups
SELECT * FROM pickups ORDER BY created_at DESC;
```

## API Testing with Postman

Import this collection:

**Base URL:** `http://localhost:8000`

**Endpoints to test:**
1. GET `/health`
2. GET `/api/vehicles`
3. GET `/api/analytics/summary`
4. POST `/api/optimize`
5. POST `/api/restaurants` with body:
   ```json
   {
     "name": "New Restaurant",
     "lat": 28.65,
     "lng": 77.25
   }
   ```

## Next Steps

1. ✅ System is running
2. ✅ Frontend accessible at localhost:3000
3. ✅ Backend API at localhost:8000
4. ✅ All buttons functional
5. ✅ Configuration management working
6. ✅ Real-time updates active

### Explore Features:
- Dashboard - Live fleet monitoring
- Fleet Details - Vehicle status table
- Alerts - Real-time alert feed
- Routes - Route visualization
- Emissions - Environmental metrics
- Settings - Configuration management

### Customize:
- Add your own vehicles
- Configure restaurant locations
- Set up warehouse network
- Adjust optimization parameters

## Support

- API Documentation: `backend/API_DOCUMENTATION.md`
- Implementation Details: `BACKEND_IMPLEMENTATION.md`
- Complete Status: `IMPLEMENTATION_COMPLETE.md`

---

**Ready to use!** 🚀
