// ==========================================
// KEMHA - AppSearch Component
// Search input with debounced output
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-search">
      <span class="app-search__icon" aria-hidden="true">⌕</span>

      <input
        type="search"
        class="app-search__input"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [ngModel]="query()"
        (ngModelChange)="onQueryChange($event)"
        (keydown.enter)="onEnter()"
      />

      @if (query()) {
        <button
          type="button"
          class="app-search__clear"
          aria-label="Clear search"
          (click)="clear()"
        >
          ×
        </button>
      }
    </div>
  `,
  styles: `
    .app-search {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
    }

    .app-search__icon {
      position: absolute;
      left: 12px;
      font-size: 18px;
      color: var(--kemha-text-muted);
      pointer-events: none;
    }

    .app-search__input {
      width: 100%;
      padding: 10px 36px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-full);
      transition: border-color var(--kemha-transition-fast),
        box-shadow var(--kemha-transition-fast);
      box-sizing: border-box;
    }

    .app-search__input::placeholder {
      color: var(--kemha-text-muted);
    }

    .app-search__input:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
      box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2);
    }

    .app-search__input::-webkit-search-cancel-button {
      display: none;
    }

    .app-search__clear {
      position: absolute;
      right: 10px;
      width: 22px;
      height: 22px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      color: var(--kemha-text-muted);
      background: var(--kemha-bg-tertiary);
      border: none;
      border-radius: 50%;
      cursor: pointer;
      transition: color var(--kemha-transition-fast);
    }
    .app-search__clear:hover {
      color: var(--kemha-text-primary);
    }
  `,
})
export class AppSearchComponent implements OnInit, OnDestroy {
  readonly placeholder = input('Search...');
  readonly disabled = input(false);
  readonly debounceMs = input(300);

  /** Two-way bindable query string */
  readonly query = model('');

  /** Emits the debounced query for actual searching */
  readonly search = output<string>();
  /** Emits immediately on Enter key */
  readonly searchNow = output<string>();

  private readonly querySubject = new Subject<string>();

  ngOnInit(): void {
    this.querySubject
      .pipe(debounceTime(this.debounceMs()), distinctUntilChanged())
      .subscribe((value) => this.search.emit(value));
  }

  ngOnDestroy(): void {
    this.querySubject.complete();
  }

  protected onQueryChange(value: string): void {
    this.query.set(value);
    this.querySubject.next(value);
  }

  protected onEnter(): void {
    this.searchNow.emit(this.query());
  }

  protected clear(): void {
    this.query.set('');
    this.querySubject.next('');
  }
}
