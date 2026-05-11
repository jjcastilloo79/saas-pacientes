import { Injectable, signal, computed } from '@angular/core';
import { NotificationMessage, Tenant } from '../core/models/api.model';

@Injectable({ providedIn: 'root' })
export class AppState {
  // ─── UI State ────────────────────────────────────────────────────
  private readonly _sidebarCollapsed = signal(false);
  private readonly _darkMode         = signal(false);
  private readonly _globalLoading    = signal(false);
  private readonly _pageLoading      = signal(false);
  private readonly _notifications    = signal<NotificationMessage[]>([]);
  private readonly _tenant           = signal<Tenant | null>(null);
  private readonly _breadcrumbs      = signal<Breadcrumb[]>([]);

  // ─── Public read-only ────────────────────────────────────────────
  readonly sidebarCollapsed = this._sidebarCollapsed.asReadonly();
  readonly darkMode         = this._darkMode.asReadonly();
  readonly globalLoading    = this._globalLoading.asReadonly();
  readonly pageLoading      = this._pageLoading.asReadonly();
  readonly notifications    = this._notifications.asReadonly();
  readonly tenant           = this._tenant.asReadonly();
  readonly breadcrumbs      = this._breadcrumbs.asReadonly();

  readonly activeNotifications = computed(() =>
    this._notifications().slice(0, 5)
  );

  // ─── Sidebar ─────────────────────────────────────────────────────
  toggleSidebar(): void {
    this._sidebarCollapsed.update(v => !v);
  }
  setSidebarCollapsed(value: boolean): void {
    this._sidebarCollapsed.set(value);
  }

  // ─── Dark Mode ───────────────────────────────────────────────────
  toggleDarkMode(): void {
    this._darkMode.update(v => {
      const next = !v;
      this.applyDarkMode(next);
      return next;
    });
  }
  setDarkMode(value: boolean): void {
    this._darkMode.set(value);
    this.applyDarkMode(value);
  }
  private applyDarkMode(enabled: boolean): void {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', enabled);
      localStorage.setItem('dark_mode', String(enabled));
    }
  }
  initDarkMode(): void {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('dark_mode');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const enabled = saved !== null ? saved === 'true' : prefersDark;
      this.setDarkMode(enabled);
    }
  }

  // ─── Loading ──────────────────────────────────────────────────────
  setGlobalLoading(value: boolean): void { this._globalLoading.set(value); }
  setPageLoading(value: boolean): void   { this._pageLoading.set(value); }

  // ─── Notifications ────────────────────────────────────────────────
  addNotification(msg: Omit<NotificationMessage, 'id'>): string {
    const id = crypto.randomUUID();
    this._notifications.update(list => [...list, { ...msg, id }]);
    const duration = msg.duration ?? 4000;
    if (duration > 0) {
      setTimeout(() => this.removeNotification(id), duration);
    }
    return id;
  }

  removeNotification(id: string): void {
    this._notifications.update(list => list.filter(n => n.id !== id));
  }

  toast = {
    success: (title: string, message?: string) =>
      this.addNotification({ type: 'success', title, message }),
    error: (title: string, message?: string) =>
      this.addNotification({ type: 'error', title, message, duration: 6000 }),
    warning: (title: string, message?: string) =>
      this.addNotification({ type: 'warning', title, message }),
    info: (title: string, message?: string) =>
      this.addNotification({ type: 'info', title, message }),
  };

  // ─── Tenant ───────────────────────────────────────────────────────
  setTenant(tenant: Tenant | null): void { this._tenant.set(tenant); }

  // ─── Breadcrumbs ──────────────────────────────────────────────────
  setBreadcrumbs(crumbs: Breadcrumb[]): void { this._breadcrumbs.set(crumbs); }
}

export interface Breadcrumb {
  label: string;
  url?: string;
  icon?: string;
}
