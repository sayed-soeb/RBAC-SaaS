import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { UserFormDialogComponent } from './components/user-form-dialog.component';
import { UsersListComponent } from './components/users-list.component';
import { UsersRoutingModule } from './users-routing.module';

@NgModule({
  declarations: [UsersListComponent, UserFormDialogComponent],
  imports: [SharedModule, UsersRoutingModule],
})
export class UsersModule {}