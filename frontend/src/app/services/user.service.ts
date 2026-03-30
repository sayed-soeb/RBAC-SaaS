import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '../models/api.model';
import { User } from '../models/user.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(
    private readonly http: HttpClient,
    private readonly api: ApiService
  ) {}

  list(page = 1, limit = 10, search = ''): Observable<PaginatedResponse<User>> {
    return this.http.get<PaginatedResponse<User>>(`${this.api.baseUrl}/users`, {
      params: this.api.buildParams({ page, limit, search }),
    });
  }

  create(payload: Record<string, unknown>): Observable<User> {
    return this.http.post<User>(`${this.api.baseUrl}/users`, payload);
  }

  update(id: string, payload: Record<string, unknown>): Observable<User> {
    return this.http.put<User>(`${this.api.baseUrl}/users/${id}`, payload);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api.baseUrl}/users/${id}`);
  }
}