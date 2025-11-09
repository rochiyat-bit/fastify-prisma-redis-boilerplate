# Deployment Guide

This guide covers deploying the Fastify API to various platforms.

## Prerequisites

Before deploying, ensure you have:
- PostgreSQL database (hosted or managed)
- Redis instance (hosted or managed)
- Environment variables configured

## Table of Contents

- [Vercel](#vercel)
- [Railway](#railway)
- [Render](#render)
- [Fly.io](#flyio)
- [DigitalOcean App Platform](#digitalocean-app-platform)
- [Docker Deployment](#docker-deployment)
- [Database & Redis Providers](#database--redis-providers)

---

## Vercel

Vercel is perfect for serverless deployments with automatic scaling.

### 1. Prepare for Serverless

The project includes `vercel.json` and `api/index.js` for serverless deployment.

**Important Notes:**
- Vercel has a 10-second execution limit for Hobby plan (50s for Pro)
- Best for stateless applications
- Consider using Vercel Postgres and Upstash Redis

### 2. Setup Database and Redis

**Database - Vercel Postgres:**
```bash
# Using Vercel CLI
vercel postgres create

# Or use external providers:
# - Neon (Recommended for Vercel)
# - Supabase
# - PlanetScale
```

**Redis - Upstash:**
```bash
# Create Redis database at https://console.upstash.com
# Or use Vercel KV (Redis-compatible):
vercel kv create
```

### 3. Deploy via CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Build the project
npm run build

# Deploy
vercel

# Deploy to production
vercel --prod
```

### 4. Deploy via GitHub

**Recommended Method:**

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Add New Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset:** Other
   - **Build Command:** `npm run build && npx prisma generate`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

### 5. Environment Variables

Add in Vercel Dashboard → Settings → Environment Variables:

```env
NODE_ENV=production

# Database (Vercel Postgres or Neon)
DATABASE_URL=postgres://...

# Redis (Upstash or Vercel KV)
REDIS_HOST=your-redis-host.upstash.io
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-characters

# Optional
SWAGGER_ENABLED=true
RATE_LIMIT_MAX=100
LOG_LEVEL=info
```

### 6. Run Migrations

**After first deployment:**

```bash
# Using Vercel CLI
vercel env pull .env.production
DATABASE_URL="your-production-db-url" npm run prisma:migrate:prod

# Seed database (optional)
DATABASE_URL="your-production-db-url" npm run prisma:seed
```

### 7. Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

### 8. Monitoring

Vercel provides:
- Real-time logs in Dashboard
- Analytics (on Pro plan)
- Performance insights

### Vercel-Specific Configurations

**Recommended Database:** Neon or Vercel Postgres (best latency)

**Recommended Redis:** Upstash Redis (serverless-friendly)

**Connection Pooling:**
For better performance with serverless, use Prisma Data Proxy or connection pooler:

```env
# Direct connection
DATABASE_URL="postgres://..."

# With connection pooler (Recommended)
DATABASE_URL="postgres://...?pgbouncer=true&connection_limit=1"
```

### Limitations on Vercel

- 10s execution timeout (Hobby), 50s (Pro)
- No WebSocket support
- Cold starts possible
- Limited to HTTP functions

**Alternative for long-running tasks:**
- Use Vercel Cron Jobs
- Offload to background jobs (BullMQ + Upstash)

---

## Railway

Railway is a deployment platform that makes deploying apps simple.

### 1. Setup Database and Redis

**PostgreSQL:**
```bash
# Add PostgreSQL plugin in Railway dashboard
# Copy the DATABASE_URL from the plugin
```

**Redis:**
```bash
# Add Redis plugin in Railway dashboard
# Copy REDIS_HOST, REDIS_PORT from the plugin
```

### 2. Deploy Application

**Via CLI:**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Add environment variables
railway variables set JWT_SECRET="your-secret-key-min-32-chars"
railway variables set JWT_REFRESH_SECRET="your-refresh-secret-key-min-32-chars"

# Deploy
railway up
```

**Via GitHub:**
1. Connect your GitHub repository in Railway dashboard
2. Railway will auto-detect the Dockerfile
3. Add environment variables in Settings → Variables
4. Deploy automatically on git push

### 3. Run Migrations

```bash
# Using Railway CLI
railway run npm run prisma:migrate:prod
railway run npm run prisma:seed
```

### 4. Custom Domain (Optional)

Go to Settings → Domains → Add Custom Domain

---

## Render

Render provides free PostgreSQL and Redis instances with automatic deploys.

### 1. Create PostgreSQL Database

1. Go to Render Dashboard → New → PostgreSQL
2. Choose instance type (Free tier available)
3. Copy the `Internal Database URL` for internal connections

### 2. Create Redis Instance

1. Go to Render Dashboard → New → Redis
2. Choose instance type (Free tier available)
3. Copy the `Internal Redis URL`

### 3. Create Web Service

1. Go to Render Dashboard → New → Web Service
2. Connect your GitHub repository
3. Configure:
   - **Build Command:** `npm install && npm run build && npx prisma generate && npx prisma migrate deploy`
   - **Start Command:** `npm run start:prod`
   - **Environment:** Docker (Dockerfile)

### 4. Environment Variables

Add in Environment Variables section:
```
NODE_ENV=production
PORT=3000
DATABASE_URL=<your-postgres-internal-url>
REDIS_HOST=<your-redis-host>
REDIS_PORT=<your-redis-port>
JWT_SECRET=<your-jwt-secret>
JWT_REFRESH_SECRET=<your-refresh-secret>
```

### 5. Deploy

Render will automatically build and deploy on git push to main branch.

### 6. Seed Database

After first deployment:
```bash
# Using Render Shell
npm run prisma:seed
```

---

## Fly.io

Fly.io runs your apps close to your users with global distribution.

### 1. Install Fly CLI

```bash
# macOS/Linux
curl -L https://fly.io/install.sh | sh

# Windows (PowerShell)
iwr https://fly.io/install.ps1 -useb | iex
```

### 2. Login and Launch

```bash
# Login
fly auth login

# Launch app (creates fly.toml)
fly launch
```

### 3. Create PostgreSQL Database

```bash
fly postgres create
fly postgres attach <postgres-app-name>
```

This automatically sets `DATABASE_URL` environment variable.

### 4. Create Redis Instance

**Option 1: Upstash Redis (Recommended)**
```bash
fly redis create
```

**Option 2: External Redis**
Use Upstash or Redis Cloud and set environment variables.

### 5. Set Environment Variables

```bash
fly secrets set JWT_SECRET="your-secret-key-min-32-chars"
fly secrets set JWT_REFRESH_SECRET="your-refresh-secret-key-min-32-chars"
fly secrets set REDIS_HOST="your-redis-host"
fly secrets set REDIS_PORT="6379"
```

### 6. Deploy

```bash
fly deploy
```

### 7. Run Migrations

```bash
fly ssh console
npm run prisma:migrate:prod
npm run prisma:seed
exit
```

### 8. Scale (Optional)

```bash
# Scale to 2 instances
fly scale count 2

# Scale resources
fly scale vm shared-cpu-1x
```

---

## DigitalOcean App Platform

### 1. Create Managed Database

**PostgreSQL:**
1. Create → Databases → PostgreSQL
2. Copy connection string
3. Update to use `?sslmode=require`

**Redis:**
1. Create → Databases → Redis
2. Copy connection details

### 2. Deploy Application

**Via GitHub:**
1. Create → Apps → GitHub
2. Select repository
3. Detect Dockerfile automatically

**Configure:**
- **Resource Type:** Web Service
- **Dockerfile Path:** Dockerfile
- **HTTP Port:** 3000

### 3. Environment Variables

Add in App Settings → Environment:
```
NODE_ENV=production
DATABASE_URL=${db.DATABASE_URL}?sslmode=require
REDIS_HOST=${redis.HOSTNAME}
REDIS_PORT=${redis.PORT}
REDIS_PASSWORD=${redis.PASSWORD}
JWT_SECRET=<your-jwt-secret>
JWT_REFRESH_SECRET=<your-refresh-secret>
```

### 4. Run Migrations

**Option 1: Run Command (Recommended)**
1. Add a Pre-Deploy job in App Spec
2. Run: `npm run prisma:migrate:prod`

**Option 2: Console**
```bash
# Access console and run
npm run prisma:migrate:prod
npm run prisma:seed
```

---

## Docker Deployment

Deploy using Docker on any platform (AWS, GCP, Azure, etc.).

### 1. Build Image

```bash
docker build -t fastify-api .
```

### 2. Push to Registry

**Docker Hub:**
```bash
docker tag fastify-api your-username/fastify-api
docker push your-username/fastify-api
```

**AWS ECR:**
```bash
aws ecr get-login-password --region region | docker login --username AWS --password-stdin aws-account-id.dkr.ecr.region.amazonaws.com
docker tag fastify-api aws-account-id.dkr.ecr.region.amazonaws.com/fastify-api
docker push aws-account-id.dkr.ecr.region.amazonaws.com/fastify-api
```

### 3. Run Container

```bash
docker run -d \
  -p 3000:3000 \
  -e DATABASE_URL="your-database-url" \
  -e REDIS_HOST="your-redis-host" \
  -e JWT_SECRET="your-jwt-secret" \
  -e JWT_REFRESH_SECRET="your-refresh-secret" \
  --name fastify-api \
  fastify-api
```

### 4. Docker Compose

```bash
docker-compose up -d
```

---

## Database & Redis Providers

### PostgreSQL Providers

| Provider | Free Tier | Notes |
|----------|-----------|-------|
| **Neon** | ✅ Yes | Serverless Postgres, 3 GB storage |
| **Supabase** | ✅ Yes | 500 MB database, includes auth |
| **Railway** | ✅ Yes | $5 free credit/month |
| **Render** | ✅ Yes | 90 days free, then paid |
| **ElephantSQL** | ✅ Yes | 20 MB free |

**Recommended:** Neon (best free tier) or Supabase (all-in-one)

### Redis Providers

| Provider | Free Tier | Notes |
|----------|-----------|-------|
| **Upstash** | ✅ Yes | 10,000 commands/day |
| **Redis Cloud** | ✅ Yes | 30 MB, 30 connections |
| **Railway** | ✅ Yes | $5 free credit/month |

**Recommended:** Upstash (generous free tier)

---

## Environment Variables Checklist

Required for all deployments:

```env
# Required
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
DATABASE_URL=postgresql://...
REDIS_HOST=...
REDIS_PORT=6379
JWT_SECRET=... (min 32 characters)
JWT_REFRESH_SECRET=... (min 32 characters)

# Optional
REDIS_PASSWORD=...
REDIS_DB=0
SWAGGER_ENABLED=true
RATE_LIMIT_MAX=100
RATE_LIMIT_TIMEWINDOW=60000
LOG_LEVEL=info
CACHE_TTL=300
```

---

## Post-Deployment Checklist

After deploying, verify:

- [ ] Health check endpoint works: `GET /health`
- [ ] Database connection is successful
- [ ] Redis connection is successful
- [ ] Migrations have run
- [ ] Seed data exists (if needed)
- [ ] API documentation is accessible: `/docs`
- [ ] Authentication works (register/login)
- [ ] CORS is configured correctly
- [ ] Rate limiting is active
- [ ] SSL/HTTPS is enabled
- [ ] Environment variables are set correctly
- [ ] Error logging is working

---

## Monitoring & Logging

### Application Logs

Most platforms provide built-in logging:
- **Railway:** Deployments → Logs
- **Render:** Logs tab
- **Fly.io:** `fly logs`
- **DigitalOcean:** Runtime Logs

### Health Monitoring

Set up health check monitoring:
- Use the `/health` endpoint
- Monitor response time
- Check database and Redis connections

### Error Tracking

Consider integrating:
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **Datadog** - Full observability

---

## Scaling

### Horizontal Scaling

Add more instances:
```bash
# Fly.io
fly scale count 3

# Render
Settings → Instance Count

# DigitalOcean
App Settings → Scale Resources
```

### Vertical Scaling

Increase resources per instance:
```bash
# Fly.io
fly scale vm shared-cpu-2x

# Others: Use dashboard settings
```

### Database Scaling

- Enable connection pooling (Prisma uses it by default)
- Use read replicas for read-heavy workloads
- Consider database indexes for slow queries

---

## Troubleshooting

### Common Issues

**Database Connection Fails:**
- Check `DATABASE_URL` format
- Verify SSL mode: `?sslmode=require`
- Check database firewall rules

**Redis Connection Fails:**
- Verify `REDIS_HOST` and `REDIS_PORT`
- Check if password is required
- Test connection with `redis-cli`

**Migrations Fail:**
- Run migrations manually after deployment
- Check database permissions
- Verify Prisma schema is valid

**App Crashes on Startup:**
- Check logs for errors
- Verify all environment variables are set
- Check if port is correct (usually 3000)

---

## CI/CD Pipeline

Example GitHub Actions workflow:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Railway
        uses: bervProject/railway-deploy@main
        with:
          railway_token: ${{ secrets.RAILWAY_TOKEN }}
          service: fastify-api
```

---

## Security Considerations

- [ ] Use strong JWT secrets (min 32 characters)
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS for specific origins in production
- [ ] Set secure environment variables
- [ ] Enable rate limiting
- [ ] Use security headers (Helmet)
- [ ] Keep dependencies updated
- [ ] Use secrets management (not .env in repo)

---

## Support

For deployment issues:
1. Check platform-specific documentation
2. Review application logs
3. Test locally with production environment
4. Open an issue on GitHub

Happy deploying! 🚀
