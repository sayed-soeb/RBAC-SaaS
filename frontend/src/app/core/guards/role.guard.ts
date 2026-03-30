import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(
    private readonly authService: AuthService,
    private readonly router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const requiredPermissions = route.data['permissions'] as string[] | undefined;

    if (!requiredPermissions?.length || this.authService.hasAnyPermission(requiredPermissions)) {
      return true;
    }

    return this.router.createUrlTree(['/dashboard']);
  }
}