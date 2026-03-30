import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  constructor(
    private readonly http: HttpClient,
    private readonly api: ApiService
  ) {}

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.api.baseUrl}/settings/profile`);
  }

  updateProfile(payload: { name: string; email: string }): Observable<User> {
    return this.http.put<User>(`${this.api.baseUrl}/settings/profile`, payload);
  }

  changePassword(payload: { currentPassword: string; newPassword: string }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.api.baseUrl}/settings/password`, payload);
  }
}