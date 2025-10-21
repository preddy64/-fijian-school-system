import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from './auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  if (!auth.isAuthenticated()) {
    return inject(Router).parseUrl('/login');
  }
  const required: string[] = route.data?.['roles'] || [];
  if (!required.length) return true; // no specific role required
  const userRoles = auth.roles();
  const has = required.every(r => userRoles.includes(r));
  return has ? true : inject(Router).parseUrl('/unauthorized');
};
