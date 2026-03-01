# 🚀 Complete Vercel Deployment Guide

## Overview

This guide will help you deploy your UCO Collection Optimization System to Vercel (frontend) and a backend hosting service.

---

## 📋 Prerequisites

- ✅ GitHub account
- ✅ Vercel account (free)
- ✅ Code pushed to GitHub repository
- ✅ Backend hosting account (Railway, Render, or similar)

---

## 🎯 Deployment Architecture

```
┌─────────────────────────────────────────────┐
│  Frontend (Vercel)                          │
│  - React + Vite                             │
│  - Static files served via CDN              │
│  - Global edge network                      │
└─────────────────┬───────────────────────────┘
                  │
                  │ API Calls
                  ↓
┌─────────────────────────────────────────────┐
│  Backend (Railway/Render)                   │
│  - FastAPI Python server                    │
│  - PostgreSQL database                      │
│  - Redis cache                              │
│  - Kafka (optional)                         │
└─────────────────────────────────────────────┘
```

---

## Part 1: Deploy Frontend to Vercel

### Method A: Vercel Dashboard (Recommended - 5 minutes)

#### Step 1: Prepare Your Repository

Make sure your code is pushed to GitHub:

```bash
cd hack-for-green-bharat
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

#### Step 2: Create Vercel Project

1. **Go to**: https://vercel.com
2. **Sign up/Login** with GitHub
3. **Click**: "Add New" → "Project"
4. **Import** your GitHub repository
5. **Configure Project**:

   **Framework Preset**: Vite
   
   **Root Directory**: `frontend` ⚠️ IMPORTANT
   - Click "Edit" next to Root Directory
   - Type: `frontend`
   - This tells Vercel to build from the frontend folder
   
   **Build Settings** (auto-detected):
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

6. **Environment Variables**: Leave empty for now (we'll add backend URL later)

7. **Click**: "Deploy"

#### Step 3: Wait for Build

Vercel will:
- Install dependencies
- Build your React app
- Deploy to global CDN
- Takes 1-3 minutes

#### Step 4: Get Your URL

Once deployed, you'll get a URL like:
```
https://your-project-name.vercel.app
```

⚠️ **Note**: The app will load but won't work fully yet because the backend isn't deployed.

---

### Method B: Vercel CLI (For Developers)

#### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

#### Step 2: Login to Vercel

```bash
vercel login
```

Follow the browser authentication.

#### Step 3: Deploy from Frontend Directory

```bash
cd hack-for-green-bharat/frontend
vercel
```

Answer the prompts:
- **Set up and deploy?** Yes
- **Which scope?** Your account
- **Link to existing project?** No
- **Project name?** (choose a name)
- **Directory?** `./` (current directory)
- **Override settings?** No

#### Step 4: Deploy to Production

```bash
vercel --prod
```

Your site is live! 🎉

---

## Part 2: Deploy Backend

You need to deploy the backend separately. Here are your options:

### Option A: Railway (Recommended - Easiest)

#### Why Railway?
- ✅ Free tier available
- ✅ PostgreSQL included
- ✅ Easy GitHub integration
- ✅ Automatic deployments
- ✅ Environment variables management

#### Steps:

1. **Go to**: https://railway.app
2. **Sign up** with GitHub
3. **New Project** → "Deploy from GitHub repo"
4. **Select** your repository
5. **Configure**:
   - Root Directory: `backend`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. **Add PostgreSQL**:
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will auto-create and link it
7. **Add Environment Variables**:
   ```
   DATABASE_URL=${RAILWAY_POSTGRES_URL}
   ORS_API_KEY=your_openrouteservice_key
   ```
8. **Deploy**

Your backend will be live at: `https://your-app.railway.app`

---

### Option B: Render

#### Steps:

1. **Go to**: https://render.com
2. **Sign up** with GitHub
3. **New** → "Web Service"
4. **Connect** your GitHub repository
5. **Configure**:
   - Name: `green-lantern-backend`
   - Root Directory: `backend`
   - Environment: `Python 3`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. **Add PostgreSQL**:
   - New → "PostgreSQL"
   - Link to your web service
7. **Environment Variables**:
   ```
   DATABASE_URL=${DATABASE_URL}
   ORS_API_KEY=your_openrouteservice_key
   ```
8. **Create Web Service**

Your backend will be live at: `https://your-app.onrender.com`

---

### Option C: Heroku

```bash
cd hack-for-green-bharat/backend

# Login to Heroku
heroku login

# Create app
heroku create green-lantern-backend

# Add PostgreSQL
heroku addons:create heroku-postgresql:mini

# Set environment variables
heroku config:set ORS_API_KEY=your_key

# Deploy
git subtree push --prefix backend heroku main
```

