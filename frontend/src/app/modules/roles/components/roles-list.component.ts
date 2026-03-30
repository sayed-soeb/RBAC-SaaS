import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Permission } from '../../../models/permission.model';
import { Role } from '../../../models/role.model';
import { NotificationService } from '../../../services/notification.service';
import { PermissionService } from '../../../services/permission.service';
import { RoleService } from '../../../services/role.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';
import { RoleFormDialogComponent } from './role-form-dialog.component';

@Component({
  selector: 'app-roles-list',
  standalone: false,
  templateUrl: './roles-list.component.html',
  styleUrl: './roles-list.component.scss',
})
export class RolesListComponent implements OnInit {
  readonly searchControl = new FormControl('', { nonNullable: true });
  roles: Role[] = [];
  permissions: Permission[] = [];

  constructor(
    private readonly roleService: RoleService,
    private readonly permissionService: PermissionService,
    private readonly dialog: MatDialog,
    private readonly notificationService: NotificationService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadRoles();
    this.permissionService.list().subscribe(response => {
      this.permissions = response.data;
    });
    this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
      this.loadRoles();
    });
  }

  get canCreate(): boolean {
    return this.authService.hasPermission('role:create');
  }

  get canEdit(): boolean {
    return this.authService.hasPermission('role:edit');
  }

  get canDelete(): boolean {
    return this.authService.hasPermission('role:delete');
  }

  openDialog(role?: Role): void {
    const dialogRef = this.dialog.open(RoleFormDialogComponent, {
      width: '760px',
      data: { role, permissions: this.permissions },
    });

    dialogRef.afterClosed().subscribe(payload => {
      if (!payload) {
        return;
      }

      const request$ = role ? this.roleService.update(role._id, payload) : this.roleService.create(payload);
      request$.subscribe({
        next: () => {
          this.notificationService.success(`Role ${role ? 'updated' : 'created'} successfully`);
          this.loadRoles();
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to save role');
        },
      });
    });
  }

  deleteRole(role: Role): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete role',
        message: `Delete ${role.name}? Users assigned to it must be removed first.`,
        confirmLabel: 'Delete',
      },
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (!confirmed) {
        return;
      }

      this.roleService.delete(role._id).subscribe({
        next: () => {
          this.notificationService.success('Role deleted successfully');
          this.loadRoles();
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to delete role');
        },
      });
    });
  }

  private loadRoles(): void {
    this.roleService.list(1, 100, this.searchControl.value).subscribe(response => {
      this.roles = response.data;
    });
  }
}