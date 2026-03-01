"""
GREEN LANTERN Backend API (FastAPI)
==============================
REST endpoints + WebSocket for live updates.
"""

import json
import time
import os
import asyncio
import threading
from typing import List, Optional
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
import psycopg2.extras
import redis
from kafka import KafkaConsumer, KafkaProducer

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://greenlantern:greenlantern123@postgres:5432/greenlantern")
REDIS_URL = os.environ.get("REDIS_URL", "redis://redis:6379/0")
KAFKA = os.environ.get("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")

# ─── Connection Helpers ──────────────────────────────────

def get_db():
    for attempt in range(30):
        try:
            conn = psycopg2.connect(DATABASE_URL)
            conn.autocommit = True
            return conn
        except Exception as e:
            print(f"[API] DB retry {attempt+1}: {e}")
            time.sleep(2)
    raise RuntimeError("Could not connect to DB")


def get_redis():
    for attempt in range(30):
        try:
            r = redis.from_url(REDIS_URL, decode_responses=True)
            r.ping()
            return r
        except Exception as e:
            print(f"[API] Redis retry {attempt+1}: {e}")
            time.sleep(2)
    raise RuntimeError("Could not connect to Redis")


def get_kafka_producer():
    for attempt in range(20):
        try:
            p = KafkaProducer(
                bootstrap_servers=KAFKA,
                value_serializer=lambda v: json.dumps(v).encode("utf-8"),
                key_serializer=lambda k: k.encode("utf-8") if k else None,
            )
            return p
        except Exception as e:
            print(f"[API] Kafka producer retry {attempt+1}: {e}")
            time.sleep(3)
    return None


