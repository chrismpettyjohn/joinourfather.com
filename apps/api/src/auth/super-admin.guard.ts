import { UserEntity } from '@ourfather/database';
import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

/**
 * Restricts an endpoint to global admins (users flagged `is_super_admin`).
 * Unauthenticated callers get a 401; authenticated non-admins get a 403.
 */
@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: UserEntity | undefined = request.user;

    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }
    if (!user.isSuperAdmin) {
      throw new ForbiddenException('Global admin access required');
    }
    return true;
  }
}
