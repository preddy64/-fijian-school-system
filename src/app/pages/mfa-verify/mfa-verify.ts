import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-mfa-verify',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mfa-verify.html',
  styleUrl: './mfa-verify.scss'
})
export class MfaVerifyComponent {
  mfaCode = signal('');
  error = signal<string | null>(null);
  busy = signal(false);
  resendBusy = signal(false);
  resendSuccess = signal(false);

  constructor(private auth: AuthService, private router: Router) {
    // If no MFA challenge pending, redirect to login
    if (!this.auth.mfaRequired()) {
      this.router.navigateByUrl('/login');
    }
  }

  async submit() {
    this.error.set(null);
    this.busy.set(true);
    const code = this.mfaCode().trim();
    
    if (!code) {
      this.error.set('Please enter the verification code');
      this.busy.set(false);
      return;
    }

    try {
      const success = await this.auth.verifyMfa(code);
      this.busy.set(false);
      
      if (success) {
        // MFA verified, redirect to intended destination or home
        const returnUrl = sessionStorage.getItem('mfa_return_url') || '/';
        sessionStorage.removeItem('mfa_return_url');
        this.router.navigateByUrl(returnUrl);
      } else {
        this.error.set('Invalid verification code. Please try again.');
        this.mfaCode.set('');
      }
    } catch (err) {
      this.busy.set(false);
      this.error.set('Verification failed. Please try again.');
      this.mfaCode.set('');
    }
  }

  async resendCode() {
    this.resendBusy.set(true);
    this.resendSuccess.set(false);
    this.error.set(null);
    
    try {
      const success = await this.auth.resendMfaCode();
      this.resendBusy.set(false);
      
      if (success) {
        this.resendSuccess.set(true);
        setTimeout(() => this.resendSuccess.set(false), 5000);
      } else {
        this.error.set('Failed to resend code. Please try again.');
      }
    } catch (err) {
      this.resendBusy.set(false);
      this.error.set('Failed to resend code. Please try again.');
    }
  }

  cancel() {
    this.auth.cancelMfa();
    this.router.navigateByUrl('/login');
  }
}
