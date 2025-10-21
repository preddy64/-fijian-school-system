import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  username = signal('');
  password = signal('');
  error = signal<string | null>(null);
  busy = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  async submit() {
    this.error.set(null);
    this.busy.set(true);
    const ok = this.auth.login(this.username(), this.password());
    this.busy.set(false);
    if (ok) {
      // Direct login successful (no MFA)
      this.router.navigateByUrl('/');
    } else if (this.auth.mfaRequired()) {
      // MFA required, redirect to MFA verification page
      sessionStorage.setItem('mfa_return_url', '/');
      this.router.navigateByUrl('/mfa-verify');
    } else {
      this.error.set('Invalid credentials');
    }
  }
}
