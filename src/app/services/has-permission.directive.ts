import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Permission } from './permissions.config';

@Directive({
  selector: '[hasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private auth = inject(AuthService);
  private vcr = inject(ViewContainerRef);
  private tpl = inject(TemplateRef<any>);
  private required: Permission | null = null;

  @Input('hasPermission') set permission(value: Permission) {
    this.required = value;
    this.update();
  }

  constructor() {
    effect(() => {
      // react to permission changes
      this.update();
    });
  }

  private update() {
    if (!this.required) return;
    const has = this.auth.hasPermission(this.required);
    this.vcr.clear();
    if (has) {
      this.vcr.createEmbeddedView(this.tpl);
    }
  }
}
