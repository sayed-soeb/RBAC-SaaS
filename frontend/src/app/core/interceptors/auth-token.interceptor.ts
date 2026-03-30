import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Observable, BehaviorSubject, catchError, filter, finalize, switchMap, take, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { LoadingService } from '../../services/loading.service';

@Injectable()
export class AuthTokenInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private readonly refreshSubject = new BehaviorSubject<string | null>(null);

  constructor(private readonly injector: Injector) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const authService = this.injector.get(AuthService);
    const loadingService = this.injector.get(LoadingService);

    loadingService.show();

    const authenticatedRequest = authService.accessToken
      ? request.clone({
          setHeaders: { Authorization: `Bearer ${authService.accessToken}` },
        })
      : request;

    return next.handle(authenticatedRequest).pipe(
      catchError(error => {
        if (
          error instanceof HttpErrorResponse &&
          error.status === 401 &&
          authService.refreshToken &&
          !request.url.includes('/auth/login') &&
          !request.url.includes('/auth/register') &&
          !request.url.includes('/auth/refresh')
        ) {
          return this.handle401Error(request, next, authService);
        }

        return throwError(() => error);
      }),
      finalize(() => loadingService.hide())
    );
  }

  private handle401Error(
    request: HttpRequest<unknown>,
    next: HttpHandler,
    authService: AuthService
  ): Observable<HttpEvent<unknown>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshSubject.next(null);

      return authService.refreshAccessToken().pipe(
        switchMap(session => {
          this.isRefreshing = false;
          this.refreshSubject.next(session.accessToken);
          return next.handle(
            request.clone({
              setHeaders: { Authorization: `Bearer ${session.accessToken}` },
            })
          );
        }),
        catchError(error => {
          this.isRefreshing = false;
          authService.logout(true).subscribe();
          return throwError(() => error);
        })
      );
    }

    return this.refreshSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(token =>
        next.handle(
          request.clone({
            setHeaders: { Authorization: `Bearer ${token}` },
          })
        )
      )
    );
  }
}