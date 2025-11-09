import { FastifyRequest, FastifyReply } from 'fastify';
import { randomUUID } from 'crypto';

export async function requestLogging(
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Add request ID if not present
  if (!request.id) {
    request.id = randomUUID();
  }

  // Add request ID to response headers
  reply.header('X-Request-Id', request.id);

  // Log request
  request.log.info({
    requestId: request.id,
    method: request.method,
    url: request.url,
    ip: request.ip,
    userAgent: request.headers['user-agent'],
  });
}
