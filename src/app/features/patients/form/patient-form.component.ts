import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';

import { PatientService } from '../../../core/services/patient.service';
import { AppState } from '../../../state/app.state';
import { SpinnerComponent } from '../../../shared/components/ui/spinner/spinner.component';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, SpinnerComponent],
  template: `
    <div class="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">{{ isEdit() ? 'Editar' : 'Nuevo' }} paciente</h1>
          <p class="page-subtitle">Complete la información del paciente</p>
        </div>
        <a routerLink="/patients" class="btn btn-secondary">← Cancelar</a>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- Personal info -->
        <div class="card">
          <div class="card-header"><h2 class="font-semibold text-slate-800">Información personal</h2></div>
          <div class="card-body grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Nombre <span class="text-red-500">*</span></label>
              <input formControlName="firstName" class="form-input" placeholder="Juan" />
              @if (form.controls.firstName.invalid && form.controls.firstName.touched) {
                <p class="form-error">Nombre requerido</p>
              }
            </div>
            <div>
              <label class="form-label">Apellido <span class="text-red-500">*</span></label>
              <input formControlName="lastName" class="form-input" placeholder="García" />
            </div>
            <div>
              <label class="form-label">Email</label>
              <input formControlName="email" type="email" class="form-input" placeholder="juan@email.com" />
            </div>
            <div>
              <label class="form-label">Teléfono</label>
              <input formControlName="phone" class="form-input" placeholder="+52 55 1234 5678" />
            </div>
            <div>
              <label class="form-label">Fecha de nacimiento <span class="text-red-500">*</span></label>
              <input formControlName="dateOfBirth" type="date" class="form-input" />
            </div>
            <div>
              <label class="form-label">Género <span class="text-red-500">*</span></label>
              <select formControlName="gender" class="form-input">
                <option value="male">Masculino</option>
                <option value="female">Femenino</option>
                <option value="other">Otro</option>
                <option value="prefer_not_to_say">Prefiero no decir</option>
              </select>
            </div>
            <div>
              <label class="form-label">Tipo de sangre</label>
              <select formControlName="bloodType" class="form-input">
                <option value="unknown">No sé</option>
                @for (bt of bloodTypes; track bt) {
                  <option [value]="bt">{{ bt }}</option>
                }
              </select>
            </div>
          </div>
        </div>

        <!-- Notes -->
        <div class="card">
          <div class="card-header"><h2 class="font-semibold text-slate-800">Notas</h2></div>
          <div class="card-body">
            <textarea formControlName="notes" class="form-input h-28 resize-none" placeholder="Observaciones adicionales..."></textarea>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3">
          <a routerLink="/patients" class="btn btn-secondary">Cancelar</a>
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            @if (saving()) { <app-spinner size="1rem" /> }
            {{ isEdit() ? 'Guardar cambios' : 'Crear paciente' }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class PatientFormComponent implements OnInit {
  private readonly fb             = inject(FormBuilder);
  private readonly patientService = inject(PatientService);
  private readonly appState       = inject(AppState);
  private readonly router         = inject(Router);
  private readonly route          = inject(ActivatedRoute);

  readonly saving = signal(false);
  readonly isEdit = signal(false);

  readonly bloodTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

  readonly form = this.fb.nonNullable.group({
    firstName:   ['', Validators.required],
    lastName:    ['', Validators.required],
    email:       ['', Validators.email],
    phone:       [''],
    dateOfBirth: ['', Validators.required],
    gender:      ['male' as const],
    bloodType:   ['unknown' as const],
    notes:       [''],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.isEdit.set(!!id && this.route.snapshot.url.some(s => s.path === 'edit'));
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Pacientes', url: '/patients' },
      { label: this.isEdit() ? 'Editar' : 'Nuevo' },
    ]);

    if (this.isEdit() && id) {
      this.patientService.getPatient(id).subscribe(patient => {
        this.form.patchValue({
          firstName: patient.firstName,
          lastName:  patient.lastName,
          email:     patient.email ?? '',
          phone:     patient.phone ?? '',
          dateOfBirth: patient.dateOfBirth,
          gender:    patient.gender as 'male',
          bloodType: patient.bloodType as 'unknown',
          notes:     patient.notes ?? '',
        });
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const data = this.form.getRawValue();
    const id = this.route.snapshot.paramMap.get('id');

    const obs$ = this.isEdit() && id
      ? this.patientService.updatePatient(id, data)
      : this.patientService.createPatient(data);

    obs$.subscribe({
      next: () => {
        this.appState.toast.success(this.isEdit() ? 'Paciente actualizado' : 'Paciente creado correctamente');
        this.router.navigate(['/patients']);
      },
      error: () => {
        this.saving.set(false);
        this.appState.toast.error('Error al guardar el paciente');
      },
    });
  }
}
