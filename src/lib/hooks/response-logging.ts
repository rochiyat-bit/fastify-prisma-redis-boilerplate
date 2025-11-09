import { FastifyRequest, FastifyReply } from 'fastify';

export async function responseLogging(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const responseTime = reply.getResponseTime();

  request.log.info({
    requestId: request.id,
    method: request.method,
    url: request.url,
    statusCode: reply.statusCode,
    responseTime: `${responseTime.toFixed(2)}ms`,
  });
}
