import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../models/role.model';
import { User } from '../../../models/user.model';
import { NotificationService } from '../../../services/notification.service';
import { RoleService } from '../../../services/role.service';
import { UserService } from '../../../services/user.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog.component';
import { UserFormDialogComponent } from './user-form-dialog.component';

@Component({
  selector: 'app-users-list',
  standalone: false,
  templateUrl: './users-list.component.html',
})
export class UsersListComponent implements OnInit {
  displayedColumns = ['name', 'email', 'role', 'status', 'lastLoginAt', 'actions'];
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly dataSource = new MatTableDataSource<User>([]);
  roles: Role[] = [];
  pageIndex = 0;
  pageSize = 10;
  total = 0;

  @ViewChild(MatSort) sort?: MatSort;
  @ViewChild(MatPaginator) paginator?: MatPaginator;

  constructor(
    private readonly userService: UserService,
    private readonly roleService: RoleService,
    private readonly dialog: MatDialog,
    private readonly notificationService: NotificationService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadRoles();
    this.loadUsers();
    this.searchControl.valueChanges.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
      this.pageIndex = 0;
      this.loadUsers();
    });
  }

  get canCreate(): boolean {
    return this.authService.hasPermission('user:create');
  }

  get canEdit(): boolean {
    return this.authService.hasPermission('user:edit');
  }

  get canDelete(): boolean {
    return this.authService.hasPermission('user:delete');
  }

  loadUsers(event?: PageEvent): void {
    if (event) {
      this.pageIndex = event.pageIndex;
      this.pageSize = event.pageSize;
    }

    this.userService.list(this.pageIndex + 1, this.pageSize, this.searchControl.value).subscribe(response => {
      this.dataSource.data = response.data;
      this.dataSource.sort = this.sort || null;
      this.total = response.pagination.total;
    });
  }

  openDialog(user?: User): void {
    const dialogRef = this.dialog.open(UserFormDialogComponent, {
      width: '720px',
      data: { user, roles: this.roles },
    });

    dialogRef.afterClosed().subscribe(payload => {
      if (!payload) {
        return;
      }

      const request$ = user
        ? this.userService.update(user._id, payload)
        : this.userService.create(payload);

      request$.subscribe({
        next: () => {
          this.notificationService.success(`User ${user ? 'updated' : 'created'} successfully`);
          this.loadUsers();
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to save user');
        },
      });
    });
  }

  deleteUser(user: User): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete user',
        message: `Delete ${user.name}? This action cannot be undone.`,
        confirmLabel: 'Delete',
      },
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (!confirmed) {
        return;
      }

      this.userService.delete(user._id).subscribe({
        next: () => {
          this.notificationService.success('User deleted successfully');
          this.loadUsers();
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to delete user');
        },
      });
    });
  }

  private loadRoles(): void {
    this.roleService.list(1, 100).subscribe(response => {
      this.roles = response.data;
    });
  }
}