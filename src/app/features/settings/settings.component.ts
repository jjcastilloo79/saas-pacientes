import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { AppState } from '../../state/app.state';
import { AuthState } from '../../state/auth.state';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Configuración</h1>
          <p class="page-subtitle">Preferencias del sistema y perfil</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Sidebar tabs -->
        <div class="card p-4 h-fit">
          <nav class="space-y-1">
            @for (tab of tabs; track tab.id) {
              <button
                (click)="activeTab = tab.id"
                class="sidebar-item w-full text-left"
                [class.sidebar-item-active]="activeTab === tab.id"
              >
                <span>{{ tab.icon }}</span>
                <span>{{ tab.label }}</span>
              </button>
            }
          </nav>
        </div>

        <!-- Content -->
        <div class="lg:col-span-2">
          @if (activeTab === 'profile') {
            <div class="card">
              <div class="card-header"><h2 class="font-semibold">Perfil de usuario</h2></div>
              <div class="card-body space-y-4">
                <div class="flex items-center gap-4">
                  <div class="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <span class="text-white text-xl font-semibold">{{ initials }}</span>
                  </div>
                  <div>
                    <p class="font-semibold text-slate-800">{{ authState.user()?.fullName }}</p>
                    <p class="text-sm text-slate-500">{{ authState.user()?.email }}</p>
                    <p class="text-xs text-blue-600 mt-0.5">{{ authState.user()?.role }}</p>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div><label class="form-label">Nombre</label><input class="form-input" [value]="authState.user()?.fullName ?? ''" /></div>
                  <div><label class="form-label">Email</label><input class="form-input" [value]="authState.user()?.email ?? ''" readonly /></div>
                </div>
                <div class="pt-4 flex justify-end">
                  <button class="btn btn-primary">Guardar cambios</button>
                </div>
              </div>
            </div>
          }

          @if (activeTab === 'clinic') {
            <div class="card">
              <div class="card-header"><h2 class="font-semibold">Información de la clínica</h2></div>
              <div class="card-body space-y-4">
                <div><label class="form-label">Nombre de la clínica</label><input class="form-input" placeholder="Clínica MediSaaS" /></div>
                <div class="grid grid-cols-2 gap-4">
                  <div><label class="form-label">Zona horaria</label>
                    <select class="form-input">
                      <option>America/Mexico_City</option>
                      <option>America/Bogota</option>
                    </select>
                  </div>
                  <div><label class="form-label">Moneda</label>
                    <select class="form-input"><option>MXN</option><option>USD</option><option>COP</option></select>
                  </div>
                </div>
                <div class="pt-4 flex justify-end">
                  <button class="btn btn-primary">Guardar</button>
                </div>
              </div>
            </div>
          }

          @if (activeTab === 'security') {
            <div class="card">
              <div class="card-header"><h2 class="font-semibold">Seguridad</h2></div>
              <div class="card-body space-y-4">
                <div><label class="form-label">Contraseña actual</label><input type="password" class="form-input" /></div>
                <div><label class="form-label">Nueva contraseña</label><input type="password" class="form-input" /></div>
                <div><label class="form-label">Confirmar contraseña</label><input type="password" class="form-input" /></div>
                <div class="pt-4 flex justify-end">
                  <button class="btn btn-primary">Cambiar contraseña</button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class SettingsComponent implements OnInit {
  private readonly appState = inject(AppState);
  readonly authState = inject(AuthState);

  activeTab = 'profile';

  get initials(): string {
    return (this.authState.user()?.fullName ?? '').split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() || '?';
  }

  readonly tabs = [
    { id: 'profile',  icon: '👤', label: 'Perfil' },
    { id: 'clinic',   icon: '🏥', label: 'Clínica' },
    { id: 'security', icon: '🔒', label: 'Seguridad' },
  ];

  ngOnInit(): void {
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' }, { label: 'Configuración' },
    ]);
  }
}
