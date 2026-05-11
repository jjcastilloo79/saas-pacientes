import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ToastComponent } from '../../shared/components/ui/toast/toast.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterModule, ToastComponent],
  template: `
    <div class="min-h-screen flex bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900">
      <!-- Left panel: branding -->
      <div class="hidden lg:flex lg:w-1/2 flex-col justify-between p-12">
        <!-- Logo -->
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center shadow-lg">
            <span class="text-white font-bold text-lg">M</span>
          </div>
          <span class="text-white text-xl font-bold tracking-tight">MediSaaS</span>
        </div>

        <!-- Hero copy -->
        <div>
          <h1 class="text-4xl font-bold text-white leading-tight text-balance">
            Gestión profesional<br />de pacientes en la nube
          </h1>
          <p class="text-blue-300 mt-4 text-lg leading-relaxed">
            Plataforma enterprise para clínicas y consultorios.<br />
            Seguro, escalable y disponible 24/7.
          </p>

          <!-- Feature list -->
          <div class="mt-8 space-y-3">
            @for (feat of features; track feat.icon) {
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                  <span>{{ feat.icon }}</span>
                </div>
                <span class="text-blue-200 text-sm">{{ feat.label }}</span>
              </div>
            }
          </div>
        </div>

        <!-- Footer -->
        <p class="text-slate-500 text-sm">
          © {{ currentYear }} MediSaaS. Todos los derechos reservados.
        </p>
      </div>

      <!-- Right panel: auth form -->
      <div class="flex-1 flex items-center justify-center p-6">
        <div class="w-full max-w-md">
          <!-- Mobile logo -->
          <div class="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold">M</span>
            </div>
            <span class="text-white font-bold text-lg">MediSaaS</span>
          </div>

          <router-outlet />
        </div>
      </div>
    </div>

    <app-toast />
  `,
})
export class AuthLayoutComponent {
  readonly currentYear = new Date().getFullYear();

  readonly features = [
    { icon: '🔒', label: 'Autenticación JWT segura multi-tenant' },
    { icon: '📊', label: 'Dashboard con KPIs en tiempo real' },
    { icon: '📱', label: 'Diseño responsive para cualquier dispositivo' },
    { icon: '☁️', label: 'Infraestructura cloud escalable' },
  ];
}
