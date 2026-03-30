import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthSession } from '../../models/auth.model';
import { User } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'rbac_session';
  private readonly sessionSubject = new BehaviorSubject<AuthSession | null>(null);

  readonly session$ = this.sessionSubject.asObservable();
  readonly currentUser$ = this.session$.pipe(map(session => session?.user ?? null));
  readonly isAuthenticated$ = this.session$.pipe(map(session => Boolean(session?.accessToken)));

  constructor(private readonly http: HttpClient) {}

  loadStoredSession(): void {
    const rawSession = localStorage.getItem(this.storageKey);

    if (!rawSession) {
      return;
    }

    try {
      const session = JSON.parse(rawSession) as AuthSession;
      this.sessionSubject.next(session);
    } catch {
      localStorage.removeItem(this.storageKey);
    }
  }

  login(payload: { email: string; password: string }): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${environment.apiUrl}/auth/login`, payload)
      .pipe(tap(session => this.persistSession(session)));
  }

  register(payload: { name: string; email: string; password: string }): Observable<AuthSession> {
    return this.http
      .post<AuthSession>(`${environment.apiUrl}/auth/register`, payload)
      .pipe(tap(session => this.persistSession(session)));
  }

  logout(skipRequest = false): Observable<void> {
    const session = this.sessionSubject.value;

    if (!session || skipRequest) {
      this.clearSession();
      return of(void 0);
    }

    return this.http
      .post(`${environment.apiUrl}/auth/logout`, { refreshToken: session.refreshToken })
      .pipe(
        tap(() => this.clearSession()),
        map(() => void 0),
        catchError(() => {
          this.clearSession();
          return of(void 0);
        })
      );
  }

  refreshAccessToken(): Observable<AuthSession> {
    const refreshToken = this.sessionSubject.value?.refreshToken;

    return this.http
      .post<AuthSession>(`${environment.apiUrl}/auth/refresh`, { refreshToken })
      .pipe(tap(session => this.persistSession(session)));
  }

  fetchProfile(): Observable<User> {
    return this.http
      .get<{ user: User }>(`${environment.apiUrl}/auth/me`)
      .pipe(map(response => response.user));
  }

  updateCurrentUser(user: User): void {
    const session = this.sessionSubject.value;
    if (!session) {
      return;
    }

    this.persistSession({ ...session, user });
  }

  get accessToken(): string | null {
    return this.sessionSubject.value?.accessToken ?? null;
  }

  get refreshToken(): string | null {
    return this.sessionSubject.value?.refreshToken ?? null;
  }

  hasPermission(permission: string): boolean {
    return Boolean(
      this.sessionSubject.value?.user.role.permissions.some(item => item.name === permission)
    );
  }

  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(permission => this.hasPermission(permission));
  }

  private persistSession(session: AuthSession): void {
    this.sessionSubject.next(session);
    localStorage.setItem(this.storageKey, JSON.stringify(session));
  }

  private clearSession(): void {
    this.sessionSubject.next(null);
    localStorage.removeItem(this.storageKey);
  }
}