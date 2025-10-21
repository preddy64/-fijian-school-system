import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `<section class="unauth"><h1>Access Denied</h1><p>You do not have permission to view this page.</p><a routerLink="/">Return Home</a></section>`,
  styles: [`
    .unauth { max-width:520px;margin:2rem auto;padding:1.5rem;background:#fff;border-radius:8px;box-shadow:0 2px 6px rgba(0,0,0,.1); }
    h1 { margin-top:0; color:#b00020; }
    a { display:inline-block; margin-top:1rem; }
  `]
})
export class UnauthorizedComponent {}
