@echo off
echo 🚀 Starting Renexus Application...
echo =================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ Node.js and npm are available

REM Install root dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing root dependencies...
    npm install
)

REM Install frontend dependencies if needed
if not exist "frontend\node_modules" (
    echo 📦 Installing frontend dependencies...
    cd frontend
    npm install
    cd ..
)

REM Install backend dependencies if needed
if not exist "backend\node_modules" (
    echo 📦 Installing backend dependencies...
    cd backend
    npm install
    cd ..
)

REM Create backend .env if it doesn't exist
if not exist "backend\.env" (
    echo Creating backend .env file...
    echo DATABASE_URL=postgresql://postgres:root@localhost:5432/renexus > backend\.env
    echo JWT_SECRET=your-jwt-secret-key-change-in-production >> backend\.env
    echo PORT=5000 >> backend\.env
    echo NODE_ENV=development >> backend\.env
    echo CORS_ORIGIN=http://localhost:3000 >> backend\.env
)

echo.
echo 🎯 Starting all services...
echo - Frontend: http://localhost:3000
echo - Backend:  http://localhost:5000
echo.
echo Press Ctrl+C to stop all services
echo.

REM Start all services
npm run dev 