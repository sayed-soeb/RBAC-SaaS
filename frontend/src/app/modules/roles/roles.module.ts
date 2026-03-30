import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { RoleFormDialogComponent } from './components/role-form-dialog.component';
import { RolesListComponent } from './components/roles-list.component';
import { RolesRoutingModule } from './roles-routing.module';

@NgModule({
  declarations: [RolesListComponent, RoleFormDialogComponent],
  imports: [SharedModule, RolesRoutingModule],
})
export class RolesModule {}