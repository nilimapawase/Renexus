# Renexus API

This is the backend API for Renexus, a team collaboration platform.

## Development Setup

### Prerequisites

- Node.js v18+
- PostgreSQL database

### Setup

1. Create a `.env` file in the root of the `apps/api` directory with the following content:

```
# Database
DATABASE_URL="postgresql://postgres:password@localhost:5432/renexus_db?schema=public"

# Auth
JWT_SECRET="development-jwt-secret-key-change-in-production"
JWT_EXPIRES_IN=86400

# Application
NODE_ENV="development"
PORT=3001
API_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:3000"

# OAuth providers (add your credentials when needed)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

2. From the root of the monorepo:

```bash
# Install dependencies
yarn install

# Generate Prisma client
yarn workspace @renexus/api prisma:generate

# Push database schema
yarn workspace @renexus/api prisma:db:push

# Start the development server
yarn workspace @renexus/api dev
```

### Fixing Type Errors

If you encounter TypeScript errors during development:

1. Ensure all dependencies are installed correctly
2. Update the `tsconfig.json` file in the `apps/api` directory if needed
3. Use the `--transpile-only` flag with ts-node (already configured in the dev script)

## API Endpoints

### Authentication

- POST `/api/auth/login` - Login with email and password
- POST `/api/auth/register` - Register a new user in an existing tenant
- POST `/api/auth/register-tenant` - Register a new tenant with admin user
- POST `/api/auth/refresh-token` - Refresh JWT token
- GET `/api/auth/google` - Authenticate with Google
- GET `/api/auth/google/callback` - Google auth callback
- GET `/api/auth/github` - Authenticate with GitHub
- GET `/api/auth/github/callback` - GitHub auth callback

### Health Check

- GET `/api/health` - Check if the API is running

## Architecture

The API uses a multi-tenant architecture with the following components:

- Express.js for HTTP server
- Passport.js for authentication
- Prisma ORM for database access
- JWT for stateless authentication
- Role-based access control (RBAC) for permissions

### Multi-tenancy

The API supports multi-tenancy through:

1. Tenant resolver middleware that identifies the tenant context
2. JWT tokens with embedded tenant information
3. Database isolation with tenant-specific schemas
4. Permission system scoped to tenants

## Troubleshooting

If you encounter the error `Unsupported URL Type "workspace:"`, make sure you're using Yarn for package management from the root of the monorepo. 