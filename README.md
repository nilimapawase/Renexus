# Renexus - Project Management Tool

Renexus is a modern project management tool built with Next.js, Node.js, and PostgreSQL. It provides a comprehensive solution for managing projects, tasks, and team collaboration.

## Features

- 🔐 Authentication and Authorization
- 📊 Project Management
- ✅ Task Tracking
- 👥 Team Collaboration
- 💬 Comments and Activity Logs
- 📱 Responsive Design

## Tech Stack

### Frontend
- Next.js 14
- React 18
- TailwindCSS
- React Query
- Axios
- React Hook Form
- Zod

### Backend
- Node.js
- Express
- Prisma ORM
- PostgreSQL
- JWT Authentication

## Getting Started

### Prerequisites

- Node.js 20 or later
- Docker and Docker Compose
- Yarn package manager

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/renexus.git
   cd renexus
   ```

2. Install dependencies:
   ```bash
   yarn install
   ```

3. Set up environment variables:
   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

4. Start the development environment:
   ```bash
   docker-compose up -d
   ```

5. Run database migrations:
   ```bash
   yarn workspace @renexus/api prisma:migrate
   ```

6. Start the development servers:
   ```bash
   # Terminal 1 - Backend
   yarn workspace @renexus/api dev

   # Terminal 2 - Frontend
   yarn workspace @renexus/web dev
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Project Structure

```
renexus/
├── apps/
│   ├── api/                 # Backend API
│   │   ├── src/
│   │   │   ├── controllers/
│   │   │   ├── middleware/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   └── utils/
│   │   └── prisma/
│   └── web/                 # Frontend Next.js app
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   │   ├── dashboard.tsx
│       │   │   ├── projects.tsx
│       │   │   ├── tasks.tsx
│       │   │   ├── team.tsx
│       │   │   └── auth/
│       │   │       ├── login.tsx
│       │   │       └── signup.tsx
│       │   ├── services/
│       │   │   └── api.ts
│       │   └── styles/
│       └── tailwind.config.js
└── packages/               # Shared packages
└── docker-compose.yml
```