Your backend will be live at: `https://green-lantern-backend.herokuapp.com`

---

## Part 3: Connect Frontend to Backend

### Step 1: Get Your Backend URL

After deploying backend, you'll have a URL like:
- Railway: `https://your-app.railway.app`
- Render: `https://your-app.onrender.com`
- Heroku: `https://your-app.herokuapp.com`

### Step 2: Update Vercel Environment Variables

1. **Go to Vercel Dashboard**
2. **Select your project**
3. **Settings** → **Environment Variables**
4. **Add Variable**:
   ```
   Name: VITE_API_URL
   Value: https://your-backend-url.railway.app
   ```
5. **Save**

### Step 3: Redeploy Frontend

After adding environment variables, you must redeploy:

**Option 1: Via Dashboard**
1. Go to "Deployments" tab
2. Click "..." on latest deployment
3. Click "Redeploy"

**Option 2: Via CLI**
```bash
cd hack-for-green-bharat/frontend
vercel --prod
```

**Option 3: Push to GitHub**
```bash
git commit --allow-empty -m "Trigger redeploy"
git push
```

### Step 4: Update Backend CORS

Your backend needs to allow requests from your Vercel domain.

Edit `backend/main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://your-project.vercel.app",  # Add your Vercel URL
        "https://*.vercel.app"  # Allow all Vercel preview deployments
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Commit and push to trigger backend redeployment.

---

## Part 4: Configure Backend Environment Variables

Your backend needs these environment variables:

### Required Variables:

```bash
# Database (auto-set by Railway/Render)
DATABASE_URL=postgresql://user:pass@host:5432/dbname

# OpenRouteService API Key (get from https://openrouteservice.org)
ORS_API_KEY=your_api_key_here

# Optional: Redis (if using)
REDIS_URL=redis://host:6379/0

# Optional: Kafka (if using)
KAFKA_BOOTSTRAP_SERVERS=kafka:9092
```

### How to Get OpenRouteService API Key:

1. Go to https://openrouteservice.org
2. Sign up for free account
3. Go to Dashboard → API Keys
4. Create new key
5. Copy and add to backend environment variables

---

## Part 5: Test Your Deployment

### Frontend Tests:

1. **Open your Vercel URL**: `https://your-project.vercel.app`
2. **Check browser console** (F12) for errors
3. **Navigate tabs**: Live Map, Assign Fleets, Routes, etc.
4. **Test API connection**: Go to Assign Fleets tab

### Backend Tests:

1. **API Health Check**:
   ```bash
   curl https://your-backend-url.railway.app/health
   ```
   Should return: `{"status": "healthy"}`

2. **API Docs**:
   Open: `https://your-backend-url.railway.app/docs`
   Should show FastAPI Swagger UI

3. **Test Endpoint**:
   ```bash
   curl https://your-backend-url.railway.app/api/warehouses
   ```
   Should return JSON with warehouse data

### Full Integration Test:

1. Go to your Vercel app
2. Navigate to "Assign Fleets" tab
3. Select a warehouse
4. Select restaurants
5. Set UCO amounts
6. Click "Save Assignment"
7. Choose optimization type
8. Click "OPTIMIZE ALL ROUTES"
9. Should see results within 60 seconds

---

## 🔧 Troubleshooting

### Frontend Issues

#### Build Failed on Vercel

**Error**: "Command failed: npm run build"

**Fix**:
```bash
# Test build locally
cd hack-for-green-bharat/frontend
npm install
npm run build

# If successful, commit and push
git add .
git commit -m "Fix build"
git push
```

#### 404 on Page Refresh

**Error**: Refreshing page shows 404

**Fix**: Check `vercel.json` has rewrites:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

#### Environment Variables Not Working

**Error**: API calls go to wrong URL

**Fix**:
1. Variables must start with `VITE_`
2. After changing, must redeploy
3. Check in browser console:
   ```javascript
   console.log(import.meta.env.VITE_API_URL)
   ```

### Backend Issues

#### Can't Connect to Backend

**Error**: "Network Error" or "Failed to fetch"

**Checklist**:
- [ ] Backend is deployed and running
- [ ] Backend URL is correct in Vercel env vars
- [ ] CORS is configured correctly
- [ ] Backend health check works: `/health`

#### Database Connection Failed

**Error**: "Could not connect to database"

**Fix**:
1. Check `DATABASE_URL` is set correctly
2. For Railway: Use `${RAILWAY_POSTGRES_URL}`
3. For Render: Use `${DATABASE_URL}`
4. Check database is running

