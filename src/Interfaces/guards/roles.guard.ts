import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { Roles } from 'src/Commons/decorators/roles.decorator';
import { RequestWithUser, User } from 'src/Commons/interface/auth';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const requiredRoles = this.reflector.get(Roles, context.getHandler());
    if (!requiredRoles) return true;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user: User | undefined = request.user;
    if (!user) throw new UnauthorizedException();

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) throw new ForbiddenException('Akses ditolak');

    return true;
  }
}
