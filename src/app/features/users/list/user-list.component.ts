import { Component, inject, OnInit } from '@angular/core';
import { AppState } from '../../../state/app.state';
import { BadgeComponent } from '../../../shared/components/ui/badge/badge.component';
import { UserRole } from '../../../core/models/auth.model';

interface UserRow {
  id: string; fullName: string; email: string;
  role: UserRole; status: 'active' | 'inactive'; lastLogin: string;
}

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [BadgeComponent],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div><h1 class="page-title">Usuarios</h1><p class="page-subtitle">Gestión de usuarios del sistema</p></div>
        <button class="btn btn-primary">+ Invitar usuario</button>
      </div>
      <div class="card overflow-hidden">
        <table class="table-base">
          <thead><tr>
            <th>Usuario</th><th>Rol</th><th>Estado</th><th>Último acceso</th><th style="text-align:right">Acciones</th>
          </tr></thead>
          <tbody>
            @for (user of mockUsers; track user.id) {
              <tr>
                <td>
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center">
                      <span class="text-white text-xs font-semibold">{{ user.fullName.slice(0,2).toUpperCase() }}</span>
                    </div>
                    <div>
                      <p class="font-medium text-sm text-slate-800">{{ user.fullName }}</p>
                      <p class="text-xs text-slate-400">{{ user.email }}</p>
                    </div>
                  </div>
                </td>
                <td><app-badge variant="primary">{{ user.role }}</app-badge></td>
                <td><app-badge [variant]="user.status === 'active' ? 'success' : 'neutral'">{{ user.status === 'active' ? 'Activo' : 'Inactivo' }}</app-badge></td>
                <td class="text-sm text-slate-500">{{ user.lastLogin }}</td>
                <td style="text-align:right">
                  <button class="btn btn-ghost btn-sm">✏️</button>
                  <button class="btn btn-ghost btn-sm text-red-400">🗑️</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class UserListComponent implements OnInit {
  private readonly appState = inject(AppState);

  readonly mockUsers: UserRow[] = [
    { id:'1', fullName:'Dr. Ana García', email:'ana@clinica.com', role:'doctor', status:'active', lastLogin:'Hace 2 horas' },
    { id:'2', fullName:'Roberto Martínez', email:'roberto@clinica.com', role:'admin', status:'active', lastLogin:'Hace 1 día' },
    { id:'3', fullName:'Luisa Torres', email:'luisa@clinica.com', role:'receptionist', status:'active', lastLogin:'Hace 3 horas' },
    { id:'4', fullName:'Carlos Rivas', email:'carlos@clinica.com', role:'viewer', status:'inactive', lastLogin:'Hace 2 semanas' },
  ];

  ngOnInit(): void {
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' }, { label: 'Usuarios' },
    ]);
  }
}
