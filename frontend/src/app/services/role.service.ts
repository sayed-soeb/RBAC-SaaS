import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '../models/api.model';
import { Role } from '../models/role.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class RoleService {
  constructor(
    private readonly http: HttpClient,
    private readonly api: ApiService
  ) {}

  list(page = 1, limit = 10, search = ''): Observable<PaginatedResponse<Role>> {
    return this.http.get<PaginatedResponse<Role>>(`${this.api.baseUrl}/roles`, {
      params: this.api.buildParams({ page, limit, search }),
    });
  }

  create(payload: Record<string, unknown>): Observable<Role> {
    return this.http.post<Role>(`${this.api.baseUrl}/roles`, payload);
  }

  update(id: string, payload: Record<string, unknown>): Observable<Role> {
    return this.http.put<Role>(`${this.api.baseUrl}/roles/${id}`, payload);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api.baseUrl}/roles/${id}`);
  }
}