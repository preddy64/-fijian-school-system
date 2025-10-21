import { BASIC_ROLE_MAPPING, DEFAULT_BASIC_ROLES } from './roles.mapping';
import { AuthService } from './auth.service';
import { TestBed } from '@angular/core/testing';

describe('Basic Role Mapping', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('assigns mapped roles for admin', () => {
    service.login('admin','pw');
    expect(service.roles()).toContain('Admin');
    expect(service.roles()).toContain('Teacher');
    expect(service.roles()).toContain('RegionOfficer');
  });

  it('falls back to default roles when user missing', () => {
    service.login('unknownUser','pw');
    expect(service.roles()).toEqual(DEFAULT_BASIC_ROLES);
  });

  it('refreshRolesFromBackend updates roles', async () => {
    service.login('teacher1','pw');
    expect(service.roles()).toContain('Teacher');
    // Simulate external mapping change
    (BASIC_ROLE_MAPPING as any)['teacher1'].push('Admin');
    await service.refreshRolesFromBackend();
    expect(service.roles()).toContain('Admin');
  });
});
