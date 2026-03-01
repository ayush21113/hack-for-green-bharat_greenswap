#!/usr/bin/env python3
"""
Quick test script for backend API endpoints
Run this after starting the backend with docker-compose
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("Testing /health...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}\n")

def test_get_vehicles():
    """Test get vehicles endpoint"""
    print("Testing GET /api/vehicles...")
    response = requests.get(f"{BASE_URL}/api/vehicles")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Found {len(data.get('vehicles', []))} vehicles\n")

def test_get_restaurants():
    """Test get restaurants endpoint"""
    print("Testing GET /api/restaurants...")
    response = requests.get(f"{BASE_URL}/api/restaurants")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Found {len(data.get('restaurants', []))} restaurants\n")

def test_get_warehouses():
    """Test get warehouses endpoint"""
    print("Testing GET /api/warehouses...")
    response = requests.get(f"{BASE_URL}/api/warehouses")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Found {len(data.get('warehouses', []))} warehouses\n")

def test_get_alerts():
    """Test get alerts endpoint"""
    print("Testing GET /api/alerts...")
    response = requests.get(f"{BASE_URL}/api/alerts?limit=10")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Found {len(data.get('alerts', []))} alerts\n")

def test_get_emissions():
    """Test get emissions endpoint"""
    print("Testing GET /api/emissions...")
    response = requests.get(f"{BASE_URL}/api/emissions?limit=10")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Found {len(data.get('emissions', []))} emission records\n")

def test_get_routes():
    """Test get routes endpoint"""
    print("Testing GET /api/routes/current...")
    response = requests.get(f"{BASE_URL}/api/routes/current")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Found {len(data.get('routes', []))} routes\n")

def test_analytics():
    """Test analytics endpoint"""
    print("Testing GET /api/analytics/summary...")
    response = requests.get(f"{BASE_URL}/api/analytics/summary")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}\n")

def test_optimize():
    """Test optimize endpoint"""
    print("Testing POST /api/optimize...")
    response = requests.post(f"{BASE_URL}/api/optimize")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}\n")

def test_create_restaurant():
    """Test create restaurant endpoint"""
    print("Testing POST /api/restaurants...")
    data = {
        "name": "Test Restaurant",
        "lat": 28.6500,
        "lng": 77.2500
    }
    response = requests.post(
        f"{BASE_URL}/api/restaurants",
        json=data,
        headers={"Content-Type": "application/json"}
    )
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}\n")
    return response.json().get("restaurant_id")

def test_update_restaurant(restaurant_id):
    """Test update restaurant endpoint"""
    print(f"Testing PUT /api/restaurants/{restaurant_id}...")
    data = {
        "name": "Updated Test Restaurant",
        "lat": 28.6600,
        "lng": 77.2600
    }
    response = requests.put(
        f"{BASE_URL}/api/restaurants/{restaurant_id}",
        json=data,
        headers={"Content-Type": "application/json"}
    )
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}\n")

def test_delete_restaurant(restaurant_id):
    """Test delete restaurant endpoint"""
    print(f"Testing DELETE /api/restaurants/{restaurant_id}...")
    response = requests.delete(f"{BASE_URL}/api/restaurants/{restaurant_id}")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}\n")

def main():
    print("=" * 60)
    print("GREEN LANTERN Backend API Test Suite")
    print("=" * 60)
    print()

    try:
        # Test read endpoints
        test_health()
        test_get_vehicles()
        test_get_restaurants()
        test_get_warehouses()
        test_get_alerts()
        test_get_emissions()
        test_get_routes()
        test_analytics()
        
        # Test optimization
        test_optimize()
        
        # Test CRUD operations
        restaurant_id = test_create_restaurant()
        if restaurant_id:
            test_update_restaurant(restaurant_id)
            test_delete_restaurant(restaurant_id)
        
        print("=" * 60)
        print("All tests completed!")
        print("=" * 60)
        
    except requests.exceptions.ConnectionError:
        print("ERROR: Could not connect to backend at", BASE_URL)
        print("Make sure the backend is running with: docker-compose up")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    main()