# ─── WebSocket Manager ───────────────────────────────────

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        print(f"[WS] Client connected. Total: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        print(f"[WS] Client disconnected. Total: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        dead = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                dead.append(connection)
        for d in dead:
            self.disconnect(d)


manager = ConnectionManager()

# ─── Kafka Consumer Thread for WebSocket Push ────────────

def kafka_ws_consumer(loop):
    """Background thread: consumes multiple Kafka topics, pushes to WebSocket clients."""
    topics = [
        "gps.events", "load.events", "alerts.route_deviation",
        "routes.updated", "emissions.metrics", "driving.behavior",
    ]
    for attempt in range(30):
        try:
            consumer = KafkaConsumer(
                *topics,
                bootstrap_servers=KAFKA,
                group_id="backend-ws-group",
                auto_offset_reset="latest",
                value_deserializer=lambda m: json.loads(m.decode("utf-8")),
                consumer_timeout_ms=1000,
            )
            print("[API] Kafka WS consumer connected")
            break
        except Exception as e:
            print(f"[API] Kafka WS consumer retry {attempt+1}: {e}")
            time.sleep(3)
    else:
        print("[API] Could not start Kafka WS consumer")
        return

    while True:
        try:
            records = consumer.poll(timeout_ms=500)
            for tp, messages in records.items():
                topic = tp.topic
                for msg in messages:
                    ws_msg = {
                        "topic": topic,
                        "data": msg.value,
                    }
                    asyncio.run_coroutine_threadsafe(manager.broadcast(ws_msg), loop)
        except Exception as e:
            print(f"[API] WS consumer error: {e}")
            time.sleep(1)


# ─── App Lifecycle ───────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start Kafka WS consumer in background thread
    loop = asyncio.get_event_loop()
    t = threading.Thread(target=kafka_ws_consumer, args=(loop,), daemon=True)
    t.start()
    print("[API] Kafka WS consumer thread started")
    yield
    print("[API] Shutting down")


app = FastAPI(
    title="GREEN LANTERN API",
    description="Real-time Fleet Monitoring + Dynamic Route Optimization",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Health Check ────────────────────────────────────────

@app.get("/health")
def health():
    return {"status": "ok", "service": "greenlantern-api"}


# ─── REST Endpoints ──────────────────────────────────────

@app.get("/api/vehicles")
def get_vehicles():
    """Get latest state of all vehicles."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("""
            SELECT v.id, v.type, v.capacity_kg, v.fuel_type,
                   vs.lat, vs.lng, vs.speed, vs.load_kg, vs.updated_at
            FROM vehicles v
            LEFT JOIN vehicle_state vs ON v.id = vs.vehicle_id
            ORDER BY v.id
        """)
        rows = cur.fetchall()
        cur.close()
        result = []
        for r in rows:
            result.append({
                "id": r["id"],
                "type": r["type"],
                "capacity_kg": float(r["capacity_kg"]),
                "fuel_type": r["fuel_type"],
                "lat": float(r["lat"]) if r["lat"] else 0,
                "lng": float(r["lng"]) if r["lng"] else 0,
                "speed": float(r["speed"]) if r["speed"] else 0,
                "load_kg": float(r["load_kg"]) if r["load_kg"] else 0,
                "capacity_pct": round(float(r["load_kg"] or 0) / float(r["capacity_kg"]) * 100, 1),
                "updated_at": str(r["updated_at"]) if r["updated_at"] else None,
            })
        return {"vehicles": result}
    finally:
        conn.close()


@app.get("/api/warehouses")
def get_warehouses():
    """Get all warehouses."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("SELECT * FROM warehouses ORDER BY id")
        rows = cur.fetchall()
        cur.close()
        return {"warehouses": [dict(r) for r in rows]}
    finally:
        conn.close()


@app.get("/api/restaurants")
def get_restaurants():
    """Get all restaurants."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("SELECT * FROM restaurants ORDER BY id")
        rows = cur.fetchall()
        cur.close()
        return {"restaurants": [dict(r) for r in rows]}
    finally:
        conn.close()


@app.get("/api/routes/current")
def get_current_routes():
    """Get current routes for all vehicles."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("SELECT vehicle_id, polyline_json, updated_at FROM routes ORDER BY vehicle_id")
        rows = cur.fetchall()
        cur.close()
        result = []
        for r in rows:
            result.append({
                "vehicle_id": r["vehicle_id"],
                "polyline": json.loads(r["polyline_json"]),
                "updated_at": str(r["updated_at"]),
            })
        return {"routes": result}
    finally:
        conn.close()


@app.get("/api/alerts")
def get_alerts(limit: int = 50):
    """Get recent alerts."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("""
            SELECT id, vehicle_id, type, payload_json, created_at
            FROM alerts ORDER BY created_at DESC LIMIT %s
        """, (limit,))
        rows = cur.fetchall()
        cur.close()
        result = []
        for r in rows:
            result.append({
                "id": r["id"],
                "vehicle_id": r["vehicle_id"],
                "type": r["type"],
                "payload": json.loads(r["payload_json"]),
                "created_at": str(r["created_at"]),
            })
        return {"alerts": result}
    finally:
        conn.close()


@app.get("/api/emissions")
def get_emissions(limit: int = 100):
    """Get recent emission metrics."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("""
            SELECT id, vehicle_id, co2_est, fuel_est, load_kg, speed, created_at
            FROM emissions ORDER BY created_at DESC LIMIT %s
        """, (limit,))
        rows = cur.fetchall()
        cur.close()
        result = []
        for r in rows:
            result.append({
                "id": r["id"],
                "vehicle_id": r["vehicle_id"],
                "co2_est": float(r["co2_est"]),
                "fuel_est": float(r["fuel_est"]),
                "load_kg": float(r["load_kg"]),
                "speed": float(r["speed"]),
                "created_at": str(r["created_at"]),
            })
        return {"emissions": result}
    finally:
        conn.close()


@app.post("/api/optimize")
def manual_optimize():
    """Manually trigger optimization for pending pickups."""
    conn = get_db()
    producer = get_kafka_producer()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        cur.execute("SELECT * FROM pickups WHERE status = 'pending' ORDER BY created_at")
        pending = cur.fetchall()
        cur.close()

        if not pending:
            return {"status": "no_pending_pickups", "count": 0}

        if producer:
            for p in pending:
                event = {
                    "pickup_id": p["id"],
                    "restaurant_id": p["restaurant_id"],
                    "requested_load_kg": float(p["requested_load_kg"]),
                    "lat": 28.62,  # approximate
                    "lng": 77.22,
                    "timestamp": time.time(),
                }
                producer.send("pickup.requests", key=p["id"], value=event)
            producer.flush()

        return {"status": "optimization_triggered", "count": len(pending)}
    finally:
        conn.close()


# ─── Configuration Endpoints ─────────────────────────

@app.put("/api/restaurants/{restaurant_id}")
def update_restaurant(restaurant_id: str, data: dict = Body(...)):
    """Update restaurant configuration."""
    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("""
            UPDATE restaurants 
            SET lat = %s, lng = %s, name = %s
            WHERE id = %s
        """, (
            data.get("lat"),
            data.get("lng"),
            data.get("name"),
            restaurant_id
        ))
        cur.close()
        return {"status": "success", "restaurant_id": restaurant_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.post("/api/restaurants")
def create_restaurant(data: dict = Body(...)):
    """Create a new restaurant."""
    conn = get_db()
    try:
        cur = conn.cursor()
        restaurant_id = data.get("id", f"R{int(time.time())}")
        cur.execute("""
            INSERT INTO restaurants (id, name, lat, lng)
            VALUES (%s, %s, %s, %s)
        """, (
            restaurant_id,
            data.get("name", "New Restaurant"),
            data.get("lat", 28.6),
            data.get("lng", 77.2)
        ))
        cur.close()
        return {"status": "success", "restaurant_id": restaurant_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.delete("/api/restaurants/{restaurant_id}")
def delete_restaurant(restaurant_id: str):
    """Delete a restaurant."""
    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM restaurants WHERE id = %s", (restaurant_id,))
        cur.close()
        return {"status": "success", "restaurant_id": restaurant_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.put("/api/vehicles/{vehicle_id}")
def update_vehicle(vehicle_id: str, data: dict = Body(...)):
    """Update vehicle configuration."""
    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("""
            UPDATE vehicles 
            SET type = %s, capacity_kg = %s, fuel_type = %s,
                mileage_km_per_liter = %s, co2_per_liter = %s
            WHERE id = %s
        """, (
            data.get("type"),
            data.get("capacity_kg"),
            data.get("fuel_type"),
            data.get("mileage_km_per_liter"),
            data.get("co2_per_liter"),
            vehicle_id
        ))
        cur.close()
        return {"status": "success", "vehicle_id": vehicle_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.post("/api/vehicles")
def create_vehicle(data: dict = Body(...)):
    """Create a new vehicle."""
    conn = get_db()
    try:
        cur = conn.cursor()
        vehicle_id = data.get("id", f"V{int(time.time())}")
        cur.execute("""
            INSERT INTO vehicles (id, type, capacity_kg, fuel_type)
            VALUES (%s, %s, %s, %s)
        """, (
            vehicle_id,
            data.get("type", "truck"),
            data.get("capacity_kg", 500),
            data.get("fuel_type", "diesel")
        ))
        cur.close()
        return {"status": "success", "vehicle_id": vehicle_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.delete("/api/vehicles/{vehicle_id}")
def delete_vehicle(vehicle_id: str):
    """Delete a vehicle."""
    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM vehicles WHERE id = %s", (vehicle_id,))
        cur.close()
        return {"status": "success", "vehicle_id": vehicle_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.put("/api/warehouses/{warehouse_id}")
def update_warehouse(warehouse_id: str, data: dict = Body(...)):
    """Update warehouse configuration."""
    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("""
            UPDATE warehouses 
            SET name = %s, lat = %s, lng = %s, state = %s
            WHERE id = %s
        """, (
            data.get("name"),
            data.get("lat"),
            data.get("lng"),
            data.get("address", data.get("state")),
            warehouse_id
        ))
        cur.close()
        return {"status": "success", "warehouse_id": warehouse_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.post("/api/warehouses")
def create_warehouse(data: dict = Body(...)):
    """Create a new warehouse."""
    conn = get_db()
    try:
        cur = conn.cursor()
        warehouse_id = data.get("id", f"W{int(time.time())}")
        cur.execute("""
            INSERT INTO warehouses (id, name, lat, lng, state)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            warehouse_id,
            data.get("name", "New Warehouse"),
            data.get("lat", 28.6),
            data.get("lng", 77.2),
            data.get("address", "Delhi")
        ))
        cur.close()
        return {"status": "success", "warehouse_id": warehouse_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.delete("/api/warehouses/{warehouse_id}")
def delete_warehouse(warehouse_id: str):
    """Delete a warehouse."""
    conn = get_db()
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM warehouses WHERE id = %s", (warehouse_id,))
        cur.close()
        return {"status": "success", "warehouse_id": warehouse_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


# ─── Analytics Endpoints ─────────────────────────────

@app.get("/api/analytics/summary")
def get_analytics_summary():
    """Get analytics summary for dashboard."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        # Total emissions today
        cur.execute("""
            SELECT 
                COALESCE(SUM(co2_est), 0) as total_co2,
                COALESCE(SUM(fuel_est), 0) as total_fuel,
                COUNT(*) as total_records
            FROM emissions 
            WHERE created_at >= CURRENT_DATE
        """)
        emissions_today = cur.fetchone()
        
        # Active alerts
        cur.execute("""
            SELECT COUNT(*) as active_alerts
            FROM alerts 
            WHERE created_at >= NOW() - INTERVAL '1 hour'
        """)
        alerts_count = cur.fetchone()
        
        # Vehicle utilization
        cur.execute("""
            SELECT 
                COUNT(*) as total_vehicles,
                COUNT(CASE WHEN vs.speed > 0 THEN 1 END) as active_vehicles,
                AVG(vs.load_kg / v.capacity_kg * 100) as avg_capacity_pct
            FROM vehicles v
            LEFT JOIN vehicle_state vs ON v.id = vs.vehicle_id
        """)
        vehicle_stats = cur.fetchone()
        
        cur.close()
        
        return {
            "emissions": {
                "total_co2_kg": float(emissions_today["total_co2"]),
                "total_fuel_l": float(emissions_today["total_fuel"]),
                "records": emissions_today["total_records"]
            },
            "alerts": {
                "active_count": alerts_count["active_alerts"]
            },
            "vehicles": {
                "total": vehicle_stats["total_vehicles"],
                "active": vehicle_stats["active_vehicles"] or 0,
                "avg_capacity_pct": float(vehicle_stats["avg_capacity_pct"] or 0)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.get("/api/pickups")
def get_pickups(status: Optional[str] = None):
    """Get pickups, optionally filtered by status."""
    conn = get_db()
    try:
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        if status:
            cur.execute("""
                SELECT * FROM pickups 
                WHERE status = %s 
                ORDER BY created_at DESC 
                LIMIT 100
            """, (status,))
        else:
            cur.execute("""
                SELECT * FROM pickups 
                ORDER BY created_at DESC 
                LIMIT 100
            """)
        rows = cur.fetchall()
        cur.close()
        return {"pickups": [dict(r) for r in rows]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


@app.post("/api/pickups")
def create_pickup(data: dict = Body(...)):
    """Create a new pickup request."""
    conn = get_db()
    producer = get_kafka_producer()
    try:
        pickup_id = data.get("id", f"P{int(time.time())}")
        restaurant_id = data.get("restaurant_id")
        requested_load = data.get("requested_load_kg", 50)
        
        cur = conn.cursor()
        cur.execute("""
            INSERT INTO pickups (id, restaurant_id, requested_load_kg, status)
            VALUES (%s, %s, %s, 'pending')
        """, (pickup_id, restaurant_id, requested_load))
        cur.close()
        
        # Publish to Kafka for optimization
        if producer:
            event = {
                "pickup_id": pickup_id,
                "restaurant_id": restaurant_id,
                "requested_load_kg": float(requested_load),
                "lat": data.get("lat", 28.62),
                "lng": data.get("lng", 77.22),
                "timestamp": time.time(),
            }
            producer.send("pickup.requests", key=pickup_id, value=event)
            producer.flush()
        
        return {"status": "success", "pickup_id": pickup_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()


# ─── WebSocket ───────────────────────────────────────────

@app.websocket("/ws/live")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive, listen for client messages
            data = await websocket.receive_text()
            # Could handle client commands here
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)


# ─── Route Optimization Endpoint ─────────────────────────

import requests
import numpy as np
from ortools.constraint_solver import pywrapcp, routing_enums_pb2

ORS_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjhiMmM3N2Y4NTAzMDRmNzVhMGU1ODI4Yzg1YzA5ZDE5IiwiaCI6Im11cm11cjY0In0="

@app.post("/api/optimize-routes")
async def optimize_routes(
    warehouse_id: str = Body(...),
    pickups: List[dict] = Body(...)
):
    """
    Optimize routes using OpenRouteService + Google OR-Tools
    
    Request body:
    {
        "warehouse_id": "WH001",
        "pickups": [
            {"restaurant_id": "R001", "uco_amount": 75.0},
            {"restaurant_id": "R008", "uco_amount": 60.0}
        ]
    }
    """
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        # FIRST: Assign restaurants to this warehouse in the database
        restaurant_ids = [p["restaurant_id"] for p in pickups]
        if restaurant_ids:
            placeholders = ','.join(['%s'] * len(restaurant_ids))
            cur.execute(f"""
                UPDATE restaurants 
                SET warehouse_id = %s, user_id = 1
                WHERE id IN ({placeholders})
            """, [warehouse_id] + restaurant_ids)
            conn.commit()
        
        # Get warehouse coordinates
        cur.execute("SELECT * FROM warehouses WHERE id = %s", (warehouse_id,))
        warehouse = cur.fetchone()
        if not warehouse:
            raise HTTPException(status_code=404, detail="Warehouse not found")
        
        # Get restaurant coordinates and demands
        if not restaurant_ids:
            raise HTTPException(status_code=400, detail="No restaurants selected")
        
        placeholders = ','.join(['%s'] * len(restaurant_ids))
        cur.execute(f"SELECT * FROM restaurants WHERE id IN ({placeholders})", restaurant_ids)
        restaurants = cur.fetchall()
        
        # Create demand mapping
        demand_map = {p["restaurant_id"]: p["uco_amount"] for p in pickups}
        
        # Get vehicles at this warehouse with mileage data
        cur.execute("""
            SELECT v.*, vs.lat, vs.lng,
                   COALESCE(v.mileage_km_per_liter, 10.0) as mileage,
                   COALESCE(v.co2_per_liter, 2.68) as co2_factor
            FROM vehicles v
            LEFT JOIN vehicle_state vs ON v.id = vs.vehicle_id
            WHERE ABS(vs.lat - %s) < 0.01 AND ABS(vs.lng - %s) < 0.01
        """, (warehouse["lat"], warehouse["lng"]))
        vehicles = cur.fetchall()
        
        if not vehicles:
            raise HTTPException(status_code=400, detail="No vehicles available at this warehouse")
        
        # Build coordinates list: [warehouse, restaurant1, restaurant2, ...]
        coords = [[warehouse["lng"], warehouse["lat"]]]
        for r in restaurants:
            coords.append([r["lng"], r["lat"]])
        
        # Get distance and duration matrix from OpenRouteService
        ors_url = "https://api.openrouteservice.org/v2/matrix/driving-hgv"
        headers = {
            "Authorization": ORS_API_KEY,
            "Content-Type": "application/json"
        }
        payload = {
            "locations": coords,
            "metrics": ["distance", "duration"]
        }
        
        response = requests.post(ors_url, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        matrix_data = response.json()
        
        distance_matrix = np.array(matrix_data["distances"]).astype(int)  # meters
        time_matrix = (np.array(matrix_data["durations"]) / 60).astype(int)  # convert to minutes
        
        # Build demands array: warehouse has 0 demand, restaurants have their UCO amounts
        demands = np.array([0] + [demand_map.get(r["id"], 0) for r in restaurants])
        
        # Build fleet data with emission factors
        fleet = []
        for v in vehicles:
            fleet.append({
                "id": v["id"],
                "capacity": int(v["capacity_kg"]),
                "mileage": float(v["mileage"]),
                "co2_factor": float(v["co2_factor"]),
                "start": 0,  # warehouse index
                "end": 0     # return to warehouse
            })
        
        # Create OR-Tools routing model
        manager = pywrapcp.RoutingIndexManager(
            len(coords),
            len(fleet),
            [0] * len(fleet),  # all start at warehouse
            [0] * len(fleet)   # all end at warehouse
        )
        routing = pywrapcp.RoutingModel(manager)
        
        # Distance callback (objective to minimize)
        def distance_callback(from_index, to_index):
            from_node = manager.IndexToNode(from_index)
            to_node = manager.IndexToNode(to_index)
            return int(distance_matrix[from_node][to_node])
        
        transit_callback_index = routing.RegisterTransitCallback(distance_callback)
        routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)
        
        # Capacity constraint
        def demand_callback(from_index):
            from_node = manager.IndexToNode(from_index)
            return int(demands[from_node])
        
        demand_callback_index = routing.RegisterUnaryTransitCallback(demand_callback)
        routing.AddDimensionWithVehicleCapacity(
            demand_callback_index,
            0,  # no slack
            [v["capacity"] for v in fleet],
            True,
            "Capacity"
        )
        
        # Time window constraint (8 AM to 8 PM = 720 minutes)
        SERVICE_TIME = 10  # minutes per pickup
        
        def time_callback(from_index, to_index):
            from_node = manager.IndexToNode(from_index)
            to_node = manager.IndexToNode(to_index)
            travel_time = time_matrix[from_node][to_node]
            service = SERVICE_TIME if from_node > 0 else 0  # service time at restaurants only
            return travel_time + service
        
        time_callback_index = routing.RegisterTransitCallback(time_callback)
        routing.AddDimension(
            time_callback_index,
            720,  # waiting time allowed
            720,  # max route duration (12 hours)
            False,
            "Time"
        )
        
        # Set time windows for all nodes (0 to 720 minutes = 8 AM to 8 PM)
        time_dimension = routing.GetDimensionOrDie("Time")
        for node in range(len(coords)):
            index = manager.NodeToIndex(node)
            time_dimension.CumulVar(index).SetRange(0, 720)
        
        # Search parameters
        search_parameters = pywrapcp.DefaultRoutingSearchParameters()
        search_parameters.first_solution_strategy = (
            routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
        )
        search_parameters.local_search_metaheuristic = (
            routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
        )
        search_parameters.time_limit.seconds = 30
        
        # Solve
        solution = routing.SolveWithParameters(search_parameters)
        
        if not solution:
            raise HTTPException(status_code=500, detail="No feasible solution found")
        
        # Extract routes
        routes_result = []
        total_distance = 0
        total_co2 = 0
        total_fuel = 0
        
        for vehicle_idx in range(len(fleet)):
            index = routing.Start(vehicle_idx)
            route_nodes = []
            route_distance = 0
            route_load = 0
            
            while not routing.IsEnd(index):
                node = manager.IndexToNode(index)
                route_nodes.append(node)
                route_load += demands[node]
                
                next_index = solution.Value(routing.NextVar(index))
                if not routing.IsEnd(next_index):
                    next_node = manager.IndexToNode(next_index)
                    route_distance += distance_matrix[node][next_node]
                
                index = next_index
            
            # Add final warehouse node
            route_nodes.append(0)
            
            # Only include routes that visit restaurants (more than 2 nodes)
            if len(route_nodes) > 2:
                route_distance_km = route_distance / 1000.0
                
                # Calculate emissions based on vehicle's actual mileage
                vehicle_mileage = fleet[vehicle_idx]["mileage"]
                vehicle_co2_factor = fleet[vehicle_idx]["co2_factor"]
                
                # Fuel consumed = distance / mileage (liters)
                fuel_consumed_liters = route_distance_km / vehicle_mileage
                
                # CO2 emitted = fuel consumed * CO2 factor (kg)
                route_co2 = fuel_consumed_liters * vehicle_co2_factor
                
                # Build polyline coordinates
                polyline = [coords[node] for node in route_nodes]
                
                # Store route in database
                cur.execute("""
                    UPDATE routes 
                    SET polyline_json = %s, updated_at = NOW()
                    WHERE vehicle_id = %s
                """, (json.dumps([[c[1], c[0]] for c in polyline]), fleet[vehicle_idx]["id"]))
                
                routes_result.append({
                    "vehicle_id": fleet[vehicle_idx]["id"],
                    "stops": len(route_nodes) - 2,  # exclude start and end warehouse
                    "distance_km": round(route_distance_km, 2),
                    "fuel_liters": round(fuel_consumed_liters, 2),
                    "co2_kg": round(route_co2, 2),
                    "mileage_km_per_liter": round(vehicle_mileage, 1),
                    "total_load_kg": float(route_load),
                    "polyline": [[c[1], c[0]] for c in polyline],  # [lat, lng] format
                    "route_nodes": route_nodes
                })
                
                total_distance += route_distance_km
                total_co2 += route_co2
                total_fuel += fuel_consumed_liters
        
        conn.commit()
        cur.close()
        conn.close()
        
        # Auto-save the assignment to database
        try:
            save_cur = get_db().cursor()
            save_cur.execute("""
                INSERT INTO fleet_assignments (
                    assignment_name, warehouse_id, total_restaurants,
                    total_uco_kg, total_distance_km, total_co2_kg,
                    vehicles_used, routes_json, restaurants_json, status
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                f"Auto-saved {warehouse['name']} - {len(restaurants)} restaurants",
                warehouse_id,
                len(restaurants),
                sum(demand_map.values()),
                total_distance,
                total_co2,
                len(routes_result),
                json.dumps(routes_result),
                json.dumps([{"id": r["id"], "name": r["name"], "uco_kg": demand_map.get(r["id"], 0)} for r in restaurants]),
                'planned'
            ))
            get_db().commit()
            save_cur.close()
        except Exception as save_error:
            print(f"Warning: Failed to auto-save assignment: {save_error}")
        
        return {
            "success": True,
            "warehouse_id": warehouse_id,
            "routes": routes_result,
            "total_distance_km": round(total_distance, 2),
            "total_fuel_liters": round(total_fuel, 2),
            "total_co2_kg": round(total_co2, 2),
            "vehicles_used": len(routes_result),
            "restaurants_served": len(restaurants)
        }
        
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=500, detail=f"OpenRouteService API error: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Optimization error: {str(e)}")


