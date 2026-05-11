import { Component, inject, OnInit } from '@angular/core';
import { AppState } from '../../state/app.state';

@Component({
  selector: 'app-reports',
  standalone: true,
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Reportes</h1>
          <p class="page-subtitle">Análisis y estadísticas de tu clínica</p>
        </div>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        @for (report of reports; track report.title) {
          <div class="card p-6 cursor-pointer hover:shadow-md transition-shadow">
            <div class="text-3xl mb-4">{{ report.icon }}</div>
            <h3 class="font-semibold text-slate-800">{{ report.title }}</h3>
            <p class="text-sm text-slate-500 mt-1">{{ report.desc }}</p>
            <button class="btn btn-secondary btn-sm mt-4">Generar reporte</button>
          </div>
        }
      </div>
    </div>
  `,
})
export class ReportsComponent implements OnInit {
  private readonly appState = inject(AppState);

  readonly reports = [
    { icon: '📊', title: 'Pacientes por período', desc: 'Nuevos pacientes registrados por semana o mes' },
    { icon: '📅', title: 'Resumen de citas', desc: 'Estado y tipos de citas por período' },
    { icon: '💰', title: 'Ingresos y pagos', desc: 'Reporte financiero detallado' },
    { icon: '👨‍⚕️', title: 'Productividad por doctor', desc: 'Citas y pacientes atendidos por profesional' },
    { icon: '📈', title: 'Tendencias de crecimiento', desc: 'Evolución de la clínica a lo largo del tiempo' },
    { icon: '⚠️', title: 'Pacientes sin seguimiento', desc: 'Pacientes que no han asistido en 90+ días' },
  ];

  ngOnInit(): void {
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' }, { label: 'Reportes' },
    ]);
  }
}
