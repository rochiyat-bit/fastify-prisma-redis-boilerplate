// Test setup file
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  'postgresql://postgres:postgres@localhost:5432/fastify_db_test?schema=public';
process.env.JWT_SECRET = 'test-jwt-secret-key-with-minimum-32-characters';
process.env.JWT_REFRESH_SECRET =
  'test-jwt-refresh-secret-key-with-minimum-32-characters';
process.env.REDIS_HOST = 'localhost';
process.env.REDIS_PORT = '6379';
process.env.LOG_LEVEL = 'silent';

// Increase timeout for database operations
jest.setTimeout(30000);
