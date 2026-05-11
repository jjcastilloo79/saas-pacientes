import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { AuthState } from '../../state/auth.state';
import { ApiError, ApiResponse, PaginatedResponse, PaginationParams } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http      = inject(HttpClient);
  private readonly authState = inject(AuthState);

  private get baseUrl(): string {
    return environment.api.baseUrl;
  }

  private get tenantId(): string {
    return this.authState.tenantId() ?? 'default';
  }

  // ─── Build Supabase REST headers ──────────────────────────────────
  private buildHeaders(extra?: Record<string, string>): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'apikey': environment.supabase.anonKey,
      'Prefer': 'return=representation',
      ...extra,
    });
  }

  // ─── Build pagination params ──────────────────────────────────────
  private buildPaginationParams(pagination: PaginationParams): HttpParams {
    const offset = (pagination.page - 1) * pagination.pageSize;
    return new HttpParams()
      .set('offset', offset.toString())
      .set('limit', pagination.pageSize.toString());
  }

  // ─── Generic GET ──────────────────────────────────────────────────
  get<T>(endpoint: string, params?: Record<string, string>): Observable<T[]> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== '') httpParams = httpParams.set(k, v);
      });
    }
    // Tenant isolation via RLS — also add header for extra safety
    return this.http.get<T[]>(`${this.baseUrl}/${endpoint}`, {
      headers: this.buildHeaders({ 'x-tenant-id': this.tenantId }),
      params: httpParams,
    }).pipe(catchError(this.handleError));
  }

  getOne<T>(endpoint: string, id: string): Observable<T> {
    return this.http.get<T[]>(`${this.baseUrl}/${endpoint}`, {
      headers: this.buildHeaders({ 'x-tenant-id': this.tenantId }),
      params: new HttpParams().set('id', `eq.${id}`).set('limit', '1'),
    }).pipe(
      map(arr => {
        if (!arr || arr.length === 0) throw { message: 'Not found', code: '404' } as ApiError;
        return arr[0];
      }),
      catchError(this.handleError),
    );
  }

  getPaginated<T>(
    endpoint: string,
    pagination: PaginationParams,
    filters?: Record<string, string>,
  ): Observable<PaginatedResponse<T>> {
    let httpParams = this.buildPaginationParams(pagination);
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== '') httpParams = httpParams.set(k, v);
      });
    }
    if (pagination.sortBy) {
      httpParams = httpParams.set('order', `${pagination.sortBy}.${pagination.sortDir ?? 'asc'}`);
    }
    return this.http.get<T[]>(`${this.baseUrl}/${endpoint}`, {
      headers: this.buildHeaders({
        'x-tenant-id': this.tenantId,
        'Prefer': 'count=exact',
      }),
      params: httpParams,
      observe: 'response',
    }).pipe(
      map(response => {
        const contentRange = response.headers.get('Content-Range') ?? '0-0/0';
        const total = parseInt(contentRange.split('/')[1] ?? '0', 10);
        const data = response.body ?? [];
        return {
          data,
          total,
          page: pagination.page,
          pageSize: pagination.pageSize,
          totalPages: Math.ceil(total / pagination.pageSize),
        } as PaginatedResponse<T>;
      }),
      catchError(this.handleError),
    );
  }

  post<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}/${endpoint}`, body, {
      headers: this.buildHeaders({ 'x-tenant-id': this.tenantId }),
    }).pipe(catchError(this.handleError));
  }

  patch<T>(endpoint: string, id: string, body: unknown): Observable<T> {
    return this.http.patch<T[]>(`${this.baseUrl}/${endpoint}`, body, {
      headers: this.buildHeaders({ 'x-tenant-id': this.tenantId }),
      params: new HttpParams().set('id', `eq.${id}`),
    }).pipe(
      map(arr => arr[0]),
      catchError(this.handleError),
    );
  }

  delete(endpoint: string, id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${endpoint}`, {
      headers: this.buildHeaders({ 'x-tenant-id': this.tenantId }),
      params: new HttpParams().set('id', `eq.${id}`),
    }).pipe(catchError(this.handleError));
  }

  private handleError(err: unknown): Observable<never> {
    const error = err as { error?: ApiError; status?: number; message?: string };
    const apiError: ApiError = {
      message: error.error?.message ?? error.message ?? 'Unknown error',
      code: error.error?.code,
      details: error.error?.details,
      hint: error.error?.hint,
      status: error.status,
    };
    return throwError(() => apiError);
  }
}
