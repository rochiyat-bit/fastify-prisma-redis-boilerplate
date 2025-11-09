import { Type } from '@sinclair/typebox';

const UserResponse = Type.Object({
  id: Type.String(),
  email: Type.String(),
  name: Type.Union([Type.String(), Type.Null()]),
  role: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

// Get all users schema
export const getUsersSchema = {
  tags: ['Users'],
  summary: 'Get all users',
  security: [{ bearerAuth: [] }],
  querystring: Type.Object({
    page: Type.Optional(Type.Number({ minimum: 1 })),
    limit: Type.Optional(Type.Number({ minimum: 1, maximum: 100 })),
    search: Type.Optional(Type.String()),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: Type.Array(UserResponse),
      meta: Type.Object({
        page: Type.Number(),
        limit: Type.Number(),
        total: Type.Number(),
        totalPages: Type.Number(),
      }),
    }),
  },
};

// Get user by ID schema
export const getUserByIdSchema = {
  tags: ['Users'],
  summary: 'Get user by ID',
  security: [{ bearerAuth: [] }],
  params: Type.Object({
    id: Type.String(),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: UserResponse,
    }),
  },
};

// Update user schema
export const updateUserSchema = {
  tags: ['Users'],
  summary: 'Update user',
  security: [{ bearerAuth: [] }],
  params: Type.Object({
    id: Type.String(),
  }),
  body: Type.Object({
    name: Type.Optional(Type.String()),
    email: Type.Optional(Type.String({ format: 'email' })),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: UserResponse,
      message: Type.String(),
    }),
  },
};

// Delete user schema
export const deleteUserSchema = {
  tags: ['Users'],
  summary: 'Delete user (soft delete)',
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
