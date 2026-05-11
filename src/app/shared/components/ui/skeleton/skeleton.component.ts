import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `
    <div
      class="skeleton"
      [style.width]="width()"
      [style.height]="height()"
      [style.border-radius]="radius()"
    ></div>
  `,
})
export class SkeletonComponent {
  width  = input<string>('100%');
  height = input<string>('1rem');
  radius = input<string>('0.375rem');
}

@Component({
  selector: 'app-skeleton-table',
  standalone: true,
  imports: [SkeletonComponent],
  template: `
    <div class="space-y-3">
      <div class="flex gap-4">
        @for (col of cols(); track $index) {
          <app-skeleton height="2.5rem" [width]="col" />
        }
      </div>
      @for (row of rows(); track $index) {
        <div class="flex gap-4">
          @for (col of cols(); track $index) {
            <app-skeleton height="1.25rem" [width]="col" />
          }
        </div>
      }
    </div>
  `,
})
export class SkeletonTableComponent {
  rows = input<number[]>([1, 2, 3, 4, 5]);
  cols = input<string[]>(['8%', '25%', '20%', '15%', '10%', '12%', '10%']);
}

@Component({
  selector: 'app-skeleton-card',
  standalone: true,
  imports: [SkeletonComponent],
  template: `
    <div class="card card-body space-y-3">
      <app-skeleton height="1rem" width="40%" />
      <app-skeleton height="2rem" width="60%" />
      <app-skeleton height="0.75rem" width="30%" />
    </div>
  `,
})
export class SkeletonCardComponent {}
