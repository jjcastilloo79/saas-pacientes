import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';

import { AppointmentService } from '../../../core/services/appointment.service';
import { AppState } from '../../../state/app.state';
import { SpinnerComponent } from '../../../shared/components/ui/spinner/spinner.component';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, SpinnerComponent],
  template: `
    <div class="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">{{ isEdit() ? 'Editar' : 'Nueva' }} cita</h1>
        </div>
        <a routerLink="/appointments" class="btn btn-secondary">← Cancelar</a>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="card">
        <div class="card-body space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">Paciente ID <span class="text-red-500">*</span></label>
              <input formControlName="patientId" class="form-input" placeholder="ID del paciente" />
            </div>
            <div>
              <label class="form-label">Doctor ID <span class="text-red-500">*</span></label>
              <input formControlName="doctorId" class="form-input" placeholder="ID del doctor" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">Fecha y hora <span class="text-red-500">*</span></label>
              <input formControlName="scheduledAt" type="datetime-local" class="form-input" />
            </div>
            <div>
              <label class="form-label">Duración (min)</label>
              <input formControlName="duration" type="number" class="form-input" placeholder="30" />
            </div>
          </div>
          <div>
            <label class="form-label">Tipo de cita</label>
            <select formControlName="type" class="form-input">
              <option value="consultation">Consulta</option>
              <option value="follow_up">Seguimiento</option>
              <option value="procedure">Procedimiento</option>
              <option value="emergency">Urgencia</option>
              <option value="teleconsultation">Teleconsulta</option>
            </select>
          </div>
          <div>
            <label class="form-label">Motivo <span class="text-red-500">*</span></label>
            <textarea formControlName="reason" class="form-input h-24 resize-none" placeholder="Describe el motivo de la cita..."></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">Consultorio</label>
              <input formControlName="room" class="form-input" placeholder="Consultorio 1" />
            </div>
            <div>
              <label class="form-label">Costo</label>
              <input formControlName="fee" type="number" class="form-input" placeholder="800" />
            </div>
          </div>
          <div>
            <label class="form-label">Notas adicionales</label>
            <textarea formControlName="notes" class="form-input h-20 resize-none" placeholder="Notas internas..."></textarea>
          </div>
        </div>
        <div class="card-footer flex justify-end gap-3">
          <a routerLink="/appointments" class="btn btn-secondary">Cancelar</a>
          <button type="submit" class="btn btn-primary" [disabled]="saving()">
            @if (saving()) { <app-spinner size="1rem" /> }
            {{ isEdit() ? 'Guardar cambios' : 'Crear cita' }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class AppointmentFormComponent implements OnInit {
  private readonly fb                  = inject(FormBuilder);
  private readonly appointmentService  = inject(AppointmentService);
  private readonly appState            = inject(AppState);
  private readonly router              = inject(Router);
  private readonly route               = inject(ActivatedRoute);

  readonly saving = signal(false);
  readonly isEdit = signal(false);

  readonly form = this.fb.nonNullable.group({
    patientId:   ['', Validators.required],
    doctorId:    ['', Validators.required],
    scheduledAt: ['', Validators.required],
    duration:    [30],
    type:        ['consultation' as const],
    reason:      ['', Validators.required],
    room:        [''],
    fee:         [0],
    notes:       [''],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.isEdit.set(!!id && this.route.snapshot.url.some(s => s.path === 'edit'));
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' },
      { label: 'Citas', url: '/appointments' },
      { label: this.isEdit() ? 'Editar' : 'Nueva' },
    ]);
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const data = this.form.getRawValue();
    const id = this.route.snapshot.paramMap.get('id');

    const obs$ = this.isEdit() && id
      ? this.appointmentService.updateAppointment(id, data)
      : this.appointmentService.createAppointment(data);

    obs$.subscribe({
      next: () => {
        this.appState.toast.success(this.isEdit() ? 'Cita actualizada' : 'Cita creada correctamente');
        this.router.navigate(['/appointments']);
      },
      error: () => {
        this.saving.set(false);
        this.appState.toast.error('Error al guardar la cita');
      },
    });
  }
}
