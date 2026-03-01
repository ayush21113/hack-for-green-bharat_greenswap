# 🐳 Docker Launch Guide

## Quick Start

### Prerequisites
1. **Docker Desktop** must be installed and running
2. At least **8GB RAM** available
3. At least **10GB disk space** available

---

## 🚀 Launch the App

### Windows

1. **Start Docker Desktop**
   - Open Docker Desktop application
   - Wait for it to show "Docker Desktop is running"

2. **Run the launch script**
   ```bash
   cd hack-for-green-bharat
   docker-launch.bat
   ```

3. **Wait for services to start** (5-10 minutes on first run)

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Linux/Mac

1. **Start Docker**
   ```bash
   # Docker should be running
   docker info
   ```

2. **Run the launch script**
   ```bash
   cd hack-for-green-bharat
   chmod +x docker-launch.sh
   ./docker-launch.sh
   ```

3. **Wait for services to start** (5-10 minutes on first run)

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

---

## 📦 What Gets Started

The Docker Compose setup starts the following services:

### Infrastructure Services
- **PostgreSQL** (port 5432) - Database
- **Redis** (port 6379) - Caching
- **Kafka** (port 9092) - Message broker

### Application Services
- **Backend** (port 8000) - FastAPI REST API
- **Frontend** (port 3000) - React web app
- **Pathway Pipeline** - Real-time data processing
- **Optimizer** - Route optimization service
- **Simulators** - GPS simulation service

---

## 🔧 Manual Docker Commands

### Build and Start
```bash
# Build all images
docker-compose build

# Start all services
docker-compose up -d

# Start with logs visible
docker-compose up
```

### View Status
```bash
# Check running containers
docker-compose ps

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Stop and Clean
```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clean database)
docker-compose down -v

# Remove all images
docker-compose down --rmi all
```

### Restart Services
```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

---

## 🐛 Troubleshooting

### Problem: "Docker is not running"
**Solution**: 
1. Open Docker Desktop
2. Wait for it to fully start
3. Check the system tray icon shows "Docker Desktop is running"
4. Try the command again

### Problem: "Port already in use"
**Solution**:
```bash
# Check what's using the port
netstat -ano | findstr :3000
netstat -ano | findstr :8000
netstat -ano | findstr :5432

# Stop the conflicting service or change ports in docker-compose.yml
```

### Problem: Build fails
**Solution**:
```bash
# Clean everything and rebuild
docker-compose down -v
docker system prune -a
docker-compose build --no-cache
docker-compose up -d
```

### Problem: Services won't start
**Solution**:
```bash
# Check logs for errors
docker-compose logs

# Check specific service
docker-compose logs backend
docker-compose logs postgres

# Restart problematic service
docker-compose restart backend
```

### Problem: Database connection errors
**Solution**:
```bash
# Wait for PostgreSQL to be ready
docker-compose logs postgres

# Restart backend after database is ready
docker-compose restart backend
```

### Problem: Frontend can't connect to backend
**Solution**:
1. Check backend is running: `docker-compose ps`
2. Check backend logs: `docker-compose logs backend`
3. Verify backend URL in frontend: http://localhost:8000
4. Check CORS settings in backend

---

## 📊 Service Health Checks

### Check if services are healthy
```bash
# View all services
docker-compose ps

# Should show "healthy" status for:
# - postgres
# - redis
# - kafka
# - backend
```

### Test backend API
```bash
# Health check
curl http://localhost:8000/health

# API docs
curl http://localhost:8000/docs
```

### Test frontend
```bash
# Open in browser
start http://localhost:3000
```

---

## 🔄 Development Workflow

### Make code changes

**Backend changes:**
```bash
# Rebuild and restart backend
docker-compose build backend
docker-compose restart backend
```

**Frontend changes:**
```bash
# Rebuild and restart frontend
docker-compose build frontend
docker-compose restart frontend
```

### View live logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
```

### Access database
```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U greenlantern -d greenlantern

# Run SQL commands
\dt  # List tables
SELECT * FROM warehouses;
\q   # Quit
```

### Access Redis
```bash
# Connect to Redis
docker-compose exec redis redis-cli

# Run Redis commands
KEYS *
GET some_key
EXIT
```

---

## 📈 Performance Tips

### Allocate more resources to Docker
1. Open Docker Desktop
2. Go to Settings → Resources
3. Increase:
   - CPUs: 4 or more
   - Memory: 8GB or more
   - Disk: 20GB or more

### Speed up builds
```bash
# Use BuildKit for faster builds
DOCKER_BUILDKIT=1 docker-compose build

# Build specific service only
docker-compose build backend
```

### Clean up unused resources
```bash
# Remove unused images
docker image prune -a

# Remove unused volumes
docker volume prune

# Remove everything unused
docker system prune -a --volumes
```

---

## 🎯 Quick Commands Reference

| Task | Command |
|------|---------|
| Start all services | `docker-compose up -d` |
| Stop all services | `docker-compose down` |
| View logs | `docker-compose logs -f` |
| Check status | `docker-compose ps` |
| Rebuild | `docker-compose build` |
| Restart service | `docker-compose restart backend` |
| Clean everything | `docker-compose down -v` |
| Access database | `docker-compose exec postgres psql -U greenlantern` |
| Access backend shell | `docker-compose exec backend bash` |

---

## 🌐 Access URLs

Once running, access these URLs:

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | Main web application |
| Backend API | http://localhost:8000 | REST API |
| API Docs | http://localhost:8000/docs | Interactive API documentation |
| PostgreSQL | localhost:5432 | Database (use client) |
| Redis | localhost:6379 | Cache (use client) |
| Kafka | localhost:9092 | Message broker |

---

## 📝 Environment Variables

Edit `.env` file to customize:

```env
# Database
POSTGRES_USER=greenlantern
POSTGRES_PASSWORD=greenlantern123
POSTGRES_DB=greenlantern

# Redis
REDIS_URL=redis://redis:6379/0

# Kafka
KAFKA_BOOTSTRAP_SERVERS=kafka:9092

# Backend
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000

# Frontend
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000/ws/live
```

---

## 🎉 Success Indicators

You know it's working when:

✅ `docker-compose ps` shows all services as "Up" or "healthy"
✅ http://localhost:3000 loads the frontend
✅ http://localhost:8000/docs shows API documentation
✅ No error messages in `docker-compose logs`
✅ Can see warehouses and restaurants in the UI

---

## 🆘 Need Help?

1. **Check logs**: `docker-compose logs -f`
2. **Check status**: `docker-compose ps`
3. **Restart services**: `docker-compose restart`
4. **Clean and rebuild**: `docker-compose down -v && docker-compose up -d`

---

## 🚀 Next Steps

After launching:

1. **Access the frontend**: http://localhost:3000
2. **Configure warehouses** in the "Assign Fleets" tab
3. **Optimize routes** using distance or carbon mode
4. **View results** on the map and in tables
5. **Check API docs**: http://localhost:8000/docs

**Happy optimizing!** 🚛📍🌱
