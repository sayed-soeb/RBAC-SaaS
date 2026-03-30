import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Role } from '../../../models/role.model';
import { User } from '../../../models/user.model';

export interface UserFormDialogData {
  user?: User;
  roles: Role[];
}

@Component({
  selector: 'app-user-form-dialog',
  standalone: false,
  templateUrl: './user-form-dialog.component.html',
})
export class UserFormDialogComponent {
  readonly form;

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<UserFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: UserFormDialogData
  ) {
    this.form = this.fb.group({
      name: [this.data.user?.name || '', [Validators.required]],
      email: [this.data.user?.email || '', [Validators.required, Validators.email]],
      password: ['', this.data.user ? [] : [Validators.required, Validators.minLength(8)]],
      role: [this.data.user?.role?._id || '', [Validators.required]],
      isActive: [this.data.user?.isActive ?? true],
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue() as Record<string, unknown>;
    if (!payload['password']) {
      delete payload['password'];
    }
    this.dialogRef.close(payload);
  }
}