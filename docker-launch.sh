#!/bin/bash

echo "========================================"
echo "  UCO Collection Optimization System"
echo "  Docker Launch Script"
echo "========================================"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "[ERROR] Docker is not running!"
    echo ""
    echo "Please start Docker Desktop and try again."
    echo ""
    echo "Steps:"
    echo "1. Open Docker Desktop"
    echo "2. Wait for it to start completely"
    echo "3. Run this script again"
    echo ""
    exit 1
fi

echo "[OK] Docker is running"
echo ""

echo "Step 1: Stopping any existing containers..."
docker-compose down -v
echo ""

echo "Step 2: Building Docker images..."
echo "This may take 5-10 minutes on first run..."
docker-compose build
if [ $? -ne 0 ]; then
    echo "[ERROR] Build failed!"
    exit 1
fi
echo ""

echo "Step 3: Starting all services..."
docker-compose up -d
if [ $? -ne 0 ]; then
    echo "[ERROR] Failed to start services!"
    exit 1
fi
echo ""

echo "========================================"
echo "  Services Starting..."
echo "========================================"
echo ""
echo "Waiting for services to be ready..."
sleep 10
echo ""

echo "Checking service health..."
docker-compose ps
echo ""

echo "========================================"
echo "  Application URLs"
echo "========================================"
echo ""
echo "Frontend:  http://localhost:3000"
echo "Backend:   http://localhost:8000"
echo "API Docs:  http://localhost:8000/docs"
echo ""
echo "Database:  localhost:5432"
echo "Redis:     localhost:6379"
echo "Kafka:     localhost:9092"
echo ""
echo "========================================"
echo "  Useful Commands"
echo "========================================"
echo ""
echo "View logs:        docker-compose logs -f"
echo "Stop services:    docker-compose down"
echo "Restart:          docker-compose restart"
echo "View status:      docker-compose ps"
echo ""
echo "========================================"
