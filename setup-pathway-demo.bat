@echo off
REM Setup script for Pathway Demo (Windows)
REM Hack For Green Bharat Hackathon

echo ==========================================
echo   GREEN LANTERN - Pathway Demo Setup
echo ==========================================
echo.

echo Step 1: Starting Docker services...
docker-compose up -d

echo.
echo Step 2: Waiting for services to be healthy...
timeout /t 15 /nobreak >nul

echo Waiting for PostgreSQL...
:wait_postgres
docker-compose exec -T postgres pg_isready -U greenlantern >nul 2>&1
if errorlevel 1 (
    timeout /t 2 /nobreak >nul
    goto wait_postgres
)
echo [OK] PostgreSQL ready

echo Waiting for Kafka...
:wait_kafka
docker-compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list >nul 2>&1
if errorlevel 1 (
    timeout /t 2 /nobreak >nul
    goto wait_kafka
)
echo [OK] Kafka ready

echo Waiting for Redis...
:wait_redis
docker-compose exec -T redis redis-cli ping >nul 2>&1
if errorlevel 1 (
    timeout /t 2 /nobreak >nul
    goto wait_redis
)
echo [OK] Redis ready

echo.
echo Step 3: Loading fixed demo assignments...
docker-compose exec -T postgres psql -U greenlantern -d greenlantern < db\fixed_demo_assignments.sql
echo [OK] Fixed assignments loaded

echo.
echo Step 4: Verifying Pathway pipeline...
timeout /t 5 /nobreak >nul
docker-compose logs pathway-pipeline | findstr "PostgreSQL connected" >nul 2>&1
if errorlevel 1 (
    echo [WARNING] Pathway pipeline still starting... (check logs with: docker-compose logs pathway-pipeline)
) else (
    echo [OK] Pathway pipeline connected
)

echo.
echo Step 5: Verifying simulators...
timeout /t 3 /nobreak >nul
docker-compose logs simulators | findstr "Connected to Kafka" >nul 2>&1
if errorlevel 1 (
    echo [WARNING] Simulators still starting... (check logs with: docker-compose logs simulators)
) else (
    echo [OK] Simulators running
)

echo.
echo ==========================================
echo [OK] Setup Complete!
echo ==========================================
echo.
echo Access Points:
echo   Frontend:  http://localhost:3000
echo   Backend:   http://localhost:8000
echo   API Docs:  http://localhost:8000/docs
echo.
echo Useful Commands:
echo   View all logs:           docker-compose logs -f
echo   View Pathway logs:       docker-compose logs -f pathway-pipeline
echo   View simulator logs:     docker-compose logs -f simulators
echo   Check service status:    docker-compose ps
echo   Access database:         docker-compose exec postgres psql -U greenlantern -d greenlantern
echo.
echo Demo Guide: See PATHWAY_DEMO_SETUP.md
echo.
pause
