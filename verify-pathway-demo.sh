#!/bin/bash
# Verification script for Pathway Demo
# Checks if all components are working correctly

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "=========================================="
echo "  Pathway Demo Verification"
echo "=========================================="
echo ""

PASS=0
FAIL=0

# Function to check service
check_service() {
    local service=$1
    local check_cmd=$2
    
    echo -n "Checking $service... "
    if eval "$check_cmd" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ PASS${NC}"
        ((PASS++))
        return 0
    else
        echo -e "${RED}✗ FAIL${NC}"
        ((FAIL++))
        return 1
    fi
}

# Check Docker services
echo "=== Docker Services ==="
check_service "PostgreSQL" "docker-compose exec -T postgres pg_isready -U greenlantern"
check_service "Redis" "docker-compose exec -T redis redis-cli ping"
check_service "Kafka" "docker-compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list"
check_service "Backend API" "curl -f http://localhost:8000/health"

echo ""
echo "=== Pathway Pipeline ==="
if docker-compose logs pathway-pipeline | grep -q "PostgreSQL connected"; then
    echo -e "Pathway DB connection: ${GREEN}✓ PASS${NC}"
    ((PASS++))
else
    echo -e "Pathway DB connection: ${RED}✗ FAIL${NC}"
    ((FAIL++))
fi

if docker-compose logs pathway-pipeline | grep -q "Redis connected"; then
    echo -e "Pathway Redis connection: ${GREEN}✓ PASS${NC}"
    ((PASS++))
else
    echo -e "Pathway Redis connection: ${RED}✗ FAIL${NC}"
    ((FAIL++))
fi

if docker-compose logs pathway-pipeline | grep -q "Loaded.*planned routes"; then
    echo -e "Pathway routes loaded: ${GREEN}✓ PASS${NC}"
    ((PASS++))
else
    echo -e "Pathway routes loaded: ${YELLOW}⚠ WARNING (may be empty)${NC}"
fi

if docker-compose logs pathway-pipeline | grep -q "Starting pw.run"; then
    echo -e "Pathway engine running: ${GREEN}✓ PASS${NC}"
    ((PASS++))
else
    echo -e "Pathway engine running: ${RED}✗ FAIL${NC}"
    ((FAIL++))
fi

echo ""
echo "=== Simulators ==="
if docker-compose logs simulators | grep -q "GPS.*Connected to Kafka"; then
    echo -e "GPS Simulator: ${GREEN}✓ PASS${NC}"
    ((PASS++))
else
    echo -e "GPS Simulator: ${RED}✗ FAIL${NC}"
    ((FAIL++))
fi

if docker-compose logs simulators | grep -q "LOAD.*Connected to Kafka"; then
    echo -e "Load Simulator: ${GREEN}✓ PASS${NC}"
    ((PASS++))
else
    echo -e "Load Simulator: ${RED}✗ FAIL${NC}"
    ((FAIL++))
fi

if docker-compose logs simulators | grep -q "Emitted.*events"; then
    echo -e "Simulator data flow: ${GREEN}✓ PASS${NC}"
    ((PASS++))
else
    echo -e "Simulator data flow: ${YELLOW}⚠ WARNING (check logs)${NC}"
fi

echo ""
echo "=== Kafka Topics ==="
TOPICS=$(docker-compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list 2>/dev/null)

for topic in "gps.events" "load.events" "alerts.route_deviation" "emissions.metrics" "driving.behavior"; do
    if echo "$TOPICS" | grep -q "^$topic$"; then
        echo -e "$topic: ${GREEN}✓ EXISTS${NC}"
        ((PASS++))
    else
        echo -e "$topic: ${RED}✗ MISSING${NC}"
        ((FAIL++))
    fi
done

echo ""
echo "=== Database ==="
WH_COUNT=$(docker-compose exec -T postgres psql -U greenlantern -d greenlantern -t -c "SELECT COUNT(*) FROM warehouses WHERE id IN ('WH001','WH002','WH003','WH004','WH005')" 2>/dev/null | tr -d ' ')
if [ "$WH_COUNT" = "5" ]; then
    echo -e "Warehouses loaded: ${GREEN}✓ PASS (5 warehouses)${NC}"
    ((PASS++))
