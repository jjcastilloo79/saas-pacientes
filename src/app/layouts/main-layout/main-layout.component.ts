import { Component, inject, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { AppState } from '../../state/app.state';
import { AuthState } from '../../state/auth.state';
import { AuthService } from '../../core/services/auth.service';
import { ToastComponent } from '../../shared/components/ui/toast/toast.component';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
  permission?: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive, ToastComponent],
  template: `
    <div class="flex h-screen overflow-hidden bg-slate-50">

      <!-- ─── Sidebar ────────────────────────────────────────── -->
      <aside
        class="flex-shrink-0 flex flex-col bg-white border-r border-slate-200 transition-all duration-300 ease-in-out"
        [style.width]="appState.sidebarCollapsed() ? '4rem' : '15rem'"
      >
        <!-- Logo -->
        <div class="flex items-center gap-3 px-4 h-16 border-b border-slate-200 overflow-hidden">
          <div class="flex-shrink-0 w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span class="text-white font-bold text-sm">M</span>
          </div>
          @if (!appState.sidebarCollapsed()) {
            <div class="overflow-hidden">
              <p class="font-bold text-slate-900 text-sm truncate">MediSaaS</p>
              <p class="text-xs text-slate-400 truncate">{{ authState.user()?.tenantId }}</p>
            </div>
          }
        </div>

        <!-- Navigation -->
        <nav class="flex-1 px-2 py-4 overflow-y-auto scrollbar-none space-y-0.5">
          @for (group of navGroups; track group.label) {
            @if (!appState.sidebarCollapsed()) {
              <p class="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {{ group.label }}
              </p>
            }
            @for (item of group.items; track item.route) {
              <a
                [routerLink]="item.route"
                routerLinkActive="sidebar-item-active"
                [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
                class="sidebar-item"
                [title]="appState.sidebarCollapsed() ? item.label : ''"
              >
                <span class="text-xl flex-shrink-0">{{ item.icon }}</span>
                @if (!appState.sidebarCollapsed()) {
                  <span class="flex-1 truncate">{{ item.label }}</span>
                  @if (item.badge) {
                    <span class="ml-auto bg-blue-100 text-blue-700 text-xs font-medium px-1.5 py-0.5 rounded-full">
                      {{ item.badge }}
                    </span>
                  }
                }
              </a>
            }
          }
        </nav>

        <!-- User section -->
        <div class="border-t border-slate-200 p-3">
          <div class="flex items-center gap-3 overflow-hidden">
            <div class="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span class="text-white text-xs font-semibold">
                {{ userInitials() }}
              </span>
            </div>
            @if (!appState.sidebarCollapsed()) {
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-slate-800 truncate">{{ authState.user()?.fullName }}</p>
                <p class="text-xs text-slate-400 truncate">{{ authState.user()?.role }}</p>
              </div>
              <button
                (click)="logout()"
                class="flex-shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                title="Cerrar sesión"
              >🚪</button>
            }
          </div>
        </div>
      </aside>

      <!-- ─── Main content ───────────────────────────────────── -->
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">

        <!-- Topbar -->
        <header class="flex-shrink-0 h-16 bg-white border-b border-slate-200 flex items-center gap-4 px-6">
          <button
            (click)="appState.toggleSidebar()"
            class="btn btn-ghost btn-sm p-2"
            aria-label="Toggle sidebar"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <!-- Breadcrumbs -->
          @if (appState.breadcrumbs().length > 0) {
            <nav class="flex items-center gap-1.5 text-sm">
              @for (crumb of appState.breadcrumbs(); track crumb.label; let last = $last) {
                @if (!last) {
                  <a [href]="crumb.url" class="text-slate-500 hover:text-slate-800 transition-colors">
                    {{ crumb.label }}
                  </a>
                  <span class="text-slate-300">/</span>
                } @else {
                  <span class="font-medium text-slate-800">{{ crumb.label }}</span>
                }
              }
            </nav>
          }

          <div class="ml-auto flex items-center gap-3">
            <!-- Global loading indicator -->
            @if (appState.globalLoading()) {
              <div class="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            }

            <!-- Dark mode toggle -->
            <button
              (click)="appState.toggleDarkMode()"
              class="btn btn-ghost btn-sm p-2"
              [title]="appState.darkMode() ? 'Modo claro' : 'Modo oscuro'"
            >
              {{ appState.darkMode() ? '☀️' : '🌙' }}
            </button>

            <!-- Notifications bell (placeholder) -->
            <button class="btn btn-ghost btn-sm p-2 relative">
              🔔
              <span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            <!-- Avatar -->
            <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center cursor-pointer">
              <span class="text-white text-xs font-semibold">{{ userInitials() }}</span>
            </div>
          </div>
        </header>

        <!-- Page content -->
        <main class="flex-1 overflow-y-auto p-6">
          <router-outlet />
        </main>
      </div>
    </div>

    <!-- Toast notifications -->
    <app-toast />
  `,
})
export class MainLayoutComponent {
  readonly appState  = inject(AppState);
  readonly authState = inject(AuthState);
  private readonly authService = inject(AuthService);

  readonly userInitials = computed(() => {
    const name = this.authState.user()?.fullName ?? '';
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() || '?';
  });

  readonly navGroups = [
    {
      label: 'Principal',
      items: [
        { label: 'Dashboard',  icon: '📊', route: '/dashboard' },
        { label: 'Pacientes',  icon: '👥', route: '/patients' },
        { label: 'Citas',      icon: '📅', route: '/appointments' },
        { label: 'Historial',  icon: '📋', route: '/history' },
      ] as NavItem[],
    },
    {
      label: 'Finanzas',
      items: [
        { label: 'Pagos',      icon: '💳', route: '/payments' },
        { label: 'Reportes',   icon: '📈', route: '/reports' },
      ] as NavItem[],
    },
    {
      label: 'Administración',
      items: [
        { label: 'Usuarios',   icon: '👤', route: '/users' },
        { label: 'Roles',      icon: '🔑', route: '/roles' },
        { label: 'Configuración', icon: '⚙️', route: '/settings' },
      ] as NavItem[],
    },
  ];

  logout(): void {
    this.authService.logout().subscribe();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth < 768) {
      this.appState.setSidebarCollapsed(true);
    }
  }
}