# ═══════════════════════════════════════════════════════════════
# Fleet Assignments CRUD - History & Records Management
# ═══════════════════════════════════════════════════════════════

@app.post("/api/fleet-assignments")
async def create_fleet_assignment(
    assignment_name: str = Body(...),
    warehouse_id: str = Body(...),
    assignment_date: str = Body(None),
    total_restaurants: int = Body(...),
    total_uco_kg: float = Body(...),
    total_distance_km: float = Body(...),
    total_co2_kg: float = Body(...),
    vehicles_used: int = Body(...),
    routes: List[dict] = Body(...),
    restaurants: List[dict] = Body(...),
    status: str = Body("planned"),
    notes: str = Body(None),
    created_by: str = Body(None)
):
    """Save a fleet assignment to database"""
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        cur.execute("""
            INSERT INTO fleet_assignments (
                assignment_name, warehouse_id, assignment_date,
                total_restaurants, total_uco_kg, total_distance_km,
                total_co2_kg, vehicles_used, routes_json, restaurants_json,
                status, notes, created_by
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id
        """, (
            assignment_name, warehouse_id, assignment_date or 'CURRENT_DATE',
            total_restaurants, total_uco_kg, total_distance_km,
            total_co2_kg, vehicles_used, json.dumps(routes), json.dumps(restaurants),
            status, notes, created_by
        ))
        
        result = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        
        return {
            "success": True,
            "assignment_id": result["id"],
            "message": "Fleet assignment saved successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save assignment: {str(e)}")


