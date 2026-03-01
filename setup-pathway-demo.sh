#!/bin/bash
# Setup script for Pathway Demo
# Hack For Green Bharat Hackathon

set -e

echo "=========================================="
echo "  GREEN LANTERN - Pathway Demo Setup"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Step 1: Starting Docker services...${NC}"
docker-compose up -d

echo ""
echo -e "${YELLOW}Step 2: Waiting for services to be healthy...${NC}"
sleep 15

# Wait for PostgreSQL
echo "Waiting for PostgreSQL..."
until docker-compose exec -T postgres pg_isready -U greenlantern > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓ PostgreSQL ready${NC}"

# Wait for Kafka
echo "Waiting for Kafka..."
until docker-compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓ Kafka ready${NC}"

# Wait for Redis
echo "Waiting for Redis..."
until docker-compose exec -T redis redis-cli ping > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓ Redis ready${NC}"

echo ""
echo -e "${YELLOW}Step 3: Loading fixed demo assignments...${NC}"
docker-compose exec -T postgres psql -U greenlantern -d greenlantern < db/fixed_demo_assignments.sql
echo -e "${GREEN}✓ Fixed assignments loaded${NC}"

echo ""
echo -e "${YELLOW}Step 4: Verifying Pathway pipeline...${NC}"
sleep 5
if docker-compose logs pathway-pipeline | grep -q "PostgreSQL connected"; then
    echo -e "${GREEN}✓ Pathway pipeline connected${NC}"
else
    echo -e "${YELLOW}⚠ Pathway pipeline still starting... (check logs with: docker-compose logs pathway-pipeline)${NC}"
fi

echo ""
echo -e "${YELLOW}Step 5: Verifying simulators...${NC}"
sleep 3
if docker-compose logs simulators | grep -q "Connected to Kafka"; then
    echo -e "${GREEN}✓ Simulators running${NC}"
else
    echo -e "${YELLOW}⚠ Simulators still starting... (check logs with: docker-compose logs simulators)${NC}"
fi

echo ""
echo "=========================================="
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "📊 Access Points:"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:8000"
echo "  API Docs:  http://localhost:8000/docs"
echo ""
echo "🔍 Useful Commands:"
echo "  View all logs:           docker-compose logs -f"
echo "  View Pathway logs:       docker-compose logs -f pathway-pipeline"
echo "  View simulator logs:     docker-compose logs -f simulators"
echo "  Check service status:    docker-compose ps"
echo "  Access database:         docker-compose exec postgres psql -U greenlantern -d greenlantern"
echo ""
echo "📚 Demo Guide: See PATHWAY_DEMO_SETUP.md"
echo ""
