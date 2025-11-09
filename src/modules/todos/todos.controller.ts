import { FastifyRequest, FastifyReply } from 'fastify';
import {
  TodosService,
  GetTodosQuery,
  CreateTodoInput,
  UpdateTodoInput,
  BulkOperationInput,
} from './todos.service';
import { successResponse } from '../../lib/utils/response';

export class TodosController {
  constructor(private todosService: TodosService) {}

  async getTodos(
    request: FastifyRequest<{ Querystring: GetTodosQuery }>,
    reply: FastifyReply
  ) {
    const userId = request.user!.id;
    const result = await this.todosService.getTodos(userId, request.query);

    return reply.send(successResponse(result.todos, result.meta));
  }

  async getTodoById(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const userId = request.user!.id;
    const todo = await this.todosService.getTodoById(userId, request.params.id);

    return reply.send(successResponse(todo));
  }

  async createTodo(
    request: FastifyRequest<{ Body: CreateTodoInput }>,
    reply: FastifyReply
  ) {
    const userId = request.user!.id;
    const todo = await this.todosService.createTodo(userId, request.body);

    return reply
      .status(201)
      .send(successResponse(todo, undefined, 'Todo created successfully'));
  }

  async updateTodo(
    request: FastifyRequest<{
      Params: { id: string };
      Body: UpdateTodoInput;
    }>,
    reply: FastifyReply
  ) {
    const userId = request.user!.id;
    const todo = await this.todosService.updateTodo(
      userId,
      request.params.id,
      request.body
    );

    return reply.send(
      successResponse(todo, undefined, 'Todo updated successfully')
    );
  }

  async deleteTodo(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) {
    const userId = request.user!.id;
    await this.todosService.deleteTodo(userId, request.params.id);

    return reply.send(
      successResponse(null, undefined, 'Todo deleted successfully')
    );
  }

  async bulkOperations(
    request: FastifyRequest<{ Body: BulkOperationInput }>,
    reply: FastifyReply
  ) {
    const userId = request.user!.id;
    const result = await this.todosService.bulkOperations(userId, request.body);

    return reply.send(
      successResponse(
        result,
        undefined,
        `Bulk operation completed. ${result.affected} todos affected.`
      )
    );
  }
}
