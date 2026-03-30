import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  standalone: false,
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent implements OnInit {
  readonly profileForm;

  readonly passwordForm;

  constructor(
    private readonly fb: FormBuilder,
    private readonly settingsService: SettingsService,
    private readonly authService: AuthService,
    private readonly notificationService: NotificationService
  ) {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  ngOnInit(): void {
    this.settingsService.getProfile().subscribe(profile => {
      this.profileForm.patchValue({ name: profile.name, email: profile.email });
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.settingsService
      .updateProfile(this.profileForm.getRawValue() as { name: string; email: string })
      .subscribe({
        next: user => {
          this.authService.updateCurrentUser(user);
          this.notificationService.success('Profile updated successfully');
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to update profile');
        },
      });
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.settingsService
      .changePassword(
        this.passwordForm.getRawValue() as { currentPassword: string; newPassword: string }
      )
      .subscribe({
        next: response => {
          this.notificationService.success(response.message);
          this.passwordForm.reset();
        },
        error: error => {
          this.notificationService.error(error.error?.message || 'Unable to update password');
        },
      });
  }
}