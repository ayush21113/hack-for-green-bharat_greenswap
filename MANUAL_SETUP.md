# Manual Setup Guide (Without Docker)

## Prerequisites

Install these on your Windows system:

1. **Python 3.9+**
   - Download from: https://www.python.org/downloads/
   - Make sure to check "Add Python to PATH"

2. **Node.js 18+**
   - Download from: https://nodejs.org/
   - Install with npm included

3. **PostgreSQL 15**
   - Download from: https://www.postgresql.org/download/windows/
   - Remember the password you set for postgres user

4. **Redis**
   - Download from: https://github.com/microsoftarchive/redis/releases
   - Or use WSL: `wsl --install` then `sudo apt install redis-server`

5. **Apache Kafka**
   - Download from: https://kafka.apache.org/downloads
   - Extract to C:\kafka

## Step 1: Setup Database

### PostgreSQL Setup
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database and user
CREATE DATABASE greenlantern;
CREATE USER greenlantern WITH PASSWORD 'greenlantern123';
GRANT ALL PRIVILEGES ON DATABASE greenlantern TO greenlantern;
\q

# Initialize schema
psql -U greenlantern -d greenlantern -f db/init.sql
```

## Step 2: Start Redis

```bash
# If using Redis for Windows
redis-server

# If using WSL
wsl
sudo service redis-server start
```

## Step 3: Start Kafka

### Terminal 1 - Start Kafka
```bash
cd C:\kafka
.\bin\windows\kafka-server-start.bat .\config\kraft\server.properties
```

### Terminal 2 - Create Topics
```bash
cd C:\kafka

# Create topics
.\bin\windows\kafka-topics.bat --create --topic gps.events --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic load.events --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic pickup.requests --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic alerts.route_deviation --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic routes.updated --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic emissions.metrics --bootstrap-server localhost:9092
.\bin\windows\kafka-topics.bat --create --topic driving.behavior --bootstrap-server localhost:9092
```

## Step 4: Setup Python Services

### Backend API
```bash
cd hack-for-green-bharat/backend
pip install -r requirements.txt

# Set environment variables
$env:DATABASE_URL="postgresql://greenlantern:greenlantern123@localhost:5432/greenlantern"
$env:REDIS_URL="redis://localhost:6379/0"
$env:KAFKA_BOOTSTRAP_SERVERS="localhost:9092"

# Run backend
python main.py
```

### Pathway Pipeline (New Terminal)
```bash
cd hack-for-green-bharat/pathway_pipeline
pip install -r requirements.txt

$env:DATABASE_URL="postgresql://greenlantern:greenlantern123@localhost:5432/greenlantern"
$env:REDIS_URL="redis://localhost:6379/0"
$env:KAFKA_BOOTSTRAP_SERVERS="localhost:9092"

python pipeline.py
```

### Optimizer (New Terminal)
```bash
cd hack-for-green-bharat/optimizer
pip install -r requirements.txt

$env:DATABASE_URL="postgresql://greenlantern:greenlantern123@localhost:5432/greenlantern"
$env:REDIS_URL="redis://localhost:6379/0"
$env:KAFKA_BOOTSTRAP_SERVERS="localhost:9092"

python optimizer.py
```

### Simulators (New Terminal)
```bash
cd hack-for-green-bharat/simulators
pip install -r requirements.txt

$env:KAFKA_BOOTSTRAP_SERVERS="localhost:9092"

python run_all.py
```

## Step 5: Setup Frontend

```bash
cd hack-for-green-bharat/frontend
npm install
npm run dev
```

## Access the Application

- Frontend: http://localhost:5173 (Vite dev server)
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Troubleshooting

### Port Already in Use
```bash
# Find process using port
netstat -ano | findstr :8000

# Kill process
taskkill /PID <PID> /F
```

### Python Module Not Found
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### Kafka Connection Issues
- Make sure Kafka is running on port 9092
- Check firewall settings
- Verify topics are created

### Database Connection Issues
```bash
# Test connection
psql -U greenlantern -d greenlantern -h localhost

# Check if PostgreSQL is running
Get-Service postgresql*
```

## Simplified Alternative: Use Docker

This manual setup is complex. **We strongly recommend using Docker Desktop** instead:

1. Install Docker Desktop: https://www.docker.com/products/docker-desktop/
2. Run: `docker compose up -d`
3. Access: http://localhost:3000

Docker handles all the complexity automatically!
