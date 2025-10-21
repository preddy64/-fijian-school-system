import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

const ALL_ROLES = ['Admin','Teacher','Viewer'];

@Component({
  selector: 'app-role-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './role-management.html',
  styleUrl: './role-management.scss'
})
export class RoleManagementComponent {
  available = ALL_ROLES;
  selection = new Set<string>();
  currentRoles = computed(() => this.auth.roles());
  status: string | null = null;

  constructor(private auth: AuthService) {
    this.auth.roles().forEach(r => this.selection.add(r));
  }

  toggle(role: string) {
    if (this.selection.has(role)) this.selection.delete(role); else this.selection.add(role);
  }

  isSelected(role: string) { return this.selection.has(role); }

  apply() {
    this.auth.setRoles(Array.from(this.selection));
    this.status = 'Roles updated';
    setTimeout(()=> this.status = null, 2500);
  }
}
