import { PrismaClient } from '@prisma/client';
import { CacheService } from '../lib/utils/cache';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
    cache: CacheService;
    authenticate: (
      request: FastifyRequest,
      reply: FastifyReply
    ) => Promise<void>;
  }

  interface FastifyRequest {
    user?: {
      id: string;
      email: string;
      role: string;
    };
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: {
      id: string;
      email: string;
      role: string;
    };
  }
}
