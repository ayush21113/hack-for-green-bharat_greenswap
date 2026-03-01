# GREEN LANTERN Backend API Documentation

## Base URL
- Local: `http://localhost:8000`
- Production: `http://<your-domain>:8000`

## Health Check

### GET /health
Check if the API is running.

**Response:**
```json
{
  "status": "ok",
  "service": "greenlantern-api"
}
```

---

## Vehicle Endpoints

### GET /api/vehicles
Get all vehicles with their latest state.

**Response:**
```json
{
  "vehicles": [
    {
      "id": "V001",
      "type": "truck",
      "capacity_kg": 500.0,
      "fuel_type": "diesel",
      "lat": 28.6139,
      "lng": 77.2090,
      "speed": 45.5,
      "load_kg": 250.0,
      "capacity_pct": 50.0,
      "updated_at": "2024-03-01T10:30:00"
    }
  ]
}
```

### PUT /api/vehicles/{vehicle_id}
Update vehicle configuration.

**Request Body:**
```json
{
  "type": "truck",
  "capacity_kg": 600,
  "fuel_type": "cng"
}
```

**Response:**
```json
{
  "status": "success",
  "vehicle_id": "V001"
}
```

### POST /api/vehicles
Create a new vehicle.

**Request Body:**
```json
{
  "id": "V004",
  "type": "van",
  "capacity_kg": 300,
  "fuel_type": "electric"
}
```

**Response:**
```json
{
  "status": "success",
  "vehicle_id": "V004"
}
```

### DELETE /api/vehicles/{vehicle_id}
Delete a vehicle.

**Response:**
```json
{
  "status": "success",
  "vehicle_id": "V001"
}
```

---

## Warehouse Endpoints

### GET /api/warehouses
Get all warehouses.

**Response:**
```json
{
  "warehouses": [
    {
      "id": "W001",
      "name": "Central Warehouse",
      "lat": 28.6139,
      "lng": 77.2090,
      "state": "Delhi"
    }
  ]
}
```

### PUT /api/warehouses/{warehouse_id}
Update warehouse configuration.

**Request Body:**
```json
{
  "name": "North Delhi Warehouse",
  "lat": 28.7041,
  "lng": 77.1025,
  "address": "North Delhi"
}
```

### POST /api/warehouses
Create a new warehouse.

**Request Body:**
```json
{
  "name": "East Warehouse",
  "lat": 28.6500,
  "lng": 77.2800,
  "address": "East Delhi"
}
```

### DELETE /api/warehouses/{warehouse_id}
Delete a warehouse.

---

## Restaurant Endpoints

### GET /api/restaurants
Get all restaurants.

**Response:**
```json
{
  "restaurants": [
    {
      "id": "R001",
      "name": "Restaurant A",
      "lat": 28.6139,
      "lng": 77.2090
    }
  ]
}
```

### PUT /api/restaurants/{restaurant_id}
Update restaurant configuration.

**Request Body:**
```json
{
  "name": "Updated Restaurant Name",
  "lat": 28.6200,
  "lng": 77.2100
}
```

### POST /api/restaurants
Create a new restaurant.

**Request Body:**
```json
{
  "name": "New Restaurant",
  "lat": 28.6300,
  "lng": 77.2200
}
```

### DELETE /api/restaurants/{restaurant_id}
Delete a restaurant.

---

## Route Endpoints

### GET /api/routes/current
Get current routes for all vehicles.

**Response:**
```json
{
  "routes": [
    {
      "vehicle_id": "V001",
      "polyline": [[28.6139, 77.2090], [28.6200, 77.2150]],
      "updated_at": "2024-03-01T10:30:00"
    }
  ]
}
```

---

## Alert Endpoints

### GET /api/alerts?limit=50
Get recent alerts.

**Query Parameters:**
- `limit` (optional): Number of alerts to return (default: 50)

**Response:**
```json
{
  "alerts": [
    {
      "id": 1,
      "vehicle_id": "V001",
      "type": "route_deviation",
      "payload": {
        "deviation_deg": 0.006,
        "lat": 28.6139,
        "lng": 77.2090
      },
      "created_at": "2024-03-01T10:30:00"
    }
  ]
}
```

---

## Emission Endpoints

### GET /api/emissions?limit=100
Get recent emission metrics.

**Query Parameters:**
- `limit` (optional): Number of records to return (default: 100)

**Response:**
```json
{
  "emissions": [
    {
      "id": 1,
      "vehicle_id": "V001",
      "co2_est": 2.345,
      "fuel_est": 1.015,
      "load_kg": 250.0,
      "speed": 45.5,
      "created_at": "2024-03-01T10:30:00"
    }
  ]
}
```

---

## Pickup Endpoints

### GET /api/pickups?status=pending
Get pickups, optionally filtered by status.

**Query Parameters:**
- `status` (optional): Filter by status (pending, assigned, completed)

**Response:**
```json
{
  "pickups": [
    {
      "id": "P001",
      "restaurant_id": "R001",
      "requested_load_kg": 50.0,
      "status": "pending",
      "assigned_vehicle": null,
      "created_at": "2024-03-01T10:30:00"
    }
  ]
}
```

### POST /api/pickups
Create a new pickup request.

**Request Body:**
```json
{
  "restaurant_id": "R001",
  "requested_load_kg": 75,
  "lat": 28.6139,
  "lng": 77.2090
}
```

**Response:**
```json
{
  "status": "success",
  "pickup_id": "P1234567890"
}
```

---

## Optimization Endpoints

### POST /api/optimize
Manually trigger route optimization for pending pickups.

**Response:**
```json
{
  "status": "optimization_triggered",
  "count": 5
}
```

or if no pending pickups:

```json
{
  "status": "no_pending_pickups",
  "count": 0
}
```

---

## Analytics Endpoints

### GET /api/analytics/summary
Get analytics summary for dashboard.

**Response:**
```json
{
  "emissions": {
    "total_co2_kg": 1245.8,
    "total_fuel_l": 485.2,
    "records": 1500
  },
  "alerts": {
    "active_count": 12
  },
  "vehicles": {
    "total": 3,
    "active": 2,
    "avg_capacity_pct": 65.5
  }
}
```

---

## WebSocket Endpoint

### WS /ws/live
Real-time updates via WebSocket.

**Connection:**
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/live');
```

**Message Format:**
```json
{
  "topic": "gps.events",
  "data": {
    "vehicle_id": "V001",
    "lat": 28.6139,
    "lng": 77.2090,
    "speed": 45.5,
    "timestamp": 1709280600.0
  }
}
```

**Topics:**
- `gps.events` - Vehicle GPS updates
- `load.events` - Load sensor updates
- `alerts.route_deviation` - Route deviation and speed alerts
- `routes.updated` - Route optimization updates
- `emissions.metrics` - Emission calculations
- `driving.behavior` - Driving behavior analysis

---

## Error Responses

All endpoints return standard HTTP status codes:

- `200 OK` - Success
- `400 Bad Request` - Invalid request data
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

**Error Response Format:**
```json
{
  "detail": "Error message description"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. For production deployment, consider adding rate limiting middleware.

---

## Authentication

Currently no authentication is required. For production deployment, implement JWT or API key authentication.

---

## CORS

CORS is enabled for all origins (`*`). For production, restrict to specific domains:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```
