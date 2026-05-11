import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { ApiService } from './api.service';
import { Appointment, AppointmentFilters, AppointmentFormData, AppointmentListItem } from '../models/appointment.model';
import { PaginatedResponse, PaginationParams } from '../models/api.model';
import { AuthState } from '../../state/auth.state';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly api       = inject(ApiService);
  private readonly authState = inject(AuthState);

  private readonly ENDPOINT = 'appointments';

  private readonly _appointments = signal<AppointmentListItem[]>([]);
  private readonly _loading      = signal(false);
  private readonly _total        = signal(0);

  readonly appointments = this._appointments.asReadonly();
  readonly loading      = this._loading.asReadonly();
  readonly total        = this._total.asReadonly();

  private buildFilters(filters: AppointmentFilters): Record<string, string> {
    const params: Record<string, string> = {};
    if (filters.search)   params['or'] = `(patient_name.ilike.*${filters.search}*,doctor_name.ilike.*${filters.search}*)`;
    if (filters.status)   params['status'] = `eq.${filters.status}`;
    if (filters.type)     params['type'] = `eq.${filters.type}`;
    if (filters.doctorId) params['doctor_id'] = `eq.${filters.doctorId}`;
    if (filters.dateFrom) params['scheduled_at'] = `gte.${filters.dateFrom}`;
    if (filters.dateTo)   params['scheduled_at'] = `lte.${filters.dateTo}`;
    return params;
  }

  loadAppointments(
    pagination: PaginationParams,
    filters: AppointmentFilters = {},
  ): Observable<PaginatedResponse<AppointmentListItem>> {
    this._loading.set(true);
    return this.api.getPaginated<AppointmentListItem>(
      this.ENDPOINT,
      { ...pagination, sortBy: pagination.sortBy ?? 'scheduled_at', sortDir: pagination.sortDir ?? 'desc' },
      this.buildFilters(filters),
    ).pipe(
      tap(result => {
        this._appointments.set(result.data);
        this._total.set(result.total);
        this._loading.set(false);
      }),
    );
  }

  getAppointment(id: string): Observable<Appointment> {
    return this.api.getOne<Appointment>(this.ENDPOINT, id);
  }

  getTodayAppointments(): Observable<AppointmentListItem[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.api.get<AppointmentListItem>(this.ENDPOINT, {
      'scheduled_at': `gte.${today}T00:00:00`,
      'order': 'scheduled_at.asc',
    });
  }

  createAppointment(data: AppointmentFormData): Observable<Appointment> {
    const payload = {
      ...data,
      tenant_id: this.authState.tenantId(),
      status: 'scheduled',
    };
    return this.api.post<Appointment>(this.ENDPOINT, payload);
  }

  updateAppointment(id: string, data: Partial<AppointmentFormData>): Observable<Appointment> {
    return this.api.patch<Appointment>(this.ENDPOINT, id, data);
  }

  updateStatus(id: string, status: Appointment['status']): Observable<Appointment> {
    return this.api.patch<Appointment>(this.ENDPOINT, id, { status });
  }

  deleteAppointment(id: string): Observable<void> {
    return this.api.delete(this.ENDPOINT, id);
  }
}
