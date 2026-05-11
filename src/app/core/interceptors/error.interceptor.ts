import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { throwError, catchError } from 'rxjs';

import { AppState } from '../../state/app.state';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const appState = inject(AppState);
  const router   = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const message = extractErrorMessage(err);

      switch (err.status) {
        case 0:
          appState.toast.error('Sin conexión', 'Verifica tu conexión a internet');
          break;
        case 400:
          appState.toast.error('Solicitud inválida', message);
          break;
        case 401:
          // Handled by auth interceptor
          break;
        case 403:
          appState.toast.error('Acceso denegado', 'No tienes permiso para esta acción');
          router.navigate(['/403']);
          break;
        case 404:
          appState.toast.error('No encontrado', message);
          break;
        case 422:
          appState.toast.error('Error de validación', message);
          break;
        case 429:
          appState.toast.warning('Demasiadas solicitudes', 'Espera un momento antes de continuar');
          break;
        case 500:
        case 502:
        case 503:
          appState.toast.error('Error del servidor', 'Ocurrió un error inesperado. Inténtalo de nuevo.');
          break;
        default:
          if (err.status >= 500) {
            appState.toast.error('Error del servidor', message);
          }
      }

      return throwError(() => err);
    }),
  );
};

function extractErrorMessage(err: HttpErrorResponse): string {
  if (err.error?.message) return err.error.message;
  if (err.error?.hint)    return err.error.hint;
  if (err.message)        return err.message;
  return 'Error desconocido';
}
