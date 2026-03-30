import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRippleModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule } from '@angular/router';
import { AppShellComponent } from './components/app-shell.component';
import { ConfirmDialogComponent } from './components/confirm-dialog.component';
import { LoadingSpinnerComponent } from './components/loading-spinner.component';
import { SidebarComponent } from './components/sidebar.component';
import { StatCardComponent } from './components/stat-card.component';
import { TopbarComponent } from './components/topbar.component';

const materialModules = [
  MatButtonModule,
  MatCardModule,
  MatChipsModule,
  MatCheckboxModule,
  MatDialogModule,
  MatFormFieldModule,
  MatIconModule,
  MatInputModule,
  MatListModule,
  MatMenuModule,
  MatPaginatorModule,
  MatProgressSpinnerModule,
  MatRippleModule,
  MatSelectModule,
  MatSlideToggleModule,
  MatSnackBarModule,
  MatSortModule,
  MatTableModule,
  MatToolbarModule,
];

@NgModule({
  declarations: [
    AppShellComponent,
    ConfirmDialogComponent,
    LoadingSpinnerComponent,
    SidebarComponent,
    StatCardComponent,
    TopbarComponent,
  ],
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, ...materialModules],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    AppShellComponent,
    ConfirmDialogComponent,
    LoadingSpinnerComponent,
    SidebarComponent,
    StatCardComponent,
    TopbarComponent,
    ...materialModules,
  ],
})
export class SharedModule {}