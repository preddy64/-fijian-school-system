import { TestBed } from '@angular/core/testing';
import { provideRouter, ActivatedRouteSnapshot } from '@angular/router';
import { roleGuard } from './role.guard';
import { AuthService } from './auth.service';

function makeRoute(required: string[]): ActivatedRouteSnapshot {
  return {
    url: [],
    params: {},
    queryParams: {},
    fragment: null,
    data: { roles: required },
    outlet: 'primary',
    component: null as any,
    routeConfig: null as any,
    root: null as any,
    parent: null as any,
    firstChild: null as any,
    children: [],
    pathFromRoot: [] as any,
    paramMap: null as any,
    queryParamMap: null as any,
    toString: () => 'route'
  } as unknown as ActivatedRouteSnapshot;
}

describe('roleGuard', () => {
  let auth: AuthService;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])]
    }).compileComponents();
    auth = TestBed.inject(AuthService);
  });

  it('denies when missing role', () => {
    auth.login('user','pw'); // gives Viewer
  const result = TestBed.runInInjectionContext(() => roleGuard(makeRoute(['Admin']), {} as any));
    expect(result instanceof Object).toBeTrue();
    if (result && typeof result === 'object') {
      expect((result as any).toString()).toContain('/unauthorized');
    }
  });

  it('allows when roles satisfied', () => {
    auth.login('admin','pw'); // gives Admin
  const result = TestBed.runInInjectionContext(() => roleGuard(makeRoute(['Admin']), {} as any));
    expect(result).toBeTrue();
  });
});
