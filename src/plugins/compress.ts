import { FastifyInstance } from 'fastify';
import fastifyCompress from '@fastify/compress';
import fp from 'fastify-plugin';

async function compressPlugin(fastify: FastifyInstance) {
  await fastify.register(fastifyCompress, {
    global: true,
    threshold: 1024,
  });

  fastify.log.info('✅ Response compression enabled');
}

export default fp(compressPlugin, {
  name: 'compress',
});
