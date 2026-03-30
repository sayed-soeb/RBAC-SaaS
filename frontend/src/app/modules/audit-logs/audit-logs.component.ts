import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AuditLog } from '../../models/audit-log.model';
import { AuditLogService } from '../../services/audit-log.service';

@Component({
  selector: 'app-audit-logs',
  standalone: false,
  templateUrl: './audit-logs.component.html',
  styleUrl: './audit-logs.component.scss',
})
export class AuditLogsComponent implements OnInit {
  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly dataSource = new MatTableDataSource<AuditLog>([]);
  readonly displayedColumns = ['timestamp', 'actor', 'action', 'entity', 'ipAddress'];
  pageIndex = 0;
  pageSize = 10;
  total = 0;

  constructor(private readonly auditLogService: AuditLogService) {}

  ngOnInit(): void {
    this.loadLogs();
    this.searchControl.valueChanges.pipe(debounceTime(250), distinctUntilChanged()).subscribe(() => {
      this.pageIndex = 0;
      this.loadLogs();
    });
  }

  loadLogs(event?: PageEvent): void {
    if (event) {
      this.pageIndex = event.pageIndex;
      this.pageSize = event.pageSize;
    }

    this.auditLogService
      .list(this.pageIndex + 1, this.pageSize, this.searchControl.value)
      .subscribe(response => {
        this.dataSource.data = response.data;
        this.total = response.pagination.total;
      });
  }
}