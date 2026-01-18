import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

/**
 * Guard for destructive operations.
 * Requires X-Confirm: true header to proceed.
 */
@Injectable()
export class ConfirmGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const confirmHeader = request.headers['x-confirm'];

    if (confirmHeader !== 'true') {
      throw new ForbiddenException(
        'Destructive operation requires X-Confirm: true header'
      );
    }

    return true;
  }
}
