import { FastifyInstance } from 'fastify';
import { createTestApp, closeTestApp } from '../helpers/test-app';

describe('Todos Integration Tests', () => {
  let app: FastifyInstance;
  let accessToken: string;

  beforeAll(async () => {
    app = await createTestApp();

    // Create a test user and get token
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/register',
      payload: {
        email: `todos-test-${Date.now()}@example.com`,
        password: 'password123',
      },
    });

    const body = JSON.parse(response.body);
    accessToken = body.data.accessToken;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  describe('POST /api/v1/todos', () => {
    it('should create a new todo successfully', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/todos',
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        payload: {
          title: 'Test Todo',
          description: 'Test Description',
          priority: 'HIGH',
          tags: ['work', 'urgent'],
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.title).toBe('Test Todo');
      expect(body.data.priority).toBe('HIGH');
      expect(body.data.tags).toHaveLength(2);
    });

    it('should fail to create todo without authentication', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/todos',
        payload: {
          title: 'Test Todo',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /api/v1/todos', () => {
    beforeAll(async () => {
      // Create some test todos
      await app.inject({
        method: 'POST',
        url: '/api/v1/todos',
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        payload: {
          title: 'Todo 1',
          completed: false,
        },
      });

      await app.inject({
        method: 'POST',
        url: '/api/v1/todos',
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        payload: {
          title: 'Todo 2',
          completed: true,
        },
      });
    });

    it('should get all todos with pagination', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/todos?page=1&limit=10',
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.meta).toHaveProperty('page');
      expect(body.meta).toHaveProperty('limit');
      expect(body.meta).toHaveProperty('total');
      expect(body.meta).toHaveProperty('totalPages');
    });

    it('should filter todos by completed status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/v1/todos?completed=true',
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      body.data.forEach((todo: { completed: boolean }) => {
        expect(todo.completed).toBe(true);
      });
    });
  });

  describe('PATCH /api/v1/todos/:id', () => {
    let todoId: string;

    beforeAll(async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/todos',
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        payload: {
          title: 'Todo to Update',
        },
      });

      const body = JSON.parse(response.body);
      todoId = body.data.id;
    });

    it('should update a todo successfully', async () => {
      const response = await app.inject({
        method: 'PATCH',
        url: `/api/v1/todos/${todoId}`,
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        payload: {
          title: 'Updated Todo',
          completed: true,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.title).toBe('Updated Todo');
      expect(body.data.completed).toBe(true);
    });
  });

  describe('POST /api/v1/todos/bulk', () => {
    let todoIds: string[];

    beforeAll(async () => {
      // Create multiple todos
      const todos = await Promise.all([
        app.inject({
          method: 'POST',
          url: '/api/v1/todos',
          headers: {
            authorization: `Bearer ${accessToken}`,
          },
          payload: { title: 'Bulk Todo 1' },
        }),
        app.inject({
          method: 'POST',
          url: '/api/v1/todos',
          headers: {
            authorization: `Bearer ${accessToken}`,
          },
          payload: { title: 'Bulk Todo 2' },
        }),
      ]);

      todoIds = todos.map((res) => JSON.parse(res.body).data.id);
    });

    it('should complete multiple todos at once', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/api/v1/todos/bulk',
        headers: {
          authorization: `Bearer ${accessToken}`,
        },
        payload: {
          operation: 'complete',
          ids: todoIds,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.success).toBe(true);
      expect(body.data.affected).toBe(todoIds.length);
    });
  });
});
