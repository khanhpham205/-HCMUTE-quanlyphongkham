import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { Role } from './roles.enum';

export interface AuthenticatedUser {
    sub: string;
    role: Role;
}

export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context
            .switchToHttp()
            .getRequest<AuthenticatedRequest>();
        const authorization = request.headers.authorization;
        const [type, token] = authorization?.split(' ') ?? [];

        if (type !== 'Bearer' || !token) {
            throw new UnauthorizedException('Yêu cầu Bearer token');
        }

        try {
            request.user =
                await this.jwtService.verifyAsync<AuthenticatedUser>(token);
            if (
                !request.user.sub ||
                !Object.values(Role).includes(request.user.role)
            ) {
                throw new UnauthorizedException('Token không hợp lệ');
            }
            return true;
        } catch {
            throw new UnauthorizedException(
                'Token không hợp lệ hoặc đã hết hạn',
            );
        }
    }
}
