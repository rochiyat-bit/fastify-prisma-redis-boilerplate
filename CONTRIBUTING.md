# Contributing Guide

Thank you for your interest in contributing to Fastify Production Boilerplate! This guide will help you get started.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)

---

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all. Please be respectful and constructive in your interactions.

### Expected Behavior

- Use welcoming and inclusive language
- Be respectful of differing viewpoints
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

---

## Getting Started

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates.

**Good Bug Report includes:**
- Clear, descriptive title
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots if applicable
- Error messages and stack traces

**Template:**
```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen.

**Environment:**
- OS: [e.g., macOS 14.0]
- Node: [e.g., 20.10.0]
- npm: [e.g., 10.2.0]

**Additional context**
Any other relevant information.
```

### Suggesting Features

Feature suggestions are welcome! Please:
- Use a clear, descriptive title
- Provide detailed description of the feature
- Explain why this feature would be useful
- Include code examples if applicable

---

## Development Setup

### 1. Fork and Clone

```bash
# Fork the repository on GitHub
# Clone your fork
git clone https://github.com/YOUR_USERNAME/fastify-prisma-redis-boilerplate.git
cd fastify-prisma-redis-boilerplate

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/fastify-prisma-redis-boilerplate.git
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment

```bash
cp .env.example .env
# Edit .env with your local configuration
```

### 4. Start Dependencies

**Option 1: Docker (Recommended)**
```bash
docker-compose -f docker-compose.dev.yml up -d
```

**Option 2: Local Installation**
- Install PostgreSQL locally
- Install Redis locally
- Update `.env` with connection details

### 5. Run Migrations and Seed

```bash
npm run prisma:migrate
npm run prisma:seed
```

### 6. Start Development Server

```bash
npm run dev
```

The API should now be running at `http://localhost:3000`

---

## Project Structure

```
src/
├── modules/           # Feature modules (auth, users, todos)
│   └── [module]/
│       ├── [module].controller.ts  # Request handlers
│       ├── [module].service.ts     # Business logic
│       ├── [module].schema.ts      # Validation schemas
│       └── [module].routes.ts      # Route definitions
├── plugins/           # Fastify plugins
├── lib/              # Shared utilities
│   ├── errors/       # Custom error classes
│   ├── hooks/        # Fastify hooks
│   ├── utils/        # Helper functions
│   └── decorators/   # Custom decorators
├── config/           # Configuration
├── types/            # TypeScript type definitions
├── routes/           # Global routes
├── app.ts            # Fastify app setup
└── server.ts         # Server entry point
```

### Module Structure

Each module follows this pattern:
```
module/
├── module.controller.ts  # Request/response handling
├── module.service.ts     # Business logic & database operations
├── module.schema.ts      # Request/response validation schemas
└── module.routes.ts      # Route registration
```

---

## Coding Standards

### TypeScript

- Use TypeScript strict mode
- No `any` types (use `unknown` if type is truly unknown)
- Define interfaces for all data structures
- Use type inference where possible
- Export types that are used in multiple files

**Good:**
```typescript
interface User {
  id: string;
  email: string;
  name: string | null;
}

async function getUser(id: string): Promise<User> {
  return prisma.user.findUnique({ where: { id } });
}
```

**Bad:**
```typescript
async function getUser(id: any): Promise<any> {
  return prisma.user.findUnique({ where: { id } });
}
```

### Code Style

We use ESLint and Prettier for consistent code formatting.

**Rules:**
- Use single quotes for strings
- Use semicolons
- 2 spaces for indentation
- Max line length: 80 characters
- Use trailing commas

**Run linting:**
```bash
npm run lint        # Check for issues
npm run lint:fix    # Auto-fix issues
npm run format      # Format with Prettier
```

### Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Files | kebab-case | `auth.service.ts` |
| Classes | PascalCase | `AuthService` |
| Interfaces | PascalCase | `UserInput` |
| Functions | camelCase | `getUserById` |
| Variables | camelCase | `accessToken` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_ATTEMPTS` |
| Enums | PascalCase | `Role`, `Priority` |

### Error Handling

- Use custom error classes from `lib/errors/`
- Always provide meaningful error messages
- Include relevant context in errors

**Example:**
```typescript
if (!user) {
  throw new NotFoundError('User', userId);
}

