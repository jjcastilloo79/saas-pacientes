import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { PatientService } from '../../../core/services/patient.service';
import { AppState } from '../../../state/app.state';
import { AuthState } from '../../../state/auth.state';
import { PatientListItem, PatientStatus } from '../../../core/models/patient.model';
import { PaginationParams } from '../../../core/models/api.model';
import { BadgeComponent } from '../../../shared/components/ui/badge/badge.component';
import { ConfirmModalComponent } from '../../../shared/components/ui/confirm-modal/confirm-modal.component';
import { SkeletonTableComponent } from '../../../shared/components/ui/skeleton/skeleton.component';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, BadgeComponent, ConfirmModalComponent, SkeletonTableComponent],
  template: `
    <div class="space-y-4 animate-fade-in">

      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Pacientes</h1>
          <p class="page-subtitle">{{ patientService.total() }} pacientes registrados</p>
        </div>
        @if (authState.hasPermission('patients:write')) {
          <a routerLink="/patients/new" class="btn btn-primary">+ Nuevo paciente</a>
        }
      </div>

      <!-- Filters card -->
      <div class="card p-4">
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearch($event)"
              placeholder="Buscar por nombre, email o código..."
              class="form-input pl-9"
            />
          </div>
          <select [(ngModel)]="statusFilter" (ngModelChange)="onFilterChange()" class="form-input w-auto">
            <option value="">Todos los estados</option>
            <option value="active">Activo</option>
            <option value="inactive">Inactivo</option>
            <option value="archived">Archivado</option>
          </select>
          <button (click)="resetFilters()" class="btn btn-secondary btn-sm">
            Limpiar filtros
          </button>
        </div>
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        @if (patientService.loading()) {
          <div class="p-6"><app-skeleton-table /></div>
        } @else if (patientService.patients().length === 0) {
          <div class="flex flex-col items-center justify-center py-16 text-center">
            <div class="text-5xl mb-4">👥</div>
            <p class="font-medium text-slate-700">No se encontraron pacientes</p>
            <p class="text-sm text-slate-400 mt-1">Intenta con otros filtros o registra un nuevo paciente</p>
            @if (authState.hasPermission('patients:write')) {
              <a routerLink="/patients/new" class="btn btn-primary mt-4">+ Nuevo paciente</a>
            }
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="table-base">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Paciente</th>
                  <th>Contacto</th>
                  <th>Fecha nac.</th>
                  <th>Estado</th>
                  <th>Última cita</th>
                  <th style="text-align:right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (patient of patientService.patients(); track patient.id) {
                  <tr>
                    <td>
                      <span class="font-mono text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        {{ patient.patientCode }}
                      </span>
                    </td>
                    <td>
                      <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center flex-shrink-0">
                          <span class="text-white text-xs font-semibold">
                            {{ patient.fullName | slice:0:2 | uppercase }}
                          </span>
                        </div>
                        <div>
                          <p class="font-medium text-slate-800 text-sm">{{ patient.fullName }}</p>
                          <p class="text-xs text-slate-400">{{ patient.gender === 'male' ? '♂' : '♀' }}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p class="text-sm">{{ patient.email || '—' }}</p>
                      <p class="text-xs text-slate-400">{{ patient.phone || '—' }}</p>
                    </td>
                    <td class="text-sm">{{ patient.dateOfBirth | date:'dd/MM/yyyy' }}</td>
                    <td>
                      <app-badge [variant]="statusBadge(patient.status)">
                        {{ statusLabel(patient.status) }}
                      </app-badge>
                    </td>
                    <td class="text-sm text-slate-500">
                      {{ patient.lastAppointment ? (patient.lastAppointment | date:'dd/MM/yyyy') : 'Nunca' }}
                    </td>
                    <td style="text-align:right">
                      <div class="flex items-center justify-end gap-1">
                        <a
                          [routerLink]="['/patients', patient.id]"
                          class="btn btn-ghost btn-sm p-1.5"
                          title="Ver detalle"
                        >👁️</a>
                        @if (authState.hasPermission('patients:write')) {
                          <a
                            [routerLink]="['/patients', patient.id, 'edit']"
                            class="btn btn-ghost btn-sm p-1.5"
                            title="Editar"
                          >✏️</a>
                        }
                        @if (authState.hasPermission('patients:delete')) {
                          <button
                            (click)="confirmDelete(patient)"
                            class="btn btn-ghost btn-sm p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50"
                            title="Eliminar"
                          >🗑️</button>
                        }
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="card-footer flex items-center justify-between">
            <p class="text-sm text-slate-500">
              Página {{ pagination().page }} de {{ totalPages() }} · {{ patientService.total() }} pacientes
            </p>
            <div class="flex gap-1">
              <button
                class="btn btn-ghost btn-sm"
                [disabled]="pagination().page <= 1"
                (click)="changePage(pagination().page - 1)"
              >← Anterior</button>
              <button
                class="btn btn-ghost btn-sm"
                [disabled]="pagination().page >= totalPages()"
                (click)="changePage(pagination().page + 1)"
              >Siguiente →</button>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- Delete confirmation -->
    <app-confirm-modal
      [open]="showDeleteModal()"
      title="Eliminar paciente"
      [message]="'¿Estás seguro de eliminar a ' + (selectedPatient()?.fullName ?? '') + '? Esta acción no se puede deshacer.'"
      confirmLabel="Eliminar"
      (confirm)="deletePatient()"
      (cancel)="showDeleteModal.set(false)"
    />
  `,
})
export class PatientListComponent implements OnInit {
  readonly patientService = inject(PatientService);
  readonly authState      = inject(AuthState);
  private readonly appState = inject(AppState);

