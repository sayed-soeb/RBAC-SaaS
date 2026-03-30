import { Component } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { LayoutService } from '../../core/services/layout.service';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  permission: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  readonly collapsed$;
  readonly menuItems: Observable<MenuItem[]>;

  constructor(
    private readonly authService: AuthService,
    private readonly layoutService: LayoutService
  ) {
    this.collapsed$ = this.layoutService.collapsed$;
    this.menuItems = this.authService.currentUser$.pipe(
      map(() =>
        [
          { label: 'Dashboard', icon: 'dashboard', route: '/dashboard', permission: 'dashboard:view' },
          { label: 'Users', icon: 'group', route: '/users', permission: 'user:view' },
          { label: 'Roles', icon: 'verified_user', route: '/roles', permission: 'role:view' },
          { label: 'Permissions', icon: 'vpn_key', route: '/permissions', permission: 'permission:view' },
          { label: 'Audit Logs', icon: 'history', route: '/audit-logs', permission: 'audit:view' },
          { label: 'Settings', icon: 'settings', route: '/settings', permission: 'settings:view' },
        ].filter(item => this.authService.hasPermission(item.permission))
      )
    );
  }
}