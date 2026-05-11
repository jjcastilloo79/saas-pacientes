import { Injectable, inject, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { createClient, SupabaseClient, Session } from '@supabase/supabase-js';
import { from, Observable, of, Subject, timer } from 'rxjs';
import { catchError, map, switchMap, takeUntil, tap } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { StorageService } from './storage.service';
import { AuthState } from '../../state/auth.state';
import { AppState } from '../../state/app.state';
import {
  AuthSession, AuthUser, LoginCredentials,
  ROLE_PERMISSIONS, SupabaseSession, SupabaseUser, UserRole
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService implements OnDestroy {
  private readonly storage  = inject(StorageService);
  private readonly authState = inject(AuthState);
  private readonly appState  = inject(AppState);
  private readonly router    = inject(Router);

  private readonly supabase: SupabaseClient;
  private readonly destroy$ = new Subject<void>();
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.supabase = createClient(
      environment.supabase.url,
      environment.supabase.anonKey,
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
          storageKey: environment.auth.sessionKey,
        },
      }
    );
    this.initializeSession();
    this.setupAuthStateListener();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.clearRefreshTimer();
  }

  // TODO: remove bypass — restore Supabase session init when users are seeded
  private async initializeSession(): Promise<void> {
    this.authState.setSession({
      accessToken: 'bypass',
      refreshToken: 'bypass',
      expiresAt: Date.now() / 1000 + 86400,
      user: {
        id: 'bypass-user',
        email: 'admin@medisaas.dev',
        fullName: 'Admin (bypass)',
        role: 'super_admin',
        tenantId: 'default',
        permissions: ROLE_PERMISSIONS['super_admin'],
        createdAt: new Date().toISOString(),
      },
    });
    this.authState.setInitialized(true);
  }

  // ─── Listen to Supabase auth events ───────────────────────────────
  private setupAuthStateListener(): void {
    this.supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const authSession = this.mapSupabaseSession(session as unknown as SupabaseSession);
        this.authState.setSession(authSession);
        this.scheduleTokenRefresh(authSession.expiresAt);
      } else if (event === 'SIGNED_OUT') {
        this.authState.clearSession();
        this.clearRefreshTimer();
        this.router.navigate(['/auth/login']);
      } else if (event === 'TOKEN_REFRESHED' && session) {
        const authSession = this.mapSupabaseSession(session as unknown as SupabaseSession);
        this.authState.setSession(authSession);
        this.scheduleTokenRefresh(authSession.expiresAt);
      }
    });
  }

  // ─── Login ────────────────────────────────────────────────────────
  login(credentials: LoginCredentials): Observable<{ error: string | null }> {
    this.authState.setLoading(true);
    return from(
      this.supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      })
    ).pipe(
      tap(({ data, error }) => {
        if (error) throw new Error(error.message);
        if (data.session) {
          const authSession = this.mapSupabaseSession(data.session as unknown as SupabaseSession);
          this.authState.setSession(authSession);
          this.scheduleTokenRefresh(authSession.expiresAt);
        }
      }),
      map(() => ({ error: null })),
      catchError(err => of({ error: err.message as string })),
      tap(() => this.authState.setLoading(false)),
    );
  }

  // ─── Logout ───────────────────────────────────────────────────────
  logout(): Observable<void> {
    return from(this.supabase.auth.signOut()).pipe(
      tap(() => {
        this.authState.clearSession();
        this.clearRefreshTimer();
        this.storage.remove(environment.auth.sessionKey);
        this.router.navigate(['/auth/login']);
      }),
      map(() => undefined),
      catchError(() => {
        this.authState.clearSession();
        this.router.navigate(['/auth/login']);
        return of(undefined);
      }),
    );
  }

  // ─── Refresh token ────────────────────────────────────────────────
  refreshToken(): Observable<boolean> {
    return from(this.supabase.auth.refreshSession()).pipe(
      map(({ data, error }) => {
        if (error || !data.session) return false;
        const authSession = this.mapSupabaseSession(data.session as unknown as SupabaseSession);
        this.authState.setSession(authSession);
        this.scheduleTokenRefresh(authSession.expiresAt);
        return true;
      }),
      catchError(() => {
        this.authState.clearSession();
        return of(false);
      }),
    );
  }

  // ─── Schedule automatic token refresh ────────────────────────────
  private scheduleTokenRefresh(expiresAt: number): void {
    this.clearRefreshTimer();
    const msUntilRefresh = (expiresAt - environment.auth.tokenExpiryMargin) * 1000 - Date.now();
    if (msUntilRefresh <= 0) {
      this.refreshToken().subscribe();
      return;
    }
    this.refreshTimer = setTimeout(() => {
      this.refreshToken().subscribe();
    }, msUntilRefresh);
  }

  private clearRefreshTimer(): void {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  // ─── Get current valid token ───────────────────────────────────────
  getValidToken(): Observable<string | null> {
    if (!this.authState.isTokenExpired()) {
      return of(this.authState.accessToken());
    }
    return this.refreshToken().pipe(
      map(success => success ? this.authState.accessToken() : null)
    );
  }

  // ─── Map Supabase session to internal model ────────────────────────
  private mapSupabaseSession(session: SupabaseSession): AuthSession {
    const { user } = session;
    const role = (user.app_metadata?.role ?? user.user_metadata?.role ?? 'viewer') as UserRole;
    const tenantId = user.app_metadata?.tenant_id ?? user.user_metadata?.tenant_id ?? 'default';
    const permissions = user.app_metadata?.permissions ?? ROLE_PERMISSIONS[role] ?? [];

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      fullName: user.user_metadata?.full_name ?? user.email.split('@')[0],
      avatarUrl: user.user_metadata?.avatar_url,
      role,
      tenantId,
      permissions,
      emailConfirmedAt: user.email_confirmed_at,
      lastSignInAt: user.last_sign_in_at,
      createdAt: user.created_at,
    };

    return {
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: session.expires_at,
      user: authUser,
    };
  }
}
