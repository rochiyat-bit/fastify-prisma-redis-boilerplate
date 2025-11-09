import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from './custom-errors';

interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
    statusCode: number;
  };
}

export async function errorHandler(
  error: FastifyError | AppError | Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Log error
  request.log.error({
    err: error,
    requestId: request.id,
    url: request.url,
    method: request.method,
  });

  // Handle custom AppError
  if (error instanceof AppError) {
    const response: ErrorResponse = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        statusCode: error.statusCode,
      },
    };
    return reply.status(error.statusCode).send(response);
  }

  // Handle Fastify validation errors
  if ('validation' in error && error.validation) {
    const response: ErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: error.validation,
        statusCode: 400,
      },
    };
    return reply.status(400).send(response);
  }

  // Handle Fastify errors
  if ('statusCode' in error && error.statusCode) {
    const response: ErrorResponse = {
      success: false,
      error: {
        code: error.code || 'FASTIFY_ERROR',
        message: error.message,
        statusCode: error.statusCode,
      },
    };
    return reply.status(error.statusCode).send(response);
  }

  // Handle unknown errors
  const response: ErrorResponse = {
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        process.env.NODE_ENV === 'production'
          ? 'Internal server error'
          : error.message,
      statusCode: 500,
    },
  };

  return reply.status(500).send(response);
}
