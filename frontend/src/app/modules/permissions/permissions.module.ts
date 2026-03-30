import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { PermissionFormDialogComponent } from './components/permission-form-dialog.component';
import { PermissionsListComponent } from './components/permissions-list.component';
import { PermissionsRoutingModule } from './permissions-routing.module';

@NgModule({
  declarations: [PermissionsListComponent, PermissionFormDialogComponent],
  imports: [SharedModule, PermissionsRoutingModule],
})
export class PermissionsModule {}