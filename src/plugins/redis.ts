import { FastifyInstance } from 'fastify';
import fastifyRedis from '@fastify/redis';
import fp from 'fastify-plugin';
import { config } from '../config';
import { CacheService } from '../lib/utils/cache';

async function redisPlugin(fastify: FastifyInstance) {
  await fastify.register(fastifyRedis, {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password || undefined,
    db: config.redis.db,
    family: 4,
  });

  fastify.log.info('✅ Redis connected');

  // Decorate with cache service
  const cacheService = new CacheService(fastify.redis);
  fastify.decorate('cache', cacheService);

  // Test connection
  await fastify.redis.ping();
}

export default fp(redisPlugin, {
  name: 'redis',
});
