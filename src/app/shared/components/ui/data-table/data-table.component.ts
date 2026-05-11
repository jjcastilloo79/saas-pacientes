import { Component, input, output, computed, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonTableComponent } from '../skeleton/skeleton.component';

export interface TableColumn<T = unknown> {
  key: string;
  label: string;
  width?: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  render?: (value: unknown, row: T) => string;
}

export interface SortEvent {
  column: string;
  direction: 'asc' | 'desc';
}

export interface PaginationEvent {
  page: number;
  pageSize: number;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, SkeletonTableComponent],
  template: `
    <div class="card overflow-hidden">
      <!-- Header slot -->
      <ng-content select="[slot=header]" />

      <!-- Table -->
      <div class="overflow-x-auto">
        @if (loading()) {
          <div class="p-6">
            <app-skeleton-table />
          </div>
        } @else if (rows().length === 0) {
          <div class="flex flex-col items-center justify-center py-16 text-center">
            <div class="text-4xl mb-3">📋</div>
            <p class="text-slate-500 font-medium">{{ emptyMessage() }}</p>
            <p class="text-slate-400 text-sm mt-1">{{ emptySubtext() }}</p>
          </div>
        } @else {
          <table class="table-base">
            <thead>
              <tr>
                @for (col of columns(); track col.key) {
                  <th
                    [style.width]="col.width"
                    [style.text-align]="col.align ?? 'left'"
                    [class.cursor-pointer]="col.sortable"
                    [class.select-none]="col.sortable"
                    (click)="col.sortable && onSort(col.key)"
                  >
                    <span class="inline-flex items-center gap-1">
                      {{ col.label }}
                      @if (col.sortable) {
                        <span class="text-slate-300">
                          {{ sortColumn() === col.key ? (sortDirection() === 'asc' ? '↑' : '↓') : '↕' }}
                        </span>
                      }
                    </span>
                  </th>
                }
                @if (hasActions()) {
                  <th style="width:80px;text-align:right">Acciones</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track trackByFn()(row)) {
                <tr>
                  @for (col of columns(); track col.key) {
                    <td [style.text-align]="col.align ?? 'left'">
                      @if (col.render) {
                        <span [innerHTML]="col.render(getCellValue(row, col.key), row)"></span>
                      } @else {
                        {{ getCellValue(row, col.key) ?? '—' }}
                      }
                    </td>
                  }
                  @if (hasActions()) {
                    <td style="text-align:right">
                      <ng-container *ngTemplateOutlet="actionsTemplate(); context: { $implicit: row }" />
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        }
      </div>

      <!-- Pagination -->
      @if (!loading() && totalItems() > 0) {
        <div class="card-footer flex items-center justify-between">
          <p class="text-sm text-slate-500">
            Mostrando {{ startItem() }}–{{ endItem() }} de {{ totalItems() }} registros
          </p>
          <div class="flex items-center gap-1">
            <button
              class="btn btn-ghost btn-sm"
              [disabled]="currentPage() <= 1"
              (click)="goToPage(currentPage() - 1)"
            >← Anterior</button>
            @for (page of visiblePages(); track page) {
              <button
                class="btn btn-sm"
                [class.btn-primary]="page === currentPage()"
                [class.btn-ghost]="page !== currentPage()"
                (click)="goToPage(page)"
              >{{ page }}</button>
            }
            <button
              class="btn btn-ghost btn-sm"
              [disabled]="currentPage() >= totalPages()"
              (click)="goToPage(currentPage() + 1)"
            >Siguiente →</button>
          </div>
        </div>
      }
    </div>
  `,
})
export class DataTableComponent<T extends Record<string, unknown>> {
  columns     = input.required<TableColumn<T>[]>();
  rows        = input<T[]>([]);
  loading     = input(false);
  totalItems  = input(0);
  currentPage = input(1);
  pageSize    = input(10);
  sortColumn  = input('');
  sortDirection = input<'asc' | 'desc'>('asc');
  emptyMessage = input('Sin registros');
  emptySubtext = input('No se encontraron datos para mostrar');
  hasActions      = input(false);
  actionsTemplate = input<TemplateRef<{ $implicit: T }> | null>(null);
  trackByFn    = input<(row: T) => unknown>((row: T) => (row as Record<string, unknown>)['id']);

  readonly sortChange       = output<SortEvent>();
  readonly pageChange       = output<PaginationEvent>();

  readonly totalPages = computed(() => Math.ceil(this.totalItems() / this.pageSize()));
  readonly startItem  = computed(() => (this.currentPage() - 1) * this.pageSize() + 1);
  readonly endItem    = computed(() => Math.min(this.currentPage() * this.pageSize(), this.totalItems()));

  readonly visiblePages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    const delta = 2;
    for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i++) {
      pages.push(i);
    }
    return pages;
  });

  getCellValue(row: T, key: string): unknown {
    return key.split('.').reduce((obj: unknown, k) => {
      return obj && typeof obj === 'object' ? (obj as Record<string, unknown>)[k] : undefined;
    }, row);
  }

  onSort(column: string): void {
    const direction = this.sortColumn() === column && this.sortDirection() === 'asc' ? 'desc' : 'asc';
    this.sortChange.emit({ column, direction });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.pageChange.emit({ page, pageSize: this.pageSize() });
  }
}
