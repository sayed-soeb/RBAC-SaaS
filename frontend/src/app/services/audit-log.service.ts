import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PaginatedResponse } from '../models/api.model';
import { AuditLog } from '../models/audit-log.model';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuditLogService {
  constructor(
    private readonly http: HttpClient,
    private readonly api: ApiService
  ) {}

  list(page = 1, limit = 10, search = ''): Observable<PaginatedResponse<AuditLog>> {
    return this.http.get<PaginatedResponse<AuditLog>>(`${this.api.baseUrl}/audit-logs`, {
      params: this.api.buildParams({ page, limit, search }),
    });
  }
}