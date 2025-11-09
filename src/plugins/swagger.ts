import { FastifyInstance } from 'fastify';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import fp from 'fastify-plugin';
import { config } from '../config';

async function swaggerPlugin(fastify: FastifyInstance) {
  if (!config.swagger.enabled) {
    return;
  }

  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Fastify API',
        description: 'Production-ready Fastify API with Prisma and Redis',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${config.app.port}`,
          description: 'Development server',
        },
      ],
      tags: [
        { name: 'Auth', description: 'Authentication endpoints' },
        { name: 'Users', description: 'User management endpoints' },
        { name: 'Todos', description: 'Todo management endpoints' },
        { name: 'Health', description: 'Health check endpoints' },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
    staticCSP: true,
    transformStaticCSP: (header) => header,
  });

  fastify.log.info('✅ Swagger documentation enabled at /docs');
}

export default fp(swaggerPlugin, {
  name: 'swagger',
});
