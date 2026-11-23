// ==========================================
// KEMHA - AppToast Component
// Presentational toast notification item
// ==========================================

import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NotificationType } from '../../../core/services/notification.service';

const TYPE_ICONS: Record<NotificationType, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

@Component({
  selector: 'app-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-toast" [class]="'app-toast--' + type()" role="alert">
      <span class="app-toast__icon">{{ icon() }}</span>

      <div class="app-toast__content">
        @if (title()) {
          <div class="app-toast__title">{{ title() }}</div>
        }
        <div class="app-toast__message">{{ message() }}</div>
      </div>

      @if (closable()) {
        <button
          type="button"
          class="app-toast__close"
          aria-label="Dismiss notification"
          (click)="dismissed.emit()"
        >
          ×
        </button>
      }
    </div>
  `,
  styles: `
    .app-toast {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      min-width: 280px;
      max-width: 420px;
      padding: 14px 16px;
      background: var(--kemha-bg-elevated);
      border: 1px solid var(--kemha-border);
      border-left: 4px solid var(--kemha-info);
      border-radius: var(--kemha-radius-md);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      animation: app-toast-in var(--kemha-transition-base) ease-out;
      color: var(--kemha-text-primary);
    }

    .app-toast--success { border-left-color: var(--kemha-success); }
    .app-toast--error { border-left-color: var(--kemha-error); }
    .app-toast--warning { border-left-color: var(--kemha-warning); }
    .app-toast--info { border-left-color: var(--kemha-info); }

    @keyframes app-toast-in {
      from { opacity: 0; transform: translateX(24px); }
      to { opacity: 1; transform: translateX(0); }
    }

    .app-toast__icon {
      flex-shrink: 0;
      font-size: 16px;
      line-height: 1.4;
    }
    .app-toast--success .app-toast__icon { color: var(--kemha-success); }
    .app-toast--error .app-toast__icon { color: var(--kemha-error); }
    .app-toast--warning .app-toast__icon { color: var(--kemha-warning); }
    .app-toast--info .app-toast__icon { color: var(--kemha-info); }

    .app-toast__content {
      flex: 1;
      min-width: 0;
    }

    .app-toast__title {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 2px;
    }

    .app-toast__message {
      font-size: 13px;
      color: var(--kemha-text-secondary);
      line-height: 1.4;
    }

    .app-toast__close {
      flex-shrink: 0;
      background: none;
      border: none;
      color: var(--kemha-text-muted);
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      padding: 0 2px;
      transition: color var(--kemha-transition-fast);
    }
    .app-toast__close:hover {
      color: var(--kemha-text-primary);
    }
  `,
})
export class AppToastComponent {
  readonly type = input<NotificationType>('info');
  readonly title = input<string>();
  readonly message = input.required<string>();
  readonly closable = input(true);

  readonly dismissed = output<void>();

  protected icon(): string {
    return TYPE_ICONS[this.type()];
  }
}
