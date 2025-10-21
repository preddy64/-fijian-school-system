import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  let auth: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])]
    }).compileComponents();
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  it('redirects when unauthenticated', () => {
    auth.logout();
    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    expect(result instanceof Object).toBeTrue();
    if (result && typeof result === 'object') {
      expect((result as any).toString()).toContain('/login');
    }
  });

  it('allows navigation when authenticated', () => {
    auth.login('tester','pw');
    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    expect(result).toBeTrue();
  });
});
