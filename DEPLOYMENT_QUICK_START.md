# ⚡ Deployment Quick Start

## 🎯 Deploy in 15 Minutes

### Step 1: Frontend to Vercel (5 min)

**Option A: Dashboard** (Easiest)
1. Go to https://vercel.com
2. Login with GitHub
3. "Add New" → "Project"
4. Import your repo
5. Set Root Directory: `frontend`
6. Click "Deploy"

**Option B: CLI**
```bash
cd hack-for-green-bharat
./deploy-to-vercel.sh  # or .bat on Windows
```

✅ **Result**: Frontend live at `https://your-project.vercel.app`

---

### Step 2: Backend to Railway (5 min)

1. Go to https://railway.app
2. Login with GitHub
3. "New Project" → "Deploy from GitHub"
4. Select your repo
5. Set Root Directory: `backend`
6. Add PostgreSQL database
7. Add environment variable:
   ```
   ORS_API_KEY=your_key_from_openrouteservice.org
   ```
8. Deploy

✅ **Result**: Backend live at `https://your-app.railway.app`

---

### Step 3: Connect Them (5 min)

1. **Copy your backend URL** from Railway
2. **Go to Vercel Dashboard** → Your Project
3. **Settings** → **Environment Variables**
4. **Add**:
   ```
   Name: VITE_API_URL
   Value: https://your-app.railway.app
   ```
5. **Redeploy**: Deployments → "..." → "Redeploy"

✅ **Result**: Frontend connected to backend!

---

## 🧪 Test Your Deployment

1. Open `https://your-project.vercel.app`
2. Go to "Assign Fleets" tab
3. Select warehouse, restaurants, UCO amounts
4. Click "Save Assignment"
5. Click "OPTIMIZE ALL ROUTES"
6. Should see results! 🎉

---

## 🐛 Quick Troubleshooting

### Frontend loads but API doesn't work
- Check `VITE_API_URL` in Vercel env vars
- Make sure you redeployed after adding it

### Backend health check fails
```bash
curl https://your-backend.railway.app/health
```
Should return: `{"status": "healthy"}`

### CORS errors
Update `backend/main.py`:
```python
allow_origins=["https://your-project.vercel.app"]
```

---

## 📚 Full Guides

- **Complete Guide**: VERCEL_DEPLOYMENT_GUIDE.md
- **Docker Guide**: DOCKER_LAUNCH_GUIDE.md
- **Troubleshooting**: Check logs in Vercel/Railway dashboards

---

## 💰 Cost

**Free Tier Limits**:
- Vercel: 100GB bandwidth/month
- Railway: $5 credit/month
- Total: **$0/month** for small projects ✅

---

## 🎉 You're Done!

Your app is now live and accessible worldwide!

**Share your links**:
- Frontend: `https://your-project.vercel.app`
- Backend: `https://your-app.railway.app`
- GitHub: `https://github.com/your-username/repo`

---

## 🚀 Next Steps

1. ✅ Test all features
2. ✅ Share with users
3. ✅ Monitor performance
4. ✅ Add custom domain (optional)
5. ✅ Enable analytics

**Need help?** See VERCEL_DEPLOYMENT_GUIDE.md for detailed instructions!
