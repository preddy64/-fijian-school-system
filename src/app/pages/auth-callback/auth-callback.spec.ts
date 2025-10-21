import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthCallbackComponent } from './auth-callback';
import { AuthService } from '../../services/auth.service';

describe('AuthCallbackComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthCallbackComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AuthCallbackComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
