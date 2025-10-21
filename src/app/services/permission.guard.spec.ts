import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from './auth.service';
import { PermissionClassGuard } from './permission-class.guard';
import { ROLE_PERMISSIONS } from './permissions.config';

class MockRouter {
  parseUrl(url: string) { return url as any; }
}

describe('permissionGuard', () => {
  let auth: AuthService;
  let guard: PermissionClassGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [AuthService, { provide: Router, useClass: MockRouter }] });
    auth = TestBed.inject(AuthService);
    auth.login('admin','pw'); // gives Admin + derived permissions
    guard = TestBed.inject(PermissionClassGuard);
  });

  it('allows navigation when all permissions present', () => {
  const snap = { data: { permissions: ['region.read','school.create'] } } as unknown as ActivatedRouteSnapshot;
    const result = guard.canActivate(snap);
    expect(result).toBeTrue();
  });

  it('blocks navigation when missing permission', () => {
  const snap = { data: { permissions: ['region.delete','roles.manage','nonexistent.permission' as any] } } as unknown as ActivatedRouteSnapshot;
    const result = guard.canActivate(snap);
    expect(result).toBe('/unauthorized' as any);
  });

  it('passes through when no permissions specified', () => {
  const snap = { data: {} } as unknown as ActivatedRouteSnapshot;
    const result = guard.canActivate(snap);
    expect(result).toBeTrue();
  });
});

describe('ROLE_PERMISSIONS mapping', () => {
  it('Admin contains region CRUD', () => {
    const perms = ROLE_PERMISSIONS['Admin'];
  (['region.read','region.create','region.update','region.delete'] as const).forEach(p => expect(perms).toContain(p));
  });
});

describe('PermissionClassGuard negative case (non-admin)', () => {
  let auth: AuthService;
  let guard: PermissionClassGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [AuthService, { provide: Router, useClass: MockRouter }] });
    auth = TestBed.inject(AuthService);
    guard = TestBed.inject(PermissionClassGuard);
  });

  it('blocks when user lacks permissions', () => {
    auth.logout();
    auth.login('viewer','pw'); // viewer gets Viewer role -> no mapped permissions
    const snap = { data: { permissions: ['school.create'] } } as unknown as ActivatedRouteSnapshot;
    const result = guard.canActivate(snap);
    expect(result).toBe('/unauthorized' as any);
  });
});
