# Renexus Project Directory Structure

## Overview

This document outlines the directory structure of the Renexus project. The project is organized as a monorepo with a clear separation between frontend, backend, and shared components.

## Root Structure

```
renexus/
│
├── frontend/                              # React + TypeScript + Tailwind Frontend
│   ├── public/
│   │   ├── favicon.ico
│   │   └── logo.svg
│   ├── src/
│   │   ├── assets/
│   │   │   ├── icons/
│   │   │   └── images/
│   │   ├── components/
│   │   │   ├── Button.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── CommentBox.tsx
│   │   │   └── ChatPanel.tsx
│   │   ├── layouts/
│   │   │   └── DashboardLayout.tsx
│   │   ├── pages/
│   │   │   ├── index.tsx
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── index.tsx
│   │   │   │   └── analytics.tsx
│   │   │   ├── tasks/
│   │   │   │   ├── index.tsx
│   │   │   │   └── [taskId].tsx
│   │   │   └── settings/
│   │   │       └── profile.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── taskService.ts
│   │   │   ├── authService.ts
│   │   │   └── aiService.ts
│   │   ├── stores/
│   │   │   ├── taskStore.ts
│   │   │   └── userStore.ts
│   │   ├── hooks/
│   │   │   └── useAuth.ts
│   │   ├── utils/
│   │   │   └── formatter.ts
│   │   ├── constants/
│   │   │   ├── routes.ts
│   │   │   └── roles.ts
│   │   └── index.tsx
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                               # Node.js + Express + TypeScript Backend
│   ├── src/
│   │   ├── index.ts                      # App entry
│   │   ├── api/
│   │   │   ├── auth.ts
│   │   │   ├── users.ts
│   │   │   ├── tasks.ts
│   │   │   ├── ai.ts
│   │   │   └── chat.ts
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── taskController.ts
│   │   │   ├── aiController.ts
│   │   │   └── chatController.ts
│   │   ├── middleware/
│   │   │   ├── authMiddleware.ts
│   │   │   └── errorHandler.ts
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Task.ts
│   │   │   ├── Project.ts
│   │   │   └── Comment.ts
│   │   ├── services/
│   │   │   ├── authService.ts
│   │   │   ├── taskService.ts
│   │   │   ├── aiService.ts
│   │   │   └── chatService.ts
│   │   ├── utils/
│   │   │   ├── logger.ts
│   │   │   └── validators.ts
│   │   └── config/
│   │       ├── db.ts
│   │       └── env.ts
│   ├── package.json
│   └── tsconfig.json
│
├── shared/                                # Shared logic, libraries, types, AI engine
│   ├── ui/
│   │   ├── components/
│   │   │   ├── Badge.tsx
│   │   │   ├── Card.tsx
│   │   │   └── Dialog.tsx
│   │   └── index.ts
│   ├── ai-engine/
│   │   ├── suggestTask.ts
│   │   ├── predictRisk.ts
│   │   ├── scheduleTasks.ts
│   │   ├── parseTextToTask.ts
│   │   └── index.ts
│   ├── lib/
│   │   ├── dateUtils.ts
│   │   ├── authUtils.ts
│   │   └── rateLimiter.ts
│   ├── types/
│   │   ├── task.ts
│   │   ├── user.ts
│   │   └── project.ts
│
├── database/
│   ├── schema.sql
│   ├── migrations/
│   │   └── 001_init.sql
│   └── seed/
│       └── seedData.ts
│
├── docs/
│   ├── specs/
│   │   ├── features.md
│   │   ├── architecture.md
│   │   ├── ai-capabilities.md
│   │   └── user-stories.json
│   ├── status/
│   │   ├── progress.json
│   │   └── roadmap.md
│   └── diagrams/
│       └── architecture.png
│
├── scripts/
│   ├── start-dev.sh
│   ├── db-migrate.sh
│   └── deploy-prod.sh
│
├── .env.example
├── docker-compose.yml
├── README.md
└── turbo.json                     # Optional: for Turbo monorepo or Nx
```

## Port Configuration

The Renexus application uses the following port configuration:

- **Frontend (Vite):** Port 3000
- **Backend API:** Port 5000
- **Database (PostgreSQL):** Port 5432

This configuration is enforced through:
- Environment variables in `.env` files
- Docker Compose configuration
- Vite configuration for the frontend

## Development Scripts

Various scripts are available to simplify development:

- `scripts/start-dev.sh` - Start development environment
- `scripts/db-migrate.sh` - Run database migrations
- `scripts/deploy-prod.sh` - Deploy to production

## Technology Stack

### Frontend
- React + TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- State management with custom stores

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL database
- Prisma ORM

### Shared
- Common UI components
- AI engine for task management
- Shared utilities and types
- Authentication utilities 