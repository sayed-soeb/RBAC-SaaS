import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { DashboardStats } from '../../models/dashboard.model';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  readonly currentUser$;

  constructor(
    private readonly dashboardService: DashboardService,
    private readonly authService: AuthService
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit(): void {
    this.dashboardService.getStats().subscribe(stats => {
      this.stats = stats;
    });
  }
}