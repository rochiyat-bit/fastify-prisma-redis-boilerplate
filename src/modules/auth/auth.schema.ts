import { Type } from '@sinclair/typebox';

// Register schema
export const registerSchema = {
  tags: ['Auth'],
  summary: 'Register a new user',
  body: Type.Object({
    email: Type.String({ format: 'email' }),
    password: Type.String({ minLength: 6 }),
    name: Type.Optional(Type.String()),
  }),
  response: {
    201: Type.Object({
      success: Type.Boolean(),
      data: Type.Object({
        user: Type.Object({
          id: Type.String(),
          email: Type.String(),
          name: Type.Union([Type.String(), Type.Null()]),
          role: Type.String(),
          createdAt: Type.String(),
        }),
        accessToken: Type.String(),
        refreshToken: Type.String(),
      }),
      message: Type.String(),
    }),
  },
};

// Login schema
export const loginSchema = {
  tags: ['Auth'],
  summary: 'Login user',
  body: Type.Object({
    email: Type.String({ format: 'email' }),
    password: Type.String(),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: Type.Object({
        user: Type.Object({
          id: Type.String(),
          email: Type.String(),
          name: Type.Union([Type.String(), Type.Null()]),
          role: Type.String(),
        }),
        accessToken: Type.String(),
        refreshToken: Type.String(),
      }),
      message: Type.String(),
    }),
  },
};

// Refresh token schema
export const refreshTokenSchema = {
  tags: ['Auth'],
  summary: 'Refresh access token',
  body: Type.Object({
    refreshToken: Type.String(),
  }),
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: Type.Object({
        accessToken: Type.String(),
        refreshToken: Type.String(),
      }),
      message: Type.String(),
    }),
  },
};

// Get me schema
export const getMeSchema = {
  tags: ['Auth'],
  summary: 'Get current user profile',
  security: [{ bearerAuth: [] }],
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      data: Type.Object({
        id: Type.String(),
        email: Type.String(),
        name: Type.Union([Type.String(), Type.Null()]),
        role: Type.String(),
        createdAt: Type.String(),
        updatedAt: Type.String(),
      }),
    }),
  },
};

// Logout schema
export const logoutSchema = {
  tags: ['Auth'],
  summary: 'Logout user',
  security: [{ bearerAuth: [] }],
  response: {
    200: Type.Object({
      success: Type.Boolean(),
      message: Type.String(),
    }),
  },
};
