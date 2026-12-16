import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { FastifyRequest } from 'fastify';
import type { AuthUser } from '../types/auth-user';

interface AccessTokenPayload {
  sub: string;
  role: AuthUser['role'];
  hospitalId: string | null;
}

// Verifies the bearer access token and attaches the principal to the request.
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<FastifyRequest & { user?: AuthUser }>();
    const header = request.headers['authorization'];
    if (!header || Array.isArray(header) || !header.startsWith('Bearer ')) {
      throw new UnauthorizedException('token_invalid');
    }
    const token = header.slice('Bearer '.length);
    try {
      const secret = this.config.get<string>('jwt.accessSecret');
      const payload = await this.jwt.verifyAsync<AccessTokenPayload>(token, { secret });
      request.user = { userId: payload.sub, role: payload.role, hospitalId: payload.hospitalId };
      return true;
    } catch {
      throw new UnauthorizedException('token_expired');
    }
  }
}
