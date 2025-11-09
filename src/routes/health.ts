import { FastifyInstance } from 'fastify';
import { Type } from '@sinclair/typebox';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get(
    '/health',
    {
      schema: {
        tags: ['Health'],
        summary: 'Health check',
        description: 'Check the health status of the API and its dependencies',
        response: {
          200: Type.Object({
            status: Type.String(),
            timestamp: Type.String(),
            uptime: Type.Number(),
            database: Type.String(),
            redis: Type.String(),
          }),
        },
      },
    },
    async (request, reply) => {
      const startTime = process.hrtime();

      // Check database
      let databaseStatus = 'connected';
      try {
        await fastify.prisma.$queryRaw`SELECT 1`;
      } catch (error) {
        databaseStatus = 'disconnected';
      }

      // Check Redis
      let redisStatus = 'connected';
      try {
        await fastify.redis.ping();
      } catch (error) {
        redisStatus = 'disconnected';
      }

      const endTime = process.hrtime(startTime);
      const responseTime = (endTime[0] * 1000 + endTime[1] / 1000000).toFixed(
        2
      );

      return reply.send({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        database: databaseStatus,
        redis: redisStatus,
        responseTime: `${responseTime}ms`,
      });
    }
  );
}
