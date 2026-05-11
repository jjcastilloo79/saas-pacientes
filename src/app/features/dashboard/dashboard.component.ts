import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DashboardService } from '../../core/services/dashboard.service';
import { AuthState } from '../../state/auth.state';
import { AppState } from '../../state/app.state';
import { DashboardStats } from '../../core/models/api.model';
import { AppointmentListItem } from '../../core/models/appointment.model';
import { SkeletonCardComponent } from '../../shared/components/ui/skeleton/skeleton.component';
import { BadgeComponent } from '../../shared/components/ui/badge/badge.component';

interface KpiCard {
  title: string;
  value: string;
  change: number;
  icon: string;
  color: string;
  bgColor: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SkeletonCardComponent, BadgeComponent],
  template: `
    <div class="space-y-6 animate-fade-in">

      <!-- Page header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Bienvenido, {{ authState.user()?.fullName }}. Aquí está el resumen del día.</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-sm text-slate-400">{{ today }}</span>
          <button class="btn btn-primary btn-sm" routerLink="/appointments/new">
            + Nueva cita
          </button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        @if (loading()) {
          @for (i of [1,2,3,4]; track i) {
            <app-skeleton-card />
          }
        } @else {
          @for (kpi of kpiCards(); track kpi.title) {
            <div class="card p-6 flex flex-col gap-4">
              <div class="flex items-center justify-between">
                <div
                  class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  [style.background]="kpi.bgColor"
                >{{ kpi.icon }}</div>
                <span
                  class="text-xs font-medium px-2 py-1 rounded-full"
                  [class]="kpi.change >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'"
                >
                  {{ kpi.change >= 0 ? '↑' : '↓' }} {{ kpi.change | number:'1.1-1' }}%
                </span>
              </div>
              <div>
                <p class="text-3xl font-bold text-slate-900">{{ kpi.value }}</p>
                <p class="text-sm text-slate-500 mt-0.5">{{ kpi.title }}</p>
              </div>
            </div>
          }
        }
      </div>

      <!-- Main content grid -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <!-- Today's appointments -->
        <div class="xl:col-span-2 card">
          <div class="card-header flex items-center justify-between">
            <div>
              <h2 class="font-semibold text-slate-800">Citas de hoy</h2>
              <p class="text-xs text-slate-400 mt-0.5">{{ todayApts().length }} citas programadas</p>
            </div>
            <a routerLink="/appointments" class="text-sm text-blue-600 hover:text-blue-700 font-medium">
              Ver todas →
            </a>
          </div>
          <div class="divide-y divide-slate-100">
            @if (loadingApts()) {
              @for (i of [1,2,3,4,5]; track i) {
                <div class="flex items-center gap-4 px-6 py-4">
                  <div class="skeleton w-10 h-10 rounded-full"></div>
                  <div class="flex-1 space-y-2">
                    <div class="skeleton h-3.5 w-40"></div>
                    <div class="skeleton h-3 w-24"></div>
                  </div>
                  <div class="skeleton h-6 w-20 rounded-full"></div>
                </div>
              }
            } @else if (todayApts().length === 0) {
              <div class="py-12 text-center">
                <div class="text-4xl mb-3">📅</div>
                <p class="text-slate-500 text-sm">No hay citas programadas para hoy</p>
              </div>
            } @else {
              @for (apt of todayApts(); track apt.id) {
                <div class="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                  <div class="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <span class="text-white text-xs font-semibold">
                      {{ apt.patientName | slice:0:2 | uppercase }}
                    </span>
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-slate-800 truncate">{{ apt.patientName }}</p>
                    <p class="text-xs text-slate-400">
                      {{ apt.scheduledAt | date:'HH:mm' }} · {{ apt.duration }} min · {{ apt.doctorName }}
                    </p>
                  </div>
                  <app-badge [variant]="aptBadge(apt.status)">{{ aptLabel(apt.status) }}</app-badge>
                </div>
              }
            }
          </div>
        </div>

        <!-- Quick stats sidebar -->
        <div class="space-y-4">
          <!-- Revenue card -->
          <div class="card p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-semibold text-slate-800">Ingresos del mes</h3>
              <span class="text-xs text-slate-400">Este mes</span>
            </div>
            @if (loading()) {
              <div class="skeleton h-8 w-32 mb-2"></div>
              <div class="skeleton h-3 w-20"></div>
            } @else {
              <p class="text-3xl font-bold text-slate-900">
                {{ (stats()?.monthlyRevenue ?? 0) | currency:'MXN':'symbol':'1.0-0' }}
              </p>
              <div class="mt-4 space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="text-slate-500">Pagos pendientes</span>
                  <span class="font-medium text-amber-600">{{ stats()?.pendingPayments ?? 0 }}</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-1.5">
                  <div class="bg-blue-500 h-1.5 rounded-full" [style.width]="'65%'"></div>
                </div>
              </div>
            }
          </div>

          <!-- Quick actions -->
          <div class="card p-6">
            <h3 class="font-semibold text-slate-800 mb-4">Acciones rápidas</h3>
            <div class="space-y-2">
              @for (action of quickActions; track action.label) {
                <a
                  [routerLink]="action.route"
                  class="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  <div class="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                    [style.background]="action.bg">
                    {{ action.icon }}
                  </div>
                  <span class="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                    {{ action.label }}
                  </span>
                  <span class="ml-auto text-slate-300 group-hover:text-slate-500">→</span>
                </a>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  readonly authState = inject(AuthState);
  readonly appState  = inject(AppState);

  readonly loading     = signal(true);
  readonly loadingApts = signal(true);
  readonly stats       = signal<DashboardStats | null>(null);
  readonly todayApts   = signal<AppointmentListItem[]>([]);

  readonly today = new Date().toLocaleDateString('es-MX', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  readonly kpiCards = computed<KpiCard[]>(() => {
    const s = this.stats();
    return [
      {
        title: 'Total pacientes', value: (s?.totalPatients ?? 0).toLocaleString(),
        change: s?.patientGrowth ?? 0, icon: '👥', color: '#2563eb', bgColor: '#eff6ff',
      },
      {
        title: 'Citas hoy', value: (s?.todayAppointments ?? 0).toString(),
        change: s?.appointmentGrowth ?? 0, icon: '📅', color: '#7c3aed', bgColor: '#f5f3ff',
      },
      {
        title: 'Pagos pendientes', value: (s?.pendingPayments ?? 0).toString(),
        change: 0, icon: '💳', color: '#d97706', bgColor: '#fffbeb',
      },
      {
        title: 'Ingresos del mes', value: `$${((s?.monthlyRevenue ?? 0) / 1000).toFixed(0)}k`,
        change: s?.revenueGrowth ?? 0, icon: '💰', color: '#16a34a', bgColor: '#f0fdf4',
      },
    ];
  });

  readonly quickActions = [
    { icon: '👤', label: 'Nuevo paciente',   route: '/patients/new',       bg: '#eff6ff' },
    { icon: '📅', label: 'Agendar cita',     route: '/appointments/new',   bg: '#f5f3ff' },
    { icon: '💳', label: 'Registrar pago',   route: '/payments/new',       bg: '#f0fdf4' },
    { icon: '📈', label: 'Ver reportes',     route: '/reports',            bg: '#fff7ed' },
  ];

  ngOnInit(): void {
    this.appState.setBreadcrumbs([{ label: 'Dashboard' }]);
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.dashboardService.loadStats().subscribe({
      next: stats => { this.stats.set(stats); this.loading.set(false); },
      error: ()   => { this.loading.set(false); },
    });

    this.dashboardService.loadTodayAppointments().subscribe({
      next: apts => { this.todayApts.set(apts); this.loadingApts.set(false); },
      error: ()  => { this.loadingApts.set(false); },
    });
  }

  aptBadge(status: AppointmentListItem['status']): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
    const map: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
      scheduled: 'info', confirmed: 'primary' as 'info',
      in_progress: 'warning', completed: 'success',
      cancelled: 'danger', no_show: 'neutral',
    };
    return map[status] ?? 'neutral';
  }

  aptLabel(status: AppointmentListItem['status']): string {
    const map: Record<string, string> = {
      scheduled: 'Programada', confirmed: 'Confirmada',
      in_progress: 'En curso', completed: 'Completada',
      cancelled: 'Cancelada', no_show: 'No asistió',
    };
    return map[status] ?? status;
  }
}
