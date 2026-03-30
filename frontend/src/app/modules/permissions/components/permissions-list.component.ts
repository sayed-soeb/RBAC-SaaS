import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Permission } from '../../../models/permission.model';
import { NotificationService } from '../../../services/notification.service';
import { PermissionService } from '../../../services/permission.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';
import { PermissionFormDialogComponent } from './permission-form-dialog.component';

@Component({
  selector: 'app-permissions-list',
  standalone: false,
  templateUrl: './permissions-list.component.html',
  styleUrl: './permissions-list.component.scss',
})
export class PermissionsListComponent implements OnInit {
  readonly searchControl = new FormControl('', { nonNullable: true });
  permissions: Permission[] = [];

  constructor(
    private readonly permissionService: PermissionService,
    private readonly dialog: MatDialog,
    private readonly notificationService: NotificationService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadPermissions();
    this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
      this.loadPermissions();
    });
  }

  get canCreate(): boolean {
    return this.authService.hasPermission('permission:create');
  }

  get canEdit(): boolean {
    return this.authService.hasPermission('permission:edit');
  }

  get canDelete(): boolean {
    return this.authService.hasPermission('permission:delete');
  }

  openDialog(permission?: Permission): void {
    const dialogRef = this.dialog.open(PermissionFormDialogComponent, {
      width: '640px',
      data: { permission },
    });

    dialogRef.afterClosed().subscribe(payload => {
      if (!payload) {
        return;
      }

      const request$ = permission
        ? this.permissionService.update(permission._id, payload)
        : this.permissionService.create(payload);

      request$.subscribe({
        next: () => {
          this.notificationService.success(`Permission ${permission ? 'updated' : 'created'} successfully`);
          this.loadPermissions();
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to save permission');
        },
      });
    });
  }

  deletePermission(permission: Permission): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete permission',
        message: `Delete ${permission.name}?`,
        confirmLabel: 'Delete',
      },
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (!confirmed) {
        return;
      }

      this.permissionService.delete(permission._id).subscribe({
        next: () => {
          this.notificationService.success('Permission deleted successfully');
          this.loadPermissions();
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to delete permission');
        },
      });
    });
  }

  private loadPermissions(): void {
    this.permissionService.list(1, 100, this.searchControl.value).subscribe(response => {
      this.permissions = response.data;
    });
  }
}