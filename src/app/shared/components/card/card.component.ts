// ==========================================
// KEMHA - AppCard Component
// Content-projected card with header/footer slots & hover effect
// ==========================================

import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-card" [class.app-card--hoverable]="hoverable()">
      <div class="app-card__header">
        <ng-content select="[card-header]" />
      </div>

      <div class="app-card__body">
        <ng-content />
      </div>

      <div class="app-card__footer">
        <ng-content select="[card-footer]" />
      </div>
    </div>
  `,
  styles: `
    .app-card {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      overflow: hidden;
      transition: border-color var(--kemha-transition-base),
        transform var(--kemha-transition-base),
        box-shadow var(--kemha-transition-base);
    }

    .app-card--hoverable:hover {
      border-color: var(--kemha-primary-light);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(107, 33, 168, 0.25);
    }

    .app-card__header {
      padding: 16px 20px;
      border-bottom: 1px solid var(--kemha-border);
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    /* ng-content leaves only a comment node when unused, so :empty hides empty slots */
    .app-card__header:empty,
    .app-card__footer:empty {
      display: none;
    }

    .app-card__body {
      padding: 20px;
    }

    .app-card__footer {
      padding: 16px 20px;
      border-top: 1px solid var(--kemha-border);
      background: var(--kemha-bg-secondary);
    }
  `,
})
export class AppCardComponent {
  readonly hoverable = input(true);
}
