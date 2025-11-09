import { FastifyInstance } from 'fastify';
import { Priority } from '@prisma/client';
import { NotFoundError, ForbiddenError } from '../../lib/errors/custom-errors';
import {
  parsePaginationParams,
  createPaginationMeta,
} from '../../lib/utils/response';
import { config } from '../../config';

export interface GetTodosQuery {
  page?: number;
  limit?: number;
  search?: string;
  completed?: boolean;
  priority?: Priority;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateTodoInput {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
  tags?: string[];
}

export interface UpdateTodoInput {
  title?: string;
  description?: string;
  completed?: boolean;
  priority?: Priority;
  dueDate?: string | null;
  tags?: string[];
}

export interface BulkOperationInput {
  operation: 'complete' | 'uncomplete' | 'delete';
  ids: string[];
}

export class TodosService {
  constructor(private fastify: FastifyInstance) {}

  async getTodos(userId: string, query: GetTodosQuery) {
    const { skip, take, page, limit } = parsePaginationParams(query);

    const where = {
      userId,
      deletedAt: null,
      ...(query.search && {
        OR: [
          { title: { contains: query.search, mode: 'insensitive' as const } },
          {
            description: {
              contains: query.search,
              mode: 'insensitive' as const,
            },
          },
        ],
      }),
      ...(query.completed !== undefined && { completed: query.completed }),
      ...(query.priority && { priority: query.priority }),
    };

    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';

    // Try to get from cache
    const cacheKey = this.fastify.cache.generateKey(
      'todos',
      userId,
      page.toString(),
      limit.toString(),
      query.search || '',
      query.completed?.toString() || '',
      query.priority || '',
      sortBy,
      sortOrder
    );

    const cached = await this.fastify.cache.get<{
      todos: unknown[];
      meta: unknown;
    }>(cacheKey);

    if (cached) {
      return { todos: cached.todos, meta: cached.meta };
    }

    const [todos, total] = await Promise.all([
      this.fastify.prisma.todo.findMany({
        where,
        skip,
        take,
        include: {
          tags: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
      }),
      this.fastify.prisma.todo.count({ where }),
    ]);

    const meta = createPaginationMeta(total, page, limit);

    // Cache the result
    await this.fastify.cache.set(cacheKey, { todos, meta }, config.cache.ttl);

    return { todos, meta };
  }

  async getTodoById(userId: string, id: string) {
    // Try to get from cache
    const cacheKey = this.fastify.cache.generateKey('todo', id);
    const cached = await this.fastify.cache.get(cacheKey);

    if (cached) {
      return cached;
    }

    const todo = await this.fastify.prisma.todo.findFirst({
      where: { id, deletedAt: null },
      include: {
        tags: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!todo) {
      throw new NotFoundError('Todo', id);
    }

    // Check ownership
    if (todo.userId !== userId) {
      throw new ForbiddenError('You do not have access to this todo');
    }

    // Cache the result
    await this.fastify.cache.set(cacheKey, todo, config.cache.ttl);

    return todo;
  }

  async createTodo(userId: string, input: CreateTodoInput) {
    // Handle tags
    const tagNames = input.tags || [];
    const tags = await this.getOrCreateTags(tagNames);

    const todo = await this.fastify.prisma.todo.create({
      data: {
        title: input.title,
        description: input.description,
        priority: input.priority || Priority.MEDIUM,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        userId,
        tags: {
          connect: tags.map((tag) => ({ id: tag.id })),
        },
      },
      include: {
        tags: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Invalidate cache
    await this.fastify.cache.delPattern(`todos:${userId}:*`);

    return todo;
  }

  async updateTodo(userId: string, id: string, input: UpdateTodoInput) {
    // Check if todo exists and belongs to user
    const existingTodo = await this.fastify.prisma.todo.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existingTodo) {
      throw new NotFoundError('Todo', id);
    }

    if (existingTodo.userId !== userId) {
      throw new ForbiddenError('You do not have access to this todo');
    }

    // Handle tags if provided
    let tagsUpdate = {};
    if (input.tags) {
      const tags = await this.getOrCreateTags(input.tags);
      tagsUpdate = {
        set: [],
        connect: tags.map((tag) => ({ id: tag.id })),
      };
    }

    const todo = await this.fastify.prisma.todo.update({
      where: { id },
      data: {
        title: input.title,
        description: input.description,
        completed: input.completed,
        priority: input.priority,
        dueDate:
          input.dueDate !== undefined
            ? input.dueDate
              ? new Date(input.dueDate)
              : null
            : undefined,
        ...(input.tags && { tags: tagsUpdate }),
      },
      include: {
        tags: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Invalidate cache
    await this.fastify.cache.del(`todo:${id}`);
    await this.fastify.cache.delPattern(`todos:${userId}:*`);

    return todo;
  }

  async deleteTodo(userId: string, id: string) {
    // Check if todo exists and belongs to user
    const todo = await this.fastify.prisma.todo.findFirst({
      where: { id, deletedAt: null },
    });

    if (!todo) {
      throw new NotFoundError('Todo', id);
    }

    if (todo.userId !== userId) {
      throw new ForbiddenError('You do not have access to this todo');
    }

    // Soft delete
    await this.fastify.prisma.todo.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    // Invalidate cache
    await this.fastify.cache.del(`todo:${id}`);
    await this.fastify.cache.delPattern(`todos:${userId}:*`);
  }

  async bulkOperations(userId: string, input: BulkOperationInput) {
    // Verify all todos belong to user
    const todos = await this.fastify.prisma.todo.findMany({
      where: {
        id: { in: input.ids },
        userId,
        deletedAt: null,
      },
    });

    if (todos.length !== input.ids.length) {
      throw new ForbiddenError(
        'Some todos do not exist or do not belong to you'
      );
    }

    let affected = 0;

    switch (input.operation) {
      case 'complete': {
        const completeResult = await this.fastify.prisma.todo.updateMany({
          where: { id: { in: input.ids } },
          data: { completed: true },
        });
        affected = completeResult.count;
        break;
      }

      case 'uncomplete': {
        const uncompleteResult = await this.fastify.prisma.todo.updateMany({
          where: { id: { in: input.ids } },
          data: { completed: false },
        });
        affected = uncompleteResult.count;
        break;
      }

      case 'delete': {
        const deleteResult = await this.fastify.prisma.todo.updateMany({
          where: { id: { in: input.ids } },
          data: { deletedAt: new Date() },
        });
        affected = deleteResult.count;
        break;
      }
    }

    // Invalidate cache
    await this.fastify.cache.delPattern(`todos:${userId}:*`);
    for (const id of input.ids) {
      await this.fastify.cache.del(`todo:${id}`);
    }

    return { affected };
  }

  private async getOrCreateTags(tagNames: string[]) {
    const tags = [];

    for (const name of tagNames) {
      let tag = await this.fastify.prisma.tag.findUnique({
        where: { name: name.toLowerCase() },
      });

      if (!tag) {
        tag = await this.fastify.prisma.tag.create({
          data: { name: name.toLowerCase() },
        });
      }

      tags.push(tag);
    }

    return tags;
  }
}
