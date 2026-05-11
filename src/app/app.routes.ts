import { Routes } from '@angular/router';
import { authGuard, publicGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  // ─── Auth (public) ───────────────────────────────────────────────
  {
    path: 'auth',
    canActivate: [publicGuard],
    loadComponent: () =>
      import('./layouts/auth-layout/auth-layout.component').then(m => m.AuthLayoutComponent),
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(m => m.LoginComponent),
        title: 'Iniciar sesión | MediSaaS',
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },

  // ─── Protected ───────────────────────────────────────────────────
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Dashboard | MediSaaS',
      },

      // Patients
      {
        path: 'patients',
        canActivate: [permissionGuard(['patients:read'])],
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/patients/list/patient-list.component').then(m => m.PatientListComponent),
            title: 'Pacientes | MediSaaS',
          },
          {
            path: 'new',
            canActivate: [permissionGuard(['patients:write'])],
            loadComponent: () =>
              import('./features/patients/form/patient-form.component').then(m => m.PatientFormComponent),
            title: 'Nuevo paciente | MediSaaS',
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/patients/detail/patient-detail.component').then(m => m.PatientDetailComponent),
            title: 'Detalle paciente | MediSaaS',
          },
          {
            path: ':id/edit',
            canActivate: [permissionGuard(['patients:write'])],
            loadComponent: () =>
              import('./features/patients/form/patient-form.component').then(m => m.PatientFormComponent),
            title: 'Editar paciente | MediSaaS',
          },
        ],
      },

      // Appointments
      {
        path: 'appointments',
        canActivate: [permissionGuard(['appointments:read'])],
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/appointments/list/appointment-list.component').then(m => m.AppointmentListComponent),
            title: 'Citas | MediSaaS',
          },
          {
            path: 'new',
            canActivate: [permissionGuard(['appointments:write'])],
            loadComponent: () =>
              import('./features/appointments/form/appointment-form.component').then(m => m.AppointmentFormComponent),
            title: 'Nueva cita | MediSaaS',
          },
          {
            path: ':id/edit',
            canActivate: [permissionGuard(['appointments:write'])],
            loadComponent: () =>
              import('./features/appointments/form/appointment-form.component').then(m => m.AppointmentFormComponent),
          },
        ],
      },

      // Payments
      {
        path: 'payments',
        canActivate: [permissionGuard(['payments:read'])],
        loadComponent: () =>
          import('./features/payments/list/payment-list.component').then(m => m.PaymentListComponent),
        title: 'Pagos | MediSaaS',
      },

      // Reports
      {
        path: 'reports',
        canActivate: [permissionGuard(['reports:read'])],
        loadComponent: () =>
          import('./features/reports/reports.component').then(m => m.ReportsComponent),
        title: 'Reportes | MediSaaS',
      },

      // Users
      {
        path: 'users',
        canActivate: [permissionGuard(['users:read'])],
        loadComponent: () =>
          import('./features/users/list/user-list.component').then(m => m.UserListComponent),
        title: 'Usuarios | MediSaaS',
      },

      // Roles
      {
        path: 'roles',
        canActivate: [permissionGuard(['roles:read'])],
        loadComponent: () =>
          import('./features/roles/roles.component').then(m => m.RolesComponent),
        title: 'Roles y permisos | MediSaaS',
      },

      // Settings
      {
        path: 'settings',
        canActivate: [permissionGuard(['settings:read'])],
        loadComponent: () =>
          import('./features/settings/settings.component').then(m => m.SettingsComponent),
        title: 'Configuración | MediSaaS',
      },
    ],
  },

  // ─── Error pages ─────────────────────────────────────────────────
  {
    path: '403',
    loadComponent: () =>
      import('./features/auth/forbidden/forbidden.component').then(m => m.ForbiddenComponent),
    title: 'Acceso denegado | MediSaaS',
  },

  { path: '**', redirectTo: 'dashboard' },
];