@app.get("/api/fleet-assignments")
async def get_fleet_assignments(
    warehouse_id: str = None,
    status: str = None,
    limit: int = 50
):
    """Get all fleet assignments with optional filters"""
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        query = "SELECT * FROM fleet_assignments WHERE 1=1"
        params = []
        
        if warehouse_id:
            query += " AND warehouse_id = %s"
            params.append(warehouse_id)
        
        if status:
            query += " AND status = %s"
            params.append(status)
        
        query += " ORDER BY created_at DESC LIMIT %s"
        params.append(limit)
        
        cur.execute(query, params)
        assignments = cur.fetchall()
        
        # Parse JSON fields
        for assignment in assignments:
            assignment['routes'] = json.loads(assignment['routes_json'])
            assignment['restaurants'] = json.loads(assignment['restaurants_json'])
            del assignment['routes_json']
            del assignment['restaurants_json']
        
        cur.close()
        conn.close()
        
        return {"assignments": assignments}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch assignments: {str(e)}")


@app.get("/api/fleet-assignments/{assignment_id}")
async def get_fleet_assignment(assignment_id: int):
    """Get a single fleet assignment by ID"""
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        cur.execute("SELECT * FROM fleet_assignments WHERE id = %s", (assignment_id,))
        assignment = cur.fetchone()
        
        if not assignment:
            raise HTTPException(status_code=404, detail="Assignment not found")
        
        # Parse JSON fields
        assignment['routes'] = json.loads(assignment['routes_json'])
        assignment['restaurants'] = json.loads(assignment['restaurants_json'])
        del assignment['routes_json']
        del assignment['restaurants_json']
        
        cur.close()
        conn.close()
        
        return assignment
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch assignment: {str(e)}")


