// ==========================================
// KEMHA - AppModal Component
// Dialog overlay with backdrop dismiss, Escape key & content projection
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  model,
  output,
} from '@angular/core';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        class="app-modal-backdrop"
        (click)="onBackdropClick()"
        role="presentation"
      >
        <div
          class="app-modal"
          [class]="'app-modal--' + size()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title() || 'Dialog'"
          (click)="$event.stopPropagation()"
        >
          <div class="app-modal__header">
            <h3 class="app-modal__title">{{ title() }}</h3>
            <button
              type="button"
              class="app-modal__close"
              aria-label="Close dialog"
              (click)="close()"
            >
              &times;
            </button>
          </div>

          <div class="app-modal__body">
            <ng-content />
          </div>

          <div class="app-modal__footer">
            <ng-content select="[modal-footer]" />
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .app-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--kemha-overlay-medium);
      backdrop-filter: blur(4px);
      animation: app-modal-fade-in var(--kemha-transition-base) ease-out;
      padding: 16px;
    }

    .app-modal {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-xl);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
      width: 100%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      animation: app-modal-scale-in var(--kemha-transition-base) ease-out;
    }

    .app-modal--sm { max-width: 400px; }
    .app-modal--md { max-width: 560px; }
    .app-modal--lg { max-width: 760px; }
    .app-modal--xl { max-width: 960px; }

    .app-modal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 18px 24px;
      border-bottom: 1px solid var(--kemha-border);
    }

    .app-modal__title {
      font-size: 18px;
      font-weight: 600;
      color: var(--kemha-text-primary);
    }

    .app-modal__close {
      background: none;
      border: none;
      color: var(--kemha-text-muted);
      font-size: 26px;
      line-height: 1;
      cursor: pointer;
      padding: 0 4px;
      transition: color var(--kemha-transition-fast);
    }
    .app-modal__close:hover {
      color: var(--kemha-text-primary);
    }

    .app-modal__body {
      padding: 24px;
      overflow-y: auto;
      color: var(--kemha-text-secondary);
      flex: 1;
    }

    .app-modal__footer {
      padding: 16px 24px;
      border-top: 1px solid var(--kemha-border);
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }

    /* Hidden when no [modal-footer] content is projected */
    .app-modal__footer:empty {
      display: none;
    }

    @keyframes app-modal-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes app-modal-scale-in {
      from { opacity: 0; transform: scale(0.96) translateY(8px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
  `,
})
export class AppModalComponent {
  /** Two-way bindable open state */
  readonly open = model(false);
  readonly title = input<string>();
  readonly size = input<ModalSize>('md');
  /** Allow closing via backdrop click & Escape (default true) */
  readonly dismissible = input(true);

  readonly closed = output<void>();

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open() && this.dismissible()) {
      this.close();
    }
  }

  protected onBackdropClick(): void {
    if (this.dismissible()) {
      this.close();
    }
  }

  protected close(): void {
    this.open.set(false);
    this.closed.emit();
  }
}
