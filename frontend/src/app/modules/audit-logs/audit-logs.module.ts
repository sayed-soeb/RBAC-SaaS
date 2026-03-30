import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { AuditLogsRoutingModule } from './audit-logs-routing.module';
import { AuditLogsComponent } from './audit-logs.component';

@NgModule({
  declarations: [AuditLogsComponent],
  imports: [SharedModule, AuditLogsRoutingModule],
})
export class AuditLogsModule {}