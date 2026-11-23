// ==========================================
// KEMHA - Register Component
// Creates account via AuthService, then prompts login
// ==========================================

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../../core/services';
import { NotificationService } from '../../../core/services';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { AppButtonComponent } from '../../../shared';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, HeaderComponent, FooterComponent, AppButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-page">
      <app-header />

      <main class="auth-page__main">
        <div class="auth-card">
          <h1 class="auth-card__title">Create account</h1>
          <p class="auth-card__subtitle">Join KEMHA and start ordering wholesale</p>

          <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
            <div class="auth-row">
              <div class="auth-field">
                <label for="firstName">First Name</label>
                <input id="firstName" type="text" formControlName="firstName" />
              </div>
              <div class="auth-field">
                <label for="lastName">Last Name</label>
                <input id="lastName" type="text" formControlName="lastName" />
              </div>
            </div>

            <div class="auth-field">
              <label for="companyName">Company Name</label>
              <input id="companyName" type="text" formControlName="companyName" placeholder="Acme Corp" />
            </div>

            <div class="auth-field">
              <label for="email">Work Email</label>
              <input id="email" type="email" formControlName="email" placeholder="you@company.com" autocomplete="email" />
            </div>

            <div class="auth-field">
              <label for="password">Password</label>
              <input id="password" type="password" formControlName="password" autocomplete="new-password" />
              @if (passwordInvalid && password.touched) {
                <span class="auth-field__error">Password must be at least 8 characters</span>
              }
            </div>

            @if (submitError()) {
              <p class="auth-form__error">{{ submitError() }}</p>
            }

            <app-button type="submit" variant="primary" size="lg" [loading]="isSubmitting()" [disabled]="form.invalid" class="auth-form__submit">
              Create Account
            </app-button>
          </form>

          <p class="auth-card__footer">
            Already have an account? <a routerLink="/login">Sign in</a>
          </p>
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .auth-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .auth-page__main {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 48px 20px;
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-xl);
      padding: 40px 32px;
    }
    .auth-card__title {
      font-size: 26px;
      font-weight: 700;
      color: var(--kemha-text-primary);
    }
    .auth-card__subtitle {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      margin: 6px 0 28px;
    }
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .auth-row {
      display: flex;
      gap: 12px;
    }
    .auth-row .auth-field {
      flex: 1;
    }
    .auth-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .auth-field label {
      font-size: 13px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
    }
    .auth-field input {
      padding: 12px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
    }
    .auth-field input:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }
    .auth-field__error,
    .auth-form__error {
      font-size: 12px;
      color: var(--kemha-error);
    }
    .auth-form__error {
      font-size: 13px;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--kemha-radius-sm);
      padding: 10px 12px;
    }
    .auth-form__submit {
      width: 100%;
    }
    .auth-card__footer {
      margin-top: 24px;
      font-size: 13px;
      color: var(--kemha-text-muted);
      text-align: center;
    }
    .auth-card__footer a {
      color: var(--kemha-accent-light);
      font-weight: 500;
      text-decoration: none;
    }
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly isSubmitting = signal(false);
  protected readonly submitError = signal<string | null>(null);

  protected readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    companyName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected get password() {
    return this.form.get('password')!;
  }

  protected get passwordInvalid(): boolean {
    return this.password.invalid;
  }

  protected submit(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);

    this.authService
      .register(this.form.getRawValue() as never)
      .pipe(
        finalize(() => this.isSubmitting.set(false)),
        takeUntilDestroyed()
      )
      .subscribe({
        next: () => {
          this.notifications.success('Account created! Please sign in.');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.submitError.set(
            err?.error?.message ?? 'Registration failed. Please try again.'
          );
        },
      });
  }
}
