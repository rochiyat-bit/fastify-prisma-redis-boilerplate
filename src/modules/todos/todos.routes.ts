import { FastifyInstance } from 'fastify';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import {
  getTodosSchema,
  getTodoByIdSchema,
  createTodoSchema,
  updateTodoSchema,
  deleteTodoSchema,
  bulkOperationsSchema,
} from './todos.schema';

export async function todosRoutes(fastify: FastifyInstance) {
  const todosService = new TodosService(fastify);
  const todosController = new TodosController(todosService);

  fastify.get(
    '/',
    {
      schema: getTodosSchema,
      preHandler: [fastify.authenticate],
    },
    todosController.getTodos.bind(todosController)
  );

  fastify.get(
    '/:id',
    {
      schema: getTodoByIdSchema,
      preHandler: [fastify.authenticate],
    },
    todosController.getTodoById.bind(todosController)
  );

  fastify.post(
    '/',
    {
      schema: createTodoSchema,
      preHandler: [fastify.authenticate],
    },
    todosController.createTodo.bind(todosController)
  );

  fastify.patch(
    '/:id',
    {
      schema: updateTodoSchema,
      preHandler: [fastify.authenticate],
    },
    todosController.updateTodo.bind(todosController)
  );

  fastify.delete(
    '/:id',
    {
      schema: deleteTodoSchema,
      preHandler: [fastify.authenticate],
    },
    todosController.deleteTodo.bind(todosController)
  );

  fastify.post(
    '/bulk',
    {
      schema: bulkOperationsSchema,
      preHandler: [fastify.authenticate],
    },
    todosController.bulkOperations.bind(todosController)
  );
}
