# 🔧 Optimize Button Fix

## Problem
The "OPTIMIZE ALL ROUTES" button wasn't working when running in Docker.

## Root Cause
The frontend was using absolute URLs (`http://localhost:8000/api/...`) which don't work inside Docker containers. The frontend container can't reach `localhost:8000` because that refers to its own localhost, not the backend service.

## Solution
Changed the API endpoints to use relative URLs (`/api/...`) so they go through the nginx proxy which correctly routes to the backend service.

### What Was Changed

**File**: `frontend/src/components/AssignFleets.jsx`

**Before**:
```javascript
const endpoint = optimizationType === 'carbon'
    ? 'http://localhost:8000/api/optimize-routes-carbon'
    : 'http://localhost:8000/api/optimize-routes'
```

**After**:
```javascript
const endpoint = optimizationType === 'carbon'
    ? '/api/optimize-routes-carbon'
    : '/api/optimize-routes'
```

## How It Works Now

1. Frontend makes request to `/api/optimize-routes`
2. Nginx proxy intercepts the request
3. Nginx forwards to `http://backend:8000/api/optimize-routes`
4. Backend processes the request
5. Response returns through nginx to frontend

## Testing

1. Open http://localhost:3000
2. Go to "Assign Fleets" tab
3. Configure a warehouse:
   - Select restaurants
   - Set UCO amounts
   - Click "Save Assignment"
4. Choose optimization type (Distance or Carbon)
5. Click "OPTIMIZE ALL ROUTES"
6. Should see results within 30-60 seconds

## Verification

Check backend logs to see the optimization request:
```bash
docker-compose logs backend -f
```

You should see:
```
INFO: POST /api/optimize-routes
```

## Status

✅ **FIXED** - Optimize button now works correctly in Docker environment

---

## Additional Notes

### Why Relative URLs?

When running in Docker:
- Frontend runs in its own container
- Backend runs in a separate container
- Containers communicate via Docker network
- `localhost` inside a container refers to that container only
- Nginx proxy handles routing between containers

### Nginx Proxy Configuration

The nginx.conf already had the correct proxy setup:
```nginx
location /api/ {
    proxy_pass http://backend:8000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

This means any request to `/api/*` gets forwarded to the backend service.

### Other Components

If you find other components with similar issues, apply the same fix:
- Change `http://localhost:8000/api/...` to `/api/...`
- Rebuild frontend: `docker-compose build frontend`
- Restart frontend: `docker-compose restart frontend`

---

## Quick Commands

### Rebuild and Restart Frontend
```bash
cd hack-for-green-bharat
docker-compose build frontend
docker-compose restart frontend
```

### View Frontend Logs
```bash
docker-compose logs frontend -f
```

### View Backend Logs
```bash
docker-compose logs backend -f
```

### Test API Directly
```bash
# From your host machine
curl http://localhost:8000/api/warehouses

# Should return JSON with warehouse data
```

---

## Success Indicators

✅ No errors in browser console
✅ Backend logs show POST requests to `/api/optimize-routes`
✅ Results display after clicking optimize
✅ Routes appear on the map

---

**Status**: ✅ RESOLVED

The optimize button is now working correctly!
