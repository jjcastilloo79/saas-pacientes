import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError, from, switchMap, catchError } from 'rxjs';

import { AuthState } from '../../state/auth.state';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

const SUPABASE_URL = environment.supabase.url;

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const authState  = inject(AuthState);
  const authService = inject(AuthService);
  const router     = inject(Router);

  // Only intercept Supabase API calls
  if (!req.url.startsWith(SUPABASE_URL)) {
    return next(req);
  }

  const addAuthHeaders = (token: string) => {
    return req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
        apikey: environment.supabase.anonKey,
      },
    });
  };

  // If token is still valid, attach it directly
  if (!authState.isTokenExpired() && authState.accessToken()) {
    const token = authState.accessToken()!;
    return next(addAuthHeaders(token)).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401) {
          return from(authService.refreshToken()).pipe(
            switchMap(success => {
              if (!success) {
                authService.logout().subscribe();
                return throwError(() => err);
              }
              const newToken = authState.accessToken()!;
              return next(addAuthHeaders(newToken));
            }),
          );
        }
        return throwError(() => err);
      }),
    );
  }

  // Token is expired — refresh first
  if (authState.isAuthenticated()) {
    return from(authService.getValidToken()).pipe(
      switchMap(token => {
        if (!token) {
          authService.logout().subscribe();
          router.navigate(['/auth/login']);
          return throwError(() => new Error('Session expired'));
        }
        return next(addAuthHeaders(token));
      }),
    );
  }

  return next(req);
};
