import { Component, OnInit } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { LayoutService } from './core/services/layout.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.scss'
})
export class App implements OnInit {
  constructor(
    private readonly authService: AuthService,
    private readonly layoutService: LayoutService
  ) {}

  ngOnInit(): void {
    this.authService.loadStoredSession();
    this.layoutService.initializeTheme();
  }
}
