// ==========================================
// KEMHA - AppTable Component
// Data table with sorting, generic over row shape
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';

export interface TableColumn<T = Record<string, unknown>> {
  key: string;
  label: string;
  sortable?: boolean;
  /** Optional cell renderer hint — 'currency' formats numbers as money */
  format?: 'text' | 'currency' | 'date' | 'badge';
}

export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'app-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-table-wrapper">
      <table class="app-table">
        <thead>
          <tr>
            @for (col of columns(); track col.key) {
              <th
                [class.app-table__th--sortable]="col.sortable"
                [class.app-table__th--sorted]="sort()?.key === col.key"
                (click)="col.sortable ? toggleSort(col.key) : null"
              >
                <span class="app-table__th-content">
                  {{ col.label }}
                  @if (col.sortable) {
                    <span class="app-table__sort-icon">
                      {{ sortIcon(col.key) }}
                    </span>
                  }
                </span>
              </th>
            }
          </tr>
        </thead>

        <tbody>
          @for (row of sortedRows(); track trackBy($index, row)) {
            <tr class="app-table__row">
              @for (col of columns(); track col.key) {
                <td class="app-table__td">
                  @switch (col.format) {
                    @case ('currency') {
                      {{ formatCurrency(getValue(row, col.key)) }}
                    }
                    @case ('badge') {
                      <span class="app-table__badge">{{ getValue(row, col.key) }}</span>
                    }
                    @default {
                      {{ getValue(row, col.key) }}
                    }
                  }
                </td>
              }
            </tr>
          } @empty {
            <tr>
              <td [attr.colspan]="columns().length" class="app-table__empty">
                {{ emptyMessage() }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .app-table-wrapper {
      overflow-x: auto;
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      background: var(--kemha-bg-card);
    }

    .app-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .app-table th {
      padding: 12px 16px;
      text-align: left;
      font-weight: 600;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--kemha-text-muted);
      background: var(--kemha-bg-secondary);
      border-bottom: 1px solid var(--kemha-border);
      white-space: nowrap;
    }

    .app-table__th--sortable {
      cursor: pointer;
      user-select: none;
    }
    .app-table__th--sortable:hover {
      color: var(--kemha-text-primary);
    }

    .app-table__th-content {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .app-table__sort-icon {
      font-size: 10px;
      color: var(--kemha-primary-light);
    }

    .app-table td {
      padding: 13px 16px;
      color: var(--kemha-text-secondary);
      border-bottom: 1px solid var(--kemha-border-dark, rgba(255,255,255,0.05));
    }

    .app-table__row:last-child td {
      border-bottom: none;
    }

    .app-table__row:hover td {
      background: rgba(255, 255, 255, 0.02);
    }

    .app-table__badge {
      display: inline-block;
      padding: 3px 10px;
      font-size: 12px;
      font-weight: 500;
      border-radius: var(--kemha-radius-full);
      background: rgba(168, 85, 247, 0.15);
      color: var(--kemha-accent-light);
    }

    .app-table__empty {
      text-align: center;
      color: var(--kemha-text-muted);
      padding: 32px 16px !important;
    }
  `,
})
export class AppTableComponent<T extends Record<string, unknown> = Record<string, unknown>> {
  readonly columns = input.required<TableColumn<T>[]>();
  readonly rows = input.required<T[]>();
  readonly emptyMessage = input('No data available');
  readonly trackByKey = input<string>();

  readonly sortChange = output<SortState>();

  protected readonly sort = signal<SortState | null>(null);

  protected readonly sortedRows = computed(() => {
    const rows = [...this.rows()];
    const sortState = this.sort();

    if (!sortState) {
      return rows;
    }

    return rows.sort((a, b) => {
      const aVal = a[sortState.key];
      const bVal = b[sortState.key];

      if (aVal === bVal) {
        return 0;
      }
      const cmp = aVal! > bVal! ? 1 : -1;
      return sortState.direction === 'asc' ? cmp : -cmp;
    });
  });

  protected toggleSort(key: string): void {
    const current = this.sort();
    let next: SortState;

    if (!current || current.key !== key) {
      next = { key, direction: 'asc' };
    } else if (current.direction === 'asc') {
      next = { key, direction: 'desc' };
    } else {
      next = { key: '', direction: 'asc' }; // third click clears
      this.sort.set(null);
      this.sortChange.emit(next);
      return;
    }

    this.sort.set(next);
    this.sortChange.emit(next);
  }

  protected sortIcon(key: string): string {
    const s = this.sort();
    if (!s || s.key !== key) {
      return '↕';
    }
    return s.direction === 'asc' ? '↑' : '↓';
  }

  protected getValue(row: T, key: string): unknown {
    return row[key];
  }

  protected formatCurrency(value: unknown): string {
    const num = Number(value);
    if (isNaN(num)) {
      return String(value ?? '');
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR',
    }).format(num);
  }

  protected trackBy(index: number, row: T): unknown {
    const key = this.trackByKey();
    return key ? (row as Record<string, unknown>)[key] : index;
  }
}
