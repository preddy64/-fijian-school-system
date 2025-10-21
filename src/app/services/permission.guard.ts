import { inject } from '@angular/core';
import { CanActivateFn, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { Permission } from './permissions.config';

// Functional guard enforcing granular permissions defined in route data.permissions
export const permissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot): boolean | UrlTree => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const required: Permission[] = route.data?.['permissions'] || [];
  if (!required.length) return true; // nothing to enforce
  if (!auth.isAuthenticated()) return router.parseUrl('/login');
  const userPerms = auth.permissions();
  const ok = required.every(p => userPerms.includes(p));
  return ok ? true : router.parseUrl('/unauthorized');
};
