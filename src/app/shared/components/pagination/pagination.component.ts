// ==========================================
// KEMHA - AppPagination Component
// Page navigation with page-size selector
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-pagination">
      <div class="app-pagination__info">
        Showing
        <strong>{{ rangeStart() }}–{{ rangeEnd() }}</strong>
        of <strong>{{ totalItems() }}</strong>
      </div>

      <div class="app-pagination__controls">
        <button
          type="button"
          class="app-pagination__btn"
          [disabled]="page() <= 1"
          (click)="goTo(page() - 1)"
          aria-label="Previous page"
        >
          ‹
        </button>

        @for (p of visiblePages(); track p) {
          @if (p === -1) {
            <span class="app-pagination__ellipsis">…</span>
          } @else {
            <button
              type="button"
              class="app-pagination__btn"
              [class.app-pagination__btn--active]="p === page()"
              (click)="goTo(p)"
            >
              {{ p }}
            </button>
          }
        }

        <button
          type="button"
          class="app-pagination__btn"
          [disabled]="page() >= totalPages()"
          (click)="goTo(page() + 1)"
          aria-label="Next page"
        >
          ›
        </button>
      </div>

      @if (pageSizeOptions().length > 0) {
        <div class="app-pagination__size">
          <span>Rows:</span>
          <select
            class="app-pagination__select"
            [ngModel]="pageSize()"
            (ngModelChange)="onPageSizeChange($event)"
          >
            @for (size of pageSizeOptions(); track size) {
              <option [ngValue]="size">{{ size }}</option>
            }
          </select>
        </div>
      }
    </div>
  `,
  styles: `
    .app-pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding: 12px 4px;
      color: var(--kemha-text-secondary);
      font-size: 14px;
    }

    .app-pagination__info strong {
      color: var(--kemha-text-primary);
    }

    .app-pagination__controls {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .app-pagination__btn {
      min-width: 34px;
      height: 34px;
      padding: 0 8px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-secondary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-sm);
      cursor: pointer;
      transition: all var(--kemha-transition-fast);
    }

    .app-pagination__btn:hover:not(:disabled):not(.app-pagination__btn--active) {
      border-color: var(--kemha-primary-light);
      color: var(--kemha-text-primary);
    }

    .app-pagination__btn--active {
      background: var(--kemha-primary);
      border-color: var(--kemha-primary);
      color: var(--kemha-text-primary);
      font-weight: 600;
    }

    .app-pagination__btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .app-pagination__ellipsis {
      padding: 0 6px;
      color: var(--kemha-text-muted);
    }

    .app-pagination__size {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--kemha-text-muted);
    }

    .app-pagination__select {
      padding: 6px 10px;
      font-family: inherit;
      font-size: 13px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-sm);
      cursor: pointer;
    }
  `,
})
export class AppPaginationComponent {
  /** Current page (1-based), two-way bindable */
  readonly page = model(1);
  readonly pageSize = model(10);
  readonly totalItems = input.required<number>();
  readonly pageSizeOptions = input<number[]>([]);

  // NOTE: model() auto-creates `pageChange`/`pageSizeChange` outputs,
  // so no explicit output() declarations are needed here.

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize()))
  );

  protected readonly rangeStart = computed(() =>
    this.totalItems() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1
  );

  protected readonly rangeEnd = computed(() =>
    Math.min(this.page() * this.pageSize(), this.totalItems())
  );

  /** Windowed page list with -1 marking ellipsis gaps */
  protected readonly visiblePages = computed<(number | -1)[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    const pages = new Set<number>([1, total, current - 1, current, current + 1]);

    const sorted = [...pages]
      .filter((p) => p >= 1 && p <= total)
      .sort((a, b) => a - b);

    const result: (number | -1)[] = [];
    let prev = 0;
    for (const p of sorted) {
      if (prev && p - prev > 1) {
        result.push(-1);
      }
      result.push(p);
      prev = p;
    }
    return result;
  });

  protected goTo(p: number): void {
    const clamped = Math.min(Math.max(1, p), this.totalPages());
    if (clamped !== this.page()) {
      this.page.set(clamped); // emits pageChange automatically
    }
  }

  protected onPageSizeChange(size: number): void {
    this.pageSize.set(size); // emits pageSizeChange automatically
    this.page.set(1); // emits pageChange(1) automatically
  }
}
