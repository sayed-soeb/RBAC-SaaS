import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '../models/api.model';
import { Permission } from '../models/permission.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  constructor(
    private readonly http: HttpClient,
    private readonly api: ApiService
  ) {}

  list(page = 1, limit = 100, search = ''): Observable<PaginatedResponse<Permission>> {
    return this.http.get<PaginatedResponse<Permission>>(`${this.api.baseUrl}/permissions`, {
      params: this.api.buildParams({ page, limit, search }),
    });
  }

  create(payload: Record<string, unknown>): Observable<Permission> {
    return this.http.post<Permission>(`${this.api.baseUrl}/permissions`, payload);
  }

  update(id: string, payload: Record<string, unknown>): Observable<Permission> {
    return this.http.put<Permission>(`${this.api.baseUrl}/permissions/${id}`, payload);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.api.baseUrl}/permissions/${id}`);
  }
}