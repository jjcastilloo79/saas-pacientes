import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-forbidden',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50">
      <div class="text-center p-8">
        <div class="text-8xl mb-6">🚫</div>
        <h1 class="text-4xl font-bold text-slate-900 mb-3">Acceso denegado</h1>
        <p class="text-slate-500 mb-8 max-w-md mx-auto">
          No tienes permisos para acceder a esta sección. Contacta a tu administrador.
        </p>
        <a routerLink="/dashboard" class="btn btn-primary btn-lg">
          ← Volver al dashboard
        </a>
      </div>
    </div>
  `,
})
export class ForbiddenComponent {}
