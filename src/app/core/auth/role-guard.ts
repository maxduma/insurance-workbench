import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role, Session } from './session';

/**
 * Allows navigation only for the given mock roles. Others are redirected to
 * /forbidden, keeping the attempted URL so they can continue after switching role.
 */
export function roleGuard(...allowed: Role[]): CanActivateFn {
  return (_route, state) => {
    if (inject(Session).hasRole(...allowed)) return true;
    return inject(Router).createUrlTree(['/forbidden'], { queryParams: { from: state.url } });
  };
}
