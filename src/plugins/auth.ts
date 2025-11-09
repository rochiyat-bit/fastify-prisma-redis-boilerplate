import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fastifyJwt from '@fastify/jwt';
import fp from 'fastify-plugin';
import { config } from '../config';
import { UnauthorizedError } from '../lib/errors/custom-errors';

async function authPlugin(fastify: FastifyInstance) {
  await fastify.register(fastifyJwt, {
    secret: config.jwt.secret,
    sign: {
      expiresIn: config.jwt.expiresIn,
    },
  });

  // Decorate request with authenticate method
  fastify.decorate(
    'authenticate',
    async function (request: FastifyRequest, _reply: FastifyReply) {
      try {
        await request.jwtVerify();
      } catch (error) {
        throw new UnauthorizedError('Invalid or missing authentication token');
      }
    }
  );

  fastify.log.info('✅ JWT authentication enabled');
}

export default fp(authPlugin, {
  name: 'auth',
});
