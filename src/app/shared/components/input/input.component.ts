// ==========================================
// KEMHA - AppInput Component
// Labeled form input with validation display & CVA support
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';

@Component({
  selector: 'app-input',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="app-input" [class.app-input--error]="error()">
      @if (label()) {
        <label class="app-input__label" [attr.for]="inputId()">
          {{ label() }}
          @if (required()) {
            <span class="app-input__required" aria-hidden="true">*</span>
          }
        </label>
      }

      <div class="app-input__wrapper">
        @if (iconStart()) {
          <span class="app-input__icon app-input__icon--start">{{ iconStart() }}</span>
        }

        <input
          #inputEl
          [id]="inputId()"
          class="app-input__field"
          [type]="type()"
          [placeholder]="placeholder()"
          [disabled]="disabled()"
          [required]="required()"
          [attr.autocomplete]="autocomplete()"
          [value]="value()"
          (input)="onInput($event)"
          (blur)="onBlur()"
        />

        @if (iconEnd()) {
          <span class="app-input__icon app-input__icon--end">{{ iconEnd() }}</span>
        }
      </div>

      @if (error()) {
        <span class="app-input__error" role="alert">{{ error() }}</span>
      } @else if (hint()) {
        <span class="app-input__hint">{{ hint() }}</span>
      }
    </div>
  `,
  styles: `
    .app-input {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }

    .app-input__label {
      font-size: 13px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
    }

    .app-input__required {
      color: var(--kemha-error);
      margin-left: 2px;
    }

    .app-input__wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .app-input__field {
      width: 100%;
      padding: 11px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
      transition: border-color var(--kemha-transition-fast),
        box-shadow var(--kemha-transition-fast);
    }

    .app-input__field::placeholder {
      color: var(--kemha-text-muted);
    }

    .app-input__field:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
      box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2);
    }

    .app-input__field:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .app-input--error .app-input__field {
      border-color: var(--kemha-error);
    }
    .app-input--error .app-input__field:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);
    }

    .app-input__icon {
      position: absolute;
      color: var(--kemha-text-muted);
      font-size: 14px;
      pointer-events: none;
    }
    .app-input__icon--start { left: 12px; }
    .app-input__icon--end { right: 12px; }

    .app-input__error {
      font-size: 12px;
      color: var(--kemha-error);
    }

    .app-input__hint {
      font-size: 12px;
      color: var(--kemha-text-muted);
    }
  `,
})
export class AppInputComponent implements ControlValueAccessor {
  private static nextId = 0;

  readonly label = input<string>();
  readonly type = input<string>('text');
  readonly placeholder = input<string>();
  readonly hint = input<string>();
  readonly error = input<string>();
  readonly required = input(false);
  readonly disabled = input(false);
  readonly autocomplete = input<string>();
  readonly iconStart = input<string>();
  readonly iconEnd = input<string>();
  readonly inputId = input(`app-input-${++AppInputComponent.nextId}`);

  protected readonly value = signal('');

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  // ---- ControlValueAccessor ----

  writeValue(val: string | null): void {
    this.value.set(val ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    // disabled is an input(); form-driven disabling is reflected
    // through the bound [disabled] state of the host usage.
    void isDisabled;
  }

  // ---- Template handlers ----

  protected onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.value.set(val);
    this.onChange(val);
  }

  protected onBlur(): void {
    this.onTouched();
  }
}
