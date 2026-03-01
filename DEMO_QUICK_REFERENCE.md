# GREEN LANTERN - Demo Quick Reference Card

## 🚀 Quick Start

```bash
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f pathway-pipeline
```

## 🌐 Access URLs

- **Frontend**: http://localhost:3000
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 📊 Demo Flow (5 Minutes)

### 1. Show Architecture (30 seconds)
"We have GPS and load simulators feeding data into Kafka. Pathway processes these streams in real-time and updates our database automatically."

### 2. Show Live Map (1 minute)
- Open http://localhost:3000
- Navigate to "Live Map" tab
- Point out: "Vehicles are moving in real-time. No refresh button needed!"
- Show vehicle markers updating positions

### 3. Show Pathway Processing (1 minute)
```bash
docker-compose logs --tail=20 pathway-pipeline
```
Point out:
- "Kafka(gps.events): X entries sent to engine"
- "Writing to alerts.route_deviation"
- "Writing to emissions.metrics"
- "This is continuous - it never stops processing"

### 4. Show Warehouse Assignments (1 minute)
- Click "Assign Fleets" tab
- Show 5 warehouses with assigned restaurants
- "Each warehouse has 3-6 restaurants assigned"
- "Total UCO amounts are calculated automatically"

### 5. Show Real-Time Database Updates (1.5 minutes)
```bash
docker-compose exec postgres psql -U greenlantern -d greenlantern
```

```sql
-- Show latest vehicle positions
SELECT vehicle_id, lat, lng, speed, load_kg, updated_at 
FROM vehicle_state 
ORDER BY updated_at DESC;

-- Show recent alerts
SELECT vehicle_id, type, created_at 
FROM alerts 
ORDER BY created_at DESC 
LIMIT 5;

-- Show emissions data
SELECT vehicle_id, co2_est, speed, created_at 
FROM emissions 
ORDER BY created_at DESC 
LIMIT 5;
```

Point out: "These tables update automatically as Pathway processes the streams. No manual refresh needed."

## 🎯 Key Talking Points

### "How is this Pathway?"
- "We use the actual Pathway library (`import pathway as pw`)"
- "Kafka connectors: `pw.io.kafka.read()` and `pw.io.kafka.write()`"
- "Declarative processing: `.filter()`, `.select()`, `.join()`"
- "Continuous execution: `pw.run()` runs forever"

### "How does it update automatically?"
- "Pathway maintains a live computation graph"
- "New data flows through automatically"
- "No polling, no batch jobs, no manual triggers"
- "This is the 'post-transformer' architecture from the hackathon brief"

### "What's being processed?"
- GPS events (vehicle positions) every 1 second
- Load events (cargo weight) every 3 seconds
- Route deviation detection
- CO₂ emissions calculation
- Driving behavior analysis

## 🔍 Verification Commands

```bash
# Check Pathway is processing
docker-compose logs pathway-pipeline | grep "entries"

# Check simulators are emitting
docker-compose logs simulators | grep "Emitted"

# Count recent database updates
docker-compose exec -T postgres psql -U greenlantern -d greenlantern -c \
  "SELECT COUNT(*) FROM alerts WHERE created_at > NOW() - INTERVAL '1 minute';"

# Test API
curl http://localhost:8000/api/vehicles
```

## 🐛 Troubleshooting

### Services not starting?
```bash
docker-compose down -v
docker-compose up -d
```

### No data in database?
```bash
# Reload fixed assignments
cat db/fixed_demo_assignments.sql | docker-compose exec -T postgres psql -U greenlantern -d greenlantern
```

### Pathway not processing?
```bash
# Check Pathway logs
docker-compose logs pathway-pipeline

# Restart Pathway
docker-compose restart pathway-pipeline
```

## 📈 Expected Metrics

- **Latency**: GPS event → Database < 100ms
- **Throughput**: 3 GPS events/sec + 1 load event/sec per vehicle
- **Alerts**: 50-100 alerts per minute (route deviations, overspeeding)
- **Emissions**: 50-100 records per minute

## ✅ Pre-Demo Checklist

- [ ] All services running (`docker-compose ps`)
- [ ] Pathway processing data (`docker-compose logs pathway-pipeline`)
- [ ] Simulators emitting events (`docker-compose logs simulators`)
- [ ] Frontend accessible (http://localhost:3000)
- [ ] API responding (http://localhost:8000/health)
- [ ] Database has assignments (21 restaurants total)
- [ ] Recent alerts in database (check last 5 minutes)

## 🎓 Judge Questions & Answers

**Q: "Is this really using Pathway?"**  
A: "Yes, we import the Pathway library and use its Kafka connectors, declarative API, and continuous execution model. Let me show you the code."

**Q: "How is this different from a database trigger?"**  
A: "Pathway processes complex streaming data with advanced analytics like DTW and route deviation. It handles high-throughput streams with fault tolerance and exactly-once semantics."

**Q: "Does it really update automatically?"**  
A: "Yes, watch the Live Map - vehicles move without any refresh. The Pathway pipeline processes streams continuously and updates the database in real-time."

**Q: "What if Kafka goes down?"**  
A: "Pathway manages Kafka offsets automatically. When Kafka comes back, it resumes from where it left off. No data loss."

---

**Remember**: The key requirement is "system must update automatically when new data arrives." We demonstrate this with Pathway's continuous stream processing! 🚀
