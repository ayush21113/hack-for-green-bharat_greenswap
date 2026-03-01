"""
GPS Simulator V2 — Realistic route-based simulation
Vehicles follow actual routes from warehouse → restaurants → warehouse
Uses database routes or generates realistic paths based on assignments
"""
import json
import time
import math
import random
import os
import psycopg2
from kafka import KafkaProducer

KAFKA = os.environ.get("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")
DB_URL = os.environ.get("DATABASE_URL", "postgresql://greenlantern:greenlantern123@postgres:5432/greenlantern")

def get_db_connection():
    """Connect to PostgreSQL database."""
    for attempt in range(30):
        try:
            conn = psycopg2.connect(DB_URL)
            print("[GPS] Connected to database")
            return conn
        except Exception as e:
            print(f"[GPS] Database not ready (attempt {attempt+1}): {e}")
            time.sleep(3)
    raise RuntimeError("Could not connect to database")


def fetch_vehicle_routes(conn):
    """
    Fetch vehicle routes from database.
    Returns dict: {vehicle_id: {"warehouse": (lat, lng), "route": [(lat, lng), ...], "restaurants": [...]}}
    """
    cur = conn.cursor()
    
    # Get vehicles with their warehouse locations
    cur.execute("""
        SELECT v.id, v.type, v.capacity_kg, w.id as warehouse_id, w.lat as wh_lat, w.lng as wh_lng
        FROM vehicles v
        LEFT JOIN warehouses w ON w.id = (
            SELECT warehouse_id FROM fleets 
            WHERE vehicle = v.type 
            LIMIT 1
        )
        WHERE v.id IN ('V001', 'V002', 'V003')
    """)
    vehicles = cur.fetchall()
    
    routes = {}
    for vid, vtype, capacity, wh_id, wh_lat, wh_lng in vehicles:
        if not wh_lat or not wh_lng:
            # Default to Uttam Nagar WH if no warehouse assigned
            wh_lat, wh_lng = 28.625, 77.0441
            wh_id = 'WH001'
        
        # Get restaurants assigned to this warehouse
        cur.execute("""
            SELECT id, name, lat, lng, (uco_pickup_history)[1] as uco_kg
            FROM restaurants
            WHERE warehouse_id = %s AND user_id = 1
            ORDER BY id
            LIMIT 5
        """, (wh_id,))
        restaurants = cur.fetchall()
        
        # Build route: warehouse → R1 → R2 → ... → Rn → warehouse
        route_points = [(wh_lat, wh_lng)]  # Start at warehouse
        restaurant_info = []
        
        for rid, rname, rlat, rlng, uco in restaurants:
            if rlat and rlng:
                route_points.append((rlat, rlng))
                restaurant_info.append({
                    "id": rid,
                    "name": rname,
                    "lat": rlat,
                    "lng": rlng,
                    "uco_kg": uco or 50
                })
        
        # Return to warehouse
        route_points.append((wh_lat, wh_lng))
        
        routes[vid] = {
            "warehouse": (wh_lat, wh_lng),
            "warehouse_id": wh_id,
            "route": route_points,
            "restaurants": restaurant_info,
            "capacity_kg": capacity
        }
    
    cur.close()
    return routes


def interpolate(p1, p2, t):
    """Linear interpolation between two points."""
    return (
        p1[0] + (p2[0] - p1[0]) * t,
        p1[1] + (p2[1] - p1[1]) * t
    )


