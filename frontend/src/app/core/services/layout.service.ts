import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly collapsedSubject = new BehaviorSubject<boolean>(false);
  private readonly darkModeSubject = new BehaviorSubject<boolean>(false);

  readonly collapsed$ = this.collapsedSubject.asObservable();
  readonly darkMode$ = this.darkModeSubject.asObservable();

  initializeTheme(): void {
    const storedMode = localStorage.getItem('rbac_dark_mode') === 'true';
    this.darkModeSubject.next(storedMode);
    document.body.classList.toggle('dark-theme', storedMode);
  }

  toggleSidebar(): void {
    this.collapsedSubject.next(!this.collapsedSubject.value);
  }

  setSidebarState(value: boolean): void {
    this.collapsedSubject.next(value);
  }

  toggleTheme(): void {
    const nextValue = !this.darkModeSubject.value;
    this.darkModeSubject.next(nextValue);
    localStorage.setItem('rbac_dark_mode', String(nextValue));
    document.body.classList.toggle('dark-theme', nextValue);
  }
}