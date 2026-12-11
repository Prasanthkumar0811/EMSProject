import { Component, Input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

// Count card for the dashboard.
// <app-stat-card label="Active" [value]="10" icon="how_to_reg" color="success" />
@Component({
  selector: 'app-stat-card',
  imports: [MatCardModule, MatIconModule],
  template: `
    <mat-card appearance="outlined" class="stat-card">
      <div>
        <p class="label">{{ label }}</p>
        <p class="value">{{ value }}</p>
      </div>
      <span class="icon" [class]="color">
        <mat-icon>{{ icon }}</mat-icon>
      </span>
    </mat-card>
  `,
  styles: `
    .stat-card {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: flex-start;
      padding: 20px;
    }
    .label { margin: 0; color: var(--app-text-muted); font-weight: 500; }
    .value { margin: 8px 0 0; font-size: 30px; font-weight: 600; }
    .icon {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 10px;
    }
    .primary { color: var(--app-primary); background: var(--app-primary-soft); }
    .success { color: var(--app-success); background: var(--app-success-soft); }
    .danger  { color: var(--app-danger);  background: var(--app-danger-soft); }
    .warning { color: var(--app-warning); background: var(--app-warning-soft); }
  `
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: number = 0;
  @Input() icon = '';
  @Input() color: 'primary' | 'success' | 'danger' | 'warning' = 'primary';
}
