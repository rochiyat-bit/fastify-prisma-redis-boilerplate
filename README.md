# Fastify Production-Ready Boilerplate

A production-ready, scalable, and type-safe REST API boilerplate built with Fastify, Prisma, Redis, and TypeScript.

## Features

- **Fastify 4.x** - Fast and low overhead web framework
- **TypeScript** - Type-safe development
- **Prisma ORM** - Modern database toolkit with migrations and seeding
- **PostgreSQL** - Robust relational database
- **Redis** - Caching layer for improved performance
- **JWT Authentication** - Secure authentication with access and refresh tokens
- **Role-Based Access Control (RBAC)** - Admin and user roles
- **Swagger Documentation** - Auto-generated API documentation
- **Request Validation** - JSON Schema + TypeBox validation
- **Error Handling** - Centralized error handling with custom error classes
- **Testing** - Jest integration and unit tests (80%+ coverage)
- **Docker Support** - Docker and Docker Compose setup
- **Security** - Helmet, CORS, Rate Limiting
- **Logging** - Pino logger with pretty printing
- **Code Quality** - ESLint, Prettier, Husky pre-commit hooks

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Fastify | Web framework |
| TypeScript | Type safety |
| Prisma | ORM and database toolkit |
| PostgreSQL | Database |
| Redis | Caching |
| JWT | Authentication |
| Swagger | API documentation |
| Jest | Testing framework |
| Docker | Containerization |
| ESLint | Code linting |
| Prettier | Code formatting |

## Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 13
- Redis >= 6
- Docker & Docker Compose (optional)

## Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd fastify-prisma-redis-boilerplate
```

### 2. Install dependencies

```bash
npm install
```

### 3. Setup environment variables

```bash
cp .env.example .env
```

Edit `.env` and configure your environment variables:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fastify_db?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
```

### 4. Run database migrations

```bash
npm run prisma:migrate
```

### 5. Seed the database

```bash
npm run prisma:seed
```

This will create:
- 1 admin user (admin@example.com / admin123)
- 5 demo users (password123)
- 10 tags
- 20 sample todos

### 6. Start development server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

Swagger documentation: `http://localhost:3000/docs`

## Docker Setup

### Development with Docker

Start only the dependencies (PostgreSQL and Redis):

```bash
docker-compose -f docker-compose.dev.yml up -d
```

Then run the app locally:

```bash
npm run dev
```

### Full Production Setup

Build and start all services:

```bash
docker-compose up -d
```

This will start:
- Fastify API on port 3000
- PostgreSQL on port 5432
- Redis on port 6379

With optional tools (use `--profile tools`):
- PgAdmin on port 5050
- Redis Commander on port 8081

```bash
docker-compose --profile tools up -d
```

## Project Structure

```
src/
├── modules/              # Feature modules
│   ├── auth/            # Authentication module
│   ├── users/           # Users module
│   └── todos/           # Todos module
├── plugins/             # Fastify plugins
│   ├── prisma.ts        # Prisma plugin
│   ├── redis.ts         # Redis plugin
│   ├── swagger.ts       # Swagger plugin
│   ├── auth.ts          # JWT authentication
│   └── cors.ts          # CORS configuration
├── lib/                 # Utilities and helpers
│   ├── errors/          # Custom error classes
│   ├── hooks/           # Fastify hooks
│   ├── utils/           # Utility functions
│   └── decorators/      # Custom decorators
├── config/              # Configuration
│   ├── index.ts         # Config loader
│   └── env.ts           # Environment validation
├── types/               # TypeScript types
├── routes/              # Global routes
├── app.ts               # Fastify app instance
└── server.ts            # Server starter
```

## Available Scripts

### Development
```bash
npm run dev              # Start development server with hot reload
npm run build            # Build for production
npm run start            # Start production server
npm run start:prod       # Start with NODE_ENV=production
```