if (user.role !== Role.ADMIN) {
  throw new ForbiddenError('Only admins can perform this action');
}
```

### Async/Await

- Always use async/await (not callbacks or raw promises)
- Handle errors with try/catch where appropriate
- Use Promise.all() for concurrent operations

**Good:**
```typescript
const [users, count] = await Promise.all([
  prisma.user.findMany(),
  prisma.user.count(),
]);
```

---

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, semicolons, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Build process, dependencies, etc.
- `ci`: CI/CD changes

### Examples

```bash
feat(auth): add password reset functionality

fix(todos): resolve issue with bulk delete operation

docs(readme): update installation instructions

refactor(users): simplify user validation logic

test(auth): add integration tests for login flow

chore(deps): update fastify to v4.28.1
```

### Commit Rules

- Use present tense ("add feature" not "added feature")
- Use imperative mood ("move cursor to..." not "moves cursor to...")
- First line should be ≤ 72 characters
- Reference issues and PRs in the body/footer

---

## Pull Request Process

### Before Creating PR

1. **Update from upstream:**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Run tests:**
   ```bash
   npm test
   npm run test:cov  # Ensure coverage > 80%
   ```

3. **Run linting:**
   ```bash
   npm run lint
   npm run type-check
   ```

4. **Build successfully:**
   ```bash
   npm run build
   ```

### Creating PR

1. **Create a feature branch:**
   ```bash
   git checkout -b feat/your-feature-name
   ```

2. **Make your changes and commit:**
   ```bash
   git add .
   git commit -m "feat(scope): description"
   ```

3. **Push to your fork:**
   ```bash
   git push origin feat/your-feature-name
   ```

4. **Create Pull Request on GitHub**

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## How Has This Been Tested?
Describe the tests you ran

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings
- [ ] Tests added/updated
- [ ] All tests pass
- [ ] Coverage maintained/improved
```

### Review Process

- At least one approval required
- All CI checks must pass
- Code coverage must be maintained
- No merge conflicts
- Follow-up on review comments

---

## Testing Guidelines

### Test Structure

```
tests/
├── unit/              # Unit tests
│   └── [module]/
└── integration/       # Integration tests
    └── [module].test.ts
```

### Writing Tests

**Integration Tests:**
```typescript
describe('Auth Integration Tests', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('should register user successfully', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: { email: 'test@example.com', password: 'password123' },
    });

    expect(response.statusCode).toBe(201);
    expect(response.json()).toHaveProperty('data.accessToken');
  });
});
```

**Unit Tests:**
```typescript
describe('hashPassword', () => {
  it('should hash password correctly', async () => {
    const password = 'test123';
    const hash = await hashPassword(password);

    expect(hash).toBeDefined();
    expect(hash).not.toBe(password);
  });
});
```

### Test Requirements

- Write tests for all new features
- Update tests for modified features
- Maintain minimum 80% code coverage
- Test both success and error cases
- Use descriptive test names

### Running Tests

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:cov      # With coverage report
```

---

## Documentation

### Code Documentation

- Add JSDoc comments for complex functions
- Document parameters and return types
- Explain non-obvious logic

**Example:**
```typescript
/**
 * Retrieves todos with pagination and filtering
 * @param userId - The ID of the user
 * @param query - Query parameters for filtering and pagination
 * @returns Paginated list of todos with metadata
 */
async function getTodos(userId: string, query: GetTodosQuery) {
  // Implementation
}
```

### API Documentation

- Update Swagger schemas when adding/modifying endpoints
- Provide request/response examples
- Document error responses

### README Updates

Update README.md when:
- Adding new features
- Changing setup process
- Updating dependencies
- Modifying configuration

---

## Development Tips

### Debugging

**VSCode Launch Configuration:**
```json
{
  "type": "node",
  "request": "launch",
  "name": "Debug API",
  "runtimeArgs": ["--loader", "tsx"],
  "args": ["${workspaceFolder}/src/server.ts"],
  "env": {
    "NODE_ENV": "development"
  }
}
```

### Database Changes

When modifying Prisma schema:
```bash
# Create migration
npm run prisma:migrate

# Reset database (dev only)
npm run prisma:reset

# View data
npm run prisma:studio
```

### Hot Reload

The project uses `tsx watch` for hot reloading. Changes to TypeScript files will automatically restart the server.

---

## Questions?

- Open an issue for bugs
- Start a discussion for questions
- Join our community chat (if available)

---

Thank you for contributing! 🎉
