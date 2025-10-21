import { Component, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { oauthConfig } from '../../services/auth.config';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  dropdownOpen = false;
  constructor(public auth: AuthService) {}
  oauthEnabled = oauthConfig !== null;

  toggleMenu(event: MouseEvent) {
    const li = (event.currentTarget as HTMLElement).closest('li.has-dropdown');
    if (!li) return;
    this.dropdownOpen = !this.dropdownOpen;
    li.setAttribute('aria-expanded', this.dropdownOpen ? 'true' : 'false');
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(ev: MouseEvent) {
    const path = ev.composedPath ? ev.composedPath() : [];
    const inside = path.some(el => (el as HTMLElement)?.classList?.contains('has-dropdown'));
    if (!inside && this.dropdownOpen) {
      this.dropdownOpen = false;
      const triggers = document.querySelectorAll('li.has-dropdown[aria-expanded="true"]');
      triggers.forEach(t => t.setAttribute('aria-expanded','false'));
    }
  }

  onMenuKeydown(event: KeyboardEvent) {
    const target = event.currentTarget as HTMLElement;
    switch (event.key) {
      case 'Enter':
      case ' ': // Space
      case 'ArrowDown':
        event.preventDefault();
        this.dropdownOpen = true;
        target.setAttribute('aria-expanded', 'true');
        // focus first menu item
        setTimeout(() => {
          const first = target.querySelector('.dropdown a') as HTMLElement;
          first?.focus();
        });
        break;
      case 'Escape':
      case 'ArrowUp':
        this.dropdownOpen = false;
        target.setAttribute('aria-expanded', 'false');
        (target as HTMLElement).focus();
        break;
    }
  }

  logout() {
    this.auth.logout();
  }
}
