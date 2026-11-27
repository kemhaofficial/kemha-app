// ==========================================
// KEMHA - Admin Login Component
// Simple API key entry for admin access
// ==========================================

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-login">
      <div class="admin-login__card">
        <h1 class="admin-login__title">Admin Access</h1>
        <p class="admin-login__subtitle">Enter your admin API key to continue</p>

        <form [formGroup]="form" (ngSubmit)="submit()" class="admin-login__form">
          <div class="admin-login__field">
            <label for="apiKey">API Key</label>
            <input
              id="apiKey"
              type="password"
              formControlName="apiKey"
              placeholder="Enter admin API key"
              autocomplete="off"
            />
          </div>

          @if (error()) {
            <p class="admin-login__error">{{ error() }}</p>
          }

          <button
            type="submit"
            class="admin-login__submit"
            [disabled]="isLoading() || form.invalid"
          >
            @if (isLoading()) {
              Signing in...
            } @else {
              Access Admin Panel
            }
          </button>
        </form>

        <a routerLink="/" class="admin-login__back">← Back to Store</a>
      </div>
    </div>
  `,
  styles: `
    .admin-login {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--kemha-bg-primary);
      padding: 20px;
    }

    .admin-login__card {
      width: 100%;
      max-width: 420px;
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-xl);
      padding: 40px 32px;
    }

    .admin-login__title {
      font-size: 26px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 8px;
    }

    .admin-login__subtitle {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      margin-bottom: 28px;
    }

    .admin-login__form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .admin-login__field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .admin-login__field label {
      font-size: 13px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
    }

    .admin-login__field input {
      padding: 12px 14px;
      font-family: inherit;
      font-size: 14px;
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-secondary);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-md);
    }

    .admin-login__field input:focus {
      outline: none;
      border-color: var(--kemha-primary-light);
    }

    .admin-login__error {
      font-size: 13px;
      color: var(--kemha-error);
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: var(--kemha-radius-sm);
      padding: 10px 12px;
    }

    .admin-login__submit {
      padding: 14px;
      font-family: inherit;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border: none;
      border-radius: var(--kemha-radius-md);
      cursor: pointer;
      transition: background var(--kemha-transition-fast);
    }

    .admin-login__submit:hover:not(:disabled) {
      background: var(--kemha-primary-light);
    }

    .admin-login__submit:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .admin-login__back {
      display: block;
      margin-top: 24px;
      text-align: center;
      font-size: 13px;
      color: var(--kemha-text-muted);
      text-decoration: none;
    }

    .admin-login__back:hover {
      color: var(--kemha-accent-light);
    }
  `,
})
export class AdminLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly adminService = inject(AdminService);

  protected readonly isLoading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.group({
    apiKey: ['', Validators.required],
  });

  protected submit(): void {
    if (this.form.invalid || this.isLoading()) {
      return;
    }

    const apiKey = this.form.getRawValue().apiKey!;
    this.isLoading.set(true);
    this.error.set(null);

    // Set the key first, then validate it
    this.adminService.setAdminKey(apiKey);

    // Validate the key by trying to fetch products
    this.adminService.getAllProducts().subscribe({
      next: () => {
        this.isLoading.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/admin';
        this.router.navigateByUrl(returnUrl);
      },
      error: () => {
        this.adminService.clearAdminKey();
        this.isLoading.set(false);
        this.error.set('Invalid API key. Please check and try again.');
      },
    });
  }
}
