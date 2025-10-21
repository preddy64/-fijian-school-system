import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RoleManagementComponent } from './role-management';
import { AuthService } from '../../services/auth.service';

describe('RoleManagementComponent', () => {
  let component: RoleManagementComponent;
  let fixture: ComponentFixture<RoleManagementComponent>;
  let auth: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoleManagementComponent],
      providers: [provideRouter([])]
    }).compileComponents();
    auth = TestBed.inject(AuthService);
    fixture = TestBed.createComponent(RoleManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('applies role changes', () => {
    auth.login('admin','pw'); // establish authenticated session with 'Admin' role
    fixture = TestBed.createComponent(RoleManagementComponent); // recreate component with new auth state
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(auth.roles()).toContain('Admin'); // verify admin has Admin role after login
    
    // Now toggle off Admin role
    component.toggle('Admin');
    expect(component.isSelected('Admin')).toBe(false);
    component.apply();
    expect(auth.roles()).not.toContain('Admin'); // verify Admin role was removed
  });
});
