#!/bin/bash

echo "=========================================="
echo "  Vercel Deployment Helper"
echo "  UCO Collection Optimization System"
echo "=========================================="
echo ""

# Check if we're in the right directory
if [ ! -d "frontend" ]; then
    echo "❌ Error: frontend directory not found"
    echo "Please run this script from the hack-for-green-bharat directory"
    exit 1
fi

echo "✅ Found frontend directory"
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "⚠️  Vercel CLI not found"
    echo ""
    echo "Installing Vercel CLI..."
    npm install -g vercel
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install Vercel CLI"
        echo "Please install manually: npm install -g vercel"
        exit 1
    fi
    
    echo "✅ Vercel CLI installed"
fi

echo "✅ Vercel CLI found"
echo ""

# Check if user is logged in
echo "Checking Vercel authentication..."
vercel whoami &> /dev/null

if [ $? -ne 0 ]; then
    echo "⚠️  Not logged in to Vercel"
    echo ""
    echo "Please login to Vercel..."
    vercel login
    
    if [ $? -ne 0 ]; then
        echo "❌ Login failed"
        exit 1
    fi
fi

echo "✅ Authenticated with Vercel"
echo ""

# Navigate to frontend directory
cd frontend

echo "=========================================="
echo "  Deploying Frontend to Vercel"
echo "=========================================="
echo ""

# Ask for deployment type
echo "Choose deployment type:"
echo "1) Preview deployment (test)"
echo "2) Production deployment"
echo ""
read -p "Enter choice (1 or 2): " choice

case $choice in
    1)
        echo ""
        echo "🚀 Deploying preview..."
        vercel
        ;;
    2)
        echo ""
        echo "🚀 Deploying to production..."
        vercel --prod
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "  ✅ Deployment Successful!"
    echo "=========================================="
    echo ""
    echo "Next steps:"
    echo "1. Deploy your backend (Railway/Render)"
    echo "2. Add backend URL to Vercel environment variables"
    echo "3. Redeploy frontend to apply changes"
    echo ""
    echo "See VERCEL_DEPLOYMENT_GUIDE.md for details"
else
    echo ""
    echo "❌ Deployment failed"
    echo "Check the error messages above"
    exit 1
fi
