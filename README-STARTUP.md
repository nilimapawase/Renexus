# 🚀 Renexus Application Startup Guide

## Quick Start

Choose the method that works best for your system:

### Option 1: PowerShell (Recommended for Windows)
```powershell
.\run-app.ps1
```

### Option 2: Batch File (Windows)
```cmd
run-app.bat
```
*Double-click the file or run from command prompt*

### Option 3: Bash Script (Linux/Mac/WSL)
```bash
chmod +x run-app.sh
./run-app.sh
```

### Option 4: Manual NPM Command
```bash
npm run dev
```

## What These Scripts Do

1. **✅ Check Prerequisites**: Verify Node.js and npm are installed
2. **📦 Install Dependencies**: Automatically install all required packages
3. **⚙️ Setup Environment**: Create necessary .env files with default values
4. **🚀 Start Services**: Launch all three services concurrently:
   - **Frontend**: http://localhost:3000 (React App)
   - **Backend**: http://localhost:5000 (API Server)
   - **AI Services**: http://localhost:3001 (AI Assistant)

## Access Your Application

Once all services are running:

1. **Open your browser** and go to: `http://localhost:3000`
2. **Create an account** or sign in
3. **Start managing projects** with AI-powered features!

## Stopping the Application

Press `Ctrl+C` in the terminal to stop all services.

## Troubleshooting

### If you get permission errors on PowerShell:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### If ports are already in use:
- Check what's running on ports 3000, 5000, 3002
- Kill existing processes or change ports in the .env files

### If dependencies fail to install:
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Environment Configuration

The scripts automatically create these files:

**backend/.env**:
```env
DATABASE_URL=postgresql://postgres:root@localhost:5432/renexus
JWT_SECRET=your-jwt-secret-key-change-in-production
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

**ai-services/.env**:
```env
PORT=3002
NODE_ENV=development
OPENAI_API_KEY=your-openai-api-key-here
ANTHROPIC_API_KEY=your-anthropic-api-key-here
```

## Features Available

- 🔐 **Authentication System**: Sign up, sign in, profile management
- 📊 **Project Management**: Create, edit, delete projects
- ✅ **Task Management**: Kanban boards, task assignments, priorities
- 🤖 **AI Assistant**: Smart task suggestions and insights
- 🌙 **Dark/Light Theme**: Toggle between themes
- 📱 **Responsive Design**: Works on desktop and mobile
- ⚡ **Real-time Updates**: Live collaboration features

Enjoy building with Renexus! 🎉 