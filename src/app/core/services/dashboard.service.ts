import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthState } from '../../state/auth.state';
import { DashboardStats } from '../models/api.model';
import { AppointmentListItem } from '../models/appointment.model';
import { PatientListItem } from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http      = inject(HttpClient);
  private readonly authState = inject(AuthState);

  private get headers(): HttpHeaders {
    return new HttpHeaders({
      'apikey': environment.supabase.anonKey,
      'x-tenant-id': this.authState.tenantId() ?? '',
      'Prefer': 'count=exact',
    });
  }

  private rpc(fn: string, params: Record<string, unknown> = {}): Observable<unknown> {
    return this.http.post(
      `${environment.api.baseUrl}/rpc/${fn}`,
      { ...params, p_tenant_id: this.authState.tenantId() },
      { headers: this.headers },
    );
  }

  loadStats(): Observable<DashboardStats> {
    return this.rpc('get_dashboard_stats') as Observable<DashboardStats>;
  }

  loadTodayAppointments(): Observable<AppointmentListItem[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.http.get<AppointmentListItem[]>(
      `${environment.api.baseUrl}/appointments`,
      {
        headers: this.headers,
        params: new HttpParams()
          .set('scheduled_at', `gte.${today}T00:00:00`)
          .set('order', 'scheduled_at.asc')
          .set('limit', '10'),
      }
    );
  }

  loadRecentPatients(): Observable<PatientListItem[]> {
    return this.http.get<PatientListItem[]>(
      `${environment.api.baseUrl}/patients`,
      {
        headers: this.headers,
        params: new HttpParams()
          .set('order', 'created_at.desc')
          .set('limit', '5'),
      }
    );
  }

  // Fallback stats when RPC is not available (calculated client-side)
  loadStatsFromTables(): Observable<DashboardStats> {
    const today = new Date().toISOString().split('T')[0];
    const firstOfMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-01`;

    const patients$ = this.http.get<unknown[]>(
      `${environment.api.baseUrl}/patients`,
      { headers: this.headers, params: new HttpParams().set('select', 'id').set('limit', '1') },
    );
    const todayApts$ = this.http.get<AppointmentListItem[]>(
      `${environment.api.baseUrl}/appointments`,
      {
        headers: this.headers,
        params: new HttpParams()
          .set('scheduled_at', `gte.${today}T00:00:00`)
          .set('select', 'id,is_paid,fee'),
      },
    );

    return forkJoin({ patients: patients$, todayApts: todayApts$ }).pipe(
      map(({ patients, todayApts }) => ({
        totalPatients: patients.length,
        totalAppointments: todayApts.length,
        todayAppointments: todayApts.length,
        pendingPayments: todayApts.filter((a: AppointmentListItem) => !a.isPaid).length,
        monthlyRevenue: 0,
        patientGrowth: 0,
        appointmentGrowth: 0,
        revenueGrowth: 0,
      }))
    );
  }
}