else
    echo -e "Warehouses loaded: ${RED}✗ FAIL (expected 5, got $WH_COUNT)${NC}"
    ((FAIL++))
fi

REST_COUNT=$(docker-compose exec -T postgres psql -U greenlantern -d greenlantern -t -c "SELECT COUNT(*) FROM restaurants WHERE user_id = 1" 2>/dev/null | tr -d ' ')
if [ "$REST_COUNT" -gt "0" ]; then
    echo -e "Restaurant assignments: ${GREEN}✓ PASS ($REST_COUNT assigned)${NC}"
    ((PASS++))
else
    echo -e "Restaurant assignments: ${RED}✗ FAIL (none assigned)${NC}"
    ((FAIL++))
fi

VEHICLE_COUNT=$(docker-compose exec -T postgres psql -U greenlantern -d greenlantern -t -c "SELECT COUNT(*) FROM vehicles" 2>/dev/null | tr -d ' ')
if [ "$VEHICLE_COUNT" -gt "0" ]; then
    echo -e "Vehicles loaded: ${GREEN}✓ PASS ($VEHICLE_COUNT vehicles)${NC}"
    ((PASS++))
else
    echo -e "Vehicles loaded: ${RED}✗ FAIL (no vehicles)${NC}"
    ((FAIL++))
fi

echo ""
echo "=== Real-Time Data Flow ==="
RECENT_STATES=$(docker-compose exec -T postgres psql -U greenlantern -d greenlantern -t -c "SELECT COUNT(*) FROM vehicle_state WHERE updated_at > NOW() - INTERVAL '1 minute'" 2>/dev/null | tr -d ' ')
if [ "$RECENT_STATES" -gt "0" ]; then
    echo -e "Recent vehicle updates: ${GREEN}✓ PASS ($RECENT_STATES in last minute)${NC}"
    ((PASS++))
else
    echo -e "Recent vehicle updates: ${YELLOW}⚠ WARNING (no recent updates - simulators may be starting)${NC}"
fi

RECENT_ALERTS=$(docker-compose exec -T postgres psql -U greenlantern -d greenlantern -t -c "SELECT COUNT(*) FROM alerts WHERE created_at > NOW() - INTERVAL '5 minutes'" 2>/dev/null | tr -d ' ')
if [ "$RECENT_ALERTS" -gt "0" ]; then
    echo -e "Recent alerts: ${GREEN}✓ PASS ($RECENT_ALERTS in last 5 minutes)${NC}"
    ((PASS++))
else
    echo -e "Recent alerts: ${YELLOW}⚠ INFO (no alerts yet - normal if just started)${NC}"
fi

RECENT_EMISSIONS=$(docker-compose exec -T postgres psql -U greenlantern -d greenlantern -t -c "SELECT COUNT(*) FROM emissions WHERE created_at > NOW() - INTERVAL '1 minute'" 2>/dev/null | tr -d ' ')
if [ "$RECENT_EMISSIONS" -gt "0" ]; then
    echo -e "Recent emissions data: ${GREEN}✓ PASS ($RECENT_EMISSIONS in last minute)${NC}"
    ((PASS++))
else
    echo -e "Recent emissions data: ${YELLOW}⚠ INFO (no emissions yet - normal if just started)${NC}"
fi

echo ""
echo "=========================================="
echo "  Verification Summary"
echo "=========================================="
echo -e "Passed: ${GREEN}$PASS${NC}"
echo -e "Failed: ${RED}$FAIL${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}✓ All critical checks passed!${NC}"
    echo "System is ready for demo."
    exit 0
else
    echo -e "${RED}✗ Some checks failed.${NC}"
    echo "Review the output above and check logs:"
    echo "  docker-compose logs pathway-pipeline"
    echo "  docker-compose logs simulators"
    exit 1
fi
