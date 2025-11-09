import { FastifyInstance } from 'fastify';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import {
  getUsersSchema,
  getUserByIdSchema,
  updateUserSchema,
  deleteUserSchema,
} from './users.schema';

export async function usersRoutes(fastify: FastifyInstance) {
  const usersService = new UsersService(fastify);
  const usersController = new UsersController(usersService);

  fastify.get(
    '/',
    {
      schema: getUsersSchema,
      preHandler: [fastify.authenticate],
    },
    usersController.getUsers.bind(usersController)
  );

  fastify.get(
    '/:id',
    {
      schema: getUserByIdSchema,
      preHandler: [fastify.authenticate],
    },
    usersController.getUserById.bind(usersController)
  );

  fastify.patch(
    '/:id',
    {
      schema: updateUserSchema,
      preHandler: [fastify.authenticate],
    },
    usersController.updateUser.bind(usersController)
  );

  fastify.delete(
    '/:id',
    {
      schema: deleteUserSchema,
      preHandler: [fastify.authenticate],
    },
    usersController.deleteUser.bind(usersController)
  );
}
