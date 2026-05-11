import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';

import { PatientService } from '../../../core/services/patient.service';
import { AppState } from '../../../state/app.state';
import { AuthState } from '../../../state/auth.state';
import { Patient } from '../../../core/models/patient.model';
import { BadgeComponent } from '../../../shared/components/ui/badge/badge.component';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, BadgeComponent],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="page-header">
        <div class="flex items-center gap-4">
          <a routerLink="/patients" class="btn btn-ghost btn-sm p-2">←</a>
          <div>
            <h1 class="page-title">{{ patient()?.fullName ?? 'Cargando...' }}</h1>
            <p class="page-subtitle font-mono">{{ patient()?.patientCode }}</p>
          </div>
        </div>
        @if (authState.hasPermission('patients:write')) {
          <a [routerLink]="['/patients', patient()?.id, 'edit']" class="btn btn-primary">✏️ Editar</a>
        }
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          @for (i of [1,2,3]; track i) {
            <div class="card p-6 space-y-3">
              <div class="skeleton h-4 w-32"></div>
              <div class="skeleton h-4 w-full"></div>
              <div class="skeleton h-4 w-full"></div>
            </div>
          }
        </div>
      } @else if (patient()) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Profile card -->
          <div class="card p-6">
            <div class="flex flex-col items-center text-center mb-6">
              <div class="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center mb-3">
                <span class="text-white text-2xl font-bold">{{ patient()!.fullName.slice(0,2).toUpperCase() }}</span>
              </div>
              <h2 class="font-semibold text-slate-800 text-lg">{{ patient()!.fullName }}</h2>
              <app-badge [variant]="patient()!.status === 'active' ? 'success' : 'neutral'" class="mt-2">
                {{ patient()!.status === 'active' ? 'Activo' : patient()!.status }}
              </app-badge>
            </div>
            <dl class="space-y-3 text-sm">
              <div class="flex justify-between">
                <dt class="text-slate-500">Email</dt>
                <dd class="font-medium text-slate-700">{{ patient()!.email || '—' }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-slate-500">Teléfono</dt>
                <dd class="font-medium text-slate-700">{{ patient()!.phone || '—' }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-slate-500">Género</dt>
                <dd class="font-medium text-slate-700">{{ genderLabel(patient()!.gender) }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-slate-500">Tipo de sangre</dt>
                <dd class="font-medium text-slate-700">{{ patient()!.bloodType }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-slate-500">Fecha nac.</dt>
                <dd class="font-medium text-slate-700">{{ patient()!.dateOfBirth | date:'dd/MM/yyyy' }}</dd>
              </div>
            </dl>
          </div>

          <!-- Medical info -->
          <div class="lg:col-span-2 space-y-4">
            @if (patient()!.medicalInfo) {
              <div class="card">
                <div class="card-header"><h3 class="font-semibold">Información médica</h3></div>
                <div class="card-body grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p class="text-slate-500 mb-1.5">Alergias</p>
                    <div class="flex flex-wrap gap-1">
                      @if (patient()!.medicalInfo!.allergies.length > 0) {
                        @for (a of patient()!.medicalInfo!.allergies; track a) {
                          <span class="badge badge-warning">{{ a }}</span>
                        }
                      } @else {
                        <span class="text-slate-400">Ninguna</span>
                      }
                    </div>
                  </div>
                  <div>
                    <p class="text-slate-500 mb-1.5">Condiciones crónicas</p>
                    <div class="flex flex-wrap gap-1">
                      @if (patient()!.medicalInfo!.chronicConditions.length > 0) {
                        @for (c of patient()!.medicalInfo!.chronicConditions; track c) {
                          <span class="badge badge-danger">{{ c }}</span>
                        }
                      } @else {
                        <span class="text-slate-400">Ninguna</span>
                      }
                    </div>
                  </div>
                </div>
              </div>
            }

            @if (patient()!.notes) {
              <div class="card">
                <div class="card-header"><h3 class="font-semibold">Notas</h3></div>
                <div class="card-body">
                  <p class="text-sm text-slate-600 leading-relaxed">{{ patient()!.notes }}</p>
                </div>
              </div>
            }

            <!-- Quick actions -->
            <div class="card">
              <div class="card-header"><h3 class="font-semibold">Acciones</h3></div>
              <div class="card-body flex flex-wrap gap-3">
                <a routerLink="/appointments/new" class="btn btn-primary btn-sm">📅 Agendar cita</a>
                <button class="btn btn-secondary btn-sm">💳 Registrar pago</button>
                <button class="btn btn-secondary btn-sm">📋 Ver historial</button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class PatientDetailComponent implements OnInit {
  private readonly patientService = inject(PatientService);
  private readonly appState       = inject(AppState);
  readonly authState              = inject(AuthState);
  private readonly route          = inject(ActivatedRoute);

  readonly loading = signal(true);
  readonly patient = signal<Patient | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.patientService.getPatient(id).subscribe({
      next: p => {
        this.patient.set(p);
        this.loading.set(false);
        this.appState.setBreadcrumbs([
          { label: 'Dashboard', url: '/dashboard' },
          { label: 'Pacientes', url: '/patients' },
          { label: p.fullName },
        ]);
      },
      error: () => {
        this.loading.set(false);
        this.appState.toast.error('No se pudo cargar el paciente');
      },
    });
  }

  genderLabel(gender: string): string {
    return { male:'Masculino', female:'Femenino', other:'Otro', prefer_not_to_say:'N/A' }[gender] ?? gender;
  }
}
