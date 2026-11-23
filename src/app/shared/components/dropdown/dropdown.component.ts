// ==========================================
// KEMHA - AppDropdown Component
// Select dropdown with search filtering & keyboard support
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface DropdownOption {
  label: string;
  value: unknown;
  disabled?: boolean;
}

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app-dropdown" [class.app-dropdown--open]="isOpen()">
      @if (label()) {
        <label class="app-dropdown__label">{{ label() }}</label>
      }

      <button
        #trigger
        type="button"
        class="app-dropdown__trigger"
        [class.app-dropdown__trigger--disabled]="disabled()"
        [disabled]="disabled()"
        (click)="toggle()"
        [attr.aria-expanded]="isOpen()"
        aria-haspopup="listbox"
      >
        <span class="app-dropdown__value" [class.app-dropdown__value--placeholder]="!selectedLabel()">
          {{ selectedLabel() || placeholder() }}
        </span>
        <span class="app-dropdown__arrow" [class.app-dropdown__arrow--open]="isOpen()">▾</span>
      </button>

      @if (isOpen()) {
        <div class="app-dropdown__panel">
          @if (searchable()) {
            <input
              #searchInput
              type="text"
              class="app-dropdown__search"
              placeholder="Search..."
              [value]="searchTerm()"
              (input)="onSearch($event)"
            />
          }

          <ul class="app-dropdown__list" role="listbox">
            @for (option of filteredOptions(); track $index) {
              <li
                role="option"
                class="app-dropdown__option"
                [class.app-dropdown__option--selected]="isSelected(option)"
                [class.app-dropdown__option--disabled]="option.disabled"
                [attr.aria-selected]="isSelected(option)"
                (click)="select(option)"
              >
                {{ option.label }}
              </li>
            } @empty {
              <li class="app-dropdown__empty">No results found</li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  styles: `
    .app-dropdown {
      position: relative;
      width: 100%;
    }

    .app-dropdown__label {
      display: block;
      margin-bottom: 6px;
      font-size: 13px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
    }

    .app-dropdown__trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 11px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      transition: border-color var(--kemha-transition-fast);
    }

    .app-dropdown__trigger:hover:not(:disabled) {
      border-color: var(--kemha-border-light);
    }

    .app-dropdown--open .app-dropdown__trigger {
      border-color: var(--kemha-primary-light);
    }

    .app-dropdown__trigger--disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .app-dropdown__value--placeholder {
      color: var(--kemha-text-muted);
    }

    .app-dropdown__arrow {
      color: var(--kemha-text-muted);
      transition: transform var(--kemha-transition-fast);
    }
    .app-dropdown__arrow--open {
      transform: rotate(180deg);
    }

    .app-dropdown__panel {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: 100;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.4);
      overflow: hidden;
      animation: app-dropdown-in var(--kemha-transition-fast) ease-out;
    }

    @keyframes app-dropdown-in {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .app-dropdown__search {
      width: 100%;
      padding: 10px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: none;
      border-bottom: 1px solid var(--kemha-border);
      box-sizing: border-box;
    }
    .app-dropdown__search:focus {
      outline: none;
    }

    .app-dropdown__list {
      list-style: none;
      margin: 0;
      padding: 4px;
      max-height: 240px;
      overflow-y: auto;
    }

    .app-dropdown__option {
      padding: 9px 12px;
      font-size: 14px;
      color: var(--kemha-text-secondary);
      border-radius: var(--kemha-radius-sm);
      cursor: pointer;
      transition: background var(--kemha-transition-fast),
        color var(--kemha-transition-fast);
    }

    .app-dropdown__option:hover:not(.app-dropdown__option--disabled) {
      background: var(--kemha-bg-tertiary);
      color: var(--kemha-text-primary);
    }

    .app-dropdown__option--selected {
      background: rgba(168, 85, 247, 0.15);
      color: var(--kemha-accent-light);
    }

    .app-dropdown__option--disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .app-dropdown__empty {
      padding: 12px;
      font-size: 13px;
      color: var(--kemha-text-muted);
      text-align: center;
    }
  `,
})
export class AppDropdownComponent {
  readonly label = input<string>();
  readonly placeholder = input('Select an option');
  readonly options = input.required<DropdownOption[]>();
  readonly disabled = input(false);
  readonly searchable = input(false);

  /** Two-way bindable selected value */
  readonly value = model<unknown>(null);

  protected readonly isOpen = signal(false);
  protected readonly searchTerm = signal('');

  protected readonly filteredOptions = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    const opts = this.options();
    if (!term) {
      return opts;
    }
    return opts.filter((o) => o.label.toLowerCase().includes(term));
  });

  protected readonly selectedLabel = computed(() => {
    const val = this.value();
    return this.options().find((o) => o.value === val)?.label ?? '';
  });

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    const host = (event.target as HTMLElement).closest('app-dropdown');
    if (!host) {
      this.isOpen.set(false);
    }
  }

  protected toggle(): void {
    if (this.disabled()) {
      return;
    }
    this.isOpen.update((open) => !open);
    if (this.isOpen()) {
      this.searchTerm.set('');
    }
  }

  protected select(option: DropdownOption): void {
    if (option.disabled) {
      return;
    }
    this.value.set(option.value);
    this.isOpen.set(false);
    this.searchTerm.set('');
  }

  protected isSelected(option: DropdownOption): boolean {
    return option.value === this.value();
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }
}
