import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AppointmentService } from '../../../core/services/appointment.service';
import { AppState } from '../../../state/app.state';
import { AuthState } from '../../../state/auth.state';
import { AppointmentListItem, AppointmentStatus, AppointmentType } from '../../../core/models/appointment.model';
import { PaginationParams } from '../../../core/models/api.model';
import { BadgeComponent } from '../../../shared/components/ui/badge/badge.component';
import { SkeletonTableComponent } from '../../../shared/components/ui/skeleton/skeleton.component';
import { ConfirmModalComponent } from '../../../shared/components/ui/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, BadgeComponent, SkeletonTableComponent, ConfirmModalComponent],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Citas</h1>
          <p class="page-subtitle">{{ appointmentService.total() }} citas registradas</p>
        </div>
        @if (authState.hasPermission('appointments:write')) {
          <a routerLink="/appointments/new" class="btn btn-primary">+ Nueva cita</a>
        }
      </div>

      <!-- Filters -->
      <div class="card p-4">
        <div class="flex flex-wrap gap-3">
          <div class="relative flex-1 min-w-[200px]">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="search$.next($event)"
              placeholder="Buscar paciente o doctor..."
              class="form-input pl-9"
            />
          </div>
          <select [(ngModel)]="statusFilter" (ngModelChange)="load()" class="form-input w-auto">
            <option value="">Todos los estados</option>
            <option value="scheduled">Programada</option>
            <option value="confirmed">Confirmada</option>
            <option value="in_progress">En curso</option>
            <option value="completed">Completada</option>
            <option value="cancelled">Cancelada</option>
            <option value="no_show">No asistió</option>
          </select>
          <input type="date" [(ngModel)]="dateFilter" (ngModelChange)="load()" class="form-input w-auto" />
          <button (click)="resetFilters()" class="btn btn-secondary btn-sm">Limpiar</button>
        </div>
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        @if (appointmentService.loading()) {
          <div class="p-6"><app-skeleton-table /></div>
        } @else if (appointmentService.appointments().length === 0) {
          <div class="py-16 text-center">
            <div class="text-5xl mb-4">📅</div>
            <p class="font-medium text-slate-700">No se encontraron citas</p>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="table-base">
              <thead>
                <tr>
                  <th>Fecha y hora</th>
                  <th>Paciente</th>
                  <th>Doctor</th>
                  <th>Tipo</th>
                  <th>Duración</th>
                  <th>Estado</th>
                  <th>Pago</th>
                  <th style="text-align:right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (apt of appointmentService.appointments(); track apt.id) {
                  <tr>
                    <td>
                      <p class="font-medium text-sm">{{ apt.scheduledAt | date:'dd/MM/yyyy' }}</p>
                      <p class="text-xs text-slate-400">{{ apt.scheduledAt | date:'HH:mm' }}</p>
                    </td>
                    <td class="font-medium text-sm">{{ apt.patientName }}</td>
                    <td class="text-sm text-slate-600">{{ apt.doctorName }}</td>
                    <td>
                      <span class="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {{ typeLabel(apt.type) }}
                      </span>
                    </td>
                    <td class="text-sm">{{ apt.duration }} min</td>
                    <td><app-badge [variant]="statusBadge(apt.status)">{{ statusLabel(apt.status) }}</app-badge></td>
                    <td>
                      <app-badge [variant]="apt.isPaid ? 'success' : 'warning'">
                        {{ apt.isPaid ? 'Pagado' : 'Pendiente' }}
                      </app-badge>
                    </td>
                    <td style="text-align:right">
                      <div class="flex items-center justify-end gap-1">
                        <a [routerLink]="['/appointments', apt.id]" class="btn btn-ghost btn-sm p-1.5">👁️</a>
                        @if (authState.hasPermission('appointments:write')) {
                          <a [routerLink]="['/appointments', apt.id, 'edit']" class="btn btn-ghost btn-sm p-1.5">✏️</a>
                          <button
                            (click)="confirmCancel(apt)"
                            [disabled]="['completed','cancelled'].includes(apt.status)"
                            class="btn btn-ghost btn-sm p-1.5 text-red-400 hover:text-red-600 disabled:opacity-30"
                          >🚫</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="card-footer flex items-center justify-between">
            <p class="text-sm text-slate-500">
              Página {{ pagination().page }} · {{ appointmentService.total() }} citas
            </p>
            <div class="flex gap-1">
              <button class="btn btn-ghost btn-sm" [disabled]="pagination().page <= 1"
                (click)="changePage(pagination().page - 1)">← Anterior</button>
              <button class="btn btn-ghost btn-sm"
                [disabled]="pagination().page >= totalPages()"
                (click)="changePage(pagination().page + 1)">Siguiente →</button>
            </div>
          </div>
        }
      </div>
    </div>

    <app-confirm-modal
      [open]="showCancelModal()"
      title="Cancelar cita"
      [message]="'¿Cancelar la cita de ' + (selectedApt()?.patientName ?? '') + '?'"
      confirmLabel="Cancelar cita"
      variant="warning"
      (confirm)="cancelAppointment()"
      (cancel)="showCancelModal.set(false)"
    />
  `,
})
export class AppointmentListComponent implements OnInit {
  readonly appointmentService = inject(AppointmentService);
  readonly authState          = inject(AuthState);
  private readonly appState   = inject(AppState);

  readonly showCancelModal = signal(false);
  readonly selectedApt     = signal<AppointmentListItem | null>(null);

  searchQuery  = '';
  statusFilter = '';
  dateFilter   = '';

  readonly pagination  = signal<PaginationParams>({ page: 1, pageSize: 15 });
  readonly totalPages  = () => Math.ceil(this.appointmentService.total() / this.pagination().pageSize);
  readonly search$     = new Subject<string>();

  constructor() {
    this.search$.pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => this.load());
  }

  ngOnInit(): void {
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' }, { label: 'Citas' },
    ]);
    this.load();
  }

  load(): void {
    this.appointmentService.loadAppointments(this.pagination(), {
      search: this.searchQuery,
      status: this.statusFilter as AppointmentStatus || undefined,
      dateFrom: this.dateFilter || undefined,
    }).subscribe();
  }

  resetFilters(): void {
    this.searchQuery = ''; this.statusFilter = ''; this.dateFilter = '';
    this.pagination.update(p => ({ ...p, page: 1 }));
    this.load();
  }

  changePage(page: number): void { this.pagination.update(p => ({ ...p, page })); this.load(); }

  confirmCancel(apt: AppointmentListItem): void {
    this.selectedApt.set(apt); this.showCancelModal.set(true);
  }

  cancelAppointment(): void {
    const apt = this.selectedApt();
    if (!apt) return;
    this.appointmentService.updateStatus(apt.id, 'cancelled').subscribe({
      next: () => {
        this.appState.toast.success('Cita cancelada');
        this.showCancelModal.set(false);
        this.load();
      },
      error: () => this.appState.toast.error('No se pudo cancelar la cita'),
    });
  }

  statusBadge(s: AppointmentStatus): 'success'|'warning'|'danger'|'info'|'neutral' {
    const m: Record<string, 'success'|'warning'|'danger'|'info'|'neutral'> = {
      scheduled:'info', confirmed:'primary' as 'info', in_progress:'warning',
      completed:'success', cancelled:'danger', no_show:'neutral',
    };
    return m[s] ?? 'neutral';
  }

  statusLabel(s: AppointmentStatus): string {
    const m: Record<string,string> = {
      scheduled:'Programada', confirmed:'Confirmada', in_progress:'En curso',
      completed:'Completada', cancelled:'Cancelada', no_show:'No asistió',
    };
    return m[s] ?? s;
  }

  typeLabel(t: AppointmentType): string {
    const m: Record<string,string> = {
      consultation:'Consulta', follow_up:'Seguimiento', procedure:'Procedimiento',
      emergency:'Urgencia', teleconsultation:'Teleconsulta',
    };
    return m[t] ?? t;
  }
}
