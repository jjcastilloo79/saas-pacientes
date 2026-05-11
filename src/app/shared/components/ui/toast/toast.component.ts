import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AppState } from '../../../../state/app.state';
import { NotificationMessage } from '../../../../core/models/api.model';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none" style="min-width:320px;max-width:420px">
      @for (n of appState.activeNotifications(); track n.id) {
        <div
          class="pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3.5 shadow-lg animate-slide-in"
          [class]="toastClass(n.type)"
        >
          <span class="mt-0.5 shrink-0 text-lg">{{ icon(n.type) }}</span>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold leading-5">{{ n.title }}</p>
            @if (n.message) {
              <p class="text-xs mt-0.5 opacity-80">{{ n.message }}</p>
            }
          </div>
          <button
            (click)="appState.removeNotification(n.id)"
            class="shrink-0 rounded p-0.5 opacity-60 hover:opacity-100 transition-opacity"
            aria-label="Cerrar"
          >✕</button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  readonly appState = inject(AppState);

  toastClass(type: NotificationMessage['type']): string {
    const map: Record<NotificationMessage['type'], string> = {
      success: 'bg-white border-green-200 text-slate-800',
      error:   'bg-white border-red-200 text-slate-800',
      warning: 'bg-white border-amber-200 text-slate-800',
      info:    'bg-white border-blue-200 text-slate-800',
    };
    return map[type];
  }

  icon(type: NotificationMessage['type']): string {
    const map: Record<NotificationMessage['type'], string> = {
      success: '✅',
      error:   '❌',
      warning: '⚠️',
      info:    'ℹ️',
    };
    return map[type];
  }
}
