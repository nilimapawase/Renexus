# Renexus Application Startup Script (PowerShell)
# This script starts all services: Frontend, Backend, and AI Services

Write-Host "🚀 Starting Renexus Application..." -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js is available: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check if npm is installed
try {
    $npmVersion = npm --version
    Write-Host "✅ npm is available: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed. Please install npm first." -ForegroundColor Red
    exit 1
}

# Install dependencies if node_modules doesn't exist
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing root dependencies..." -ForegroundColor Yellow
    npm install
}

# Install frontend dependencies
if (!(Test-Path "frontend/node_modules")) {
    Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
    Set-Location frontend
    npm install
    Set-Location ..
}

# Install backend dependencies
if (!(Test-Path "backend/node_modules")) {
    Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install
    Set-Location ..
}

# Install AI services dependencies
if (!(Test-Path "ai-services/node_modules")) {
    Write-Host "📦 Installing AI services dependencies..." -ForegroundColor Yellow
    Set-Location ai-services
    npm install --legacy-peer-deps
    Set-Location ..
}

# Install shared dependencies
if (!(Test-Path "shared/node_modules")) {
    Write-Host "📦 Installing shared dependencies..." -ForegroundColor Yellow
    Set-Location shared
    npm install
    Set-Location ..
}

# Create environment files if they don't exist
Write-Host "⚙️  Setting up environment configuration..." -ForegroundColor Cyan

# Backend .env
if (!(Test-Path "backend/.env")) {
    Write-Host "Creating backend .env file..." -ForegroundColor Yellow
    @"
DATABASE_URL=postgresql://postgres:root@localhost:5432/renexus
JWT_SECRET=your-jwt-secret-key-change-in-production
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
"@ | Out-File -FilePath "backend/.env" -Encoding UTF8
}

# AI Services .env
if (!(Test-Path "ai-services/.env")) {
    Write-Host "Creating AI services .env file..." -ForegroundColor Yellow
    @"
PORT=3002
NODE_ENV=development
OPENAI_API_KEY=your-openai-api-key-here
ANTHROPIC_API_KEY=your-anthropic-api-key-here
"@ | Out-File -FilePath "ai-services/.env" -Encoding UTF8
}

Write-Host ""
Write-Host "🎯 Starting all services..." -ForegroundColor Green
Write-Host "- Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "- Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "- AI Services: http://localhost:3002" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Host ""

# Start all services using npm run dev
npm run dev 