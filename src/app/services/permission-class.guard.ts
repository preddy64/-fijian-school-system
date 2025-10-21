import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { AuthService } from './auth.service';
import { Permission } from './permissions.config';

@Injectable({ providedIn: 'root' })
export class PermissionClassGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const required: Permission[] = (route.data?.['permissions'] || []) as Permission[];
    if (!required.length) return true;
    if (!this.auth.isAuthenticated()) return this.router.parseUrl('/login');
    const perms = this.auth.permissions();
    const ok = required.every(p => perms.includes(p));
    return ok ? true : this.router.parseUrl('/unauthorized');
  }
}
