// ==========================================
// KEMHA - Login Component
// Authenticates via AuthService → NgRx auth flow
// ==========================================

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';
import { AppState, AuthActions, selectAuthError, selectAuthLoading, selectIsAuthenticated } from '../../../store';
import { HeaderComponent } from '../../../layout/header/header.component';
import { FooterComponent } from '../../../layout/footer/footer.component';
import { AppButtonComponent } from '../../../shared';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, HeaderComponent, FooterComponent, AppButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-page">
      <app-header />

      <main class="auth-page__main">
        <div class="auth-card">
          <h1 class="auth-card__title">Welcome back</h1>
          <p class="auth-card__subtitle">Sign in to your KEMHA account</p>

          <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
            <div class="auth-field">
              <label for="email">Email</label>
              <input id="email" type="email" formControlName="email" placeholder="you@company.com" autocomplete="email" />
            </div>

            <div class="auth-field">
              <label for="password">Password</label>
              <input id="password" type="password" formControlName="password" placeholder="••••••••" autocomplete="current-password" />
            </div>

            @if (authError()) {
              <p class="auth-form__error">{{ authError() }}</p>
            }

            <app-button type="submit" variant="primary" size="lg" [loading]="isLoading()" [disabled]="form.invalid" class="auth-form__submit">
              Sign In
            </app-button>
          </form>

          <div class="auth-card__links">
            <a routerLink="/forgot-password">Forgot password?</a>
            <span>Don't have an account? <a routerLink="/register">Register</a></span>
          </div>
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
    .auth-card__links {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 24px;
      font-size: 13px;
      color: var(--kemha-text-muted);
      text-align: center;
    }
    .auth-card__links a {
      color: var(--kemha-accent-light);
      text-decoration: none;
      font-weight: 500;
    }
    .auth-card__links a:hover {
      text-decoration: underline;
    }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store<AppState>);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly isLoading = this.store.selectSignal(selectAuthLoading);
  protected readonly authError = this.store.selectSignal(selectAuthError);
  protected readonly isAuthenticated = this.store.selectSignal(selectIsAuthenticated);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  constructor() {
    // Already signed in? Skip the form
    this.store
      .select(selectIsAuthenticated)
      .pipe(
        filter(Boolean),
        takeUntilDestroyed()
      )
      .subscribe(() => this.navigateAfterAuth());
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.dispatch(AuthActions.login(this.form.getRawValue() as { email: string; password: string }));
  }

  private navigateAfterAuth(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
    this.router.navigateByUrl(returnUrl);
  }
}
