import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Permission } from '../../../models/permission.model';

@Component({
  selector: 'app-permission-form-dialog',
  standalone: false,
  templateUrl: './permission-form-dialog.component.html',
})
export class PermissionFormDialogComponent {
  readonly form;

  constructor(
    private readonly fb: FormBuilder,
    private readonly dialogRef: MatDialogRef<PermissionFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public readonly data: { permission?: Permission }
  ) {
    this.form = this.fb.group({
      name: [this.data?.permission?.name || '', [Validators.required]],
      description: [this.data?.permission?.description || '', [Validators.required]],
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.getRawValue());
  }
}