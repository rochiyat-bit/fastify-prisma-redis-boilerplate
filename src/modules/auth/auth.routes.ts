import { FastifyInstance } from 'fastify';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  getMeSchema,
  logoutSchema,
} from './auth.schema';

export async function authRoutes(fastify: FastifyInstance) {
  const authService = new AuthService(fastify);
  const authController = new AuthController(authService);

  fastify.post(
    '/register',
    {
      schema: registerSchema,
    },
    authController.register.bind(authController)
  );

  fastify.post(
    '/login',
    {
      schema: loginSchema,
    },
    authController.login.bind(authController)
  );

  fastify.post(
    '/refresh',
    {
      schema: refreshTokenSchema,
    },
    authController.refreshToken.bind(authController)
  );

  fastify.get(
    '/me',
    {
      schema: getMeSchema,
      preHandler: [fastify.authenticate],
    },
    authController.getMe.bind(authController)
  );

  fastify.post(
    '/logout',
    {
      schema: logoutSchema,
      preHandler: [fastify.authenticate],
    },
    authController.logout.bind(authController)
  );
}