#### OpenRouteService API Errors

**Error**: "ORS API error" or "401 Unauthorized"

**Fix**:
1. Check `ORS_API_KEY` is set
2. Verify key is valid at https://openrouteservice.org
3. Check API quota hasn't been exceeded

### CORS Issues

**Error**: "CORS policy: No 'Access-Control-Allow-Origin' header"

**Fix**: Update `backend/main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-project.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 📊 Monitoring & Analytics

### Vercel Analytics

1. Go to Vercel Dashboard → Your Project
2. Click "Analytics" tab
3. View:
   - Page views
   - Unique visitors
   - Top pages
   - Performance metrics

### Backend Monitoring

**Railway**:
- Dashboard → Your Service → Metrics
- View CPU, memory, network usage

**Render**:
- Dashboard → Your Service → Metrics
- View response times, error rates

### Logs

**Vercel Logs**:
```bash
vercel logs
```

**Railway Logs**:
- Dashboard → Your Service → Logs

**Render Logs**:
- Dashboard → Your Service → Logs

---

## 🎨 Custom Domain (Optional)

### Add Your Domain to Vercel:

1. **Vercel Dashboard** → Your Project
2. **Settings** → **Domains**
3. **Add Domain**: `yourdomain.com`
4. **Configure DNS** (at your domain registrar):
   ```
   Type: CNAME
   Name: @
   Value: cname.vercel-dns.com
   ```
5. **Wait** for DNS propagation (5-60 minutes)
6. **SSL**: Automatic (Vercel handles it)

---

## 💰 Cost Breakdown

### Vercel (Frontend)
- **Free Tier**: 
  - 100GB bandwidth/month
  - Unlimited deployments
  - Automatic SSL
  - Global CDN
  - Perfect for this project ✅

### Railway (Backend)
- **Free Tier**:
  - $5 credit/month
  - 500 hours/month
  - 1GB RAM
  - PostgreSQL included
  - Good for development ✅

### Render (Backend Alternative)
- **Free Tier**:
  - 750 hours/month
  - 512MB RAM
  - PostgreSQL included
  - Spins down after inactivity
  - Good for demos ✅

### Total Cost: $0/month for free tiers! 🎉

---

## 🚀 Deployment Checklist

### Pre-Deployment
- [ ] Code tested locally
- [ ] All features working
- [ ] Environment variables documented
- [ ] Code pushed to GitHub

### Frontend Deployment
- [ ] Vercel project created
- [ ] Root directory set to `frontend`
- [ ] Build successful
- [ ] Site accessible

### Backend Deployment
- [ ] Backend service created (Railway/Render)
- [ ] PostgreSQL database added
- [ ] Environment variables set
- [ ] Health check passing

### Integration
- [ ] Backend URL added to Vercel env vars
- [ ] Frontend redeployed
- [ ] CORS configured
- [ ] API calls working

### Testing
- [ ] Frontend loads correctly
- [ ] All tabs accessible
- [ ] API endpoints responding
- [ ] Optimization working
- [ ] No console errors

### Optional
- [ ] Custom domain configured
- [ ] Analytics enabled
- [ ] Monitoring set up

---

## 📚 Additional Resources

### Documentation
- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **Render Docs**: https://render.com/docs
- **FastAPI Deployment**: https://fastapi.tiangolo.com/deployment/

### Support
- **Vercel Discord**: https://vercel.com/discord
- **Railway Discord**: https://discord.gg/railway
- **Render Community**: https://community.render.com

### Status Pages
- **Vercel Status**: https://vercel-status.com
- **Railway Status**: https://status.railway.app
- **Render Status**: https://status.render.com

---

## 🎉 Success!

Your UCO Collection Optimization System is now live!

**Share your deployment**:
- Frontend: `https://your-project.vercel.app`
- Backend: `https://your-backend.railway.app`
- GitHub: `https://github.com/your-username/hack-for-green-bharat`

**Next Steps**:
1. Test all features thoroughly
2. Share with users
3. Monitor performance
4. Gather feedback
5. Iterate and improve

---

## 🆘 Need Help?

If you encounter issues:

1. **Check logs**: Vercel and Railway dashboards
2. **Review documentation**: Links above
3. **Test locally**: Ensure it works on your machine
4. **Check environment variables**: Most common issue
5. **Verify CORS**: Second most common issue

**Common Issues Document**: See TROUBLESHOOTING.md

---

**Deployment Status**: Ready to deploy! 🚀

Follow this guide step-by-step and you'll have your app live in 30 minutes!
