#!/bin/bash

# Renexus Application Startup Script
# This script starts all services: Frontend, Backend, and AI Services

echo "🚀 Starting Renexus Application..."
echo "================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ Node.js and npm are available"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing root dependencies..."
    npm install
fi

# Install frontend dependencies
if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

# Install backend dependencies
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd backend
    npm install
    cd ..
fi

# Install AI services dependencies
if [ ! -d "ai-services/node_modules" ]; then
    echo "📦 Installing AI services dependencies..."
    cd ai-services
    npm install --legacy-peer-deps
    cd ..
fi

# Install shared dependencies
if [ ! -d "shared/node_modules" ]; then
    echo "📦 Installing shared dependencies..."
    cd shared
    npm install
    cd ..
fi

# Create environment files if they don't exist
echo "⚙️  Setting up environment configuration..."

# Backend .env
if [ ! -f "backend/.env" ]; then
    echo "Creating backend .env file..."
    cat > backend/.env << EOF
DATABASE_URL=postgresql://postgres:root@localhost:5432/renexus
JWT_SECRET=your-jwt-secret-key-change-in-production
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
EOF
fi

# AI Services .env
if [ ! -f "ai-services/.env" ]; then
    echo "Creating AI services .env file..."
    cat > ai-services/.env << EOF
PORT=3002
NODE_ENV=development
OPENAI_API_KEY=your-openai-api-key-here
ANTHROPIC_API_KEY=your-anthropic-api-key-here
EOF
fi

echo ""
echo "🎯 Starting all services..."
echo "- Frontend: http://localhost:3000"
echo "- Backend:  http://localhost:5000"
echo "- AI Services: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Start all services using npm run dev
npm run dev 