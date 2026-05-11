import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppState } from '../../../state/app.state';
import { BadgeComponent } from '../../../shared/components/ui/badge/badge.component';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div><h1 class="page-title">Pagos</h1><p class="page-subtitle">Gestión de cobros y facturación</p></div>
        <button class="btn btn-primary">+ Registrar pago</button>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        @for (stat of stats; track stat.label) {
          <div class="card p-5">
            <p class="text-sm text-slate-500">{{ stat.label }}</p>
            <p class="text-2xl font-bold text-slate-900 mt-1">{{ stat.value }}</p>
          </div>
        }
      </div>

      <!-- Table -->
      <div class="card overflow-hidden">
        <table class="table-base">
          <thead><tr>
            <th>Fecha</th><th>Paciente</th><th>Concepto</th><th>Monto</th><th>Método</th><th>Estado</th><th style="text-align:right">Acciones</th>
          </tr></thead>
          <tbody>
            @for (p of mockPayments; track p.id) {
              <tr>
                <td class="text-sm">{{ p.date }}</td>
                <td class="font-medium text-sm">{{ p.patient }}</td>
                <td class="text-sm text-slate-600">{{ p.concept }}</td>
                <td class="font-semibold text-slate-800">{{ p.amount | currency:'MXN' }}</td>
                <td class="text-sm">{{ p.method }}</td>
                <td><app-badge [variant]="p.status === 'paid' ? 'success' : 'warning'">{{ p.status === 'paid' ? 'Pagado' : 'Pendiente' }}</app-badge></td>
                <td style="text-align:right"><button class="btn btn-ghost btn-sm">🧾</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class PaymentListComponent implements OnInit {
  private readonly appState = inject(AppState);

  readonly stats = [
    { label: 'Ingresos del mes',   value: '$45,200 MXN' },
    { label: 'Pagos pendientes',   value: '12' },
    { label: 'Tasa de cobro',      value: '94%' },
  ];

  readonly mockPayments = [
    { id:'1', date:'10/05/2026', patient:'María López', concept:'Consulta general', amount:800, method:'Tarjeta', status:'paid' },
    { id:'2', date:'10/05/2026', patient:'Juan Pérez',  concept:'Seguimiento',     amount:500, method:'Efectivo', status:'pending' },
    { id:'3', date:'09/05/2026', patient:'Ana Soto',    concept:'Procedimiento',   amount:2500, method:'Transferencia', status:'paid' },
    { id:'4', date:'09/05/2026', patient:'Luis Mora',   concept:'Consulta general', amount:800, method:'Tarjeta', status:'pending' },
  ];

  ngOnInit(): void {
    this.appState.setBreadcrumbs([
      { label: 'Dashboard', url: '/dashboard' }, { label: 'Pagos' },
    ]);
  }
}
