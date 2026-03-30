import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { LayoutService } from '../../core/services/layout.service';

@Component({
  selector: 'app-topbar',
  standalone: false,
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
})
export class TopbarComponent {
  readonly currentUser$;
  readonly darkMode$;

  constructor(
    private readonly authService: AuthService,
    private readonly layoutService: LayoutService,
    private readonly router: Router
  ) {
    this.currentUser$ = this.authService.currentUser$;
    this.darkMode$ = this.layoutService.darkMode$;
  }

  toggleSidebar(): void {
    this.layoutService.toggleSidebar();
  }

  toggleTheme(): void {
    this.layoutService.toggleTheme();
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/auth/login']);
    });
  }
}