@app.put("/api/fleet-assignments/{assignment_id}")
async def update_fleet_assignment(
    assignment_id: int,
    assignment_name: str = Body(None),
    status: str = Body(None),
    notes: str = Body(None),
    routes: List[dict] = Body(None),
    restaurants: List[dict] = Body(None),
    total_uco_kg: float = Body(None)
):
    """Update a fleet assignment"""
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        # Build dynamic update query
        updates = []
        params = []
        
        if assignment_name is not None:
            updates.append("assignment_name = %s")
            params.append(assignment_name)
        
        if status is not None:
            updates.append("status = %s")
            params.append(status)
        
        if notes is not None:
            updates.append("notes = %s")
            params.append(notes)
        
        if routes is not None:
            updates.append("routes_json = %s")
            params.append(json.dumps(routes))
        
        if restaurants is not None:
            updates.append("restaurants_json = %s")
            params.append(json.dumps(restaurants))
        
        if total_uco_kg is not None:
            updates.append("total_uco_kg = %s")
            params.append(total_uco_kg)
        
        if not updates:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        updates.append("updated_at = NOW()")
        params.append(assignment_id)
        
        query = f"UPDATE fleet_assignments SET {', '.join(updates)} WHERE id = %s RETURNING id"
        cur.execute(query, params)
        
        result = cur.fetchone()
        if not result:
            raise HTTPException(status_code=404, detail="Assignment not found")
        
        conn.commit()
        cur.close()
        conn.close()
        
        return {
            "success": True,
            "assignment_id": result["id"],
            "message": "Fleet assignment updated successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update assignment: {str(e)}")


