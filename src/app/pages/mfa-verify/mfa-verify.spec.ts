import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MfaVerifyComponent } from './mfa-verify';
import { AuthService } from '../../services/auth.service';
import { signal } from '@angular/core';

describe('MfaVerifyComponent', () => {
  let component: MfaVerifyComponent;
  let fixture: ComponentFixture<MfaVerifyComponent>;
  let mockAuthService: Partial<AuthService>;
  let mockRouter: jasmine.SpyObj<Router>;
  let mfaRequiredSignal: ReturnType<typeof signal<boolean>>;

  beforeEach(async () => {
    mfaRequiredSignal = signal(true);
    
    mockAuthService = {
      verifyMfa: jasmine.createSpy('verifyMfa'),
      resendMfaCode: jasmine.createSpy('resendMfaCode'),
      cancelMfa: jasmine.createSpy('cancelMfa'),
      mfaRequired: mfaRequiredSignal
    };
    
    mockRouter = jasmine.createSpyObj('Router', ['navigateByUrl']);

    await TestBed.configureTestingModule({
      imports: [MfaVerifyComponent],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MfaVerifyComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should redirect to login if no MFA required', () => {
    mfaRequiredSignal.set(false);
    mockRouter.navigateByUrl.calls.reset();
    fixture = TestBed.createComponent(MfaVerifyComponent);
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('should verify MFA code successfully', async () => {
    const verifySpy = mockAuthService.verifyMfa as jasmine.Spy;
    verifySpy.and.returnValue(Promise.resolve(true));
    component.mfaCode.set('123456');
    
    await component.submit();
    
    expect(verifySpy).toHaveBeenCalledWith('123456');
    expect(mockRouter.navigateByUrl).toHaveBeenCalled();
    expect(component.error()).toBeNull();
  });

  it('should show error on invalid MFA code', async () => {
    const verifySpy = mockAuthService.verifyMfa as jasmine.Spy;
    verifySpy.and.returnValue(Promise.resolve(false));
    component.mfaCode.set('000000');
    
    await component.submit();
    
    expect(component.error()).toBe('Invalid verification code. Please try again.');
    expect(component.mfaCode()).toBe('');
  });

  it('should resend MFA code', async () => {
    const resendSpy = mockAuthService.resendMfaCode as jasmine.Spy;
    resendSpy.and.returnValue(Promise.resolve(true));
    
    await component.resendCode();
    
    expect(resendSpy).toHaveBeenCalled();
    expect(component.resendSuccess()).toBe(true);
  });

  it('should cancel MFA and return to login', () => {
    component.cancel();
    
    expect(mockAuthService.cancelMfa).toHaveBeenCalled();
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/login');
  });
});