def calculate_distance(p1, p2):
    """Calculate distance in km between two lat/lng points."""
    lat1, lng1 = p1
    lat2, lng2 = p2
    R = 6371  # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = (math.sin(dlat/2) ** 2 + 
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * 
         math.sin(dlng/2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c


def calculate_heading(p1, p2):
    """Calculate bearing/heading from p1 to p2 in degrees."""
    lat1, lng1 = math.radians(p1[0]), math.radians(p1[1])
    lat2, lng2 = math.radians(p2[0]), math.radians(p2[1])
    
    dlng = lng2 - lng1
    x = math.sin(dlng) * math.cos(lat2)
    y = math.cos(lat1) * math.sin(lat2) - math.sin(lat1) * math.cos(lat2) * math.cos(dlng)
    
    heading = math.degrees(math.atan2(x, y))
    return (heading + 360) % 360


def create_producer():
    """Create Kafka producer."""
    for attempt in range(30):
        try:
            producer = KafkaProducer(
                bootstrap_servers=KAFKA,
                value_serializer=lambda v: json.dumps(v).encode("utf-8"),
                key_serializer=lambda k: k.encode("utf-8") if k else None,
            )
            print("[GPS] Connected to Kafka")
            return producer
        except Exception as e:
            print(f"[GPS] Kafka not ready (attempt {attempt+1}): {e}")
            time.sleep(3)
    raise RuntimeError("Could not connect to Kafka")


def run():
    """Main simulation loop."""
    conn = get_db_connection()
    producer = create_producer()
    
    # Fetch routes from database
    vehicle_routes = fetch_vehicle_routes(conn)
    
    if not vehicle_routes:
        print("[GPS] No vehicles found, using default routes")
        # Fallback to default routes if database is empty
        vehicle_routes = {
            "V001": {
                "warehouse": (28.625, 77.0441),
                "route": [(28.625, 77.0441), (28.630, 77.080), (28.635, 77.120), (28.625, 77.0441)],
                "restaurants": [],
                "capacity_kg": 500
            }
        }
    
    print(f"[GPS] Loaded routes for {len(vehicle_routes)} vehicles")
    for vid, vdata in vehicle_routes.items():
        print(f"[GPS]   {vid}: {len(vdata['route'])} waypoints, {len(vdata['restaurants'])} restaurants")
    
    # Initialize vehicle state
    state = {}
    for vid, vdata in vehicle_routes.items():
        route = vdata["route"]
        state[vid] = {
            "route": route,
            "segment": 0,  # Current segment index
            "t": 0.0,  # Progress along current segment (0.0 to 1.0)
            "speed": 30 + random.uniform(-5, 5),  # km/h
            "heading": 0,
            "last_pos": route[0],
            "loop_count": 0
        }
    
    step = 0
    while True:
        for vid, s in state.items():
            route = s["route"]
            seg = s["segment"]
            t = s["t"]
            
            # Get current segment endpoints
            p1 = route[seg]
            p2 = route[(seg + 1) % len(route)]
            
            # Interpolate position
            lat, lng = interpolate(p1, p2, t)
            
            # Add small noise for realism (GPS jitter)
            lat += random.uniform(-0.0001, 0.0001)
            lng += random.uniform(-0.0001, 0.0001)
            
            # Calculate heading
            heading = calculate_heading(p1, p2)
            s["heading"] = heading
            
            # Speed variation
            if random.random() < 0.03:  # 3% chance of stopping
                speed = 0  # Stopped at restaurant/traffic
            elif random.random() < 0.02:  # 2% chance of overspeeding
                speed = 80 + random.uniform(0, 20)
            else:
                # Normal speed with variation
                speed = s["speed"] + random.uniform(-2, 2)
                speed = max(15, min(60, speed))  # 15-60 km/h range
            
            s["speed"] = speed
            
            # Create GPS event
            event = {
                "vehicle_id": vid,
                "lat": round(lat, 6),
                "lng": round(lng, 6),
                "speed": round(speed, 1),
                "timestamp": time.time(),
                "heading": round(heading, 1),
            }
            
            producer.send("gps.events", key=vid, value=event)
            s["last_pos"] = (lat, lng)
            
            # Advance along route
            # Speed determines how fast we move along the segment
            segment_distance = calculate_distance(p1, p2)
            if segment_distance > 0:
                # Move based on speed (km/h) and time step (1 second)
                distance_per_step = speed / 3600  # km per second
                progress = distance_per_step / segment_distance
                s["t"] += progress
            else:
                s["t"] += 0.1  # Default progress if distance is 0
            
            # Move to next segment when we reach the end
            if s["t"] >= 1.0:
                s["t"] = 0.0
                s["segment"] = (s["segment"] + 1)
                
                # Check if we completed the full route
                if s["segment"] >= len(route) - 1:
                    s["segment"] = 0
                    s["loop_count"] += 1
                    print(f"[GPS] {vid} completed loop #{s['loop_count']}, returning to warehouse")
        
        step += 1
        if step % 30 == 0:
            print(f"[GPS] Emitted {step * len(state)} events total")
        
        producer.flush()
        time.sleep(1)  # 1 second interval


if __name__ == "__main__":
    run()