### Database
```bash
npm run prisma:generate  # Generate Prisma Client
npm run prisma:migrate   # Run migrations (dev)
npm run prisma:migrate:prod  # Deploy migrations (prod)
npm run prisma:studio    # Open Prisma Studio
npm run prisma:seed      # Seed database
npm run prisma:reset     # Reset database (⚠️ deletes all data)
```

### Testing
```bash
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:cov         # Run tests with coverage
npm run test:integration # Run integration tests only
```

### Code Quality
```bash
npm run lint             # Lint code
npm run lint:fix         # Lint and fix code
npm run format           # Format code with Prettier
npm run type-check       # TypeScript type checking
```

### Docker
```bash
npm run docker:up        # Start Docker containers
npm run docker:down      # Stop Docker containers
npm run docker:logs      # View Docker logs
npm run docker:build     # Build Docker image
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Register new user | No |
| POST | `/api/v1/auth/login` | Login user | No |
| POST | `/api/v1/auth/refresh` | Refresh access token | No |
| GET | `/api/v1/auth/me` | Get current user | Yes |
| POST | `/api/v1/auth/logout` | Logout user | Yes |

### Users

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/users` | Get all users | Yes |
| GET | `/api/v1/users/:id` | Get user by ID | Yes |
| PATCH | `/api/v1/users/:id` | Update user | Yes |
| DELETE | `/api/v1/users/:id` | Delete user (soft) | Yes |

### Todos

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/todos` | Get all todos (with filters) | Yes |
| GET | `/api/v1/todos/:id` | Get todo by ID | Yes |
| POST | `/api/v1/todos` | Create todo | Yes |
| PATCH | `/api/v1/todos/:id` | Update todo | Yes |
| DELETE | `/api/v1/todos/:id` | Delete todo (soft) | Yes |
| POST | `/api/v1/todos/bulk` | Bulk operations | Yes |

### Health Check

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/health` | Health check | No |

For detailed API documentation, visit `/docs` when the server is running.

## Environment Variables

See `.env.example` for all available environment variables.

Required variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT access tokens (min 32 characters)
- `JWT_REFRESH_SECRET` - Secret for JWT refresh tokens (min 32 characters)

## Authentication

The API uses JWT-based authentication with access and refresh tokens.

### Login Flow

1. Register or login to get access token and refresh token
2. Include access token in `Authorization: Bearer <token>` header
3. When access token expires, use refresh token to get new tokens
4. Logout to invalidate refresh token

### Example

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Use access token
curl http://localhost:3000/api/v1/todos \
  -H "Authorization: Bearer <access-token>"
```

## Testing

The project includes comprehensive tests:

- **Unit Tests** - Testing utility functions and services
- **Integration Tests** - Testing API endpoints

Run tests:

```bash
npm test
```

View coverage:

```bash
npm run test:cov
```

Coverage threshold is set to 80% for all metrics.

## Deployment

### Environment Setup

1. Set up PostgreSQL database (Neon, Supabase, Railway, etc.)
2. Set up Redis instance (Upstash, Redis Cloud, etc.)
3. Configure environment variables
4. Run migrations: `npm run prisma:migrate:prod`
5. Start the app: `npm run start:prod`

### Docker Deployment

Build the Docker image:

```bash
docker build -t fastify-api .
```

Run the container:

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="your-database-url" \
  -e REDIS_HOST="your-redis-host" \
  -e JWT_SECRET="your-jwt-secret" \
  -e JWT_REFRESH_SECRET="your-refresh-secret" \
  fastify-api
```

### Platform Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment guides for:
- **Vercel** (Serverless)
- Railway
- Render
- Fly.io
- DigitalOcean
- AWS/GCP/Azure

## Security

- Helmet for security headers
- CORS configuration
- Rate limiting (Redis-backed)
- JWT token rotation
- Password hashing with bcrypt
- Input validation
- SQL injection prevention (Prisma)
- XSS protection

## Performance

- Redis caching layer
- Database connection pooling
- Query optimization with Prisma
- Response compression
- Pagination for list endpoints

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines.

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
