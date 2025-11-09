import { FastifyRequest, FastifyReply } from 'fastify';
import { Role } from '@prisma/client';
import { ForbiddenError, UnauthorizedError } from '../errors/custom-errors';

export function requireRoles(allowedRoles: Role[]) {
  return async function (request: FastifyRequest, _reply: FastifyReply) {
    try {
      await request.jwtVerify();
    } catch (error) {
      throw new UnauthorizedError('Invalid or missing token');
    }

    const user = request.user as { role: Role };

    if (!user || !allowedRoles.includes(user.role)) {
      throw new ForbiddenError(
        'You do not have permission to access this resource'
      );
    }
  };
}

export const requireAdmin = requireRoles([Role.ADMIN]);
