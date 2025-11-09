import { FastifyRequest, FastifyReply } from 'fastify';
import { UsersService, GetUsersQuery, UpdateUserInput } from './users.service';
import { successResponse } from '../../lib/utils/response';

export class UsersController {
  constructor(private usersService: UsersService) {}

  async getUsers(
    request: FastifyRequest<{ Querystring: GetUsersQuery }>,
    reply: FastifyReply
  ) {
    const result = await this.usersService.getUsers(request.query);

    return reply.send(successResponse(result.users, result.meta));
  }

  async getUserById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const user = await this.usersService.getUserById(request.params.id);

    return reply.send(successResponse(user));
  }

  async updateUser(
    request: FastifyRequest<{
      Params: { id: string };
      Body: UpdateUserInput;
    }>,
    reply: FastifyReply
  ) {
    const user = await this.usersService.updateUser(
      request.params.id,
      request.body
    );

    return reply.send(
      successResponse(user, undefined, 'User updated successfully')
    );
  }

  async deleteUser(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    await this.usersService.deleteUser(request.params.id);

    return reply.send(
      successResponse(null, undefined, 'User deleted successfully')
    );
  }
}
