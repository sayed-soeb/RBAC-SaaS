import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Permission } from '../../../models/permission.model';
import { Role } from '../../../models/role.model';

export interface RoleFormDialogData {
  role?: Role;
  permissions: Permission[];
}

@Component({
  selector: 'app-role-form-dialog',
  standalone: false,
  templateUrl: './role-form-dialog.component.html',
  styleUrl: './role-form-dialog.component.scss',
})
export class RoleFormDialogComponent {
  readonly form;

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<RoleFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: RoleFormDialogData
  ) {
    this.form = this.fb.group({
      name: [this.data.role?.name || '', [Validators.required]],
      description: [this.data.role?.description || ''],
      permissions: [this.data.role?.permissions.map(permission => permission._id) || [], [Validators.required]],
    });
  }

  togglePermission(permissionId: string, checked: boolean): void {
    const selectedPermissions = [...(this.form.value.permissions || [])];
    const nextPermissions = checked
      ? [...selectedPermissions, permissionId]
      : selectedPermissions.filter(item => item !== permissionId);
    this.form.patchValue({ permissions: nextPermissions });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.getRawValue());
  }
}