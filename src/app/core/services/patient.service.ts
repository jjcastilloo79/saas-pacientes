import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { ApiService } from './api.service';
import { Patient, PatientFilters, PatientFormData, PatientListItem } from '../models/patient.model';
import { PaginatedResponse, PaginationParams } from '../models/api.model';
import { AuthState } from '../../state/auth.state';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly api       = inject(ApiService);
  private readonly authState = inject(AuthState);

  private readonly ENDPOINT = 'patients';

  // ─── Local signal cache ───────────────────────────────────────────
  private readonly _patients = signal<PatientListItem[]>([]);
  private readonly _loading  = signal(false);
  private readonly _total    = signal(0);

  readonly patients = this._patients.asReadonly();
  readonly loading  = this._loading.asReadonly();
  readonly total    = this._total.asReadonly();

  // ─── Build Supabase filter params ─────────────────────────────────
  private buildFilters(filters: PatientFilters): Record<string, string> {
    const params: Record<string, string> = {};
    if (filters.search) {
      params['or'] = `(full_name.ilike.*${filters.search}*,email.ilike.*${filters.search}*,patient_code.ilike.*${filters.search}*)`;
    }
    if (filters.status) params['status'] = `eq.${filters.status}`;
    if (filters.gender)  params['gender'] = `eq.${filters.gender}`;
    if (filters.dateFrom) params['created_at'] = `gte.${filters.dateFrom}`;
    return params;
  }

  loadPatients(
    pagination: PaginationParams,
    filters: PatientFilters = {},
  ): Observable<PaginatedResponse<PatientListItem>> {
    this._loading.set(true);
    return this.api.getPaginated<PatientListItem>(
      this.ENDPOINT,
      pagination,
      this.buildFilters(filters),
    ).pipe(
      tap(result => {
        this._patients.set(result.data);
        this._total.set(result.total);
        this._loading.set(false);
      }),
    );
  }

  getPatient(id: string): Observable<Patient> {
    return this.api.getOne<Patient>(this.ENDPOINT, id);
  }

  createPatient(data: PatientFormData): Observable<Patient> {
    const payload = {
      ...data,
      full_name: `${data.firstName} ${data.lastName}`,
      tenant_id: this.authState.tenantId(),
      created_by: this.authState.user()?.id,
    };
    return this.api.post<Patient>(this.ENDPOINT, payload);
  }

  updatePatient(id: string, data: Partial<PatientFormData>): Observable<Patient> {
    return this.api.patch<Patient>(this.ENDPOINT, id, data);
  }

  deletePatient(id: string): Observable<void> {
    return this.api.delete(this.ENDPOINT, id);
  }

  archivePatient(id: string): Observable<Patient> {
    return this.api.patch<Patient>(this.ENDPOINT, id, { status: 'archived' });
  }
}
