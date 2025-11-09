import { FastifyInstance } from 'fastify';
import { NotFoundError, ConflictError } from '../../lib/errors/custom-errors';
import {
  parsePaginationParams,
  createPaginationMeta,
} from '../../lib/utils/response';

export interface GetUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
}

export class UsersService {
  constructor(private fastify: FastifyInstance) {}

  async getUsers(query: GetUsersQuery) {
    const { skip, take, page, limit } = parsePaginationParams(query);

    const where = {
      deletedAt: null,
      ...(query.search && {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' as const } },
          { email: { contains: query.search, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      this.fastify.prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.fastify.prisma.user.count({ where }),
    ]);

    const meta = createPaginationMeta(total, page, limit);

    return { users, meta };
  }

  async getUserById(id: string) {
    const user = await this.fastify.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User', id);
    }

    return user;
  }

  async updateUser(id: string, input: UpdateUserInput) {
    // Check if user exists
    const existingUser = await this.fastify.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existingUser) {
      throw new NotFoundError('User', id);
    }

    // Check if email is already taken by another user
    if (input.email && input.email !== existingUser.email) {
      const emailExists = await this.fastify.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (emailExists) {
        throw new ConflictError('Email is already taken');
      }
    }

    const user = await this.fastify.prisma.user.update({
      where: { id },
      data: input,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Invalidate cache
    await this.fastify.cache.del(`user:${id}`);

    return user;
  }

  async deleteUser(id: string) {
    // Check if user exists
    const user = await this.fastify.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });

    if (!user) {
      throw new NotFoundError('User', id);
    }

    // Soft delete
    await this.fastify.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    // Invalidate cache
    await this.fastify.cache.del(`user:${id}`);
    await this.fastify.cache.del(`refresh_token:${id}`);
  }
}
