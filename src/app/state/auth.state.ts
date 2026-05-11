import { computed, inject, Injectable, signal } from '@angular/core';
import { AuthSession, AuthUser, Permission, UserRole } from '../core/models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthState {
  // ─── Private signals ────────────────────────────────────────────
  private readonly _session = signal<AuthSession | null>(null);
  private readonly _loading = signal(false);
  private readonly _initialized = signal(false);

  // ─── Public read-only ────────────────────────────────────────────
  readonly session  = this._session.asReadonly();
  readonly loading  = this._loading.asReadonly();
  readonly initialized = this._initialized.asReadonly();

  // ─── Derived computed signals ────────────────────────────────────
  readonly isAuthenticated = computed(() => !!this._session());
  readonly user            = computed(() => this._session()?.user ?? null);
  readonly accessToken     = computed(() => this._session()?.accessToken ?? null);
  readonly refreshToken    = computed(() => this._session()?.refreshToken ?? null);
  readonly tenantId        = computed(() => this._session()?.user?.tenantId ?? null);
  readonly role            = computed(() => this._session()?.user?.role ?? null);
  readonly permissions     = computed(() => this._session()?.user?.permissions ?? []);

  readonly isTokenExpired = computed(() => {
    const s = this._session();
    if (!s) return true;
    return Date.now() / 1000 >= s.expiresAt - 60;
  });

  // ─── Mutations ───────────────────────────────────────────────────
  setSession(session: AuthSession | null): void {
    this._session.set(session);
  }

  setLoading(loading: boolean): void {
    this._loading.set(loading);
  }

  setInitialized(value: boolean): void {
    this._initialized.set(value);
  }

  updateUser(user: Partial<AuthUser>): void {
    const current = this._session();
    if (!current) return;
    this._session.set({ ...current, user: { ...current.user, ...user } });
  }

  clearSession(): void {
    this._session.set(null);
  }

  // ─── Permission helpers ──────────────────────────────────────────
  hasPermission(permission: Permission): boolean {
    return this.permissions().includes(permission);
  }

  hasAnyPermission(perms: Permission[]): boolean {
    return perms.some(p => this.permissions().includes(p));
  }

  hasRole(role: UserRole): boolean {
    return this.role() === role;
  }

  hasAnyRole(roles: UserRole[]): boolean {
    return roles.includes(this.role() as UserRole);
  }
}
