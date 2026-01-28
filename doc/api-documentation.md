# Renuxes API Documentation

## Base URL
```
https://api.renuxes.com/v1
```

## Authentication
All API requests require authentication using JWT tokens.

### Headers
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

## API Endpoints

### Authentication

#### POST /auth/login
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token",
  "refresh_token": "refresh_token",
  "expires_in": 3600
}
```

#### POST /auth/refresh
Refresh JWT token.

**Request Body:**
```json
{
  "refresh_token": "refresh_token"
}
```

### Tasks

#### GET /tasks
Get list of tasks with pagination and filtering.

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)
- `status`: Task status filter
- `priority`: Priority filter
- `assignee`: Assignee ID filter

**Response:**
```json
{
  "data": [
    {
      "id": "task_id",
      "title": "Task Title",
      "description": "Task Description",
      "status": "in_progress",
      "priority": "high",
      "due_date": "2024-03-20T00:00:00Z",
      "assignee": {
        "id": "user_id",
        "name": "User Name"
      },
      "created_at": "2024-03-15T00:00:00Z",
      "updated_at": "2024-03-15T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "pages": 5
  }
}
```

#### POST /tasks
Create a new task.

**Request Body:**
```json
{
  "title": "Task Title",
  "description": "Task Description",
  "status": "todo",
  "priority": "high",
  "due_date": "2024-03-20T00:00:00Z",
  "assignee_id": "user_id",
  "labels": ["label1", "label2"],
  "dependencies": ["task_id1", "task_id2"]
}
```

#### PUT /tasks/{task_id}
Update an existing task.

**Request Body:**
```json
{
  "title": "Updated Title",
  "status": "in_progress",
  "priority": "medium"
}
```

### Projects

#### GET /projects
Get list of projects.

**Query Parameters:**
- `page`: Page number
- `limit`: Items per page
- `status`: Project status
- `owner`: Owner ID

**Response:**
```json
{
  "data": [
    {
      "id": "project_id",
      "name": "Project Name",
      "description": "Project Description",
      "status": "active",
      "owner": {
        "id": "user_id",
        "name": "User Name"
      },
      "members": [
        {
          "id": "user_id",
          "name": "User Name",
          "role": "member"
        }
      ],
      "created_at": "2024-03-15T00:00:00Z",
      "updated_at": "2024-03-15T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "pages": 3
  }
}
```

### AI Features

#### POST /ai/task-suggestions
Get AI-generated task suggestions.

**Request Body:**
```json
{
  "goal": "Project goal description",
  "context": "Additional context",
  "constraints": ["constraint1", "constraint2"]
}
```

**Response:**
```json
{
  "suggestions": [
    {
      "title": "Suggested Task Title",
      "description": "Task Description",
      "estimated_hours": 4,
      "priority": "high",
      "dependencies": ["task_id1", "task_id2"]
    }
  ],
  "confidence_score": 0.85
}
```

#### POST /ai/sprint-planning
Generate AI-powered sprint plan.

**Request Body:**
```json
{
  "team_capacity": 40,
  "velocity": 35,
  "backlog": [
    {
      "id": "task_id",
      "title": "Task Title",
      "story_points": 5,
      "priority": "high"
    }
  ]
}
```

### Webhooks

#### POST /webhooks
Register a new webhook.

**Request Body:**
```json
{
  "url": "https://your-domain.com/webhook",
  "events": ["task.created", "task.updated"],
  "secret": "webhook_secret"
}
```

## Rate Limiting
- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated users

## Error Responses

### 400 Bad Request
```json
{
  "error": "Bad Request",
  "message": "Invalid request parameters",
  "details": {
    "field": "error details"
  }
}
```

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "error": "Forbidden",
  "message": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Not Found",
  "message": "Resource not found"
}
```

### 429 Too Many Requests
```json
{
  "error": "Too Many Requests",
  "message": "Rate limit exceeded",
  "retry_after": 60
}
```

## WebSocket Events

### Connection
```
wss://api.renuxes.com/v1/ws
```

### Event Types
- `task.created`
- `task.updated`
- `task.deleted`
- `project.updated`
- `comment.created`
- `notification.created`

### Event Format
```json
{
  "type": "task.created",
  "data": {
    "task": {
      "id": "task_id",
      "title": "Task Title"
    }
  },
  "timestamp": "2024-03-15T00:00:00Z"
}
``` 