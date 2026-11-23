// ==========================================
// KEMHA - Contact Form Component
// Reactive form: custom + async validators, signal preview,
// debounced submission
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Observable, Subject, debounceTime, of, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { NotificationService } from '../../../core/services';
import { AppButtonComponent } from '../../../shared';

/** Custom validator: international-ish phone format */
function phoneValidator(control: AbstractControl): ValidationErrors | null {
  const value = (control.value as string)?.trim();
  if (!value) {
    return null; // optional field — required() decides
  }
  // Allows +, digits, spaces, dashes, parens; 7–15 digits total
  const digits = value.replace(/\D/g, '');
  const formatOk = /^\+?[\d\s\-()]+$/.test(value);
  return formatOk && digits.length >= 7 && digits.length <= 15
    ? null
    : { invalidPhone: true };
}

/** Custom validator: message must contain at least 10 words */
function minWordsValidator(minWords: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value as string)?.trim() ?? '';
    if (!value) {
      return null;
    }
    const words = value.split(/\s+/).filter(Boolean).length;
    return words >= minWords ? null : { minWords: { required: minWords, actual: words } };
  };
}

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule, AppButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="contact-form" novalidate>
      <div class="contact-form__row">
        <div class="contact-field">
          <label for="cf-name">Name *</label>
          <input id="cf-name" type="text" formControlName="name" placeholder="Your name" />
          <span class="contact-field__hint">As it should appear on your account</span>
        </div>

        <div class="contact-field">
          <label for="cf-email">Email *</label>
          <input id="cf-email" type="email" formControlName="email" placeholder="you@company.com" />
          @if (email?.hasError('emailTaken')) {
            <span class="contact-field__error">This email is already registered — try signing in instead</span>
          } @else if (email?.pending) {
            <span class="contact-field__hint">Checking availability…</span>
          }
        </div>
      </div>

      <div class="contact-form__row">
        <div class="contact-field">
          <label for="cf-company">Company</label>
          <input id="cf-company" type="text" formControlName="company" placeholder="Acme Corp" />
        </div>

        <div class="contact-field">
          <label for="cf-phone">Phone</label>
          <input id="cf-phone" type="tel" formControlName="phone" placeholder="+1 (555) 000-0000" />
          @if (phone?.hasError('invalidPhone')) {
            <span class="contact-field__error">Enter a valid phone number (7–15 digits)</span>
          }
        </div>
      </div>

      <div class="contact-field">
        <label for="cf-subject">Subject *</label>
        <select id="cf-subject" formControlName="subject">
          <option value="" disabled>Select a topic</option>
          @for (topic of topics; track topic) {
            <option [value]="topic">{{ topic }}</option>
          }
        </select>
      </div>

      <div class="contact-field">
        <label for="cf-message">Message *</label>
        <textarea id="cf-message" rows="6" formControlName="message" placeholder="Tell us how we can help..."></textarea>
        @if (message?.hasError('minWords')) {
          <span class="contact-field__error">
            Please write at least {{ message?.getError('minWords')?.required }} words
            ({{ message?.getError('minWords')?.actual }} so far)
          </span>
        }
        <span class="contact-field__hint">{{ wordCount() }} words</span>
      </div>

      <!-- Live preview driven by form value signal -->
      @if (preview().name || preview().message) {
        <div class="contact-preview">
          <h4>Preview</h4>
          <p><strong>From:</strong> {{ preview().name || '—' }}{{ preview().company ? ' (' + preview().company + ')' : '' }}</p>
          <p><strong>Topic:</strong> {{ preview().subject || '—' }}</p>
          <p class="contact-preview__msg">{{ preview().message || '…' }}</p>
        </div>
      }

      <app-button type="submit" variant="primary" size="lg" [loading]="isSending()" [disabled]="form.invalid">
        Send Message
      </app-button>
      <p class="contact-form__note">
        By submitting, you agree to our privacy policy. We never share your details.
      </p>
    </form>
  `,
  styles: `
    .contact-form {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .contact-form__row {
      display: flex;
      gap: 16px;
    }
    .contact-form__row .contact-field {
      flex: 1;
      min-width: 0;
    }

    .contact-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }

    .contact-field label {
      font-size: 13px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
    }

    .contact-field input,
    .contact-field select,
    .contact-field textarea {
      padding: 11px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
    }
    .contact-field input:focus,
    .contact-field select:focus,
    .contact-field textarea:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }
    .contact-field textarea {
      resize: vertical;
    }

    .contact-field__error {
      font-size: 12px;
      color: var(--kemha-error);
    }
    .contact-field__hint {
      font-size: 12px;
      color: var(--kemha-text-muted);
    }

    .contact-preview {
      padding: 16px;
      background: var(--kemha-bg-secondary);
      border: 1px dashed var(--kemha-border-light);
      border-radius: var(--kemha-radius-md);
      font-size: 13px;
      color: var(--kemha-text-secondary);
    }
    .contact-preview h4 {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--kemha-text-muted);
      margin-bottom: 8px;
    }
    .contact-preview p {
      margin-bottom: 4px;
    }
    .contact-preview__msg {
      white-space: pre-wrap;
      font-style: italic;
    }

    .contact-form__note {
      font-size: 12px;
      color: var(--kemha-text-muted);
      text-align: center;
    }

    @media (max-width: 640px) {
      .contact-form__row {
        flex-direction: column;
        gap: 0;
      }
    }
  `,
})
export class ContactFormComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly notifications = inject(NotificationService);

  protected readonly topics = [
    'Sales Inquiry',
    'Order Support',
    'Bulk Pricing',
    'Partnership',
    'Technical Issue',
    'Other',
  ];

  protected readonly isSending = signal(false);

  /** Emails treated as "already registered" for the async validator demo */
  private readonly takenEmails = ['admin@kemha.com', 'demo@kemha.com'];

  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email], [this.emailTakenValidator()]],
    company: [''],
    phone: ['', [phoneValidator]],
    subject: ['', Validators.required],
    message: ['', [Validators.required, minWordsValidator(10)]],
  });

  /** Signal of the current form value for the live preview */
  private readonly formValue = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  protected readonly preview = computed(() => this.formValue());

  protected readonly wordCount = computed(() => {
    const msg = (this.formValue().message as string) ?? '';
    return msg.trim() ? msg.trim().split(/\s+/).length : 0;
  });

  private readonly submit$ = new Subject<void>();

  ngOnInit(): void {
    // Debounce submissions so double-clicks / Enter spam can't fire twice
    this.submit$
      .pipe(debounceTime(600))
      .subscribe(() => this.send());
  }

  ngOnDestroy(): void {
    this.submit$.complete();
  }

  protected get email() {
    return this.form.get('email');
  }
  protected get phone() {
    return this.form.get('phone');
  }
  protected get message() {
    return this.form.get('message');
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submit$.next();
  }

  private send(): void {
    if (this.isSending()) {
      return;
    }
    this.isSending.set(true);

    // TODO: POST /api/contact when the backend endpoint exists
    setTimeout(() => {
      this.isSending.set(false);
      this.notifications.success(
        `Thanks ${this.form.value.name}! We'll reply to ${this.form.value.email} shortly.`
      );
      this.form.reset();
    }, 900);
  }

  /**
   * Async validator bound to the component instance so it can read
   * the taken-emails list. Real impl: HTTP GET /api/check-email.
   */
  private emailTakenValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      const email = (control.value as string)?.trim().toLowerCase();
      if (!email || control.hasError('email')) {
        return of(null);
      }

      // Simulate a network round-trip; map() produces the validation result
      return timer(600).pipe(
        map(() =>
          this.takenEmails.includes(email) ? { emailTaken: true } : null
        )
      );
    };
  }
}
