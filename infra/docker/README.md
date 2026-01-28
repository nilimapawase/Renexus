# Docker Configuration

This directory contains Docker configuration files for containerizing the Renexus platform applications.

## Overview

The Docker setup includes:

- Individual Dockerfiles for each service (web, admin, api)
- Docker Compose configuration for local development
- Multi-stage builds for optimized production images

## Files

- `Dockerfile.web` - Docker configuration for the web frontend
- `Dockerfile.admin` - Docker configuration for the admin dashboard
- `Dockerfile.api` - Docker configuration for the API service
- `docker-compose.yml` - Compose file for running the entire stack locally

## Usage

### Local Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild services after code changes
docker-compose up -d --build
```

### Building Individual Images

```bash
# Build web image
docker build -t renexus/web -f Dockerfile.web ../../

# Build admin image
docker build -t renexus/admin -f Dockerfile.admin ../../

# Build api image
docker build -t renexus/api -f Dockerfile.api ../../
```

## Image Optimization

The Dockerfiles use multi-stage builds to optimize the final image size:

1. **Dependencies Stage** - Installs npm packages
2. **Builder Stage** - Builds the application
3. **Runner Stage** - Contains only the necessary files to run the application

## Security Practices

- Non-root users are created for each service
- Only production dependencies are included
- Environment variables are used for configuration
- Health checks are implemented for all services

## Integration with CI/CD

The Docker images are built and pushed to the container registry during the CI/CD process. See the GitHub Actions workflows for details.

## Troubleshooting

### Common Issues

1. **Database connection errors** - Check that the database service is running and the connection URL is correct
2. **Port conflicts** - Make sure the ports used in docker-compose.yml are not already in use on your machine
3. **Volume permission issues** - Check permissions on mounted volumes 