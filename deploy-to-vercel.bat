@echo off
echo ==========================================
echo   Vercel Deployment Helper
echo   UCO Collection Optimization System
echo ==========================================
echo.

REM Check if we're in the right directory
if not exist "frontend" (
    echo [ERROR] frontend directory not found
    echo Please run this script from the hack-for-green-bharat directory
    pause
    exit /b 1
)

echo [OK] Found frontend directory
echo.

REM Check if Vercel CLI is installed
where vercel >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Vercel CLI not found
    echo.
    echo Installing Vercel CLI...
    call npm install -g vercel
    
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install Vercel CLI
        echo Please install manually: npm install -g vercel
        pause
        exit /b 1
    )
    
    echo [OK] Vercel CLI installed
)

echo [OK] Vercel CLI found
echo.

REM Check if user is logged in
echo Checking Vercel authentication...
vercel whoami >nul 2>&1

if %errorlevel% neq 0 (
    echo [WARNING] Not logged in to Vercel
    echo.
    echo Please login to Vercel...
    call vercel login
    
    if %errorlevel% neq 0 (
        echo [ERROR] Login failed
        pause
        exit /b 1
    )
)

echo [OK] Authenticated with Vercel
echo.

REM Navigate to frontend directory
cd frontend

echo ==========================================
echo   Deploying Frontend to Vercel
echo ==========================================
echo.

REM Ask for deployment type
echo Choose deployment type:
echo 1) Preview deployment (test)
echo 2) Production deployment
echo.
set /p choice="Enter choice (1 or 2): "

if "%choice%"=="1" (
    echo.
    echo Deploying preview...
    call vercel
) else if "%choice%"=="2" (
    echo.
    echo Deploying to production...
    call vercel --prod
) else (
    echo [ERROR] Invalid choice
    pause
    exit /b 1
)

if %errorlevel% equ 0 (
    echo.
    echo ==========================================
    echo   Deployment Successful!
    echo ==========================================
    echo.
    echo Next steps:
    echo 1. Deploy your backend (Railway/Render)
    echo 2. Add backend URL to Vercel environment variables
    echo 3. Redeploy frontend to apply changes
    echo.
    echo See VERCEL_DEPLOYMENT_GUIDE.md for details
) else (
    echo.
    echo [ERROR] Deployment failed
    echo Check the error messages above
)

echo.
pause
