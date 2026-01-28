# Renexus Web App

This is the frontend web application for Renexus, a team collaboration platform.

## Development Setup

### Prerequisites

- Node.js v18+
- Yarn package manager

### Setup

1. From the root of the monorepo:

```bash
# Install dependencies
yarn install

# Start the development server
yarn workspace @renexus/web dev
```

The app will be available at http://localhost:3000.

## Environment Variables

The following environment variables can be configured:

- `NEXT_PUBLIC_API_URL`: URL of the API server (default: 'http://localhost:3001')

You can create a `.env.local` file in the root of the `apps/web` directory to set these variables.

## Features

### Authentication

- Login with email/password
- OAuth authentication (Google, GitHub)
- User registration
- Tenant registration
- Protected routes

### Multi-tenancy

- Support for multiple organizations (tenants)
- Tenant-specific data and access control

## Project Structure

- `src/components` - Reusable UI components
- `src/contexts` - React contexts for state management
- `src/pages` - Next.js pages and API routes
- `src/styles` - Global styles and utilities

## Tech Stack

- Next.js for server-side rendering and routing
- React for UI components
- Tailwind CSS for styling
- TypeScript for type safety

## Troubleshooting

If you encounter issues:

1. Make sure the API server is running
2. Check that the `NEXT_PUBLIC_API_URL` environment variable is set correctly
3. Clear browser cookies and local storage if you encounter authentication issues 