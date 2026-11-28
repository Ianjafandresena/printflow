import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { AuthService } from './auth.service.js';
import type { AuthenticatedUser } from './auth.types.js';

interface JwtPayload {
  sub: string;
  ver?: number;
}

interface RequestWithUser extends Request {
  cookies: Record<string, string | undefined>;
  user: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly auth: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = request.cookies?.auth_token;
    if (!token) {
      throw new UnauthorizedException('Connexion requise.');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Session invalide ou expirée.');
    }

    if (!payload.sub) {
      throw new UnauthorizedException('Session invalide.');
    }

    const user = await this.auth.getProfile(payload.sub, payload.ver ?? 0);
    request.user = {
      ...user,
    };
    return true;
  }
}
