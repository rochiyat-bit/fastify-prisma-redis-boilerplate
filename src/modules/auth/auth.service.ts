import { FastifyInstance } from 'fastify';
import { hashPassword, comparePassword } from '../../lib/utils/password';
import {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from '../../lib/errors/custom-errors';

export interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export class AuthService {
  constructor(private fastify: FastifyInstance) {}

  async register(input: RegisterInput) {
    // Check if user already exists
    const existingUser = await this.fastify.prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await hashPassword(input.password);

    // Create user
    const user = await this.fastify.prisma.user.create({
      data: {
        email: input.email,
        password: hashedPassword,
        name: input.name,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Generate tokens
    const accessToken = this.fastify.jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = this.fastify.jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      { expiresIn: this.fastify.config.jwt.refreshExpiresIn }
    );

    // Store refresh token in Redis
    await this.fastify.cache.set(
      `refresh_token:${user.id}`,
      refreshToken,
      30 * 24 * 60 * 60 // 30 days in seconds
    );

    return { user, accessToken, refreshToken };
  }

  async login(input: LoginInput) {
    // Find user
    const user = await this.fastify.prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is soft deleted
    if (user.deletedAt) {
      throw new UnauthorizedError('Account has been deactivated');
    }

    // Verify password
    const isPasswordValid = await comparePassword(
      input.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Generate tokens
    const accessToken = this.fastify.jwt.sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = this.fastify.jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      { expiresIn: this.fastify.config.jwt.refreshExpiresIn }
    );

    // Store refresh token in Redis
    await this.fastify.cache.set(
      `refresh_token:${user.id}`,
      refreshToken,
      30 * 24 * 60 * 60
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      // Verify refresh token
      const decoded = this.fastify.jwt.verify(refreshToken) as {
        id: string;
        email: string;
        role: string;
      };

      // Check if refresh token exists in Redis
      const storedToken = await this.fastify.cache.get<string>(
        `refresh_token:${decoded.id}`
      );

      if (!storedToken || storedToken !== refreshToken) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      // Generate new tokens
      const newAccessToken = this.fastify.jwt.sign({
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      });

      const newRefreshToken = this.fastify.jwt.sign(
        { id: decoded.id, email: decoded.email, role: decoded.role },
        { expiresIn: this.fastify.config.jwt.refreshExpiresIn }
      );

      // Update refresh token in Redis
      await this.fastify.cache.set(
        `refresh_token:${decoded.id}`,
        newRefreshToken,
        30 * 24 * 60 * 60
      );

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  async getMe(userId: string) {
    const user = await this.fastify.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User');
    }

    return user;
  }

  async logout(userId: string) {
    // Remove refresh token from Redis
    await this.fastify.cache.del(`refresh_token:${userId}`);
  }
}