@app.delete("/api/fleet-assignments/{assignment_id}")
async def delete_fleet_assignment(assignment_id: int):
    """Delete a fleet assignment"""
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        cur.execute("DELETE FROM fleet_assignments WHERE id = %s RETURNING id", (assignment_id,))
        result = cur.fetchone()
        
        if not result:
            raise HTTPException(status_code=404, detail="Assignment not found")
        
        conn.commit()
        cur.close()
        conn.close()
        
        return {
            "success": True,
            "message": "Fleet assignment deleted successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete assignment: {str(e)}")


# ═══════════════════════════════════════════════════════════
# CARBON-OPTIMIZED ROUTING (ALL VEHICLES, NO WAREHOUSE RESTRICTIONS)
# ═══════════════════════════════════════════════════════════

@app.post("/api/optimize-routes-carbon")
async def optimize_routes_carbon(
    warehouse_id: str = Body(...),
    pickups: List[dict] = Body(...)
):
    """
    Carbon-optimized routing using ALL available vehicles.
    
    Key differences from standard optimize-routes:
    1. Uses ALL vehicles regardless of warehouse location
    2. Optimizes for CO2 emissions instead of distance
    3. Carbon cost = distance / mileage * CO2_factor
    
    Request body:
    {
        "warehouse_id": "WH001",
        "pickups": [
            {"restaurant_id": "R001", "uco_amount": 75.0},
            {"restaurant_id": "R008", "uco_amount": 60.0}
        ]
    }
    """
    try:
        conn = get_db()
        cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        
        # Assign restaurants to warehouse
        restaurant_ids = [p["restaurant_id"] for p in pickups]
        if restaurant_ids:
            placeholders = ','.join(['%s'] * len(restaurant_ids))
            cur.execute(f"""
                UPDATE restaurants 
                SET warehouse_id = %s, user_id = 1
                WHERE id IN ({placeholders})
            """, [warehouse_id] + restaurant_ids)
            conn.commit()
        
        # Get warehouse coordinates
        cur.execute("SELECT * FROM warehouses WHERE id = %s", (warehouse_id,))
        warehouse = cur.fetchone()
        if not warehouse:
            raise HTTPException(status_code=404, detail="Warehouse not found")
        
        # Get restaurant coordinates
        if not restaurant_ids:
            raise HTTPException(status_code=400, detail="No restaurants selected")
        
        placeholders = ','.join(['%s'] * len(restaurant_ids))
        cur.execute(f"SELECT * FROM restaurants WHERE id IN ({placeholders})", restaurant_ids)
        restaurants = cur.fetchall()
        
        # Create demand mapping
        demand_map = {p["restaurant_id"]: p["uco_amount"] for p in pickups}
        
        # Get ALL vehicles with mileage data (no warehouse restriction)
        cur.execute("""
            SELECT v.*, 
                   COALESCE(v.mileage_km_per_liter, 10.0) as mileage,
                   COALESCE(v.co2_per_liter, 2.68) as co2_factor
            FROM vehicles v
            ORDER BY v.id
        """)
        vehicles = cur.fetchall()
        
        if not vehicles:
            raise HTTPException(status_code=400, detail="No vehicles available")
        
        # Build coordinates list: [warehouse, restaurant1, restaurant2, ...]
        coords = [[warehouse["lng"], warehouse["lat"]]]
        for r in restaurants:
            coords.append([r["lng"], r["lat"]])
        
        # Get distance and duration matrix from OpenRouteService
        ors_url = "https://api.openrouteservice.org/v2/matrix/driving-hgv"
        headers = {
            "Authorization": ORS_API_KEY,
            "Content-Type": "application/json"
        }
        payload = {
            "locations": coords,
            "metrics": ["distance", "duration"]
        }
        
        response = requests.post(ors_url, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        matrix_data = response.json()
        
        distance_matrix = np.array(matrix_data["distances"]).astype(int)  # meters
        time_matrix = (np.array(matrix_data["durations"]) / 60).astype(int)  # minutes
        
        # Build demands array
        demands = np.array([0] + [demand_map.get(r["id"], 0) for r in restaurants])
        
        # Build fleet data - ALL vehicles start and end at the selected warehouse
        fleet = []
        for v in vehicles:
            fleet.append({
                "id": v["id"],
                "capacity": int(v["capacity_kg"]),
                "mileage": float(v["mileage"]),
                "co2_factor": float(v["co2_factor"]),
                "start": 0,  # all start at selected warehouse
                "end": 0     # all return to selected warehouse
            })
        
        # Create OR-Tools routing model
        manager = pywrapcp.RoutingIndexManager(
            len(coords),
            len(fleet),
            [0] * len(fleet),  # all start at warehouse (index 0)
            [0] * len(fleet)   # all end at warehouse (index 0)
        )
        routing = pywrapcp.RoutingModel(manager)
        
        # CARBON COST CALLBACK (OBJECTIVE TO MINIMIZE)
        # Carbon cost = distance / mileage * CO2_factor
        # We'll use average mileage for the cost function
        avg_mileage = sum(v["mileage"] for v in fleet) / len(fleet)
        avg_co2_factor = sum(v["co2_factor"] for v in fleet) / len(fleet)
        
        def carbon_cost_callback(from_index, to_index):
            from_node = manager.IndexToNode(from_index)
            to_node = manager.IndexToNode(to_index)
            distance_m = distance_matrix[from_node][to_node]
            distance_km = distance_m / 1000.0
            
            # Carbon cost = (distance / mileage) * CO2_factor
            # Multiply by 1000 to keep as integer for OR-Tools
            fuel_liters = distance_km / avg_mileage
            carbon_kg = fuel_liters * avg_co2_factor
            return int(carbon_kg * 1000)  # Convert to integer (grams)
        
        transit_callback_index = routing.RegisterTransitCallback(carbon_cost_callback)
        routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)
        
        # Capacity constraint
        def demand_callback(from_index):
            from_node = manager.IndexToNode(from_index)
            return int(demands[from_node])
        
        demand_callback_index = routing.RegisterUnaryTransitCallback(demand_callback)
        routing.AddDimensionWithVehicleCapacity(
            demand_callback_index,
            0,  # no slack
            [v["capacity"] for v in fleet],
            True,
            "Capacity"
        )
        
        # Time window constraint
        SERVICE_TIME = 10  # minutes per pickup
        
        def time_callback(from_index, to_index):
            from_node = manager.IndexToNode(from_index)
            to_node = manager.IndexToNode(to_index)
            travel_time = time_matrix[from_node][to_node]
            service = SERVICE_TIME if from_node > 0 else 0
            return travel_time + service
        
        time_callback_index = routing.RegisterTransitCallback(time_callback)
        routing.AddDimension(
            time_callback_index,
            720,  # waiting time allowed
            720,  # max route duration (12 hours)
            False,
            "Time"
        )
        
        # Set time windows
        time_dimension = routing.GetDimensionOrDie("Time")
        for node in range(len(coords)):
            index = manager.NodeToIndex(node)
            time_dimension.CumulVar(index).SetRange(0, 720)
        
        # Search parameters
        search_parameters = pywrapcp.DefaultRoutingSearchParameters()
        search_parameters.first_solution_strategy = (
            routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
        )
        search_parameters.local_search_metaheuristic = (
            routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
        )
        search_parameters.time_limit.seconds = 30
        
        # Solve
        solution = routing.SolveWithParameters(search_parameters)
        
        if not solution:
            raise HTTPException(status_code=500, detail="No feasible solution found")
        
        # Extract routes
        routes_result = []
        total_distance = 0
        total_co2 = 0
        total_fuel = 0
        
        for vehicle_idx in range(len(fleet)):
            index = routing.Start(vehicle_idx)
            route_nodes = []
            route_distance = 0
            route_load = 0
            
            while not routing.IsEnd(index):
                node = manager.IndexToNode(index)
                route_nodes.append(node)
                route_load += demands[node]
                
                next_index = solution.Value(routing.NextVar(index))
                if not routing.IsEnd(next_index):
                    next_node = manager.IndexToNode(next_index)
                    route_distance += distance_matrix[node][next_node]
                
                index = next_index
            
            # Add final warehouse node
            route_nodes.append(0)
            
            # Only include routes that visit restaurants (more than 2 nodes)
            if len(route_nodes) > 2:
                route_distance_km = route_distance / 1000.0
                
                # Calculate emissions based on THIS vehicle's actual mileage
                vehicle_mileage = fleet[vehicle_idx]["mileage"]
                vehicle_co2_factor = fleet[vehicle_idx]["co2_factor"]
                
                # Fuel consumed = distance / mileage (liters)
                fuel_consumed_liters = route_distance_km / vehicle_mileage
                
                # CO2 emitted = fuel consumed * CO2 factor (kg)
                route_co2 = fuel_consumed_liters * vehicle_co2_factor
                
                # Build polyline coordinates
                polyline = [coords[node] for node in route_nodes]
                
                # Store route in database
                cur.execute("""
                    UPDATE routes 
                    SET polyline_json = %s, updated_at = NOW()
                    WHERE vehicle_id = %s
                """, (json.dumps([[c[1], c[0]] for c in polyline]), fleet[vehicle_idx]["id"]))
                
                routes_result.append({
                    "vehicle_id": fleet[vehicle_idx]["id"],
                    "stops": len(route_nodes) - 2,
                    "distance_km": round(route_distance_km, 2),
                    "fuel_liters": round(fuel_consumed_liters, 2),
                    "co2_kg": round(route_co2, 2),
                    "mileage_km_per_liter": round(vehicle_mileage, 1),
                    "total_load_kg": float(route_load),
                    "polyline": [[c[1], c[0]] for c in polyline],
                    "route_nodes": route_nodes
                })
                
                total_distance += route_distance_km
                total_co2 += route_co2
                total_fuel += fuel_consumed_liters
        
        conn.commit()
        cur.close()
        conn.close()
        
        # Auto-save the assignment
        try:
            save_cur = get_db().cursor()
            save_cur.execute("""
                INSERT INTO fleet_assignments (
                    assignment_name, warehouse_id, total_restaurants,
                    total_uco_kg, total_distance_km, total_co2_kg,
                    vehicles_used, routes_json, restaurants_json, status
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                f"Carbon-optimized {warehouse['name']} - {len(restaurants)} restaurants",
                warehouse_id,
                len(restaurants),
                sum(demand_map.values()),
                total_distance,
                total_co2,
                len(routes_result),
                json.dumps(routes_result),
                json.dumps([{"id": r["id"], "name": r["name"], "uco_kg": demand_map.get(r["id"], 0)} for r in restaurants]),
                'planned'
            ))
            get_db().commit()
            save_cur.close()
        except Exception as save_error:
            print(f"[API] Error saving assignment: {save_error}")
        
        return {
            "status": "success",
            "optimization_type": "carbon",
            "routes": routes_result,
            "summary": {
                "total_distance_km": round(total_distance, 2),
                "total_fuel_liters": round(total_fuel, 2),
                "total_co2_kg": round(total_co2, 2),
                "vehicles_used": len(routes_result),
                "vehicles_available": len(fleet)
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"[API] Error in carbon optimization: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
