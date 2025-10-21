import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService Token & Role Caching', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('sets token expiry on login', () => {
    service.login('testuser', 'password');
    expect(service.isAccessTokenExpired()).toBeFalse();
  });

  it('detects expired access token', () => {
    service.login('testuser', 'password');
    // Manually set expiry to past
    (service as any).accessTokenExpiry.set(Date.now() - 1000);
    expect(service.isAccessTokenExpired()).toBeTrue();
  });

  it('detects stale roles after TTL', () => {
    service.login('admin', 'password');
    expect(service.areRolesStale()).toBeFalse();
    // Manually expire roles
    (service as any).rolesExpiry.set(Date.now() - 1000);
    expect(service.areRolesStale()).toBeTrue();
  });

  it('should refresh token when needed', () => {
    service.login('admin', 'password');
    // Set token to expire within refresh margin
    const margin = (service as any).TOKEN_REFRESH_MARGIN;
    (service as any).accessTokenExpiry.set(Date.now() + margin - 1000);
    expect(service.shouldRefreshAccessToken()).toBeTrue();
  });

  it('updates role expiry when roles are set', async () => {
    service.login('admin', 'password');
    const before = (service as any).rolesExpiry();
    await new Promise(resolve => setTimeout(resolve, 10)); // ensure time passes
    service.setRoles(['Admin', 'Teacher']);
    const after = (service as any).rolesExpiry();
    expect(after).toBeGreaterThan(before);
  });

  it('clears session on logout including expiry', () => {
    service.login('admin', 'password');
    service.logout();
    expect((service as any).accessTokenExpiry()).toBeNull();
    expect((service as any).refreshTokenExpiry()).toBeNull();
    expect((service as any).rolesExpiry()).toBeNull();
  });

  it('persists and restores expiry timestamps', () => {
    service.login('admin', 'password');
    const expiry = (service as any).accessTokenExpiry();
    
    // Simulate app restart
    const service2 = new AuthService();
    expect((service2 as any).accessTokenExpiry()).toBe(expiry);
  });

  it('logs out if token expired on restore', () => {
    service.login('admin', 'password');
    // Expire token
    (service as any).accessTokenExpiry.set(Date.now() - 1000);
    (service as any).persist();
    
    // Simulate app restart - should clear session
    const service2 = new AuthService();
    expect(service2.isAuthenticated()).toBeFalse();
  });
});
