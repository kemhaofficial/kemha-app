// ==========================================
// KEMHA - AppButton Component
// Reusable button with variants, sizes & loading state
// ==========================================

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      class="app-button"
      [class]="buttonClasses()"
      [type]="type()"
      [disabled]="disabled() || loading()"
      (click)="onClick($event)"
    >
      @if (loading()) {
        <span class="spinner" aria-hidden="true"></span>
      }
      <ng-content />
    </button>
  `,
  styles: `
    .app-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: 1px solid transparent;
      border-radius: var(--kemha-radius-md);
      font-family: inherit;
      font-weight: 600;
      cursor: pointer;
      transition: background-color var(--kemha-transition-fast),
        border-color var(--kemha-transition-fast),
        transform var(--kemha-transition-fast),
        opacity var(--kemha-transition-fast);
      white-space: nowrap;
    }

    .app-button:active:not(:disabled) {
      transform: scale(0.98);
    }

    .app-button:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }

    .app-button--primary {
      background: var(--kemha-primary);
      color: var(--kemha-text-primary);
    }
    .app-button--primary:hover:not(:disabled) {
      background: var(--kemha-primary-light);
    }

    .app-button--secondary {
      background: var(--kemha-bg-tertiary);
      border-color: var(--kemha-border);
      color: var(--kemha-text-primary);
    }
    .app-button--secondary:hover:not(:disabled) {
      border-color: var(--kemha-primary-light);
      color: var(--kemha-accent-light);
    }

    .app-button--ghost {
      background: transparent;
      color: var(--kemha-text-secondary);
    }
    .app-button--ghost:hover:not(:disabled) {
      background: var(--kemha-bg-elevated);
      color: var(--kemha-text-primary);
    }

    .app-button--danger {
      background: var(--kemha-error);
      color: #fff;
    }
    .app-button--danger:hover:not(:disabled) {
      background: #dc2626;
    }

    .app-button--sm { padding: 6px 12px; font-size: 13px; }
    .app-button--md { padding: 10px 20px; font-size: 14px; }
    .app-button--lg { padding: 14px 28px; font-size: 16px; }

    .spinner {
      width: 14px;
      height: 14px;
      border: 2px solid rgba(255, 255, 255, 0.35);
      border-top-color: currentColor;
      border-radius: 50%;
      animation: app-button-spin 0.7s linear infinite;
    }

    @keyframes app-button-spin {
      to { transform: rotate(360deg); }
    }
  `,
})
export class AppButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
  readonly loading = input(false);

  readonly clicked = output<MouseEvent>();

  protected buttonClasses(): string {
    return [
      'app-button--' + this.variant(),
      'app-button--' + this.size(),
    ].join(' ');
  }

  protected onClick(event: MouseEvent): void {
    if (!this.disabled() && !this.loading()) {
      this.clicked.emit(event);
    }
  }
}
