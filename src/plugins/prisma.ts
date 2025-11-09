import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import fp from 'fastify-plugin';

async function prismaPlugin(fastify: FastifyInstance) {
  const prisma = new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

  // Test connection
  await prisma.$connect();
  fastify.log.info('✅ Database connected');

  // Make Prisma Client available through the fastify instance
  fastify.decorate('prisma', prisma);

  // Close connection when fastify closes
  fastify.addHook('onClose', async (instance) => {
    await instance.prisma.$disconnect();
    instance.log.info('Database connection closed');
  });
}

export default fp(prismaPlugin, {
  name: 'prisma',
});
