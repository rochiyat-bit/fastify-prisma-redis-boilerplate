import Fastify from 'fastify';
import { config } from './config';
import { errorHandler } from './lib/errors/error-handler';
import { requestLogging } from './lib/hooks/request-logging';
import { responseLogging } from './lib/hooks/response-logging';

// Plugins
import prismaPlugin from './plugins/prisma';
import redisPlugin from './plugins/redis';
import authPlugin from './plugins/auth';
import swaggerPlugin from './plugins/swagger';
import corsPlugin from './plugins/cors';
import helmetPlugin from './plugins/helmet';
import rateLimitPlugin from './plugins/rate-limit';
import compressPlugin from './plugins/compress';

// Routes
import { healthRoutes } from './routes/health';
import { authRoutes } from './modules/auth/auth.routes';
import { usersRoutes } from './modules/users/users.routes';
import { todosRoutes } from './modules/todos/todos.routes';

export async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: config.logging.level,
      transport: config.app.isDevelopment
        ? {
            target: 'pino-pretty',
            options: {
              translateTime: 'HH:MM:ss Z',
              ignore: 'pid,hostname',
              colorize: true,
            },
          }
        : undefined,
    },
    disableRequestLogging: true,
    requestIdHeader: 'x-request-id',
    requestIdLogLabel: 'requestId',
    genReqId: () => {
      return Math.random().toString(36).substring(2, 15);
    },
  });

  // Register error handler
  fastify.setErrorHandler(errorHandler);

  // Register hooks
  fastify.addHook('onRequest', requestLogging);
  fastify.addHook('onResponse', responseLogging);

  // Register plugins
  await fastify.register(compressPlugin);
  await fastify.register(helmetPlugin);
  await fastify.register(corsPlugin);
  await fastify.register(prismaPlugin);
  await fastify.register(redisPlugin);
  await fastify.register(authPlugin);
  await fastify.register(rateLimitPlugin);
  await fastify.register(swaggerPlugin);

  // Register routes
  await fastify.register(healthRoutes);

  // Register API routes with prefix
  await fastify.register(
    async (instance) => {
      await instance.register(authRoutes, { prefix: '/auth' });
      await instance.register(usersRoutes, { prefix: '/users' });
      await instance.register(todosRoutes, { prefix: '/todos' });
    },
    { prefix: config.app.apiPrefix }
  );

  // Root route
  fastify.get('/', async () => {
    return {
      message: 'Fastify API is running',
      version: '1.0.0',
      docs: config.swagger.enabled ? '/docs' : 'disabled',
    };
  });

  return fastify;
}
