// ==========================================
// KEMHA - Forgot Password Component
// Sends reset link via AuthService
// ==========================================

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../../core/services';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { AppButtonComponent } from '../../../shared';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, HeaderComponent, FooterComponent, AppButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-page">
      <app-header />

      <main class="auth-page__main">
        <div class="auth-card">
          <h1 class="auth-card__title">Reset password</h1>
          <p class="auth-card__subtitle">Enter your email and we'll send a reset link</p>

          @if (sent()) {
            <div class="auth-card__success">
              <p>Check your inbox — if an account exists for that email, a reset link is on its way.</p>
              <a routerLink="/login">Back to sign in</a>
            </div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
              <div class="auth-field">
                <label for="email">Email</label>
                <input id="email" type="email" formControlName="email" placeholder="you@company.com" />
              </div>

              @if (error()) {
                <p class="auth-form__error">{{ error() }}</p>
              }

              <app-button type="submit" variant="primary" size="lg" [loading]="isSending()" [disabled]="form.invalid" class="auth-form__submit">
                Send Reset Link
              </app-button>
            </form>
          }

          <p class="auth-card__footer">
            Remembered it? <a routerLink="/login">Sign in</a>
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
      max-width: 420px;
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
    .auth-form__error {
      font-size: 13px;
      color: var(--kemha-error);
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--kemha-radius-sm);
      padding: 10px 12px;
    }
    .auth-form__submit {
      width: 100%;
    }
    .auth-card__success {
      padding: 20px;
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.3);
      border-radius: var(--kemha-radius-md);
      font-size: 14px;
      color: var(--kemha-text-secondary);
      line-height: 1.6;
    }
    .auth-card__success a {
      display: inline-block;
      margin-top: 12px;
      color: var(--kemha-accent-light);
      font-weight: 600;
      text-decoration: none;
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
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  protected readonly isSending = signal(false);
  protected readonly sent = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected submit(): void {
    if (this.form.invalid || this.isSending()) {
      return;
    }

    this.isSending.set(true);
    this.error.set(null);

    this.authService
      .forgotPassword(this.form.value.email!)
      .pipe(
        finalize(() => this.isSending.set(false)),
        takeUntilDestroyed()
      )
      .subscribe({
        next: () => this.sent.set(true),
        error: () =>
          this.error.set('Something went wrong. Please try again.'),
      });
  }
}