  readonly showDeleteModal  = signal(false);
  readonly selectedPatient  = signal<PatientListItem | null>(null);

  searchQuery  = '';
  statusFilter = '';

  readonly pagination = signal<PaginationParams>({
    page: 1, pageSize: 15, sortBy: 'created_at', sortDir: 'desc',
  });

  readonly totalPages = () => Math.ceil(this.patientService.total() / this.pagination().pageSize);

  private readonly search$ = new Subject<string>();

  constructor() {
    this.search$.pipe(
      debounceTime(350),
      distinctUntilChanged(),
      takeUntilDestroyed(),
    ).subscribe(() => this.load());
  }

  ngOnInit(): void {
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Pacientes' },
    ]);
    this.load();
  }

  load(): void {
    this.patientService.loadPatients(this.pagination(), {
      search: this.searchQuery,
      status: this.statusFilter as PatientStatus || undefined,
    }).subscribe();
  }

  onSearch(value: string): void { this.search$.next(value); }
  onFilterChange(): void { this.pagination.update(p => ({ ...p, page: 1 })); this.load(); }
  changePage(page: number): void { this.pagination.update(p => ({ ...p, page })); this.load(); }

  resetFilters(): void {
    this.searchQuery = '';
    this.statusFilter = '';
    this.pagination.update(p => ({ ...p, page: 1 }));
    this.load();
  }

  confirmDelete(patient: PatientListItem): void {
    this.selectedPatient.set(patient);
    this.showDeleteModal.set(true);
  }

  deletePatient(): void {
    const patient = this.selectedPatient();
    if (!patient) return;
    this.patientService.deletePatient(patient.id).subscribe({
      next: () => {
        this.appState.toast.success('Paciente eliminado correctamente');
        this.showDeleteModal.set(false);
        this.load();
      },
      error: () => this.appState.toast.error('No se pudo eliminar el paciente'),
    });
  }

  statusBadge(status: PatientStatus): 'success' | 'neutral' | 'warning' {
    return { active: 'success', inactive: 'warning', archived: 'neutral' }[status] as 'success' | 'neutral' | 'warning';
  }

  statusLabel(status: PatientStatus): string {
    return { active: 'Activo', inactive: 'Inactivo', archived: 'Archivado' }[status] ?? status;
  }
}
