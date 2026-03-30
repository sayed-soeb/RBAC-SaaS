import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { AppShellComponent } from './shared/components/app-shell.component';

const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./modules/auth/auth.module').then(module => module.AuthModule),
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        canActivate: [RoleGuard],
        data: { permissions: ['dashboard:view'] },
        loadChildren: () =>
          import('./modules/dashboard/dashboard.module').then(module => module.DashboardModule),
      },
      {
        path: 'users',
        canActivate: [RoleGuard],
        data: { permissions: ['user:view'] },
        loadChildren: () => import('./modules/users/users.module').then(module => module.UsersModule),
      },
      {
        path: 'roles',
        canActivate: [RoleGuard],
        data: { permissions: ['role:view'] },
        loadChildren: () => import('./modules/roles/roles.module').then(module => module.RolesModule),
      },
      {
        path: 'permissions',
        canActivate: [RoleGuard],
        data: { permissions: ['permission:view'] },
        loadChildren: () =>
          import('./modules/permissions/permissions.module').then(module => module.PermissionsModule),
      },
      {
        path: 'audit-logs',
        canActivate: [RoleGuard],
        data: { permissions: ['audit:view'] },
        loadChildren: () =>
          import('./modules/audit-logs/audit-logs.module').then(module => module.AuditLogsModule),
      },
      {
        path: 'settings',
        canActivate: [RoleGuard],
        data: { permissions: ['settings:view'] },
        loadChildren: () =>
          import('./modules/settings/settings.module').then(module => module.SettingsModule),
      },
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}