import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-black/50 backdrop-blur-sm"
          (click)="cancel.emit()"
        ></div>
        <!-- Modal -->
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in">
          <div class="flex items-start gap-4">
            <div class="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
              [class]="iconBg()">
              <span class="text-xl">{{ icon() }}</span>
            </div>
            <div class="flex-1">
              <h3 class="text-lg font-semibold text-slate-900">{{ title() }}</h3>
              <p class="text-sm text-slate-500 mt-1">{{ message() }}</p>
            </div>
          </div>
          <div class="flex gap-3 mt-6 justify-end">
            <button class="btn btn-secondary" (click)="cancel.emit()">
              {{ cancelLabel() }}
            </button>
            <button
              class="btn"
              [class]="confirmBtnClass()"
              (click)="confirm.emit()"
            >
              {{ confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmModalComponent {
  open          = input(false);
  title         = input('¿Estás seguro?');
  message       = input('Esta acción no se puede deshacer.');
  confirmLabel  = input('Confirmar');
  cancelLabel   = input('Cancelar');
  variant       = input<'danger' | 'warning' | 'primary'>('danger');

  readonly confirm = output<void>();
  readonly cancel  = output<void>();

  get icon(): () => string {
    return () => ({ danger: '🗑️', warning: '⚠️', primary: '✅' }[this.variant()]);
  }
  get iconBg(): () => string {
    return () => ({
      danger: 'bg-red-100',
      warning: 'bg-amber-100',
      primary: 'bg-blue-100',
    }[this.variant()]);
  }
  get confirmBtnClass(): () => string {
    return () => ({
      danger: 'btn-danger',
      warning: 'btn bg-amber-500 text-white hover:bg-amber-600',
      primary: 'btn-primary',
    }[this.variant()]);
  }
}
