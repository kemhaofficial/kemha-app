// ==========================================
// KEMHA - AppLoader Component
// Spinner, skeleton & dots loading indicators
// ==========================================

import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type LoaderVariant = 'spinner' | 'skeleton' | 'dots';
export type LoaderSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (variant()) {
      @case ('spinner') {
        <div
          class="loader-spinner"
          [class]="'loader-spinner--' + size()"
          role="status"
          [attr.aria-label]="label() || 'Loading'"
        ></div>
      }
      @case ('dots') {
        <div class="loader-dots" role="status" [attr.aria-label]="label() || 'Loading'">
          <span></span><span></span><span></span>
        </div>
      }
      @default {
        <div class="loader-skeleton" role="status" [attr.aria-label]="label() || 'Loading'">
          @for (line of skeletonLines(); track $index) {
            <div class="skeleton-line" [style.width.%]="line"></div>
          }
        </div>
      }
    }
    @if (label()) {
      <span class="loader-label">{{ label() }}</span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }

    .loader-label {
      color: var(--kemha-text-secondary);
      font-size: 13px;
    }

    /* Spinner */
    .loader-spinner {
      border-radius: 50%;
      border: 3px solid var(--kemha-border);
      border-top-color: var(--kemha-primary-light);
      animation: loader-spin 0.8s linear infinite;
    }
    .loader-spinner--sm { width: 20px; height: 20px; border-width: 2px; }
    .loader-spinner--md { width: 36px; height: 36px; }
    .loader-spinner--lg { width: 56px; height: 56px; border-width: 4px; }

    @keyframes loader-spin {
      to { transform: rotate(360deg); }
    }

    /* Dots */
    .loader-dots {
      display: inline-flex;
      gap: 8px;
    }
    .loader-dots span {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--kemha-primary-light);
      animation: loader-bounce 1.2s infinite ease-in-out;
    }
    .loader-dots span:nth-child(2) { animation-delay: 0.15s; }
    .loader-dots span:nth-child(3) { animation-delay: 0.3s; }

    @keyframes loader-bounce {
      0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
      40% { transform: scale(1); opacity: 1; }
    }

    /* Skeleton */
    .loader-skeleton {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 100%;
      min-width: 220px;
    }
    .skeleton-line {
      height: 14px;
      border-radius: var(--kemha-radius-sm);
      background: linear-gradient(
        90deg,
        var(--kemha-bg-tertiary) 25%,
        var(--kemha-bg-elevated) 50%,
        var(--kemha-bg-tertiary) 75%
      );
      background-size: 200% 100%;
      animation: loader-shimmer 1.5s infinite;
    }

    @keyframes loader-shimmer {
      to { background-position: -200% 0; }
    }
  `,
})
export class AppLoaderComponent {
  readonly variant = input<LoaderVariant>('spinner');
  readonly size = input<LoaderSize>('md');
  readonly label = input<string>();
  readonly lines = input(3);

  protected skeletonLines(): number[] {
    // Vary widths for a natural skeleton look
    const widths = [100, 85, 60, 90, 70];
    return Array.from({ length: this.lines() }, (_, i) => widths[i % widths.length]);
  }
}
