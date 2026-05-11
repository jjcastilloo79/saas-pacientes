import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppState } from '../../state/app.state';
import { ROLE_PERMISSIONS, UserRole } from '../../core/models/auth.model';
import { BadgeComponent } from '../../shared/components/ui/badge/badge.component';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="page-header">
        <div><h1 class="page-title">Roles y permisos</h1><p class="page-subtitle">Gestión de accesos del sistema</p></div>
      </div>
      <div class="grid gap-4">
        @for (role of roles; track role.name) {
          <div class="card p-6">
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-3">
                <span class="text-2xl">{{ role.icon }}</span>
                <div>
                  <h3 class="font-semibold text-slate-800">{{ role.label }}</h3>
                  <p class="text-sm text-slate-500">{{ role.desc }}</p>
                </div>
              </div>
              <app-badge variant="primary">{{ role.count }} usuarios</app-badge>
            </div>
            <div class="flex flex-wrap gap-1.5">
              @for (perm of getPermissions(role.name); track perm) {
                <span class="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{{ perm }}</span>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class RolesComponent implements OnInit {
  private readonly appState = inject(AppState);

  readonly roles = [
    { name: 'super_admin' as UserRole, label: 'Super Admin', icon: '👑', desc: 'Acceso total al sistema', count: 1 },
    { name: 'admin' as UserRole,       label: 'Administrador', icon: '🛡️', desc: 'Gestión completa de la clínica', count: 2 },
    { name: 'doctor' as UserRole,      label: 'Doctor', icon: '👨‍⚕️', desc: 'Acceso a pacientes y citas propias', count: 5 },
    { name: 'receptionist' as UserRole,label: 'Recepcionista', icon: '💼', desc: 'Gestión de agenda y pacientes', count: 3 },
    { name: 'viewer' as UserRole,      label: 'Visualizador', icon: '👁️', desc: 'Solo lectura', count: 1 },
  ];

  getPermissions(role: UserRole): string[] {
    return ROLE_PERMISSIONS[role] ?? [];
  }

  ngOnInit(): void {
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' }, { label: 'Roles' },
    ]);
  }
}
