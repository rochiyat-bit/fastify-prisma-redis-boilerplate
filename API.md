# API Documentation

Complete API reference for Fastify Production Boilerplate.

Base URL: `http://localhost:3000`

API Prefix: `/api/v1`

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {...} | [...],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  },
  "message": "Success message"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {...},
    "statusCode": 400
  }
}
```

## Authentication

### Register

Create a new user account.

**Endpoint:** `POST /api/v1/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe" // optional
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clxxx...",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  },
  "message": "User registered successfully"
}
```

**Errors:**
- `409 Conflict` - Email already exists
- `400 Bad Request` - Validation error

---

### Login

Authenticate a user and receive tokens.

**Endpoint:** `POST /api/v1/auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clxxx...",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  },
  "message": "Login successful"
}
```

**Errors:**
- `401 Unauthorized` - Invalid credentials
- `400 Bad Request` - Validation error

---

### Refresh Token

Get new access and refresh tokens using a refresh token.

**Endpoint:** `POST /api/v1/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  },
  "message": "Token refreshed successfully"
}
```

**Errors:**
- `401 Unauthorized` - Invalid or expired refresh token

---

### Get Current User

Get the authenticated user's profile.

**Endpoint:** `GET /api/v1/auth/me`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Errors:**
- `401 Unauthorized` - Invalid or missing token

---

### Logout

Invalidate the user's refresh token.

**Endpoint:** `POST /api/v1/auth/logout`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logout successful"
}
```

---

## Users

### Get All Users

Retrieve a paginated list of users with optional search.

**Endpoint:** `GET /api/v1/users`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Query Parameters:**
- `page` (number, optional) - Page number (default: 1)
- `limit` (number, optional) - Items per page (default: 10, max: 100)
- `search` (string, optional) - Search in name or email

**Example:** `GET /api/v1/users?page=1&limit=10&search=john`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "clxxx...",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

---

### Get User by ID

Retrieve a specific user by ID.

**Endpoint:** `GET /api/v1/users/:id`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Errors:**
- `404 Not Found` - User not found

---

### Update User

Update user information.

**Endpoint:** `PATCH /api/v1/users/:id`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "email": "jane@example.com",
    "name": "Jane Doe",
    "role": "USER",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  },
  "message": "User updated successfully"
}
```

**Errors:**
- `404 Not Found` - User not found
- `409 Conflict` - Email already taken

---

### Delete User

Soft delete a user.

**Endpoint:** `DELETE /api/v1/users/:id`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Errors:**
- `404 Not Found` - User not found

---

## Todos

### Get All Todos

Retrieve todos with pagination, filtering, and sorting.

**Endpoint:** `GET /api/v1/todos`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Query Parameters:**
- `page` (number, optional) - Page number (default: 1)
- `limit` (number, optional) - Items per page (default: 10, max: 100)
- `search` (string, optional) - Search in title or description
- `completed` (boolean, optional) - Filter by completion status
- `priority` (enum, optional) - Filter by priority: LOW, MEDIUM, HIGH
- `sortBy` (string, optional) - Sort field (default: createdAt)
- `sortOrder` (enum, optional) - Sort order: asc, desc (default: desc)

**Example:** `GET /api/v1/todos?page=1&completed=false&priority=HIGH&sortBy=dueDate&sortOrder=asc`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "clxxx...",
      "title": "Complete project",
      "description": "Finish the API implementation",
      "completed": false,
      "priority": "HIGH",
      "dueDate": "2024-12-31T23:59:59.000Z",
      "userId": "clxxx...",
      "tags": [
        { "id": "clxxx...", "name": "work" },
        { "id": "clxxx...", "name": "urgent" }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

---

### Get Todo by ID

Retrieve a specific todo.

**Endpoint:** `GET /api/v1/todos/:id`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "title": "Complete project",
    "description": "Finish the API implementation",
    "completed": false,
    "priority": "HIGH",
    "dueDate": "2024-12-31T23:59:59.000Z",
    "userId": "clxxx...",
    "tags": [
      { "id": "clxxx...", "name": "work" }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Errors:**
- `404 Not Found` - Todo not found
- `403 Forbidden` - Todo belongs to another user

---

### Create Todo

Create a new todo item.

**Endpoint:** `POST /api/v1/todos`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "MEDIUM",
  "dueDate": "2024-01-05T18:00:00.000Z",
  "tags": ["personal", "shopping"]
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false,
    "priority": "MEDIUM",
    "dueDate": "2024-01-05T18:00:00.000Z",
    "userId": "clxxx...",
    "tags": [
      { "id": "clxxx...", "name": "personal" },
      { "id": "clxxx...", "name": "shopping" }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "message": "Todo created successfully"
}
```

---

### Update Todo

Update an existing todo.

**Endpoint:** `PATCH /api/v1/todos/:id`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "title": "Buy groceries (updated)",
  "completed": true,
  "priority": "LOW",
  "tags": ["personal"]
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "title": "Buy groceries (updated)",
    "description": "Milk, eggs, bread",
    "completed": true,
    "priority": "LOW",
    "dueDate": "2024-01-05T18:00:00.000Z",
    "userId": "clxxx...",
    "tags": [
      { "id": "clxxx...", "name": "personal" }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-02T00:00:00.000Z"
  },
  "message": "Todo updated successfully"
}
```

**Errors:**
- `404 Not Found` - Todo not found
- `403 Forbidden` - Todo belongs to another user

---

### Delete Todo

Soft delete a todo.

**Endpoint:** `DELETE /api/v1/todos/:id`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Todo deleted successfully"
}
```

**Errors:**
- `404 Not Found` - Todo not found
- `403 Forbidden` - Todo belongs to another user

---

### Bulk Operations

Perform bulk operations on multiple todos.

**Endpoint:** `POST /api/v1/todos/bulk`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Request Body:**
```json
{
  "operation": "complete",
  "ids": ["clxxx1...", "clxxx2...", "clxxx3..."]
}
```

**Operations:**
- `complete` - Mark todos as completed
- `uncomplete` - Mark todos as not completed
- `delete` - Soft delete todos

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "affected": 3
  },
  "message": "Bulk operation completed. 3 todos affected."
}
```

**Errors:**
- `403 Forbidden` - Some todos don't belong to the user

---

## Health Check

### Health Status

Check the health status of the API and its dependencies.

**Endpoint:** `GET /health`

**Response:** `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 12345.67,
  "database": "connected",
  "redis": "connected",
  "responseTime": "15.23ms"
}
```

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| VALIDATION_ERROR | 400 | Request validation failed |
| BAD_REQUEST | 400 | Invalid request |
| UNAUTHORIZED | 401 | Authentication required or failed |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource conflict (e.g., duplicate email) |
| INTERNAL_SERVER_ERROR | 500 | Server error |

---

## Rate Limiting

API requests are rate-limited to prevent abuse:
- Default: 100 requests per minute per IP
- Configurable via `RATE_LIMIT_MAX` and `RATE_LIMIT_TIMEWINDOW` environment variables

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640000000
```

---

## Pagination

List endpoints support pagination:

**Query Parameters:**
- `page` - Page number (starts at 1)
- `limit` - Items per page (max 100)

**Response includes meta:**
```json
{
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

---

## Interactive Documentation

For interactive API documentation with request/response examples, visit:

**Swagger UI:** `http://localhost:3000/docs`

You can test all endpoints directly from the Swagger interface.
