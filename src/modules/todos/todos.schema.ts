import { Type } from '@sinclair/typebox';

const TodoResponse = Type.Object({
  id: Type.String(),
  title: Type.String(),
  description: Type.Union([Type.String(), Type.Null()]),
  completed: Type.Boolean(),
  priority: Type.String(),
  dueDate: Type.Union([Type.String(), Type.Null()]),
  userId: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  tags: Type.Array(
    Type.Object({
      id: Type.String(),
      name: Type.String(),
    })
  ),
});

// Get all todos schema
export const getTodosSchema = {
  tags: ['Todos'],
  summary: 'Get all todos with pagination and filters',
  security: [{ bearerAuth: [] }],
  querystring: Type.Object({
    page: Type.Optional(Type.Number({ minimum: 1 })),
    limit: Type.Optional(Type.Number({ minimum: 1, maximum: 100 })),
    search: Type.Optional(Type.String()),
    completed: Type.Optional(Type.Boolean()),
    priority: Type.Optional(
      Type.Enum({ LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' })
    ),
    sortBy: Type.Optional(Type.String()),
    sortOrder: Type.Optional(Type.Enum({ asc: 'asc', desc: 'desc' })),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: Type.Array(TodoResponse),
      meta: Type.Object({
        page: Type.Number(),
        limit: Type.Number(),
        total: Type.Number(),
        totalPages: Type.Number(),
      }),
    }),
  },
};

// Get todo by ID schema
export const getTodoByIdSchema = {
  tags: ['Todos'],
  summary: 'Get todo by ID',
  security: [{ bearerAuth: [] }],
  params: Type.Object({
    id: Type.String(),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: TodoResponse,
    }),
  },
};

// Create todo schema
export const createTodoSchema = {
  tags: ['Todos'],
  summary: 'Create a new todo',
  security: [{ bearerAuth: [] }],
  body: Type.Object({
    title: Type.String({ minLength: 1, maxLength: 255 }),
    description: Type.Optional(Type.String()),
    priority: Type.Optional(
      Type.Enum({ LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' })
    ),
    dueDate: Type.Optional(Type.String({ format: 'date-time' })),
    tags: Type.Optional(Type.Array(Type.String())),
  }),
  response: {
    201: Type.Object({
      success: Type.Boolean(),
      data: TodoResponse,
      message: Type.String(),
    }),
  },
};

// Update todo schema
export const updateTodoSchema = {
  tags: ['Todos'],
  summary: 'Update todo',
  security: [{ bearerAuth: [] }],
  params: Type.Object({
    id: Type.String(),
  }),
  body: Type.Object({
    title: Type.Optional(Type.String({ minLength: 1, maxLength: 255 })),
    description: Type.Optional(Type.String()),
    completed: Type.Optional(Type.Boolean()),
    priority: Type.Optional(
      Type.Enum({ LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' })
    ),
    dueDate: Type.Optional(
      Type.Union([Type.String({ format: 'date-time' }), Type.Null()])
    ),
    tags: Type.Optional(Type.Array(Type.String())),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: TodoResponse,
      message: Type.String(),
    }),
  },
};

// Delete todo schema
export const deleteTodoSchema = {
  tags: ['Todos'],
  summary: 'Delete todo (soft delete)',
  security: [{ bearerAuth: [] }],
  params: Type.Object({
    id: Type.String(),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      message: Type.String(),
    }),
  },
};

// Bulk operations schema
export const bulkOperationsSchema = {
  tags: ['Todos'],
  summary: 'Perform bulk operations on todos',
  security: [{ bearerAuth: [] }],
  body: Type.Object({
    operation: Type.Enum({
      complete: 'complete',
      uncomplete: 'uncomplete',
      delete: 'delete',
    }),
    ids: Type.Array(Type.String(), { minItems: 1 }),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: Type.Object({
        affected: Type.Number(),
      }),
      message: Type.String(),
    }),
  },
};
