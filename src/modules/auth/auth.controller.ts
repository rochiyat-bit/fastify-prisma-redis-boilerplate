import { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from './auth.service';
import { successResponse } from '../../lib/utils/response';

export class AuthController {
  constructor(private authService: AuthService) {}

  async register(
    request: FastifyRequest<{
      Body: { email: string; password: string; name?: string };
    }>,
    reply: FastifyReply
  ) {
    const result = await this.authService.register(request.body);

    return reply.status(201).send(
      successResponse(
        {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
        undefined,
        'User registered successfully'
      )
    );
  }

  async login(
    request: FastifyRequest<{
      Body: { email: string; password: string };
    }>,
    reply: FastifyReply
  ) {
    const result = await this.authService.login(request.body);

    return reply.send(successResponse(result, undefined, 'Login successful'));
  }

  async refreshToken(
    request: FastifyRequest<{
      Body: { refreshToken: string };
    }>,
    reply: FastifyReply
  ) {
    const result = await this.authService.refreshToken(
      request.body.refreshToken
    );

    return reply.send(
      successResponse(result, undefined, 'Token refreshed successfully')
    );
  }

  async getMe(request: FastifyRequest, reply: FastifyReply) {
    const userId = request.user!.id;
    const user = await this.authService.getMe(userId);

    return reply.send(successResponse(user));
  }

  async logout(request: FastifyRequest, reply: FastifyReply) {
    const userId = request.user!.id;
    await this.authService.logout(userId);

    return reply.send(successResponse(null, undefined, 'Logout successful'));
  }
}
